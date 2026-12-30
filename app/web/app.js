// HEAT-SAFE Bangkok · พยากรณ์ภัยความร้อน ระดับเขต (50) / แขวง (180)
// ข้อมูล: data/forecast.json (heatsafe/forecast.py) · ขอบเขต: district.geojson, subdistrict.geojson
// เลือกระดับด้วยปุ่ม หรือ ?unit=subdistrict ใน URL · ภาษา ?lang=en · แท็บแผนที่ความเสี่ยง ?tab=risk (risk.js)
"use strict";

const Q = new URLSearchParams(location.search);
const EN = Q.get("lang") === "en";
const T = (th, en) => (EN ? en : th);
const LOCALE = EN ? "en-GB" : "th-TH";
const day0 = () => (hs.run ? T("วันออก", "issue day") : T("วันนี้", "today"));
document.documentElement.lang = EN ? "en" : "th";
for (const n of document.querySelectorAll("[data-en-aria-label]")) if (EN) n.setAttribute("aria-label", n.dataset.enAriaLabel);
const TAB = Q.get("tab") === "risk" ? "risk" : "fc";
{ const q = new URLSearchParams(location.search); q.set("lang", EN ? "th" : "en"); document.getElementById("lang").setAttribute("href", "?" + q); }
document.getElementById("fc").hidden = TAB !== "fc";
document.getElementById("risk").hidden = TAB !== "risk";
document.getElementById("tab-" + TAB).setAttribute("aria-current", "page");
if (EN) for (const a of document.querySelectorAll(".tab")) a.href += (a.href.includes("?") ? "&" : "?") + "lang=en";

const $ = (id) => document.getElementById(id);
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "style") n.style.cssText = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
}
const fmt = (v, d = 1) => (v == null ? "–" : Number(v).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d }));
const getJSON = async (u) => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); };
function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? "#0b0b0b" : "#ffffff";
}
const isDark = () => matchMedia("(prefers-color-scheme: dark)").matches;

const UNITS = {
  district: { label: T("รายเขต (50)", "By district (50)"), one: T("เขต", "District"), geo: "district.geojson" },
  subdistrict: { label: T("รายแขวง (180)", "By sub-district (180)"), one: T("แขวง", "Sub-district"), geo: "subdistrict.geojson" },
};
const HS_COLORS = ["#d9d9d9", "#43A047", "#FDD835", "#FB8C00", "#D32F2F"];      // ต่ำกว่าเกณฑ์ · เขียว · เหลือง · ส้ม · แดง (เกณฑ์ กทม.)
const HS_NAMES = EN ? ["Below caution level", "Green · caution", "Yellow · warning", "Orange · danger", "Red · extreme danger"]
  : ["ต่ำกว่าระดับเฝ้าระวัง", "เขียว · เฝ้าระวัง", "เหลือง · เตือนภัย", "ส้ม · อันตราย", "แดง · อันตรายมาก"];
const HS_METRICS = {
  lvl: { label: T("ระดับเตือน (ดัชนีความร้อนที่ปรับแก้แล้ว)", "Warning level (corrected heat index)") },
  p_orange: { label: T("โอกาสถึงระดับส้มขึ้นไป", "Chance of orange or above") },
  rain: { label: T("โอกาสฝน", "Rain chance") },
};
const HS_P_ORANGE = ["#fff3e0", "#ffcc80", "#fb8c00", "#bf360c"];
const HS_P_RAIN = ["#e3f2fd", "#90caf9", "#1e88e5", "#0d47a1"];
const LEADS = { "24 ชม.": "24 h", "72 ชม.": "72 h", "168 ชม.": "168 h" };   // คีย์ในไฟล์ค่าปรับแก้
const dayChip = (d) => `${d.lead_day === 0 ? day0() : T(`+${d.lead_day} วัน`, `+${d.lead_day} d`)} · ${new Date(d.date).toLocaleDateString(LOCALE, { weekday: "short", day: "numeric", month: "short" })}`;
const dayCol = (d) => [d.lead_day === 0 ? day0() : `+${d.lead_day}`, el("span", { class: "wsub" }, new Date(d.date).toLocaleDateString(LOCALE, { day: "numeric", month: "short" }))];
const hsLevel = (v) => (v == null ? null : v >= 52 ? 4 : v >= 42 ? 3 : v >= 33 ? 2 : v >= 27 ? 1 : 0);
const hsPctColor = (p, base) => (p == null ? "#d9d9d9" : p >= 70 ? base[3] : p >= 40 ? base[2] : p >= 10 ? base[1] : base[0]);
const lvColor = (l) => (l == null ? "#d9d9d9" : HS_COLORS[l]);

const hs = { data: null, geo: {}, unit: UNITS[Q.get("unit")] ? Q.get("unit") : "district", day: 0, metric: "lvl", sel: null,
  map: null, layer: null, fitted: false };
const rows = () => hs.data.units[hs.unit];
const name = (x) => (EN ? x.name_en || x.name : x.name);
const subName = (code) => { const s = hs.data.units.subdistrict.find((x) => x.code === code); return s ? name(s) : code; };
const title = (x) => (hs.unit === "district" ? (EN ? `${name(x)} district` : `เขต${x.name}`)
  : (EN ? `${name(x)} sub-district, ${x.dname_en}` : `แขวง${x.name} เขต${x.dname}`));

async function init() {
  let dates = [];
  try {
    [hs.latest, dates] = await Promise.all([getJSON("data/forecast.json"), getJSON("data/hist/index.json").catch(() => [])]);
  } catch (e) {
    $("hs-updated").textContent = T("ยังไม่มีพยากรณ์ — จะมีในรอบถัดไป", "No forecast yet — it will appear after the next run");
    return;
  }
  const sel = $("hs-run");
  sel.replaceChildren(el("option", { value: "" }, T("ล่าสุด", "Latest")),
    ...dates.map((d) => el("option", { value: d }, new Date(d).toLocaleDateString(LOCALE, { weekday: "short", day: "numeric", month: "short", year: "numeric" }))));
  if (dates.includes(Q.get("run"))) sel.value = Q.get("run");
  sel.addEventListener("change", () => load(sel.value));
  $("hs-metric").replaceChildren(...Object.entries(HS_METRICS).map(([k, m]) => el("button", { class: "chip", role: "tab", type: "button",
    "aria-selected": String(k === hs.metric), "data-k": k, onclick: () => { hs.metric = k; render(); } }, m.label)));
  renderMethod();
  if (typeof L !== "undefined") {
    hs.map = L.map("hs-map", { scrollWheelZoom: false, zoomSnap: 0.25 });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 16, opacity: 0.55 }).addTo(hs.map);
    $("hs-map").classList.toggle("dark-tiles", isDark());
  }
  await load(sel.value);
}

// run = "" (ล่าสุด) หรือวันที่ออกพยากรณ์ (data/hist/<วันที่>.json)
async function load(run) {
  try {
    hs.data = run ? await getJSON(`data/hist/${run}.json`) : hs.latest;
  } catch (e) {
    $("hs-run-note").textContent = T("โหลดผลของวันนั้นไม่ได้", "Could not load that run");
    return;
  }
  hs.run = run;
  hs.day = 0;
  $("hs-info").hidden = !!run;                                     // ภาพสรุปเป็นของรอบล่าสุดเท่านั้น
  const u = new URL(location.href);
  if (run) u.searchParams.set("run", run); else u.searchParams.delete("run");
  history.replaceState(null, "", u);
  const D = hs.data;
  const gen = new Date(D.generated).toLocaleString(LOCALE, { dateStyle: "medium", timeStyle: "short" });
  $("hs-updated").textContent = run
    ? T(`ผลย้อนหลัง: พยากรณ์ที่ออกเมื่อ ${gen} · ${D.models.length} โมเดล`, `Past run: forecast issued ${gen} · ${D.models.length} models`)
    : T(`คำนวณเมื่อ ${gen} · ${D.models.length} โมเดล (${D.models.join(", ")}) · อัปเดตประมาณทุก 3 ชั่วโมง`,
      `Calculated ${gen} · ${D.models.length} models (${D.models.join(", ")}) · updated about every 3 hours`);
  $("hs-run-note").textContent = !run ? "" : D.units.subdistrict.length
    ? T("แสดงค่าที่พยากรณ์ไว้ในวันนั้น (ไม่ใช่ค่าที่วัดได้จริง)", "Shows what was forecast that day (not what was observed)")
    : T("รอบเก่าก่อนแยกระบบ: มีเฉพาะรายเขต (จุดกลางเขต)", "Older run: by district only (district centre point)");
  const has = (k) => D.units[k].length > 0;
  $("hs-unit").replaceChildren(...Object.entries(UNITS).map(([k, x]) => el("button", { class: "chip", role: "tab", type: "button",
    "aria-selected": String(k === hs.unit), "data-k": k, disabled: !has(k), onclick: () => setUnit(k) }, x.label)));
  $("hs-days").replaceChildren(...D.units.district[0].days.map((d, i) => el("button", { class: "chip", role: "tab", type: "button",
    "aria-selected": String(i === hs.day), onclick: () => { hs.day = i; render(); } }, dayChip(d))));
  await setUnit(has(hs.unit) ? hs.unit : "district");
}

async function setUnit(k) {
  hs.unit = k;
  hs.sel = null;
  const u = new URL(location.href);
  if (k === "district") u.searchParams.delete("unit"); else u.searchParams.set("unit", k);
  history.replaceState(null, "", u);
  if (!hs.geo[k]) hs.geo[k] = await getJSON(UNITS[k].geo);
  render();
}

function hsColor(d) {
  if (!d) return "#d9d9d9";
  if (hs.metric === "lvl") return lvColor(d.lvl);
  if (hs.metric === "p_orange") return hsPctColor(d.p_orange, HS_P_ORANGE);
  return hsPctColor(d.p_rain, HS_P_RAIN);
}

function render() {
  for (const [id, cur] of [["hs-unit", hs.unit], ["hs-metric", hs.metric]])
    [...$(id).children].forEach((c) => c.setAttribute("aria-selected", String(c.dataset.k === cur)));
  [...$("hs-days").children].forEach((c, i) => c.setAttribute("aria-selected", String(i === hs.day)));
  const R = rows();
  const byCode = Object.fromEntries(R.map((x) => [x.code, x]));
  if (hs.map) {
    if (hs.layer) hs.layer.remove();
    const thin = hs.unit === "subdistrict";
    hs.layer = L.geoJSON(hs.geo[hs.unit], {
      style: (f) => ({ color: "#ffffff", weight: thin ? 0.6 : 1, fillOpacity: 0.82, fillColor: hsColor(byCode[f.properties.code]?.days[hs.day]) }),
      onEachFeature: (f, ly) => {
        const x = byCode[f.properties.code], d = x?.days[hs.day];
        if (!x) return;
        const hot = hs.unit === "district" && d?.hot ? `<br>${T("ร้อนที่สุดที่แขวง", "Hottest in")} ${subName(d.hot)}` : "";
        ly.bindTooltip(`<b>${title(x)}</b><br>${T("ดัชนีความร้อนสูงสุด", "Max heat index")} ${fmt(d?.hi)} °C (${fmt(d?.hi_lo)}–${fmt(d?.hi_hi)})<br>` +
          `${T("≥ ส้ม", "≥ orange")} ${d?.p_orange ?? "–"}% · ${T("ฝน", "rain")} ${d?.p_rain ?? "–"}%${hot}`, { sticky: true, className: "map-label" });
        ly.on("click", () => { hs.sel = x.code; renderDetail(); });
      },
    }).addTo(hs.map);
    if (!hs.fitted) { hs.map.fitBounds(hs.layer.getBounds(), { padding: [6, 6] }); hs.fitted = true; }
  }
  const legend = hs.metric === "lvl"
    ? HS_NAMES.map((n, i) => [HS_COLORS[i], n])
    : (hs.metric === "p_orange" ? HS_P_ORANGE : HS_P_RAIN).map((c, i) => [c, ["< 10%", "10–39%", "40–69%", "≥ 70%"][i]]);
  const HS_RANGE = ["< 27", "27.0–32.9", "33.0–41.9", "42.0–51.9", "≥ 52.0"];
  const lgTitle = { lvl: T("ดัชนีความร้อนสูงสุด (°C)", "Max heat index (°C)"), p_orange: T("โอกาสถึงระดับส้มขึ้นไป", "Chance of orange or above"), p_rain: T("โอกาสฝน", "Chance of rain") }[hs.metric];
  $("hs-legend").replaceChildren(el("b", {}, lgTitle), ...legend.map(([c, n], i) => el("span", { class: "lg" }, el("i", { style: `background:${c}` }),
    hs.metric === "lvl" ? `${n} ${HS_RANGE[i]}` : n)));
  // ตาราง: ทุกพื้นที่ × ทุกวัน (เรียงตาม HI ของวันที่เลือก)
  const U = UNITS[hs.unit];
  $("hs-table-h").replaceChildren(T(`ตาราง${U.one} `, `${U.one} table `), el("small", {},
    T(`เรียงจาก${U.one}ที่ร้อนที่สุดของวันที่เลือก · แตะชื่อเพื่อดูรายละเอียด`, `Hottest first for the selected day · tap a name for details`)));
  const days = R[0].days;
  const sorted = [...R].sort((a, b) => (b.days[hs.day]?.hi ?? -99) - (a.days[hs.day]?.hi ?? -99));
  $("hs-table").replaceChildren(el("table", { class: "hs-table" },
    el("thead", {}, el("tr", {}, el("th", {}, U.one), ...(hs.unit === "subdistrict" ? [el("th", {}, T("เขต", "District"))] : []),
      ...days.map((d, i) => el("th", { class: i === hs.day ? "sel" : null }, ...dayCol(d))))),
    el("tbody", {}, sorted.map((x) => el("tr", {},
      el("td", {}, el("a", { onclick: () => { hs.sel = x.code; renderDetail(); $("hs-detail").scrollIntoView({ block: "nearest" }); } }, name(x))),
      ...(hs.unit === "subdistrict" ? [el("td", { class: "muted" }, EN ? x.dname_en : x.dname)] : []),
      ...x.days.map((d) => {
        const c = lvColor(d.lvl);
        return el("td", { class: "lv", style: `background:${c};color:${inkOn(c)}` }, fmt(d.hi), el("small", {}, `${T("ส้ม", "orange")} ${d.p_orange ?? "–"}%`));
      }))))));
  if (!hs.sel) hs.sel = sorted[0].code;
  renderDetail();
}

function renderDetail() {
  const x = rows().find((d) => d.code === hs.sel);
  if (!x) return;
  const lvlTag = (v) => { const c = lvColor(hsLevel(v)); return el("span", { class: "hs-lvl", style: `background:${c};color:${inkOn(c)}` }, fmt(v)); };
  const dist = hs.unit === "district" && hs.data.units.subdistrict.length > 0;
  $("hs-detail").replaceChildren(
    el("h4", {}, title(x)),
    el("table", {},
      el("thead", {}, el("tr", {}, ...(EN ? ["Day", "Max HI °C", "Model range", "P(≥orange)", "Tmax/Tmin", "Rain mm (P)"]
        : ["วัน", "ดัชนีความร้อนสูงสุด °C", "ช่วงของโมเดล", "P(≥ส้ม)", "Tmax/Tmin", "ฝน มม. (P)"]).map((h) => el("th", {}, h)),
        ...(dist ? [el("th", {}, T("แขวงที่ร้อนที่สุด", "Hottest sub-district"))] : []))),
      el("tbody", {}, x.days.map((d) => el("tr", {},
        el("td", {}, d.lead_day === 0 ? day0() : `+${d.lead_day}`),
        el("td", {}, lvlTag(d.hi)),
        el("td", {}, `${fmt(d.hi_lo)}–${fmt(d.hi_hi)}`),
        el("td", {}, d.p_orange == null ? "–" : `${d.p_orange}%`),
        el("td", {}, `${fmt(d.tmax)}/${fmt(d.tmin)}`),
        el("td", {}, `${fmt(d.rain)} (${d.p_rain ?? "–"}%)`),
        ...(dist ? [el("td", {}, d.hot ? subName(d.hot) : "–")] : []))))),
    el("p", { class: "note" }, T("ดัชนีความร้อนสูงสุด = ค่ากลางของโมเดลหลังปรับแก้ · ช่วง = ต่ำสุด–สูงสุดระหว่างโมเดล · " +
      `P(≥ส้ม) = % ของโมเดลที่ดัชนีความร้อนสูงสุดถึง 42 °C · P ฝน = % ของโมเดลที่ฝนรายวัน ≥ ${hs.data.rain_threshold_mm} มม.` +
      (dist ? " · ค่าของเขต = ค่าของแขวงที่ร้อนที่สุดในเขตนั้นในวันนั้น" : ""),
      "Max HI = median of the models after correction · range = lowest–highest across models · " +
      `P(≥orange) = % of models with max HI of 42 °C or more · rain P = % of models with daily rain ≥ ${hs.data.rain_threshold_mm} mm` +
      (dist ? " · district value = the hottest sub-district in that district on that day" : ""))));
}

function renderMethod() {
  const C = hs.latest.calibration || {};
  const cell = (o, k, d = 2) => (o && o[k] != null ? Number(o[k]).toFixed(d) : "–");
  const skill = el("table", {},
    el("thead", {}, el("tr", {}, ...(EN ? ["Lead time", "Temperature MAE / RMSE (°C)", "HI on very hot days MAE / RMSE (°C)", "HI bias (°C)",
      "Orange level POD / FAR", "Brier skill score"] : ["ล่วงหน้า", "อุณหภูมิ MAE / RMSE (°C)", "ดัชนีความร้อนวันร้อนจัด MAE / RMSE (°C)", "ดัชนีความร้อนสูง/ต่ำไป (°C)",
      "ระดับส้ม POD / FAR", "Brier skill score"]).map((h) => el("th", {}, h)))),
    el("tbody", {}, Object.keys(LEADS).map((l) => el("tr", {}, el("td", {}, EN ? LEADS[l] : l),
      el("td", {}, `${cell(C.skill_multimodel?.[l], "temp_MAE")} / ${cell(C.skill_multimodel?.[l], "temp_RMSE")}`),
      el("td", {}, `${cell(C.skill_hi_hotdays?.[l], "MAE")} / ${cell(C.skill_hi_hotdays?.[l], "RMSE")}`),
      el("td", {}, cell(C.skill_hi_hotdays?.[l], "bias")),
      el("td", {}, `${cell(C.alert_orange?.[l], "POD")} / ${cell(C.alert_orange?.[l], "FAR")}`),
      el("td", {}, C.brier_skill?.[l] != null ? Number(C.brier_skill[l]).toFixed(2) : "–")))));
  const nSt = (C.stations || []).length, excl = (hs.latest.models_excluded || []).join(", ") || "–";
  const calDate = C.generated ? new Date(C.generated).toLocaleDateString(LOCALE) : "–";
  $("hs-method").replaceChildren(
    el("p", {}, T("ดัชนีความร้อน (Heat Index; HI) คำนวณทุกชั่วโมงจากอุณหภูมิและความชื้นที่ความสูง 2 เมตร ด้วยสมการของ " +
      "National Weather Service (Rothfusz, 1990) ที่จุดตัวแทนของแต่ละแขวง (180 จุด) แล้วหาค่าสูงสุดของแต่ละวันในแต่ละโมเดล " +
      "จากนั้นปรับแก้ส่วนที่โมเดลทายสูงหรือต่ำเกินเป็นประจำ (bias correction) แยกตามโมเดลและเวลาล่วงหน้า โดยใช้ผลการตรวจย้อนหลังกับสถานีในกรุงเทพฯ " +
      `(${C.period || "–"}; ${nSt} สถานี) แล้วจัดระดับตามเกณฑ์เตือนภัยความร้อนของกรุงเทพมหานคร ` +
      "ซึ่งตรงกับเกณฑ์ของกรมอนามัย (เขียว 27.0–32.9, เหลือง 33.0–41.9, ส้ม 42.0–51.9, แดง ≥ 52.0 °C) " +
      "ระดับเขตใช้ค่าของแขวงที่ร้อนที่สุดในเขตนั้น เพื่อให้คำเตือนครอบคลุมส่วนที่เสี่ยงที่สุดของพื้นที่",
      "The heat index (HI) is calculated every hour from temperature and humidity at 2 m, using the " +
      "National Weather Service equation (Rothfusz, 1990), at a representative point of each sub-district (180 points); the daily maximum is taken for each model. " +
      "It is then corrected for each model's usual over- or under-forecast (bias correction), by model and lead time, using a back-check against Bangkok stations " +
      `(${C.period || "–"}; ${nSt} stations), and classified with Bangkok's heat warning levels, ` +
      "which match the Department of Health's (green 27.0–32.9, yellow 33.0–41.9, orange 42.0–51.9, red ≥ 52.0 °C). " +
      "A district takes the value of its hottest sub-district, so the warning covers the most exposed part of the area")),
    el("p", {}, T("โอกาสที่จะเกินเกณฑ์ = % ของโมเดลที่ทายว่าถึงเกณฑ์ (multi-model ensemble) " +
      "ผลการตรวจย้อนหลังในหน้าร้อนของค่าเฉลี่ยหลายโมเดลอยู่ในตารางด้านล่าง (MAE = คลาดเฉลี่ย; RMSE = ให้น้ำหนักกับครั้งที่คลาดมาก; " +
      "POD = จับเหตุการณ์ได้กี่ %; FAR = เตือนแต่ไม่เกิดกี่ %)",
      "The chance of passing a level = % of models forecasting that level (multi-model ensemble). " +
      "The hot-season back-check of the multi-model mean is in the table below (MAE = average error; RMSE = weights large errors more; " +
      "POD = % of events caught; FAR = % of warnings with no event)")),
    skill,
    el("ul", {},
      el("li", {}, T("โมเดลระดับโลกมีช่องตารางขนาด 9–55 กม. แขวงที่อยู่ในช่องเดียวกันจึงได้ค่าเท่ากัน ระดับแขวงช่วยให้เห็นว่าพื้นที่ใดอยู่ช่องตารางใด " +
        "แต่ไม่ได้ละเอียดกว่าระดับเขตจริง ความต่างระดับชุมชนต้องดูร่วมกับค่าที่วัดได้ในพื้นที่และข้อมูลดาวเทียม",
        "Global models have 9–55 km grid boxes, so sub-districts in the same box get the same value. The sub-district view shows which box an area falls in, " +
        "but is not truly finer than the district view; community-level differences need local measurements and satellite data")),
      el("li", {}, T("แม้ปรับแก้แล้ว พยากรณ์ยังมักให้โอกาสวันร้อนจัดต่ำกว่าจริง และโอกาสที่ล่วงหน้า 7 วันยังเชื่อถือได้น้อย",
        "Even after correction, forecasts still tend to underestimate the chance of very hot days, and chances 7 days ahead are not very reliable")),
      el("li", {}, T(`ไม่รวมโมเดลที่ยังไม่มีผลตรวจย้อนหลัง: ${excl}`, `Models without a back-check yet are excluded: ${excl}`)),
      el("li", {}, T(`ที่มาของค่าปรับแก้: ${C.source || "–"} · อัปเดต ${calDate}`, `Correction source: ${C.source || "–"} · updated ${calDate}`)),
      el("li", {}, T("พยากรณ์นี้มาจากโมเดลคอมพิวเตอร์ ไม่ใช่ประกาศเตือนภัยทางการ", "This forecast comes from computer models and is not an official warning"))));
}

if (TAB === "fc") init(); else addEventListener("load", () => initRisk());
