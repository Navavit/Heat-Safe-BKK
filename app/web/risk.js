// HEAT-SAFE Bangkok · แท็บ "แผนที่ความเสี่ยง" (?tab=risk)
// ข้อมูล: risk/v1/manifest.json (notebooks/NB08_web_risk_map.ipynb) — ชั้นแบ่งและสีคำนวณมาแล้ว หน้านี้แค่วาด
// ใช้ตัวช่วยจาก app.js ($, el, T, fmt, getJSON, isDark, LOCALE)
"use strict";

const RISK = "risk/v1/";
const rk = { m: null, map: null, main: null, pts: {}, cache: {} };
const geo = async (f) => (rk.cache[f] ||= getJSON(RISK + f));
const cls = (v, br) => (v == null ? -1 : br.filter((b) => v >= b).length);
const val = (v, l) => (v == null ? "–" : `${fmt(v, l.d)}${l.u ? " " + l.u : ""}`);

function popupHtml(props, title, fields) {
  return el("div", {}, el("b", {}, props[title] ?? ""),
    el("table", { class: "rk-pop" }, fields.map((f) => el("tr", {}, el("th", {}, f.label),
      el("td", {}, props[f.k] == null ? "–" : f.d == null ? props[f.k] : `${fmt(props[f.k], f.d)}${f.u || ""}`)))));
}

function legend(l) {
  if (l.type === "points") return [];
  const b = l.breaks, f = (v) => fmt(v, l.d ?? (Number.isInteger(v) ? 0 : 2));
  const lab = l.colors.map((_, i) => (i === 0 ? `< ${f(b[0])}` : i === b.length ? `≥ ${f(b[i - 1])}` : `${f(b[i - 1])}–${f(b[i])}`));
  return [el("b", {}, `${l.name}${l.u ? ` (${l.u})` : ""}`),
    ...l.colors.map((c, i) => el("span", { class: "lg" }, el("i", { style: `background:${c}` }), lab[i])),
    l.type === "area" ? el("span", { class: "lg" }, el("i", { style: "background:#d9d9d9" }), T("ไม่มีข้อมูล", "no data")) : null,
    el("span", { class: "muted" }, l.type === "area" ? T("· แบ่ง 5 ชั้นเท่า ๆ กันตามจำนวนพื้นที่ (quantile)", "· 5 quantile classes") : "")];
}

async function showMain(key) {
  const l = rk.m.layers.find((x) => x.key === key);
  if (rk.main) rk.map.removeLayer(rk.main);
  const q = new URLSearchParams(location.search); q.set("layer", key); history.replaceState(null, "", "?" + q);
  $("rk-legend").replaceChildren(...legend(l).filter(Boolean));
  $("rk-note").textContent = l.note || (l.source ? `${T("ที่มา", "source")}: ${l.source}` : "");
  if (l.type === "raster") {
    rk.main = L.imageOverlay(RISK + l.file, l.bounds, { opacity: 0.85 }).addTo(rk.map);
    $("rk-table").replaceChildren(el("p", { class: "note" }, T("ภาพแบ่งชั้นสี ใช้ดูรูปแบบเชิงพื้นที่ — ค่ารายเขตดูได้จากชั้น LST/λf รายเขต",
      "Classified image for spatial pattern only — district values are in the district LST/λf layers")));
    return;
  }
  const g = await geo(l.file), name = l.unit === "district" ? "dname" : "sname";
  rk.main = L.geoJSON(g, {
    style: (f) => { const c = cls(f.properties[l.column], l.breaks);
      return { fillColor: c < 0 ? "#d9d9d9" : l.colors[c], fillOpacity: 0.8, color: isDark() ? "#1a1a19" : "#ffffff", weight: l.unit === "district" ? 1 : 0.5 }; },
    onEachFeature: (f, lyr) => {
      const p = f.properties;
      lyr.bindTooltip(el("span", {}, `${p[name]} · ${val(p[l.column], l)}`), { sticky: true, className: "map-label" });
      lyr.bindPopup(() => popupHtml(p, name, rk.m.popups[l.unit]), { maxWidth: 320 });
    },
  }).addTo(rk.map);
  rk.main.bringToBack();
  // ตารางเรียงจากมากไปน้อย (ใช้แทนการอ่านสีจากแผนที่)
  const rows = g.features.map((f) => f.properties).sort((a, b) => (b[l.column] ?? -1e9) - (a[l.column] ?? -1e9));
  $("rk-table").replaceChildren(el("table", { class: "hs-table" },
    el("thead", {}, el("tr", {}, el("th", {}, "#"), el("th", {}, l.unit === "district" ? T("เขต", "District") : T("แขวง (เขต)", "Sub-district")),
      el("th", {}, `${l.name}${l.u ? ` (${l.u})` : ""}`))),
    el("tbody", {}, rows.map((p, i) => { const c = cls(p[l.column], l.breaks);
      return el("tr", {}, el("td", {}, i + 1), el("td", {}, l.unit === "district" ? p.dname : `${p.sname} (${p.dname})`),
        el("td", {}, el("span", { class: "rk-sw", style: `background:${c < 0 ? "#d9d9d9" : l.colors[c]}` }), fmt(p[l.column], l.d))); }))));
}

async function togglePts(l, on) {
  if (!on) { if (rk.pts[l.key]) rk.map.removeLayer(rk.pts[l.key]); return; }
  rk.pts[l.key] ||= L.geoJSON(await geo(l.file), {
    pointToLayer: (f, ll) => L.circleMarker(ll, { radius: l.r, fillColor: l.color, fillOpacity: 0.9, color: "#ffffff", weight: 1 }),
    onEachFeature: (f, lyr) => {
      lyr.bindTooltip(el("span", {}, f.properties[l.title] ?? ""), { className: "map-label" });
      lyr.bindPopup(() => popupHtml(f.properties, l.title, rk.m.popups[l.key] || []), { maxWidth: 320 });
    },
  });
  rk.pts[l.key].addTo(rk.map);
}

async function initRisk() {
  try { rk.m = await getJSON(RISK + "manifest.json"); } catch (e) {
    $("rk-updated").textContent = T("ยังไม่มีข้อมูลแผนที่ความเสี่ยง", "Risk map data not available"); return;
  }
  $("rk-updated").textContent = T(`ข้อมูลฐาน (baseline) ${rk.m.baseline ? "v" + rk.m.baseline + " · " : ""}อัปเดต ${rk.m.generated} · ${rk.m.note}`,
    `Baseline ${rk.m.baseline ? "v" + rk.m.baseline + " · " : ""}updated ${rk.m.generated} · aggregates and public facilities only, no individual data (layer names in Thai)`);
  $("rk-src").textContent = rk.m.sources;
  const L_ = rk.m.layers, grp = (lab, ls) => el("optgroup", { label: lab }, ls.map((l) => el("option", { value: l.key }, l.name)));
  const sel = $("rk-layer");
  sel.replaceChildren(grp(T("รายเขต / รายแขวง", "By district / sub-district"), L_.filter((l) => l.type === "area")),
    grp(T("ภาพดาวเทียม / ราสเตอร์", "Satellite / raster"), L_.filter((l) => l.type === "raster")));
  sel.value = L_.some((l) => l.key === Q.get("layer") && l.type !== "points") ? Q.get("layer") : "hvi";
  sel.addEventListener("change", () => showMain(sel.value));
  $("rk-points").replaceChildren(...L_.filter((l) => l.type === "points").map((l) => el("label", { class: "rk-pt" },
    el("input", { type: "checkbox", checked: l.on, onchange: (e) => togglePts(l, e.target.checked) }),
    el("i", { style: `background:${l.color}` }), `${l.name} `, el("span", { class: "muted" }, `(${l.n.toLocaleString(LOCALE)})`))));
  rk.map = L.map("rk-map", { scrollWheelZoom: false, zoomSnap: 0.25 }).setView([13.76, 100.6], 10.25);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18, opacity: 0.55 }).addTo(rk.map);
  $("rk-map").classList.toggle("dark-tiles", isDark());
  await showMain(sel.value);
  for (const l of L_.filter((x) => x.type === "points" && x.on)) await togglePts(l, true);
}
