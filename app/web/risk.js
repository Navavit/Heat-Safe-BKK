// HEAT-SAFE Bangkok · แท็บ "แผนที่ความเสี่ยง" (?tab=risk)
// ข้อมูล: risk/v1/manifest.json (notebooks/NB08_web_risk_map.ipynb) — ชั้นแบ่งและสีคำนวณมาแล้ว หน้านี้แค่วาด
// ใช้ตัวช่วยจาก app.js ($, el, T, fmt, getJSON, isDark, LOCALE)
"use strict";

const RISK = "risk/v1/";
const rk = { m: null, map: null, main: null, pts: {}, cache: {} };
const geo = async (f) => (rk.cache[f] ||= getJSON(RISK + f));
const cls = (v, br) => (v == null ? -1 : br.filter((b) => v >= b).length);
// คำอธิบายชั้นข้อมูล (แสดงใต้ตัวเลือกเมื่อเลือกชั้น) — ชั้นที่ไม่มีในนี้จะแสดงแค่ note/ที่มา
const DESC = {
  hvi: ["ดัชนีรวม 0–1 จากค่าเฉลี่ย 3 มิติ: ภัย/การสัมผัสความร้อน (เช่น อุณหภูมิพื้นผิว) · ความไว (เช่น สัดส่วนผู้สูงอายุ ติดบ้าน/ติดเตียง) · การขาดศักยภาพปรับตัว (เช่น การเข้าถึงที่หลบร้อน กำลังคน อสส.) ค่าสูง = เปราะบางมาก ใช้จัดลำดับเขต ไม่ใช่ค่าความเสี่ยงสัมบูรณ์",
    "Composite 0–1, mean of 3 domains: heat exposure (e.g. surface temperature), sensitivity (e.g. share of older people, homebound/bedbound) and lack of adaptive capacity (e.g. access to cooling, health volunteers). Higher = more vulnerable; for ranking districts, not an absolute risk."],
  pct60: ["ร้อยละของประชากรอายุ 60 ปีขึ้นไปในเขต จากทะเบียนราษฎร์ ผู้สูงอายุเป็นกลุ่มที่ร่างกายระบายความร้อนได้น้อยลง ค่าสูง = มีกลุ่มเสี่ยงมาก",
    "Share of residents aged 60+ (civil registration). Older people cope less well with heat; higher = more people at risk."],
  pct60_sub: ["เหมือนชั้น % ผู้สูงอายุรายเขต แต่ละเอียดถึงระดับแขวง (ข้อมูลปี 2568) ใช้ดูความต่างภายในเขต",
    "As the district layer, at sub-district level (2025 data), to see differences within a district."],
  chg60: ["สัดส่วนผู้สูงอายุ 60+ เปลี่ยนไปกี่จุดร้อยละในรอบ 10 ปี ค่าสูง = เขตที่กำลังเป็นสังคมสูงวัยเร็ว ความต้องการดูแลช่วงอากาศร้อนจะเพิ่มขึ้น",
    "Change in the 60+ share over 10 years (percentage points). Higher = ageing faster; heat-care demand will grow."],
  bb: ["จำนวนผู้สูงอายุติดบ้านและติดเตียงต่อผู้สูงอายุ 1,000 คน ไม่มีข้อมูลรายบุคคล กลุ่มนี้ออกไปหลบร้อนเองไม่ได้ ค่าสูง = ต้องการการเยี่ยมบ้านมาก",
    "Homebound and bedbound older people per 1,000 aged 60+ (district totals from BMA, no individual data). They cannot reach cooling on their own; higher = more home visits needed."],
  cool_acc: ["ร้อยละของชุมชนที่มีห้อง/จุดหลบร้อนอยู่ในระยะ 500 ม. (ระยะเดินได้ของผู้สูงอายุ) ค่าสูง = เข้าถึงได้ดี ค่าต่ำ = ควรพิจารณาเพิ่มจุดหลบร้อน",
    "Share of communities with a cooling room/point within 500 m (walking distance for older people). Higher = better access; low = consider adding sites."],
  vhv: ["จำนวนอาสาสมัครสาธารณสุข (อสส.) ต่อผู้สูงอายุ 1,000 คน ใช้ดูกำลังคนที่ช่วยเฝ้าระวังและแจ้งเตือนในชุมชน ค่าสูง = กำลังคนมาก",
    "Health volunteers per 1,000 aged 60+: people available to check on and alert residents. Higher = more capacity."],
  lst_d: ["อุณหภูมิพื้นผิว (LST) ช่วงกลางวันฤดูร้อน เฉลี่ยรายเขต จากดาวเทียม Landsat เป็นอุณหภูมิของผิวหลังคา/ถนน ไม่ใช่อุณหภูมิอากาศ ค่าสูง = พื้นที่สะสมความร้อนมาก",
    "Daytime hot-season land surface temperature, district mean (Landsat). Surface (roof/road), not air temperature; higher = hotter surfaces."],
  night_d: ["อุณหภูมิพื้นผิวช่วงกลางคืนฤดูร้อน เฉลี่ยรายเขต จาก MODIS ค่าสูง = กลางคืนเย็นลงน้อย (เกาะความร้อนเมือง) ร่างกายพักฟื้นจากความร้อนได้น้อย",
    "Night-time hot-season surface temperature, district mean (MODIS). Higher = little night cooling (urban heat island), less recovery from daytime heat."],
  vent: ["ดัชนีพื้นที่หน้าตัดอาคารที่ขวางลม (λf) ตามทิศลมฤดูร้อน ค่าสูง = อาคารหนาแน่นขวางลม ลมผ่านยาก ความร้อนระบายออกช้า",
    "Frontal area index (λf) facing the hot-season wind. Higher = buildings block the wind, heat is flushed out slowly."],
  lst: ["ภาพอุณหภูมิพื้นผิวกลางวันฤดูร้อน 2022–2026 ความละเอียด 30 ม. (Landsat) ใช้ดูจุดร้อนในระดับย่าน สีเข้ม = ร้อนกว่า",
    "Daytime hot-season surface temperature 2022–2026 at 30 m (Landsat), to spot neighbourhood hot spots. Darker = hotter."],
  night: ["ภาพอุณหภูมิพื้นผิวกลางคืนฤดูร้อน ความละเอียด 1 กม. (MODIS) ใช้ดูพื้นที่ที่กลางคืนยังร้อน",
    "Night-time hot-season surface temperature at 1 km (MODIS): where nights stay hot."],
  ndvi: ["ดัชนีพืชพรรณ NDVI ฤดูร้อน ความละเอียด 30 ม. ค่าสูง = มีต้นไม้/พื้นที่สีเขียวมาก ช่วยลดความร้อน",
    "Hot-season vegetation index (NDVI) at 30 m. Higher = more trees/green space, which cools the area."],
  pop60: ["จำนวนผู้สูงอายุ 60+ ต่อพิกเซล 100 ม. (WorldPop 2020 เป็นค่าประมาณจากแบบจำลอง) ใช้ดูว่าผู้สูงอายุอยู่หนาแน่นตรงไหน",
    "Estimated people aged 60+ per 100 m pixel (WorldPop 2020 model), to see where older people concentrate."],
  frontal: ["พื้นที่หน้าตัดรับลม λf ความละเอียด 100 ม. ค่าสูง = ลมผ่านยาก",
    "Frontal area index λf at 100 m. Higher = wind passes less easily."],
  bldg_h: ["ความสูงอาคารเฉลี่ยต่อพิกเซล 100 ม. (Google Open Buildings 2023) อาคารสูงหนาแน่นมักกักความร้อนและบังลม",
    "Mean building height per 100 m pixel (Open Buildings 2023). Dense tall buildings tend to trap heat and block wind."],
};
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
  const d = DESC[key], extra = l.note || (l.source ? `${T("ที่มา", "source")}: ${l.source}` : "");
  $("rk-note").replaceChildren(...(d ? [el("b", {}, `${l.name}: `), T(d[0], d[1]), extra ? ` (${extra})` : ""] : [extra]));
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
