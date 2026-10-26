// HEAT-SAFE Bangkok — Baseline deck (Thai)
// Build: cd outputs/slides && npm ci && node build_deck.js [out.pptx]   (run_pipeline.py ทำให้อัตโนมัติ)
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./lib/apply_theme.js");

const ROOT = path.resolve(__dirname, "../..");                       // Baseline/
const FIG = path.join(ROOT, "outputs/figures");
const DATA = path.join(ROOT, "data/processed");
const CW = path.join(ROOT, "data/cw");                 // ผลจาก Consolidated Weather (run_pipeline.py ขั้น forecast)
const VERSION = fs.readFileSync(path.join(ROOT, "VERSION"), "utf8").trim();
const BUILD_DATE = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
const OUT = process.argv[2] || path.join(__dirname, "HEAT-SAFE_Bangkok_Baseline.pptx");
const MAP_URL = "https://web.geolibre.app/?url=https://share.geolibre.app/navavit/heat-safe-bangkok-baseline.geolibre.json&layout=viewer";
const REPO_URL = "https://github.com/Navavit/Heat-Safe-BKK";
const CATALOG = path.join(ROOT, "catalog/data_catalog.csv");
const GEE_CAT = "https://developers.google.com/earth-engine/datasets/catalog/";

// อ่าน CSV (รองรับช่องที่มี "..." และ comma) → array of objects
function readCsv(file) {
  const txt = require("fs").readFileSync(file, "utf8").replace(/^﻿/, "");
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const head = rows.shift();
  return rows.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
// ลิงก์ต้นทาง — ตรรกะเดียวกับ src_url() ใน NB00
function srcUrl(ref) {
  if (ref.includes("/arcgis/rest/services/") && !ref.includes("?")) return ref + "?f=pjson";
  if (ref.startsWith("http")) return ref;
  if (/^[A-Za-z]+\/[\w/|.-]+$/.test(ref)) return GEE_CAT + ref.replace(/\|[\w.-]+/g, "").replace(/\//g, "_");
  return "";
}
const SHARE = JSON.parse(require("fs").readFileSync(path.join(FIG, "../geolibre/share_links.json"), "utf8"));
const MAP_VER = SHARE.versionCount;
const MAP_DATE = new Date(SHARE.updatedAt).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
const CAT_ALL = readCsv(CATALOG);
const catN = (pre) => CAT_ALL.filter((r) => r.status.startsWith(pre)).length;
const GL = JSON.parse(fs.readFileSync(path.join(ROOT, "outputs/geolibre/heatsafe-bangkok-baseline.geolibre.json"), "utf8"));
const GL_LAYERS = GL.layers.length, GL_RASTERS = GL.layers.filter((l) => l.type === "image").length;
const USED = readCsv(CATALOG).filter((r) => r.status.startsWith("✅"));

const THEME = {
  name: "HEAT-SAFE Baseline",
  headFontFace: "TH Sarabun New",
  bodyFontFace: "TH Sarabun New",
  colors: {
    dk1: "1B2333", lt1: "FFFFFF", dk2: "3E4A5C", lt2: "F2F4F7",
    accent1: "E4572E", accent2: "2E86AB", accent3: "F2A541",
    accent4: "6A4C93", accent5: "8A94A6", accent6: "2A9D8F",
    hlink: "2E86AB", folHlink: "6A4C93",
  },
};
const HEX = THEME.colors;
const EQ_FONT = "TH Sarabun New";
// สีระดับเตือนภัยความร้อน กทม. (เขียว/เหลือง/ส้ม/แดง)
const BMA = { green: "43A047", yellow: "FDD835", orange: "FB8C00", red: "D32F2F" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in

// TH Sarabun New ตัวเล็กกว่า Tahoma ที่ขนาด pt เดียวกัน → ขยายทุก fontSize ด้วย FS (ตำแหน่ง/กล่องคงเดิม)
const FS = 1.4, FS_TABLE = 1.25;  // ตารางแน่น — ขยายน้อยกว่า เพราะ Sarabun ระยะบรรทัดสูง
const _scaled = new WeakSet();
function scaleFonts(o, f = FS) {
  if (!o || typeof o !== "object" || _scaled.has(o)) return o;
  _scaled.add(o);
  for (const k of Object.keys(o)) {
    if (/fontsize$/i.test(k) && typeof o[k] === "number") o[k] = Math.round(o[k] * f * 2) / 2;
    else if (typeof o[k] === "object") scaleFonts(o[k], f);
  }
  return o;
}
const _defineMaster = pres.defineSlideMaster.bind(pres);
pres.defineSlideMaster = (m) => _defineMaster(scaleFonts(m));
const _addSlide = pres.addSlide.bind(pres);
pres.addSlide = (...a) => {
  const sl = _addSlide(...a);
  for (const fn of ["addText", "addTable", "addChart", "addShape"]) {
    const orig = sl[fn].bind(sl);
    sl[fn] = (...args) => { args.forEach((a) => scaleFonts(a, fn === "addTable" ? FS_TABLE : FS)); return orig(...args); };
  }
  return sl;
};
pres.title = "HEAT-SAFE Bangkok — Baseline";
pres.author = "ทีมวิจัย HEAT-SAFE Bangkok";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const W = 13.333, M = 0.6;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.0, w: 6.6, h: 1.4, fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.55, w: 6.6, h: 1.5, fontSize: 22, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION_DARK",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.6, w: 9.5, h: 1.2, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.95, w: 9.5, h: 1.2, fontSize: 18, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.background2, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: W - 2 * M, h: 0.8, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "HEAT-SAFE Bangkok · Baseline", options: { x: M, y: 6.95, w: 5, h: 0.35, fontSize: 11, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.accent5, align: "right" },
});

pres.defineSlideMaster({
  title: "CLOSING_DARK",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: W - 2 * M, h: 0.8, fontSize: 30, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.background2, align: "right" },
});

// ---------- helpers ----------
let n = 0;
const name = (s) => `${s}-${++n}`;

// อัตราส่วนภาพจริงจาก header PNG (รูปจาก notebook เปลี่ยนขนาดได้ ไม่ต้องแก้ตัวเลขในสไลด์)
function pngRatio(file) {
  const b = require("fs").readFileSync(file);
  return b.readUInt32BE(16) / b.readUInt32BE(20);
}

function fitImage(slide, file, ratio, x, y, w, h, alt) {
  if (file.endsWith(".png")) ratio = pngRatio(file);
  let iw = w, ih = w / ratio;
  if (ih > h) { ih = h; iw = h * ratio; }
  slide.addImage({ path: file, x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, altText: alt, objectName: name("img") });
}

// วางแผนที่แยกช่อง (outputs/figures/panels/{base}_{i}.png จาก viz.save) เป็นตาราง cols คอลัมน์
function panelGrid(slide, base, n, cols, x, y, w, h, alt, gap = 0.12) {
  const rows = Math.ceil(n / cols), cw = (w - gap * (cols - 1)) / cols, ch = (h - gap * (rows - 1)) / rows;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    fitImage(slide, path.join(FIG, "panels", `${base}_${i + 1}.png`), 1, x + c * (cw + gap), y + r * (ch + gap), cw, ch, `${alt} (${i + 1}/${n})`);
  }
}

function card(slide, x, y, w, h, fill) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill || C.background2 }, line: { color: fill || C.background2 }, objectName: name("card") });
}

function stat(slide, x, y, w, h, value, label, color, fill) {
  card(slide, x, y, w, h, fill);
  slide.addText(value, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.75, fontSize: 32, bold: true, color: color || C.accent1, margin: 0, isTextBox: true, valign: "middle", objectName: name("statv") });
  slide.addText(label, { x: x + 0.25, y: y + 0.95, w: w - 0.5, h: h - 1.1, fontSize: 13, color: C.text2, margin: 0, isTextBox: true, valign: "top", objectName: name("statl") });
}

// compact card for narrow side columns: smaller value, two label lines
function statC(slide, x, y, w, h, value, label, color) {
  card(slide, x, y, w, h);
  slide.addText(value, { x: x + 0.2, y: y + 0.1, w: w - 0.4, h: 0.5, fontSize: 24, bold: true, color: color || C.accent1, margin: 0, isTextBox: true, valign: "middle", objectName: name("statcv") });
  slide.addText(label, { x: x + 0.2, y: y + 0.62, w: w - 0.4, h: h - 0.7, fontSize: 11, color: C.text2, margin: 0, isTextBox: true, valign: "top", objectName: name("statcl") });
}

function source(slide, text) {
  slide.addText(text, { x: M, y: 6.5, w: W - 2 * M - 0.8, h: 0.4, fontSize: 11, color: C.accent5, margin: 0, isTextBox: true, valign: "bottom", objectName: name("src") });
}

function content(title, section) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  return s;
}

function sectionSlide(title, desc, section) {
  pres.addSection({ title: section });
  const s = pres.addSlide({ masterName: "SECTION_DARK", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  s.addText(desc, { placeholder: "body" });
  return s;
}

// equation table: rows = [indicator, equationRuns(or string), inputs]
function eqTable(slide, rows, y, colW, fontSize, heads) {
  const fs = fontSize || 14;
  const head = (heads || ["ตัวชี้วัด", "สมการ / วิธีคำนวณ", "ข้อมูลที่ใช้ (แหล่ง)"]).map((t) => ({
    text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 }, fontSize: fs },
  }));
  const body = rows.map((r, i) => [
    { text: r[0], options: { bold: true, color: HEX.dk1, fontSize: fs, fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 } } },
    { text: r[1], options: { fontFace: EQ_FONT, color: HEX.dk1, fontSize: fs, fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 } } },
    { text: r[2], options: { color: HEX.dk2, fontSize: fs - 1, fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 } } },
  ]);
  slide.addTable([head, ...body], {
    x: M, y, w: W - 2 * M, colW: colW || [2.6, 5.6, 3.933], border: { type: "solid", pt: 0.5, color: "D5DAE1" },
    valign: "middle", margin: [0.05, 0.1, 0.05, 0.1], objectName: name("eqtable"),
  });
}

// =====================================================================
// 0. Cover
// =====================================================================
pres.addSection({ title: "บทนำ" });
let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "บทนำ" });
s.addText("HEAT-SAFE Bangkok", { placeholder: "title" });
s.addText("ข้อมูลตั้งต้น (Baseline) ความเสี่ยงต่อสุขภาพจากความร้อน กรุงเทพมหานคร", { placeholder: "body" });
s.addText(`โครงการวิจัย วช. ปีงบประมาณ 2570 · รหัส 4895180\nเวอร์ชัน ${VERSION} · ข้อมูล ณ ${BUILD_DATE}`, {
  x: M, y: 5.4, w: 6.6, h: 0.9, fontSize: 14, color: C.accent5, margin: 0, isTextBox: true, objectName: name("meta") });
fitImage(s, path.join(FIG, "nb06_lst_raster_transparent.png"), 1, 7.4, 0.9, 5.4, 5.6, "แผนที่อุณหภูมิพื้นผิวกลางวันฤดูร้อน กรุงเทพมหานคร จาก Landsat");
s.addText("อุณหภูมิพื้นผิวกลางวัน ฤดูร้อน 2022–2026 (Landsat 30 ม.)", {
  x: 7.4, y: 6.55, w: 5.4, h: 0.35, fontSize: 11, color: C.accent5, align: "center", margin: 0, isTextBox: true, objectName: name("cap") });
s.addNotes("แนะนำชุดข้อมูล baseline ของโครงการ HEAT-SAFE Bangkok ซึ่งรวบรวมจากข้อมูลเปิดของไทยและ Google Earth Engine ย้อนหลังไม่เกิน 10 ปี ขอบเขต กทม. ภาพด้านขวาคืออุณหภูมิพื้นผิวกลางวันฤดูร้อนจาก Landsat");

// =====================================================================
// 1. Executive summary
// =====================================================================
s = content("สรุปสาระสำคัญ", "บทนำ");
const ew = (W - 2 * M - 0.3) / 2, eh = 2.25;
stat(s, M, 1.4, ew, eh, "17.0% → 24.7%", "สัดส่วนผู้สูงอายุ 60 ปีขึ้นไป ปี 2559 → 2568 (1.31 ล้านคน) — กทม. เข้าสู่สังคมสูงอายุเร็วกว่าที่การเตือนภัยทั่วไปรองรับ");
stat(s, M + ew + 0.3, 1.4, ew, eh, "52 วัน / ฤดูร้อน", "อยู่ในระดับสีส้ม “อันตราย” ขึ้นไป (Heat Index ≥ 42 °C ตามเกณฑ์เตือนภัย กทม./กรมอนามัย) สถานีกรุงเทพมหานคร มี.ค.–พ.ค. 2016–2025 · ร้อนสุด 13–16 น.");
stat(s, M, 1.4 + eh + 0.3, ew, eh, "36%", "ของชุมชนมีห้อง/จุดหลบร้อนในระยะ 500 ม. · ความจุรวมเพียง 9.7 ที่ต่อผู้สูงอายุ 1,000 คน — การเยี่ยมบ้านและเตือนรายบุคคลจึงจำเป็น", C.accent2);
stat(s, M + ew + 0.3, 1.4 + eh + 0.3, ew, eh, "15%", "ของผู้สูงอายุอาศัยในพื้นที่ที่ร้อนที่สุด 10% ของเมือง (LST ≥ P90) — HVI ฉบับร่างชี้ บางซื่อ บางกอกน้อย ดุสิต สายไหม บางพลัด", C.accent4);
source(s, "ที่มา: NB02, NB04, NB05, NB06, NB07 · วิธีคำนวณดูส่วน “วิธีคำนวณ”");
s.addNotes("สี่ประเด็นหลัก: (1) ผู้สูงอายุเพิ่มเร็ว (2) ฤดูร้อนมี Heat Index ระดับอันตรายเกินครึ่งฤดู (3) ที่หลบร้อนไม่พอและเข้าถึงยาก (4) ผู้สูงอายุจำนวนมากอยู่ในพื้นที่ร้อนจัด และ HVI ชี้เขตเป้าหมายเบื้องต้น");

// =====================================================================
// 2. Scope & framework
// =====================================================================
s = content("ขอบเขตและกรอบแนวคิด", "บทนำ");
const sw = 2.55, sh = 1.75;
[["50", "เขต"], ["180", "แขวง"], ["2,017", "ชุมชนจดทะเบียน (+331 ไม่จดทะเบียน)"], ["10 ปี", "2016–2026 (พ.ศ. 2559–2569)"]].forEach((v, i) => {
  const x = M + (i % 2) * (sw + 0.25), y = 1.45 + Math.floor(i / 2) * (sh + 0.25);
  stat(s, x, y, sw, sh, v[0], v[1], C.text1);
});
const fx = M + 2 * sw + 0.25 + 0.6, fw = W - M - fx;
s.addText("กรอบ IPCC: ความเสี่ยง = ภัย × การสัมผัส × ความไว ÷ ศักยภาพการปรับตัว", {
  x: fx, y: 1.45, w: fw, h: 0.5, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: name("fw") });
[["ภัย / การสัมผัส", "Heat Index สถานี, LST กลางวัน/คืน, สิ่งปลูกสร้าง, NDVI, ผู้สูงอายุในพิกเซลร้อน", C.accent1],
 ["ความไว", "ผู้สูงอายุ 60+/80+, เด็กเล็ก, ติดบ้าน/ติดเตียง, คนพิการ, เสี่ยงความดัน, ชุมชนแออัด", C.accent4],
 ["ศักยภาพการปรับตัว", "ที่หลบร้อน (ระยะ/ความจุ), อสส., ระยะถึง ศบส., พื้นที่สีเขียว", C.accent2],
].forEach((r, i) => {
  const y = 2.1 + i * 1.25;
  card(s, fx, y, fw, 1.1);
  s.addShape(pres.shapes.OVAL, { x: fx + 0.2, y: y + 0.3, w: 0.5, h: 0.5, fill: { color: r[2] }, line: { color: r[2] }, objectName: name("dot") });
  s.addText([{ text: r[0], options: { bold: true, breakLine: true, color: C.text1 } }, { text: r[1], options: { color: C.text2 } }], {
    x: fx + 0.9, y: y + 0.08, w: fw - 1.1, h: 0.95, fontSize: 14, margin: 0, isTextBox: true, valign: "middle", objectName: name("fwt") });
});
s.addText("→ รวมเป็นดัชนีความเปราะบางต่อความร้อน (HVI) ระดับเขต และคะแนนชุมชนสำหรับคัดเลือก 12 ชุมชนศึกษา", {
  x: fx, y: 5.95, w: fw, h: 0.5, fontSize: 14, italic: true, color: C.accent1, margin: 0, isTextBox: true, objectName: name("fwo") });
source(s, "ขอบเขต: ขอบเขตปกครอง กทม. 2560 (สำนักการวางผังและพัฒนาเมือง) · ชุมชน: สำนักพัฒนาสังคม / GIS กทม.");
s.addNotes("ขอบเขตคือ กทม. ทั้ง 50 เขต 180 แขวง และชุมชนทั้งหมด ตัวชี้วัดจัดตามกรอบ IPCC: ภัย/การสัมผัส ความไว และศักยภาพการปรับตัว แล้วรวมเป็น HVI ระดับเขต");

// =====================================================================
// 3. Data sources (native chart)
// =====================================================================
s = content(`แหล่งข้อมูล: ${CAT_ALL.length} รายการ ใช้แล้ว ${catN("✅")}`, "บทนำ");
s.addChart(pres.charts.BAR, [{ name: "ชุดข้อมูล", labels: ["ใช้แล้ว", "เปิดแต่ยังไม่ใช้", "ต้องขอจากหน่วยงาน", "ดาวน์โหลดเอง", "ไม่มีข้อมูลเปิด"], values: [catN("✅"), catN("🟡"), catN("📨"), catN("📥"), catN("❌")] }], {
  x: M, y: 1.4, w: 5.6, h: 4.9, barDir: "bar", chartColors: [HEX.accent2], showValue: true, dataLabelPosition: "outEnd",
  dataLabelFontSize: 14, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 14, catAxisLabelColor: HEX.dk2, catAxisLabelFontFace: "+mn-lt", catAxisOrientation: "maxMin",
  valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false,
  showTitle: true, title: "สถานะชุดข้อมูลใน catalog", titleFontSize: 16, titleColor: HEX.dk1, titleFontFace: "+mn-lt", objectName: name("chart"),
});
const srcRows = [
  ["กรมการปกครอง", "ประชากรรายอายุ 0–100+ × เพศ รายเขต/แขวง 2559–2568"],
  ["data.bangkok.go.th / GIS กทม.", "ขอบเขต ชุมชน ติดบ้าน/ติดเตียง คนพิการ อสส. ที่หลบร้อน ศบส. รพ."],
  ["NOAA ISD + GSOD (จาก TMD)", "อุณหภูมิ/ความชื้นรายชั่วโมง + Tmax/Tmin รายวัน 9 สถานี"],
  ["Iowa Mesonet (METAR)", "ดอนเมือง/สุวรรณภูมิ รายชั่วโมงถึงปัจจุบัน (ฤดูร้อน 2026)"],
  ["Air4Thai (คพ. + กทม.)", "Temp/RH/PM2.5 รายชั่วโมง 70 สถานี (~2 เดือนล่าสุด สะสมต่อ)"],
  ["Google Earth Engine", "Landsat, MODIS, ERA5-Land, Dynamic World, Open Buildings, WorldPop"],
];
srcRows.forEach((r, i) => {
  const y = 1.45 + i * 0.82;
  s.addText([{ text: r[0], options: { bold: true, color: C.text1, breakLine: true } }, { text: r[1], options: { color: C.text2 } }], {
    x: 6.7, y, w: W - M - 6.7, h: 0.75, fontSize: 14, margin: 0, isTextBox: true, valign: "top", objectName: name("srcrow") });
});
source(s, "รายการทั้งหมดพร้อมลิงก์: catalog/DATA_CATALOG.md · catalog/data_catalog.xlsx ใน repo Heat-Safe-BKK");
s.addNotes(`รวบรวม ${CAT_ALL.length} แหล่ง ใช้แล้ว ${catN("✅")} แหล่ง (รวม 1 แหล่งที่ใช้เฉพาะยอดรวมเพื่อปกป้องข้อมูลส่วนบุคคล และเกณฑ์แจ้งเตือนภัยความร้อนของ กทม.) อีก ${catN("📨")} แหล่งต้องทำหนังสือขอ รวมจุดเสี่ยงความร้อน 379 จุดของ กทม. รายละเอียดทุกแหล่งอยู่ใน catalog`);

// =====================================================================
// DATA FLOW
// =====================================================================
s = content("การไหลของข้อมูล: จากแหล่งข้อมูลสู่ผลลัพธ์", "บทนำ");
const FL = { src: "F2F4F7", nb: "DCEBF3", mg: "FBE3D9", out: "E9E3F3", line: "8A94A6" };
const colSrc = { x: M, w: 3.3 }, colNb = { x: 4.25, w: 2.6 }, colMg = { x: 7.55, w: 2.4 }, colOut = { x: 10.55, w: W - M - 10.55 };
const row0 = 1.8, rstep = 0.78, rh = 0.62;
[["แหล่งข้อมูล", colSrc], ["เตรียมข้อมูล (notebook)", colNb], ["รวม · วิเคราะห์ · เผยแพร่", colMg], ["ผลลัพธ์", colOut]].forEach((h) => {
  s.addText(h[0], { x: h[1].x, y: 1.3, w: h[1].w, h: 0.4, fontSize: 14, bold: true, color: C.text1, margin: 0, isTextBox: true, valign: "middle", objectName: name("flh") });
});
function box(x, y, w, h, fill, title, sub) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: name("flbox") });
  const runs = [{ text: title, options: { bold: true, color: C.text1, breakLine: !!sub } }];
  if (Array.isArray(sub)) {  // [[label, url], ...] → ลิงก์คลิกได้ คั่นด้วย ·
    sub.forEach((l, k) => {
      if (k) runs.push({ text: " · ", options: { color: C.text2 } });
      runs.push({ text: l[0], options: { color: C.accent2, fontSize: 10.5, hyperlink: { url: l[1], tooltip: l[1] } } });
    });
  } else if (sub) runs.push({ text: sub, options: { color: C.text2 } });
  s.addText(runs, { x: x + 0.1, y, w: w - 0.2, h, fontSize: 12, margin: 0, isTextBox: true, valign: "middle", objectName: name("flt") });
}
function arrow(x1, y1, x2, y2) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipV: y2 < y1, line: { color: FL.line, width: 1.25, endArrowType: "triangle" }, objectName: name("arrow") });
}
function seg(x1, y1, x2, y2) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    line: { color: FL.line, width: 1.25 }, objectName: name("seg") });
}
const GIS = "https://cpudgiportal.bangkok.go.th/portal/home/", DBKK = "https://data.bangkok.go.th/";
const BMA_HEAT = USED.find((r) => r.id === "D01").ref;
const flowRows = [
  ["ขอบเขต · พื้นที่ ศบส. · ชุมชน", [["GIS กทม.", GIS], ["data.bangkok", DBKK + "dataset/chumchon"]], "NB01 ขอบเขต + รหัสร่วม", "dcode / scode"],
  ["ประชากรรายอายุ × เพศ 2559–2568", [["กรมการปกครอง", "https://stat.bora.dopa.go.th/new_stat/webPage/statByAgeMonth.php"]], "NB02 ประชากรรายอายุ", "ตัวหารของทุกอัตรา"],
  ["ติดบ้าน/ติดเตียง · คนพิการ · อสส.", [["data.bangkok", DBKK], ["GIS กทม.", GIS]], "NB03 กลุ่มเปราะบาง", "อัตราต่อประชากร"],
  ["ห้อง/จุดหลบร้อน · ศบส. · รพ. · ตู้น้ำ", [["GIS กทม.", GIS], ["data.bangkok", DBKK]], "NB04 ที่หลบร้อน/การเข้าถึง", "ระยะจากชุมชน"],
  ["สถานีอากาศ + เกณฑ์เตือนภัย กทม.", [["GSOD", "https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/"],
    ["ISD", "https://www.ncei.noaa.gov/products/land-based-station/integrated-surface-database"],
    ["METAR", "https://mesonet.agron.iastate.edu/request/download.phtml?network=TH__ASOS"],
    ["Air4Thai", "http://air4thai.com/webV3/"], ["เกณฑ์", BMA_HEAT]], "NB05 สถานี + Heat Index", "ระดับสีรายชั่วโมง/วัน · ลม"],
  ["ดาวเทียม · ประชากรกริด (GEE)", [["Landsat", GEE_CAT + "LANDSAT_LC09_C02_T1_L2"], ["MODIS", GEE_CAT + "MODIS_061_MYD11A1"],
    ["ERA5", GEE_CAT + "ECMWF_ERA5_HOURLY"], ["DW", GEE_CAT + "GOOGLE_DYNAMICWORLD_V1"],
    ["อาคาร", GEE_CAT + "GOOGLE_Research_open-buildings-temporal_v1"], ["WorldPop", GEE_CAT + "WorldPop_GP_100m_pop_age_sex"]], "NB06 ดาวเทียม (GEE)", "LST · NDVI · การระบายอากาศ"],
];
const busX = 7.2;
flowRows.forEach((r, i) => {
  const y = row0 + i * rstep, cy = y + rh / 2;
  box(colSrc.x, y, colSrc.w, rh, FL.src, r[0], r[1]);
  arrow(colSrc.x + colSrc.w, cy, colNb.x, cy);
  box(colNb.x, y, colNb.w, rh, FL.nb, r[2], r[3]);
  seg(colNb.x + colNb.w, cy, busX, cy);
});
seg(busX, row0 + rh / 2, busX, row0 + 5 * rstep + rh / 2);
const mg = [["NB07 Baseline + HVI", "ดัชนี 3 มิติ · ชุมชนผู้สมัคร", 2.0], ["NB08 แผนที่ GeoLibre", `${GL_LAYERS} ชั้น + legend`, 3.4], ["NB00 Catalog + ตารางสรุป", `${CAT_ALL.length} แหล่ง · อัปเดต README`, 4.8]];
const outs = ["ตาราง baseline 50 เขต\nHVI · ชุมชนผู้สมัคร", "แผนที่ออนไลน์ (unlisted)\nลิงก์เดิม อัปเดตเป็นเวอร์ชัน", "Catalog + ตารางสรุป\nบน GitHub และ Excel"];
mg.forEach((m, i) => {
  const y = m[2], cy = y + 0.36;
  arrow(busX, cy, colMg.x, cy);
  box(colMg.x, y, colMg.w, 0.72, FL.mg, m[0], m[1]);
  arrow(colMg.x + colMg.w, cy, colOut.x, cy);
  const t = outs[i].split("\n");
  box(colOut.x, y, colOut.w, 0.72, FL.out, t[0], t[1]);
});
arrow(colMg.x + colMg.w / 2, 2.72, colMg.x + colMg.w / 2, 3.4);
box(colMg.x, 5.85, W - M - colMg.x, 0.55, FL.out, "GitHub: Navavit/Heat-Safe-BKK (private)", "notebook · ข้อมูลที่ประมวลผลแล้ว · รูป · แผนที่ · สไลด์ .pptx");
arrow(colOut.x + colOut.w / 2, 5.52, colOut.x + colOut.w / 2, 5.85);
source(s, "ข้อความสีฟ้าขีดเส้นใต้ = ลิงก์เว็บต้นทาง (รายชุดในหน้าถัดไป) · ลูกศรตามไฟล์ที่แต่ละ notebook อ่านจริง · NB01 ให้รหัสเขต/แขวงแก่ทุก NB · NB06 ใช้ข้อมูลสถานีจาก NB05 เทียบ ERA5 · ข้อมูลส่วนบุคคลไม่ออกจาก server ของ กทม.");
s.addNotes("แหล่งข้อมูลแต่ละกลุ่มเข้า notebook เตรียมข้อมูลของตัวเอง (NB01–NB06) ทุกตัวใช้รหัสเขต/แขวงจาก NB01 และอัตราต่อประชากรใช้ตัวหารจาก NB02 จากนั้น NB07 รวมเป็นตาราง baseline และ HVI, NB08 สร้างแผนที่ออนไลน์, NB00 ทำ catalog และตารางสรุป ทุกอย่างเก็บใน GitHub แบบ private");

// =====================================================================
// SYSTEM SEQUENCE (run_pipeline.py)
// =====================================================================
s = content(`ลำดับการทำงานของระบบ (v${VERSION}): คำสั่งเดียวจนออกเวอร์ชัน`, "บทนำ");
{
  const st = [
    ["1", "collect", "NB01–NB05", "ดึงข้อมูลต้นทาง\n+ เตรียมข้อมูล", "F2F4F7"],
    ["2", "gee", "NB06", "ดาวเทียม · ERA5\n· การระบายอากาศ", "F2F4F7"],
    ["3", "baseline", "NB07", "ตาราง 50 เขต\n+ HVI", "DCEBF3"],
    ["4", "map", "NB08", "GeoLibre\nเวอร์ชันใหม่", "DCEBF3"],
    ["5", "catalog", "NB00", "catalog · README\n· Excel", "DCEBF3"],
    ["6", "slides", "build_deck.js", "สไลด์ .pptx", "FBE3D9"],
    ["7", "check", "—", "ลบ widget\nตรวจความลับ", "FBE3D9"],
    ["8", "release", "git · gh", "VERSION · tag\n· GitHub release", "E9E3F3"],
  ];
  const n = st.length, gap = 0.12, bw = (W - 2 * M - gap * (n - 1)) / n, y0 = 1.45, bh = 2.25;
  st.forEach((v, i) => {
    const x = M + i * (bw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y0, w: bw, h: bh, rectRadius: 0.08, fill: { color: v[4] }, line: { color: v[4] }, objectName: name("stg") });
    s.addShape(pres.shapes.OVAL, { x: x + bw / 2 - 0.22, y: y0 + 0.15, w: 0.44, h: 0.44, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: name("stgn") });
    s.addText(v[0], { x: x + bw / 2 - 0.22, y: y0 + 0.15, w: 0.44, h: 0.44, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: name("stgnt") });
    s.addText([{ text: v[1], options: { bold: true, color: C.text1, breakLine: true } }, { text: v[2], options: { color: C.accent2, breakLine: true } },
      { text: v[3], options: { color: C.text2 } }], { x: x + 0.05, y: y0 + 0.65, w: bw - 0.1, h: bh - 0.75, fontSize: 11, align: "center", valign: "top", margin: 0, isTextBox: true, objectName: name("stgt") });
    if (i < n - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw - 0.02, y: y0 + bh / 2 - 0.1, w: gap + 0.04, h: 0.2, fill: { color: "8A94A6" }, line: { color: "8A94A6" }, objectName: name("stga") });
  });
  const cmds = [
    ["ทุกเดือน", "python run_pipeline.py", "อัปเดตข้อมูลทั้งหมด (Air4Thai เก็บย้อนหลังแค่ ~2 เดือน) · แผนที่ขึ้นเวอร์ชันใหม่ลิงก์เดิม"],
    ["ออกเวอร์ชัน", "python run_pipeline.py --version X.Y.Z", "เขียน CHANGELOG ก่อน → commit + tag vX.Y.Z → push → GitHub release แนบสไลด์"],
    ["บางส่วน", "--from baseline · --only slides · --no-publish", "เริ่มกลางทาง / ทำขั้นเดียว / ไม่อัปโหลดแผนที่"],
  ];
  cmds.forEach((c, i) => {
    const y = 4.0 + i * 0.68;
    s.addText(c[0], { x: M, y, w: 1.6, h: 0.55, fontSize: 13, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: name("cmdk") });
    s.addShape(pres.shapes.RECTANGLE, { x: M + 1.7, y: y + 0.05, w: 4.6, h: 0.45, fill: { color: "1B2333" }, line: { color: "1B2333" }, objectName: name("cmdbg") });
    s.addText(c[1], { x: M + 1.8, y: y + 0.05, w: 4.4, h: 0.45, fontSize: 8, fontFace: "Courier New", color: "FFFFFF", valign: "middle", margin: 0, isTextBox: true, objectName: name("cmd") });
    s.addText(c[2], { x: M + 6.5, y, w: W - 2 * M - 6.5, h: 0.55, fontSize: 12, color: C.text2, valign: "middle", margin: 0, isTextBox: true, objectName: name("cmdd") });
  });
}
source(s, "เลขเวอร์ชัน X.Y.Z: X = เพิ่มมิติการวิเคราะห์ · Y = เพิ่มชุดข้อมูล/ตัวชี้วัด · Z = อัปเดตข้อมูลตามรอบ — เลขเดียวกันบนหน้าปกสไลด์ แผนที่ GeoLibre และ tag บน GitHub");
s.addNotes("ทั้งระบบรันด้วย run_pipeline.py ตามลำดับ 8 ขั้น ขั้นที่ 1–5 คือ notebook ขั้น 6 สร้างสไลด์จากผลล่าสุด ขั้น 7 ตรวจไม่ให้รหัสลับหลุด และขั้น 8 ออกเวอร์ชันบน GitHub เมื่อระบุเลขเวอร์ชัน");

// =====================================================================
// SOURCE LINKS (จาก catalog — ใช้แล้วทุกชุด แยกตาม notebook)
// =====================================================================
s = content(`ลิงก์แหล่งข้อมูลต้นทาง: ${USED.length} ชุดที่ใช้ แยกตาม notebook`, "บทนำ");
{
  const byNb = {};
  USED.forEach((r) => (byNb[r.notebook] = byNb[r.notebook] || []).push(r));
  const cols = [["NB01", "NB02", "NB04"], ["NB03"], ["NB05", "NB06"]];
  const cws = [3.3, 3.6, W - 2 * M - 0.4 - 6.9];  // คอลัมน์ NB05 กว้างสุด (ชื่อยาว)
  cols.forEach((nbs, ci) => {
    const cw = cws[ci], cx = M + cws.slice(0, ci).reduce((p, v) => p + v + 0.2, 0);
    const runs = [];
    nbs.forEach((nb, ni) => {
      runs.push({ text: nb, options: { bold: true, color: C.text1, breakLine: true, paraSpaceBefore: ni ? 8 : 0 } });
      (byNb[nb] || []).forEach((r) => {
        const u = srcUrl(r.ref);
        runs.push({ text: r.dataset, options: Object.assign({ color: u ? C.accent2 : C.text1, breakLine: true },
          u ? { hyperlink: { url: u, tooltip: r.provider } } : {}) });
      });
    });
    s.addText(runs, { x: cx, y: 1.35, w: cw, h: 5.05, fontSize: 10, margin: 0, isTextBox: true, valign: "top", objectName: name("links") });
  });
}
source(s, "คลิกชื่อชุดข้อมูลเพื่อเปิดเว็บต้นทาง · ชั้นข้อมูล GIS กทม. ลิงก์ไปที่ metadata (?f=pjson) เพราะหน้า HTML ของ server ปิดอยู่ · GEE ลิงก์ไปหน้า Data Catalog · รายละเอียดเต็ม: catalog/DATA_CATALOG.md");
s.addNotes("ทุกชุดข้อมูลที่ใช้ในการทำ baseline คลิกไปที่แหล่งต้นทางได้ รายการนี้อ่านจาก catalog/data_catalog.csv ตอนสร้างสไลด์ จึงตรงกับ catalog และ README เสมอ");

// =====================================================================
// FEATURES (ตัวแปรของแต่ละ notebook — นับจาก catalog/data_features.csv)
// =====================================================================
{
  const FEAT = readCsv(path.join(ROOT, "catalog/data_features.csv")).filter((r) => !r.file.includes(".gpkg ["));   // ไม่นับชั้น gpkg ที่ซ้ำกับ csv
  const nbStat = (nb) => { const f = FEAT.filter((r) => r.notebook === nb); return `${new Set(f.map((r) => r.file)).size} ไฟล์ · ${f.length} ตัวแปร`; };
  s = content(`ตัวแปร (features) ที่ได้: ${FEAT.length.toLocaleString("en-US")} ตัวแปรใน ${new Set(FEAT.map((r) => r.file)).size} ไฟล์`, "บทนำ");
  eqTable(s, [
    ["NB01 ขอบเขต", "รหัส/ชื่อเขต แขวง (ไทย/อังกฤษ) · พื้นที่ · ขอบเขต ศบส. · ชุมชน: ชื่อ ประเภท พิกัด", nbStat("NB01")],
    ["NB02 ประชากร", "ชาย/หญิง รายอายุ 0–100+ ปี 2559–2568 · % 0–4, 0–14, 60+, 70+, 80+ · ดัชนีผู้สูงอายุ · อัตราพึ่งพิง", nbStat("NB02")],
    ["NB03 กลุ่มเปราะบาง", "ติดบ้าน/ติดเตียง/ติดสังคม · คนพิการแยกประเภท · เบี้ยยังชีพ · คัดกรอง NCD · อสส. · ชุมชนแออัด · หาบเร่ · heat stroke", nbStat("NB03")],
    ["NB04 การเข้าถึง", "ระยะชุมชน → ที่หลบร้อน ศบส. รพ. ตู้น้ำ สวน · ความจุที่หลบร้อน · % ชุมชนเข้าถึง 300/500/1,000 ม. · พื้นที่สีเขียว", nbStat("NB04")],
    ["NB05 สถานี + ลม", "อุณหภูมิ ความชื้น จุดน้ำค้าง Heat Index ระดับสี PM2.5 ลม (ความเร็ว/ทิศ) รายชั่วโมง → รายวัน → ฤดูร้อน · แนวโน้ม · คลื่นความร้อน", nbStat("NB05")],
    ["NB06 GEE", "LST กลางวัน/คืน · NDVI · สิ่งปลูกสร้าง/ต้นไม้ · ความสูงอาคาร λp λf z0 · ผู้สูงอายุในพิกเซลร้อน · ERA5 HI · VI การระบายอากาศ", nbStat("NB06")],
    ["NB07 Baseline + HVI", "ตาราง 50 เขต (รวมทุกตัวชี้วัด) · คะแนน 3 มิติ · HVI · อันดับ · เสถียรภาพ · ชุมชนผู้สมัคร · HVI ทางเลือก + λf", nbStat("NB07")],
  ], 1.35, [2.6, 7.0, 2.533], 13, ["ขั้น / notebook", "ตัวแปรหลักที่ได้", "ไฟล์ผลลัพธ์"]);
  source(s, "รายละเอียดทุกตัวแปร (คำอธิบาย หน่วย ชนิด % มีค่า ช่วงค่า): catalog/DATA_FEATURES.md · ตัวแปรที่ดึงจากแหล่งต้นทาง: คอลัมน์ ตัวแปรที่ใช้ ใน DATA_CATALOG.md");
  s.addNotes("สรุปว่าแต่ละขั้นของ pipeline ได้ตัวแปรอะไร จำนวนนับจากพจนานุกรมตัวแปรที่ NB00 สร้างอัตโนมัติ ไม่รวมชั้น GeoPackage ที่ซ้ำกับไฟล์ CSV");
}

// =====================================================================
// METHODS
// =====================================================================
sectionSlide("วิธีคำนวณ", "สมการของตัวชี้วัดทุกตัว ข้อมูลที่ใช้ และแหล่งที่มา — ใช้อ้างอิงกับสไลด์ผลลัพธ์", "วิธีคำนวณ");

s = content("วิธีคำนวณ ① ประชากรและอัตราต่อประชากร", "วิธีคำนวณ");
eqTable(s, [
  ["% ผู้สูงอายุ 60+", "P60+ ÷ Pระบุอายุ × 100", "ประชากรรายอายุ ธ.ค. ทุกปี (กรมการปกครอง) — ไม่นับกลุ่มไม่ระบุอายุ"],
  ["% 80+ / % เด็ก 0–4", "P80+ ÷ Pระบุอายุ × 100 ;  P0–4 ÷ Pระบุอายุ × 100", "กรมการปกครอง"],
  ["ดัชนีผู้สูงอายุ", "P60+ ÷ P0–14 × 100", "กรมการปกครอง"],
  ["อัตราพึ่งพิงวัยสูงอายุ", "P60+ ÷ P15–59 × 100", "กรมการปกครอง"],
  ["ติดบ้าน+ติดเตียง ต่อผู้สูงอายุ", "(ติดบ้าน + ติดเตียง) ÷ P60+ × 1,000", "รายงาน ศบส. มิ.ย. 2569 (กองการพยาบาลสาธารณสุข) ÷ ประชากร 2568"],
  ["คนพิการ ต่อประชากร", "คนพิการมีบัตร ÷ Pระบุอายุ × 1,000", "สำนักพัฒนาสังคม ปีงบ 2568"],
  ["อสส. ต่อผู้สูงอายุ", "จำนวน อสส. ÷ P60+ × 1,000", "กองสร้างเสริมสุขภาพ 2569"],
  ["% ประชากรชุมชนแออัด", "ประชากรชุมชนแออัด ÷ Pระบุอายุ × 100", "สำนักพัฒนาสังคม ปีงบ 2567 (ตัวเศษ–ตัวส่วนต่างแหล่ง)"],
  ["% เสี่ยงความดัน", "ผู้เสี่ยงความดัน ÷ ผู้ถูกคัดกรอง × 100", "ผลคัดกรองสำนักการแพทย์ 2567 (ไม่ใช่ความชุก)"],
], 1.35, [2.9, 4.9, 4.333], 15);
source(s, "ตัวหาร P = ประชากรตามทะเบียนบ้านระดับเขต ปี 2568 (NB02) · ชื่อเขตทุกแหล่งแปลงเป็นรหัสเขต 4 หลักก่อนรวมตาราง (NB01)");
s.addNotes("อัตราทั้งหมดใช้ประชากรตามทะเบียนปี 2568 เป็นตัวหาร ข้อควรระวัง: ประชากรตามทะเบียนไม่รวมประชากรแฝง และสัดส่วนชุมชนแออัดใช้ตัวเศษตัวส่วนต่างแหล่ง");

s = content("วิธีคำนวณ ② ภัยความร้อนจากสถานีตรวจอากาศ", "วิธีคำนวณ");
eqTable(s, [
  ["ความชื้นสัมพัทธ์ (Magnus)", "RH = 100 · e^(17.625·Td/(243.04+Td)) ÷ e^(17.625·T/(243.04+T))", "T, Td รายชั่วโมง (NOAA ISD, METAR) — Air4Thai วัด RH โดยตรง"],
  ["Heat Index (NWS/Rothfusz)", "HI = −42.379 + 2.049T + 10.143R − 0.2248TR − 6.838×10⁻³T² − 5.482×10⁻²R² + 1.229×10⁻³T²R + 8.528×10⁻⁴TR² − 1.99×10⁻⁶T²R²  (T °F, R %; แปลงกลับเป็น °C)", "คำนวณรายชั่วโมง → ค่าสูงสุดรายวัน · ใช้สมการอย่างง่ายเมื่อ HI < 80 °F และปรับแก้ตาม NWS"],
  ["ระดับเตือนภัย กทม.", "(°C) เขียว 27.0–32.9 · เหลือง 33.0–41.9 · ส้ม 42.0–51.9 · แดง ≥ 52.0", "เกณฑ์แจ้งเตือนภัยความร้อน กทม. สอดคล้องกรมอนามัย (ประกาศ 7 ก.พ. 2569)"],
  ["ระดับรายวัน / รายชั่วโมง", "ระดับของวัน = ระดับของ HI สูงสุดของวัน ;  นับวันแต่ละสีต่อฤดูร้อน ;  % ชั่วโมงแต่ละสีตามเวลาของวัน", "HI รายชั่วโมง (ISD, METAR)"],
  ["คืนร้อน", "นับคืน Tmin ≥ 28 °C (มี.ค.–พ.ค.)", "Tmin จาก GSOD (เทอร์โมมิเตอร์)"],
  ["คลื่นความร้อน", "Tmax ≥ P95 ของฤดูร้อน 2016–2025 ติดกัน ≥ 3 วัน", "GSOD ต่อสถานี (P95 กรุงเทพฯ = 38.4 °C)"],
  ["ความต่างเมือง–ชานเมือง", "ΔT = T(กรุงเทพมหานคร 48455) − T(ปทุมธานี 48419) รายวัน → เฉลี่ยรายเดือน", "GSOD Tmax/Tmin"],
  ["แนวโน้ม 10 ปี", "Theil–Sen slope × 10 (ต่อทศวรรษ) + Kendall τ", "ตัวชี้วัดรายฤดูร้อน (ใช้ ISD ชั่วโมง synop ทุก 3 ชม. เพื่อเทียบข้ามปี)"],
], 1.35, [2.75, 5.85, 3.533], 14);
source(s, "ฤดูร้อน = มี.ค.–พ.ค. · ใช้เฉพาะฤดูที่มีข้อมูล ≥ 70/92 วัน · ข้อมูลสถานี ISD/GSOD หยุดที่ 24 ส.ค. 2025 (NB05)");
s.addNotes("Heat Index คำนวณจากอุณหภูมิและความชื้นรายชั่วโมงด้วยสมการ Rothfusz ของ NWS แล้วจัดระดับตามเกณฑ์แจ้งเตือนภัยความร้อน 4 ระดับสีของ กทม. ซึ่งสอดคล้องกับเกณฑ์กรมอนามัย ค่าสุดขั้ว Tmax/Tmin ใช้ GSOD เพราะรอบสังเกตทุก 3 ชั่วโมงพลาดยอดเฉลี่ย 0.78 °C");

s = content("วิธีคำนวณ ③ ข้อมูลดาวเทียมจาก Google Earth Engine", "วิธีคำนวณ");
eqTable(s, [
  ["LST กลางวัน (Landsat 8/9)", "LST(°C) = ST_B10 × 0.00341802 + 149.0 − 273.15", "LANDSAT/LC08|LC09/C02/T1_L2 · ตัดเมฆด้วย QA_PIXEL bit 1–4 · median มี.ค.–พ.ค."],
  ["NDVI (Landsat)", "NDVI = (NIR − Red) ÷ (NIR + Red) ;  SR = DN × 0.0000275 − 0.2", "SR_B5 (NIR), SR_B4 (Red) ภาพชุดเดียวกับ LST"],
  ["LST กลางวัน/คืน (MODIS)", "LST(°C) = DN × 0.02 − 273.15", "MODIS/061/MYD11A1 (Aqua 13:30 / 01:30) เฉลี่ยฤดูร้อน"],
  ["Heat Index (ERA5-Land)", "สมการเดียวกับสถานี จาก Tmax และ Td รายวัน", "ECMWF/ERA5_LAND/DAILY_AGGR รายเขต (~9 กม.) รวมฤดูร้อน 2026"],
  ["LST ถ่วงด้วยผู้สูงอายุ", "LSTw = Σ(P60+,i × LSTi) ÷ ΣP60+,i", "WorldPop 2020 อายุ 60+ (100 ม.) × LST 2022–2026 เฉลี่ยในกริด 100 ม."],
  ["% ผู้สูงอายุในพิกเซลร้อนจัด", "Σ P60+ (LST ≥ P90) ÷ Σ P60+ × 100", "P90 ของ LST ทั้ง กทม. = 45.9 °C"],
  ["สิ่งปลูกสร้าง / ต้นไม้ / อาคาร", "ค่าเฉลี่ยความน่าจะเป็น built / trees ;  ความสูงอาคารเฉลี่ย", "Dynamic World 2025 (10 ม.) · Open Buildings 2.5D 2023"],
], 1.35, [2.9, 4.6, 4.633], 15);
source(s, "สรุปค่าเป็นระดับแขวง → เขต (reduceRegions) และรอบจุดชุมชนรัศมี 250 ม. (NB06) · LST คืออุณหภูมิพื้นผิว ไม่ใช่อุณหภูมิอากาศ");
s.addNotes("ค่าดาวเทียมใช้จัดลำดับพื้นที่ร้อน ไม่ใช่ค่าเตือนภัย ผู้สูงอายุจาก WorldPop ใช้เพื่อกระจายเชิงพื้นที่ภายในเขต จำนวนจริงอิงกรมการปกครอง");

s = content("วิธีคำนวณ ④ การเข้าถึง ดัชนี HVI และคะแนนชุมชน", "วิธีคำนวณ");
eqTable(s, [
  ["ระยะเข้าถึง", "dᵢ = ระยะเส้นตรงจากจุดชุมชนถึงจุดบริการใกล้สุด (EPSG:32647)", "ห้อง/จุดหลบร้อน 2569, ศบส., รพ., ตู้น้ำ (GIS กทม.) — ระยะเดินจริงยาวกว่า ~1.3–1.5 เท่า"],
  ["% ชุมชนเข้าถึงที่หลบร้อน", "จำนวนชุมชน d ≤ 500 ม. ÷ จำนวนชุมชนในเขต × 100", "จุดชุมชนจดทะเบียน 2,016 จุด"],
  ["ความจุที่หลบร้อน", "Σ “รองรับ N คน” ÷ P60+ × 1,000", "ข้อความบริการของแต่ละจุด (ระบุได้ 45% ของจุด)"],
  ["ปรับสเกลตัวชี้วัด", "x′ = (x − min) ÷ (max − min) ;  ตัวชี้วัดเชิงป้องกันใช้ 1 − x′", "ค่าระดับเขต 50 เขต"],
  ["คะแนนรายมิติ", "Dₖ = ค่าเฉลี่ย x′ ของตัวชี้วัดในมิติ k", "ภัย/การสัมผัส 5 · ความไว 7 · ขาดศักยภาพปรับตัว 5 ตัวชี้วัด"],
  ["HVI", "HVI = (D_ภัย + D_ความไว + D_ขาดศักยภาพ) ÷ 3", "น้ำหนักเท่ากัน (ฉบับร่าง)"],
  ["ความไวของอันดับ", "ตัดตัวชี้วัดออกทีละตัว → นับเขตที่ยังอยู่ใน 10 อันดับแรก", "17 รอบ"],
  ["คะแนนชุมชน", "ค่าเฉลี่ย x′ ของ: ระยะที่หลบร้อน, ระยะ ศบส., ชุมชนแออัด (0/1), LST, LST กลางคืน, 1 − NDVI", "เฉพาะชุมชนใน 10 เขต HVI สูงสุด"],
], 1.35, [2.75, 5.1, 4.283], 14);
source(s, "NB04 (การเข้าถึง) · NB07 (HVI, ชุมชนผู้สมัคร) · รายการตัวชี้วัดและทิศทาง: data/processed/hvi_indicators_used.csv");
s.addNotes("HVI ใช้ min–max ภายใน กทม. และน้ำหนักเท่ากัน เป็นฉบับร่างเพื่อหารือ ควรกำหนดน้ำหนักร่วมกับทีมและผู้ทรงคุณวุฒิ และตรวจกับข้อมูลผู้ป่วยจากความร้อนเมื่อได้รับ");

s = content("วิธีคำนวณ ⑤ ลมและการระบายอากาศ", "วิธีคำนวณ");
eqTable(s, [
  ["ลมผิวพื้น", "ความเร็วเฉลี่ย · % ลมสงบ (< 0.5 m/s) · ความถี่ทิศลม 8 ทิศ (ฤดูร้อน)", "ISD ฟิลด์ WND (m/s) · METAR sknt × 0.5144, drct — ทิศหลักของเมืองใช้สนามบิน 2 แห่ง"],
  ["ดัชนีการระบายอากาศ VI", "VI (m²/s) = h × U", "h = ความสูงชั้นผสมอากาศ, U = ลมเฉลี่ยในชั้นผสม · ERA5 รายชั่วโมง (~28 กม.) เฉลี่ยในขอบเขต กทม."],
  ["ลมในชั้นผสม U", "U = |V₁₀₀ ม.| ;  ถ้า h ≥ 1,500 ม.: U = (|V₁₀₀ ม.| + |V₈₅₀ hPa|) ÷ 2", "ECMWF/ERA5/HOURLY: u, v ที่ 100 ม. และ 850 hPa"],
  ["ระดับ VI", "ต่ำ < P25 · ปานกลาง · สูง > P75 ของ VI รายวัน 2016–2026", "เทียบภายในชุดข้อมูล — ยังไม่ใช่เกณฑ์ทางการของกรมอุตุฯ"],
  ["สัดส่วนหลังคา λp", "λp = พื้นที่อาคาร ÷ พื้นที่ทั้งหมด", "Open Buildings 2.5D 2023 พิกเซล 4 ม. (building_presence > 0.5)"],
  ["พื้นที่หน้าตัดรับลม λf", "λf(θ) = Σ max(0, H(x) − H(x + 1 พิกเซลด้านรับลม)) × 4 ม. ÷ พื้นที่", "ความสูงอาคาร H 4 ม. · ฤดูร้อน: λf = λf_ใต้-เหนือ·Σwₛ|cos θₛ| + λf_ออก-ตก·Σwₛ|sin θₛ|"],
  ["ความสูงระนาบแทนที่ zd", "zd = H̄ · [1 + α^(−λp) (λp − 1)],  α = 4.43", "Macdonald et al. (1998) · H̄ = ความสูงเฉลี่ยของพิกเซลอาคาร"],
  ["ความขรุขระ z0", "z0 = H̄ (1 − zd/H̄) · exp{−[0.5 β (Cd/κ²)(1 − zd/H̄) λf]^−0.5}", "β = 1, Cd = 1.2, κ = 0.4 · สูง = ลมถูกหน่วงมาก ระบายความร้อนได้ไม่ดี"],
], 1.35, [2.75, 5.3, 4.083], 14);
source(s, "NB05 (ลม) · NB06 (VI, λp, λf, z0) · wₛ = ความถี่ทิศลมฤดูร้อน 8 ทิศ จากสนามบินดอนเมือง+สุวรรณภูมิ");
s.addNotes("การระบายอากาศมีสองระดับ: บรรยากาศทั้งเมือง (VI จาก ERA5) บอกว่าวันไหนอากาศนิ่ง ส่วนรูปทรงอาคาร (λf, z0) บอกว่าพื้นที่ไหนลมผ่านยาก ทั้งสองยังเป็นค่าเทียบสัมพัทธ์ ไม่ใช่เกณฑ์ทางการ");

s = content("วิธีคำนวณ ⑥ ความร้อนที่ร่างกายได้รับ: แดด ลม ความชื้น", "วิธีคำนวณ");
eqTable(s, [
  ["ความชื้นสัมพัทธ์ / Heat Index", "สมการเดียวกับสถานี (Magnus → NWS/Rothfusz) จาก T และ Td ที่ 2 ม.", "ECMWF/ERA5/HOURLY temperature_2m, dewpoint_temperature_2m (~28 กม.)"],
  ["ฟลักซ์รังสี", "W/m² = ค่าสะสม 1 ชม. (J/m²) ÷ 3,600", "รังสีดวงอาทิตย์ลง/สุทธิ/ตรง · รังสีคลื่นยาวลง/สุทธิ (ERA5)"],
  ["มุมดวงอาทิตย์", "cos θz = sin φ sin δ + cos φ cos δ cos h (กึ่งกลางชั่วโมง)", "สมการตำแหน่งดวงอาทิตย์ NOAA ณ 13.75°N 100.55°E"],
  ["อุณหภูมิการแผ่รังสีเฉลี่ย MRT", "MRT = f(รังสีดวงอาทิตย์ตรง/กระจาย/สะท้อน, รังสีคลื่นยาว, θz)", "thermofeel (ECMWF) · Di Napoli et al. 2020"],
  ["UTCI", "UTCI = f(T, ลม 10 ม., MRT, Td) — พหุนามของ Bröde et al. 2012", "ระดับ: 26–32 ปานกลาง · 32–38 รุนแรง · 38–46 รุนแรงมาก · > 46 รุนแรงที่สุด"],
  ["WBGT กลางแจ้ง", "WBGT = f(T, MRT, ลม, Td) (thermofeel)", "เทียบกฎกระทรวงความร้อนในที่ทำงาน 2559: งานเบา 34 · ปานกลาง 32 · หนัก 30 °C"],
  ["ชั่วโมงเกินเกณฑ์", "นับชั่วโมงต่อวันที่ UTCI ≥ 32, ≥ 38 และ WBGT ≥ 30, ≥ 32", "ค่าเฉลี่ยในขอบเขต กทม. — ลมขั้นต่ำ 0.5 m/s"],
  ["แดด เมฆ ฝน", "แดดรวม (kWh/m²/วัน) = Σ ssrd ÷ 1,000 · เมฆเฉลี่ย · ฝนรวม (มม.)", "surface_solar_radiation_downwards, total_cloud_cover, total_precipitation"],
], 1.35, [2.75, 5.0, 4.383], 14);
source(s, "NB06 · Heat Index ใช้อุณหภูมิ+ความชื้น ส่วน UTCI/WBGT รวมแดดและลม จึงเหมาะกับคนทำงานกลางแจ้ง (ไรเดอร์ เกษตรกร ผู้ค้า) · ค่าในที่โล่งกลางแดด");
s.addNotes("Heat Index ที่ กทม. ใช้คิดจากอุณหภูมิและความชื้นในร่ม ส่วน UTCI และ WBGT รวมแดดและลม เหมาะกับคนทำงานกลางแจ้ง ค่าจาก ERA5 เป็นค่าเฉลี่ยของเมือง ใช้ดูรูปแบบตามเวลาและฤดู");

// =====================================================================
// POPULATION & VULNERABLE GROUPS
// =====================================================================
sectionSlide("ประชากรและกลุ่มเปราะบาง", "ผู้สูงอายุ เด็กเล็ก ผู้ป่วยติดบ้าน/ติดเตียง คนพิการ ชุมชนแออัด และผู้ทำงานกลางแจ้ง", "ประชากรและกลุ่มเปราะบาง");

s = content("ผู้สูงอายุเพิ่มจาก 17.0% เป็น 24.7% ใน 10 ปี", "ประชากรและกลุ่มเปราะบาง");
const yrs = ["2559", "2560", "2561", "2562", "2563", "2564", "2565", "2566", "2567", "2568"];
s.addChart(pres.charts.LINE, [
  { name: "60 ปีขึ้นไป (%)", labels: yrs, values: [17.0, 17.8, 18.6, 19.5, 20.4, 21.2, 22.1, 22.9, 23.8, 24.7] },
], {
  x: M, y: 1.35, w: 7.6, h: 5.0, chartColors: [HEX.accent1], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 8,
  showValue: true, dataLabelPosition: "t", dataLabelFontSize: 12, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt", dataLabelFormatCode: "0.0",
  catAxisLabelFontSize: 13, catAxisLabelColor: HEX.dk2, catAxisLabelFontFace: "+mn-lt",
  valAxisLabelFontSize: 13, valAxisLabelColor: HEX.dk2, valAxisLabelFontFace: "+mn-lt", valAxisMinVal: 14, valAxisMaxVal: 26,
  valGridLine: { color: "E3E7ED", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  showTitle: true, title: "สัดส่วนประชากรอายุ 60 ปีขึ้นไป (%) กทม. พ.ศ. 2559–2568", titleFontSize: 15, titleColor: HEX.dk1, titleFontFace: "+mn-lt", objectName: name("chart"),
});
const rx = 8.6, rw = W - M - rx;
[["1.31 ล้านคน", "ผู้สูงอายุ 60+ ปี 2568"], ["213", "ดัชนีผู้สูงอายุ (60+ ต่อเด็ก 0–14 ร้อยคน)"],
 ["3.85%", "ผู้สูงอายุ 80+ (จาก 2.39% ปี 2559) กลุ่มเปราะบางที่สุด"], ["2.75%", "เด็กเล็ก 0–4 ปี (จาก 4.49% ปี 2559)"]].forEach((v, i) => {
  statC(s, rx, 1.35 + i * 1.27, rw, 1.15, v[0], v[1], i < 3 ? C.accent1 : C.accent2);
});
source(s, "ที่มา: กรมการปกครอง สถิติประชากรรายอายุ ณ ธ.ค. 2559–2568 (NB02) · สมการ: วิธีคำนวณ ①");
s.addNotes("ผู้สูงอายุเพิ่มเกือบ 1 จุดเปอร์เซ็นต์ทุกปี ผู้สูงอายุ 80+ เพิ่มขึ้นกว่า 60% ขณะที่เด็กเล็กลดลง ดัชนีผู้สูงอายุ 213 หมายถึงผู้สูงอายุมากกว่าเด็กสองเท่า");

s = content("เขตชั้นในสัดส่วนสูง เขตชานเมืองจำนวนมาก", "ประชากรและกลุ่มเปราะบาง");
panelGrid(s, "nb02_age_maps", 4, 2, M, 1.3, 7.7, 5.2, "แผนที่สี่ภาพ: สัดส่วนผู้สูงอายุ 60+, 80+, เด็ก 0–4 ปี และการเพิ่มขึ้นของผู้สูงอายุรายเขต");
[["สูงสุด: สัมพันธวงศ์ 37.5%", "เขตเมืองเก่าชั้นใน ผู้สูงอายุ 80+ ก็สูงสุดในกลุ่มนี้"],
 ["ต่ำสุด: หนองจอก 16.1%", "ชานเมืองตะวันออก — แต่มีเด็กเล็กสัดส่วนสูงสุด"],
 ["เพิ่มเร็วสุด: ฝั่งธนบุรี", "สัดส่วน 60+ เพิ่ม 9–11 จุด % ใน 10 ปี"],
 ["คัดเลือกพื้นที่ต้องดูทั้งสัดส่วนและจำนวน", "เขตชานเมืองมีผู้สูงอายุจำนวนมากแม้สัดส่วนไม่สูง"]].forEach((v, i) => {
  s.addText([{ text: v[0], options: { bold: true, color: C.text1, breakLine: true } }, { text: v[1], options: { color: C.text2 } }], {
    x: 8.6, y: 1.4 + i * 1.25, w: W - M - 8.6, h: 1.1, fontSize: 14, margin: 0, isTextBox: true, valign: "top", objectName: name("ins") });
});
source(s, "ที่มา: กรมการปกครอง 2559/2568 (NB02) · สมการ: วิธีคำนวณ ①");
s.addNotes("แผนที่บนซ้ายคือสัดส่วน 60+ ปี 2568 บนขวา 80+ ล่างซ้ายเด็ก 0–4 ล่างขวาการเพิ่มขึ้นของสัดส่วนผู้สูงอายุใน 10 ปี");

s = content("กลุ่มเปราะบางจากข้อมูลของ กทม.", "ประชากรและกลุ่มเปราะบาง");
const vg = [["4,855", "ผู้ป่วยติดบ้าน"], ["4,787", "ผู้ป่วยติดเตียง"], ["27,285", "ผู้สูงอายุติดสังคม"], ["111,244", "คนพิการที่มีบัตร"],
  ["13,840", "อสส. (10.6 คน ต่อผู้สูงอายุ 1,000 คน)"], ["632", "ชุมชนแออัด (ประชากร 598,797 คน)"], ["3,007", "ผู้ค้าหาบเร่ในจุดผ่อนผัน (ผู้ทำงานกลางแจ้ง)"], ["18", "ผู้ป่วย heat stroke รพ. สังกัด กทม. (ไม่มีวันที่)"]];
const gw = (W - 2 * M - 3 * 0.25) / 4, gh = 2.2;
vg.forEach((v, i) => {
  const x = M + (i % 4) * (gw + 0.25), y = 1.45 + Math.floor(i / 4) * (gh + 0.3);
  stat(s, x, y, gw, gh, v[0], v[1], i < 4 ? C.accent4 : i < 6 ? C.accent2 : C.accent1);
});
source(s, "ที่มา: data.bangkok.go.th — กองการพยาบาลสาธารณสุข (มิ.ย. 2569), สำนักพัฒนาสังคม (2567–2568), กองสร้างเสริมสุขภาพ (2569), สำนักเทศกิจ (2568), สยป. (NB03)");
s.addNotes("ตัวเลขติดบ้าน/ติดเตียงใกล้เคียงกับทะเบียน Home Health Care ของ กทม. (4,692/4,627) ซึ่งใช้เฉพาะยอดรวมเพราะชั้นข้อมูลต้นทางมีข้อมูลรายบุคคล ไรเดอร์และเกษตรกรไม่มีข้อมูลเปิดระดับเขต");

s = content("แผนที่กลุ่มเปราะบางรายเขต", "ประชากรและกลุ่มเปราะบาง");
panelGrid(s, "nb03_vulnerability_maps", 6, 3, M, 1.3, W - 2 * M, 5.1, "แผนที่หกภาพ: ติดบ้านติดเตียงต่อผู้สูงอายุ, คนพิการ, เสี่ยงความดัน, อสส. ต่อผู้สูงอายุ, ประชากรชุมชนแออัด, ผู้ค้าหาบเร่");
source(s, "ที่มา: NB03 · ตัวหาร: ประชากร 2568 (กรมการปกครอง) · สมการ: วิธีคำนวณ ①");
s.addNotes("เขตชานเมืองตะวันออกมี อสส. ต่อผู้สูงอายุสูง ส่วนเขตชั้นในต่ำ ซึ่งเป็นข้อจำกัดด้านกำลังคนของระบบเยี่ยมบ้าน");

// =====================================================================
// HAZARD
// =====================================================================
sectionSlide("ภัยความร้อนและสภาพแวดล้อม", "สถานีตรวจอากาศทุกเครือข่าย และข้อมูลดาวเทียมจาก Google Earth Engine", "ภัยความร้อน");

// ตัวเลขสถานีอ่านจาก station_inventory.csv (NB05: ใน กทม. + ห่างเขต ≤ 10 กม. + สถานีอ้างอิงชานเมือง)
const INV = readCsv(path.join(FIG, "../../data/processed/station_inventory.csv"));
const stN = (pred) => [INV.filter(pred).length, INV.filter((r) => pred(r) && r.measures_temp_rh === "True").length].map(String);
const ST_TOTAL = INV.length, ST_IN = INV.filter((r) => r.in_bangkok === "True").length;
s = content(`สถานีตรวจอากาศใน กทม. และรอบเขต ${ST_TOTAL} สถานี`, "ภัยความร้อน");
const stRows = [
  ["เครือข่าย", "สถานี", "มี T+RH", "ช่วงข้อมูล"],
  ["NOAA ISD + GSOD (TMD)", ...stN((r) => r.network.startsWith("NOAA")), "2016 – 24 ส.ค. 2025"],
  ["METAR ดอนเมือง/สุวรรณภูมิ", ...stN((r) => r.network.startsWith("METAR")), "2016 – ปัจจุบัน"],
  ["กทม. (สำนักสิ่งแวดล้อม) via Air4Thai", ...stN((r) => r.network.startsWith("กทม.")), "~2 เดือนล่าสุด"],
  ["Air4Thai (คพ.)", ...stN((r) => r.network.startsWith("Air4Thai")), "~2 เดือนล่าสุด"],
  ["รวม", ...stN(() => true), `ใน กทม. ${ST_IN} สถานี`],
];
s.addTable(stRows.map((r, i) => r.map((t, j) => ({ text: t, options: {
  bold: i === 0 || i === 5, color: i === 0 ? HEX.lt1 : HEX.dk1, fill: { color: i === 0 ? HEX.dk1 : i === 5 ? HEX.lt2 : HEX.lt1 },
  align: j === 0 || j === 3 ? "left" : "center", fontSize: 14 } }))), {
  x: M, y: 1.45, w: 6.9, colW: [3.1, 0.9, 1.0, 1.9], border: { type: "solid", pt: 0.5, color: "D5DAE1" }, valign: "middle",
  margin: [0.06, 0.1, 0.06, 0.1], rowH: 0.5, objectName: name("sttable") });
s.addText([
  { text: "GSOD ให้ Tmax/Tmin จากเทอร์โมมิเตอร์ ", options: { bold: true, color: C.text1 } },
  { text: "สูงกว่าค่าจากรอบสังเกตทุก 3 ชม. เฉลี่ย 0.78 °C จึงใช้ GSOD สำหรับค่าสุดขั้ว และ ISD รายชั่วโมงสำหรับ Heat Index", options: { color: C.text2, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "ยังเข้าถึงไม่ได้: ", options: { bold: true, color: C.text1 } },
  { text: "สถานีอัตโนมัติ (AWS) ของกรมอุตุฯ และข้อมูลย้อนหลังเครือข่าย กทม. ก่อน ส.ค. 2026 — ต้องทำหนังสือขอ", options: { color: C.text2 } },
], { x: M, y: 5.0, w: 6.9, h: 1.4, fontSize: 14, margin: 0, isTextBox: true, valign: "top", objectName: name("stnote") });
fitImage(s, path.join(FIG, "nb05_station_networks_map.png"), 0.939, 7.9, 1.3, W - M - 7.9, 5.2, `แผนที่ตำแหน่งสถานีตรวจอากาศ ${ST_TOTAL} สถานี แยกสีตามเครือข่าย`);
source(s, "เฉพาะสถานีใน กทม. หรือห่างเส้นเขตไม่เกิน 10 กม. + ปทุมธานี สกษ. (สถานีอ้างอิงชานเมือง) · ที่มา: NOAA NCEI (ISD/GSOD), Iowa Environmental Mesonet, Air4Thai (NB05)");
s.addNotes("เครือข่ายหลักของกรมอุตุฯ มีเพียง 4 สถานีใน กทม. เครือข่ายของ กทม. ผ่าน Air4Thai หนาแน่นที่สุด แต่ API เก็บย้อนหลังแค่ 2 เดือน จึงต้องรันเก็บสะสมเดือนละครั้ง");

s = content("ระดับเตือนภัย กทม.: สีส้มเกินครึ่งฤดูร้อน", "ภัยความร้อน");
const hy = ["2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"];
s.addChart(pres.charts.BAR, [
  { name: "เขียว (เฝ้าระวัง)", labels: hy, values: [0, 0, 3, 0, 0, 0, 3, 0, 1, 0] },
  { name: "เหลือง (เตือนภัย)", labels: hy, values: [23, 55, 61, 23, 41, 57, 43, 36, 14, 31] },
  { name: "ส้ม (อันตราย)", labels: hy, values: [69, 37, 27, 67, 51, 35, 45, 55, 69, 60] },
  { name: "แดง (อันตรายมาก)", labels: hy, values: [0, 0, 1, 2, 0, 0, 0, 0, 0, 0] },
], {
  x: M, y: 1.35, w: 7.9, h: 5.0, barDir: "col", barGrouping: "stacked", chartColors: [BMA.green, BMA.yellow, BMA.orange, BMA.red], barGapWidthPct: 40,
  catAxisLabelFontSize: 13, catAxisLabelColor: HEX.dk2, catAxisLabelFontFace: "+mn-lt",
  valAxisLabelFontSize: 13, valAxisLabelColor: HEX.dk2, valAxisLabelFontFace: "+mn-lt", valAxisMinVal: 0, valAxisMaxVal: 92, valAxisMajorUnit: 20,
  valGridLine: { color: "E3E7ED", size: 0.5 }, catGridLine: { style: "none" },
  showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: "+mn-lt", legendColor: HEX.dk2,
  showTitle: true, title: "จำนวนวันตามระดับเตือนภัยความร้อน กทม. ต่อฤดูร้อน (มี.ค.–พ.ค.) — สถานีกรุงเทพมหานคร", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt", objectName: name("chart"),
});
const hx = 8.9, hw = W - M - hx;
[["52 วัน", "สีส้มขึ้นไปต่อฤดูร้อน (เฉลี่ย; ดอนเมือง 2026 = 42 วัน)"], ["38 วัน", "สีเหลือง · เขียวแทบไม่มี (< 1 วัน)"],
 ["13–16 น.", "ช่วงที่สีส้ม+แดง ≥ 25% ของวัน · ห้องคลายร้อน กทม. เปิด 11–15 น."], ["+1.08 °C", "เมืองอุ่นกว่าชานเมืองตอนกลางคืน · คืน Tmin ≥ 28 °C เฉลี่ย 35 คืน"]].forEach((v, i) => {
  statC(s, hx, 1.35 + i * 1.27, hw, 1.15, v[0], v[1], i === 0 ? C.accent1 : i === 3 ? C.accent4 : C.text1);
});
source(s, "ที่มา: NOAA ISD/GSOD, Iowa Mesonet (NB05) · เกณฑ์: ประกาศ กทม. 7 ก.พ. 2569 (สอดคล้องกรมอนามัย) · สมการ: วิธีคำนวณ ②");
s.addNotes("จัดระดับตามเกณฑ์แจ้งเตือนภัยความร้อน 4 ระดับสีของ กทม. ฤดูร้อนแทบทุกวันอยู่ระดับเหลืองขึ้นไป และเกินครึ่งเป็นสีส้ม ถ้าเตือนทุกวันที่เป็นสีเหลืองจะเตือนตลอดฤดู ระบบ HEAT-SAFE จึงควรใช้สีส้ม/แดงร่วมกับระยะเวลาต่อเนื่องและความเปราะบางรายบุคคล ช่วงร้อนจัดคือ 13–16 น. ห้องคลายร้อนที่ปิด 15 น. จึงไม่ครอบคลุมชั่วโมงสุดท้าย");

s = content("ร้อนระดับส้มช่วง 13.00–16.00 น. แต่ห้องคลายร้อนปิด 15.00 น.", "ภัยความร้อน");
fitImage(s, path.join(FIG, "nb05_bma_level_by_hour.png"), 2028 / 949, M, 1.3, 8.6, 4.1, "กราฟสัดส่วนชั่วโมงในแต่ละระดับเตือนภัยความร้อน กทม. ตามเวลาของวัน ฤดูร้อน 2016–2026 สถานีดอนเมือง");
const tx = 9.5, tw2 = W - M - tx;
[["13–16 น.", "สัดส่วนชั่วโมงระดับส้มขึ้นไป ≥ 25% (สูงสุดราว 29% ที่ 14 น.)", C.accent1],
 ["11–15 น.", "เวลาเปิดห้องคลายร้อนที่ กทม. แนะนำ — ไม่ครอบคลุม 15–16 น.", C.accent2],
 ["กลางคืน", "ส่วนใหญ่ยังอยู่ระดับเหลือง — ความร้อนสะสมในบ้านของผู้ติดบ้าน/ติดเตียง", C.accent4]].forEach((v, i) => {
  statC(s, tx, 1.35 + i * 1.4, tw2, 1.25, v[0], v[1], v[2]);
});
s.addText([
  { text: "ข้อเสนอต่อระบบ HEAT-SAFE: ", options: { bold: true, color: C.text1 } },
  { text: "ส่งคำเตือนก่อน 12.00 น. ในวันที่คาดว่าเป็นสีส้ม/แดง · ติดตามกลุ่มเสี่ยงช่วง 13–16 น. · เสนอ กทม. ขยายเวลาห้องคลายร้อนถึง 16.00 น.", options: { color: C.text2 } },
], { x: M, y: 5.6, w: W - 2 * M, h: 0.8, fontSize: 15, margin: 0, isTextBox: true, valign: "top", objectName: name("hrnote") });
source(s, "ที่มา: METAR ดอนเมือง (Iowa Mesonet) ฤดูร้อน 2016–2026 (NB05) · เกณฑ์: ประกาศ กทม. 7 ก.พ. 2569 · สมการ: วิธีคำนวณ ②");
s.addNotes("แต่ละชั่วโมงจัดระดับตามเกณฑ์ กทม. จาก Heat Index รายชั่วโมง ช่วงบ่าย 13–16 น. มีโอกาสถึงระดับส้มมากที่สุด ห้องคลายร้อนที่เปิด 11–15 น. จึงปิดก่อนช่วงร้อนจัดจะจบหนึ่งชั่วโมง ข้อมูลใช้สถานีดอนเมืองเพราะเป็นสถานีเดียวที่มีรายชั่วโมงครบทุกปีถึง 2026");

s = content("อุณหภูมิพื้นผิวจากดาวเทียม: เหนือร้อนกลางวัน ใจกลางร้อนกลางคืน", "ภัยความร้อน");
panelGrid(s, "nb06_gee_district_maps", 6, 3, M, 1.3, 8.9, 4.3, "แผนที่หกภาพจาก Google Earth Engine: LST กลางวัน, LST กลางคืน, NDVI, สิ่งปลูกสร้าง, LST ถ่วงผู้สูงอายุ, สัดส่วนผู้สูงอายุในพิกเซลร้อน");
const gx = 9.75, gw2 = W - M - gx;
[["38.3–45.6 °C", "LST กลางวันเฉลี่ยรายเขต (Landsat)"], ["24.5–26.4 °C", "LST กลางคืนรายเขต (MODIS 01:30)"], ["15.1%", "ผู้สูงอายุในพิกเซล LST ≥ 45.9 °C"]].forEach((v, i) => {
  statC(s, gx, 1.35 + i * 1.45, gw2, 1.3, v[0], v[1], C.accent1);
});
s.addText("ERA5-Land ต่ำกว่าสถานีจริงราว 2 °C (r = 0.76) — ใช้ดูแนวโน้มและต่อปี 2026 ไม่ใช้เป็นค่าสัมบูรณ์", {
  x: M, y: 5.75, w: 8.9, h: 0.6, fontSize: 14, color: C.text2, margin: 0, isTextBox: true, objectName: name("era5") });
source(s, "ที่มา: Landsat 8/9, MODIS MYD11A1, Dynamic World, WorldPop 2020, ERA5-Land ผ่าน GEE (NB06) · สมการ: วิธีคำนวณ ③");
s.addNotes("กลางวันเขตทางเหนือ (ดอนเมือง สายไหม หลักสี่) ร้อนที่สุด กลางคืนความร้อนสะสมในเขตชั้นใน ผู้สูงอายุที่สัมผัสความร้อนสูงอยู่ทางเหนือมากที่สุด");

// =====================================================================
// VENTILATION (NB05 ลม + NB06 VI / รูปทรงอาคาร) — ตัวเลขอ่านจากไฟล์ผลลัพธ์
// =====================================================================
{
  const num = (x) => (x === "" || x === undefined ? NaN : Number(x));
  const med = (a) => { const v = a.filter((x) => !isNaN(x)).sort((p, q) => p - q); const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
  const fmt = (x) => Math.round(x).toLocaleString("en-US");
  const vd = readCsv(path.join(DATA, "ventilation_daily_city.csv")).map((r) => ({ ...r, m: Number(r.date.slice(5, 7)) }));
  const hot = vd.filter((r) => [3, 4, 5].includes(r.m)), oj = vd.filter((r) => [10, 11, 12, 1].includes(r.m));
  const aftHot = med(hot.map((r) => num(r.vi_aft))), aftOJ = med(oj.map((r) => num(r.vi_aft)));
  const nightHot = med(hot.map((r) => num(r.vi_night)));
  const lowHot = 100 * hot.filter((r) => r.vi_class === "ต่ำ").length / hot.length, lowOJ = 100 * oj.filter((r) => r.vi_class === "ต่ำ").length / oj.length;
  const byLv = (k) => med(hot.filter((r) => num(r.hi_level) === k).map((r) => num(r.vi_aft)));
  const orangeNotStill = byLv(3) >= byLv(2);
  const pair = vd.filter((r) => !isNaN(num(r.ws10_mean)) && !isNaN(num(r.ws_dmk)));
  const corr = (() => { const x = pair.map((r) => num(r.ws10_mean)), y = pair.map((r) => num(r.ws_dmk)); const mx = x.reduce((a, b) => a + b) / x.length, my = y.reduce((a, b) => a + b) / y.length;
    let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); })();

  s = content(`การระบายอากาศ: ฤดูร้อนถ่ายเทดี${orangeNotStill ? " วันระดับส้มไม่ใช่วันอากาศนิ่ง" : ""}`, "ภัยความร้อน");
  fitImage(s, path.join(FIG, "nb06_ventilation_index.png"), 1, M, 1.25, W - 2 * M, 3.75, "กราฟดัชนีการระบายอากาศตามเดือนและเวลา ตามระดับเตือนภัย และสัดส่วนวันที่อากาศนิ่งรายเดือน");
  const cw = (W - 2 * M - 3 * 0.2) / 4;
  [[`${fmt(aftHot)} m²/s`, `VI ช่วงบ่าย มี.ค.–พ.ค. (มัธยฐาน) · ต.ค.–ม.ค. ${fmt(aftOJ)}`, C.accent2],
   [`${lowHot.toFixed(0)}% ของวัน`, `ฤดูร้อนที่ VI ต่ำ (< P25) · ต.ค.–ม.ค. ${lowOJ.toFixed(0)}% — ช่วงฝุ่น PM2.5`, C.accent2],
   [`${fmt(nightHot)} m²/s`, `VI ก่อนรุ่ง 00–05 น. ฤดูร้อน ≈ ${(aftHot / nightHot).toFixed(1)} เท่าต่ำกว่าบ่าย — ความร้อนค้างกลางคืน`, C.accent1],
   [`${fmt(byLv(3))} vs ${fmt(byLv(2))}`, "VI บ่าย วันส้ม vs วันเหลือง (ดอนเมือง) — ร้อนเพราะอุณหภูมิ/ความชื้น", C.accent1]].forEach((v, i) => {
    statC(s, M + i * (cw + 0.2), 5.1, cw, 1.3, v[0], v[1], v[2]);
  });
  source(s, `ERA5 รายชั่วโมง 2016–2026 เฉลี่ยในขอบเขต กทม. (~28 กม.) · ลม ERA5 10 ม. vs ดอนเมือง r = ${corr.toFixed(2)} · ระดับ VI เทียบภายในข้อมูล ไม่ใช่เกณฑ์ทางการ · วิธีคำนวณ ⑤`);
  s.addNotes("VI = ความสูงชั้นผสม × ลม ค่าต่ำคืออากาศนิ่ง ในฤดูร้อนช่วงบ่ายอากาศถ่ายเทดีเพราะลมทะเลจากทิศใต้และชั้นผสมสูง วันร้อนระดับส้มจึงไม่ได้เกิดจากอากาศนิ่ง แต่กลางคืน VI ต่ำมาก ความร้อนสะสมในเมืองจึงระบายออกช้า ช่วง ต.ค.–ม.ค. VI ต่ำบ่อยที่สุด ซึ่งตรงกับช่วงฝุ่น PM2.5");

  const wp = JSON.parse(fs.readFileSync(path.join(DATA, "wind_prevailing_hotseason.json"), "utf8"));
  const ws = Object.fromEntries(readCsv(path.join(DATA, "station_wind_hotseason.csv")).map((r) => [r.station_id, r]));
  const bd = readCsv(path.join(DATA, "baseline_district.csv")).filter((r) => r.lf_hot !== "").sort((a, b) => num(b.lf_hot) - num(a.lf_hot));
  const sc = readCsv(path.join(DATA, "hvi_scenario_ventilation.csv"));
  const top10 = (k) => new Set(sc.filter((r) => num(r[k]) <= 10).map((r) => r.dcode));
  const ov = [...top10("hvi_rank")].filter((d) => top10("hvi_vent_rank").has(d)).length;
  const dirTh = { N: "เหนือ", NE: "ตะวันออกเฉียงเหนือ", E: "ตะวันออก", SE: "ตะวันออกเฉียงใต้", S: "ใต้", SW: "ตะวันตกเฉียงใต้", W: "ตะวันตก", NW: "ตะวันตกเฉียงเหนือ" };
  const top3 = bd.slice(0, 3).map((r) => r.dname);

  s = content(`ลมผ่านยากที่สุดในย่านอาคารสูง: ${top3.join(" ")}`, "ภัยความร้อน");
  panelGrid(s, "nb06_urban_ventilation_maps", 4, 2, M, 1.25, 8.3, 5.15, "แผนที่สี่ภาพ: สัดส่วนหลังคา พื้นที่หน้าตัดรับลมฤดูร้อน ความสูงอาคาร และความขรุขระของพื้นผิว รายเขต");
  const rx = 9.05, rw = W - M - rx, u = ws["ISD:48455"] || {}, a = ws["METAR:VTBD"] || {};
  [[`ลม${dirTh[wp.prevailing] || wp.prevailing} ${Math.round(wp.sectors_pct[wp.prevailing])}%`, "ทิศลมหลัก มี.ค.–พ.ค. (สนามบิน 2 แห่ง)", C.accent2],
   [`${num(u.ws_mean).toFixed(1)} vs ${num(a.ws_mean).toFixed(1)} m/s`, `ลมเฉลี่ยฤดูร้อน สุขุมวิท vs ดอนเมือง · ในเมืองลมสงบ ${Math.round(num(u.pct_calm))}% ของเวลา`, C.accent2],
   [`λf ${num(bd[bd.length - 1].lf_hot).toFixed(2)}–${num(bd[0].lf_hot).toFixed(2)}`, `ต่ำสุด ${bd[bd.length - 1].dname} · สูงสุด ${bd[0].dname} (ผนังขวางลมใต้)`, C.accent1],
   [`${ov}/10 เขตเดิม`, "HVI + λf (ทางเลือก): 10 อันดับแรกไม่เปลี่ยน — ยังไม่ใช้เป็น HVI หลัก", C.accent4]].forEach((v, i) => {
    statC(s, rx, 1.3 + i * 1.28, rw, 1.15, v[0], v[1], v[2]);
  });
  source(s, "Open Buildings 2.5D 2023 (4 ม.) × ทิศลมฤดูร้อนจาก METAR (NB05, NB06) · λf/z0 สูง = ลมถูกหน่วงมาก ระบายความร้อนช้า · วิธีคำนวณ ⑤");
  s.addNotes("ลมฤดูร้อนพัดจากทิศใต้เป็นหลัก (ลมทะเลจากอ่าวไทย) ย่านอาคารสูงและหนาแน่นในเขตชั้นในมีผนังขวางลมมาก ลมที่ระดับถนนจึงอ่อน สถานีกลางเมืองลมสงบเกือบครึ่งของเวลา ใช้เลือกพื้นที่สำหรับมาตรการเปิดช่องทางลมหรือเพิ่มต้นไม้ และใช้ประกอบการคัดเลือกชุมชน");

  const hsd = readCsv(path.join(DATA, "heat_stress_daily_city.csv")).map((r) => ({ ...r, m: Number(r.date.slice(5, 7)) }));
  const hh = hsd.filter((r) => [3, 4, 5].includes(r.m));
  const mean = (a) => { const v = a.filter((x) => !isNaN(x)); return v.reduce((p, q) => p + q, 0) / v.length; };
  const uMax = mean(hh.map((r) => num(r.utci_max))), wMax = mean(hh.map((r) => num(r.wbgt_max))), hMax = mean(hh.map((r) => num(r.hi_max)));
  const hW30 = mean(hh.map((r) => num(r.h_wbgt_30))), hU38 = mean(hh.map((r) => num(r.h_utci_38)));
  const hiBias = med(hsd.map((r) => num(r.hi_max) - num(r.hi_max_dmk)));
  s = content(`ทำงานกลางแจ้งฤดูร้อน: WBGT เกินเกณฑ์งานหนักวันละ ${hW30.toFixed(1)} ชม.`, "ภัยความร้อน");
  fitImage(s, path.join(FIG, "nb06_heat_stress_indices.png"), 1, M, 1.25, W - 2 * M, 3.75, "กราฟ Heat Index UTCI WBGT ตามเวลาในฤดูร้อน ระดับความเครียดจาก UTCI รายเดือน และแดด เมฆ ฝนรายเดือน");
  [[`${uMax.toFixed(1)} °C`, `UTCI สูงสุดรายวัน เฉลี่ย มี.ค.–พ.ค. (HI ERA5 ${hMax.toFixed(1)} °C)`, C.accent1],
   [`${hU38.toFixed(1)} ชม./วัน`, "ฤดูร้อนที่ UTCI ≥ 38 °C — ความเครียดจากความร้อน รุนแรงมาก (กลางแจ้ง)", C.accent1],
   [`${wMax.toFixed(1)} °C · ${hW30.toFixed(1)} ชม.`, "WBGT สูงสุดเฉลี่ย · ชั่วโมงต่อวันที่ WBGT ≥ 30 (เกินเกณฑ์งานหนัก)", C.accent4],
   [`${hiBias >= 0 ? "+" : ""}${hiBias.toFixed(1)} °C`, "HI ERA5 − HI สถานีดอนเมือง (มัธยฐานรายวัน) — ระดับเมือง ใช้ดูรูปแบบตามเวลา/ฤดู", C.accent2]].forEach((v, i) => {
    statC(s, M + i * (cw + 0.2), 5.1, cw, 1.3, v[0], v[1], v[2]);
  });
  source(s, "ERA5 รายชั่วโมง 2016–2026 เฉลี่ยในขอบเขต กทม. (~28 กม.) · MRT/UTCI/WBGT: thermofeel (ECMWF) · ค่าในที่โล่งกลางแดด · วิธีคำนวณ ⑥");
  s.addNotes("UTCI และ WBGT รวมผลของแดดและลม ช่วง 10–16 น. ของฤดูร้อน UTCI อยู่ระดับรุนแรงมาก และ WBGT เกิน 30 °C ซึ่งเป็นเกณฑ์งานหนักตามกฎกระทรวง ควรใช้ WBGT ประกอบการเตือนกลุ่มอาชีพกลางแจ้ง เช่น ไรเดอร์ เกษตรกร ผู้ค้า");

  s = content("ข้อมูลสิ่งปลูกสร้าง: อาคารสูงกระจุกในย่านธุรกิจชั้นใน", "ภัยความร้อน");
  fitImage(s, path.join(FIG, "nb06_buildings_100m.png"), 1, M, 1.3, W - 2 * M, 4.6, "แผนที่สองภาพ: สัดส่วนพื้นที่หลังคาอาคาร และความสูงอาคารเฉลี่ย กริด 100 เมตร");
  s.addText([
    { text: "ที่มา: ", options: { bold: true, color: C.text1 } },
    { text: "Google Open Buildings 2.5D Temporal ปี 2023 — ความน่าจะเป็นที่มีอาคารและความสูงอาคาร ความละเอียด 4 ม. จากภาพ Sentinel-2 (ไม่ใช่รูปอาคารรายหลัง) · เฉลี่ยเป็นกริด 100 ม. · ใช้คำนวณ λp, λf, z0", options: { color: C.text2, breakLine: true } },
    { text: "ใช้อย่างไร: ", options: { bold: true, color: C.text1 } },
    { text: "ประกอบการเลือกพื้นที่มาตรการช่องทางลม/ต้นไม้ และเทียบกับข้อมูลอาคาร 3 มิติของ กทม. (ยังไม่ได้ใช้) เพื่อตรวจความถูกต้อง", options: { color: C.text2 } },
  ], { x: M, y: 5.95, w: W - 2 * M, h: 0.55, fontSize: 12, margin: 0, isTextBox: true, valign: "top", objectName: name("bldgnote") });
  s.addNotes("นี่คือข้อมูลอาคารที่ดึงมาจาก Google Open Buildings ด้านซ้ายคือสัดส่วนพื้นที่ที่เป็นหลังคา ด้านขวาคือความสูงเฉลี่ยของอาคาร อาคารสูงกระจุกในสีลม สาทร ปทุมวัน ราชเทวี ส่วนพื้นที่ตะวันออกยังเป็นพื้นที่เกษตรและบ้านจัดสรร");
}

// =====================================================================
// ADAPTATION, HVI, TARGETS
// =====================================================================
sectionSlide("การปรับตัว ดัชนีความเปราะบาง และพื้นที่เป้าหมาย", "การเข้าถึงที่หลบร้อนและบริการสุขภาพ HVI ฉบับร่าง และรายชื่อชุมชนตั้งต้น", "การปรับตัวและ HVI");

s = content("ที่หลบร้อนมีแต่ไม่พอ และไม่ใกล้ชุมชน", "การปรับตัวและ HVI");
const aw = (W - 2 * M - 3 * 0.25) / 4;
[["313 + 279", "ห้องหลบร้อน + จุดหลบร้อน 2569"], ["9.7 ที่", "ความจุต่อผู้สูงอายุ 1,000 คน"], ["35.6%", "ชุมชนมีที่หลบร้อนใน 500 ม. (67% ใน 1 กม.)"], ["1,832 ม.", "ระยะมัธยฐานชุมชน → ศบส."]].forEach((v, i) => {
  stat(s, M + i * (aw + 0.25), 1.35, aw, 1.75, v[0], v[1], i < 3 ? C.accent2 : C.accent1);
});
panelGrid(s, "nb04_access_maps", 3, 3, M, 3.3, W - 2 * M, 2.95, "แผนที่สามภาพ: ร้อยละชุมชนที่มีที่หลบร้อนในระยะ 500 เมตร, ความจุต่อผู้สูงอายุ, พื้นที่สีเขียวต่อคน");
source(s, "ที่มา: GIS กทม. (Cool_500m, Rest_500m), สำนักอนามัย, data.bangkok.go.th (NB04) · ระยะเส้นตรง · สมการ: วิธีคำนวณ ④");
s.addNotes("ส่วนใหญ่เปิดเฉพาะวันราชการหรือบางวันในเดือนเมษายน และระยะเป็นเส้นตรง การเข้าถึงจริงต่ำกว่านี้ ผู้ติดบ้านติดเตียงใช้ที่หลบร้อนไม่ได้ จึงต้องพึ่งการเยี่ยมบ้านและเตือนรายบุคคล");

s = content("HVI ฉบับร่าง: 10 เขตที่เปราะบางที่สุด", "การปรับตัวและ HVI");
fitImage(s, path.join(FIG, "nb07_hvi_top10.png"), 1, M, 1.25, 9.3, 4.45, "แผนที่ HVI 5 ระดับ ระดับละ 10 เขต พร้อมหมุดอันดับและรายชื่อ 10 เขตที่เปราะบางที่สุด");
s.addText("ส่วนประกอบ 3 มิติ", { x: 10.1, y: 1.25, w: W - M - 10.1, h: 0.35, fontSize: 13, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: name("domh") });
panelGrid(s, "nb07_hvi_maps", 3, 1, 10.1, 1.6, W - M - 10.1, 4.1, "แผนที่คะแนนภัย/การสัมผัส ความไว และการขาดศักยภาพปรับตัว", 0.08);
s.addText([
  { text: "ทดสอบตัดตัวชี้วัดออกทีละตัว (17 รอบ): ", options: { bold: true, color: C.text1 } },
  { text: "10 อันดับแรกคงเดิมเฉลี่ย 8.5 เขต (ต่ำสุด 7) ตัวชี้วัดที่กระทบอันดับมากที่สุดคือ NDVI", options: { color: C.text2, breakLine: true } },
  { text: "ฉบับร่างเพื่อหารือ: ", options: { bold: true, color: C.text1 } },
  { text: "น้ำหนักเท่ากันทุกมิติ ควรกำหนดน้ำหนักร่วมกับทีม/ผู้ทรงคุณวุฒิ และตรวจกับข้อมูลผู้ป่วยจากความร้อน", options: { color: C.text2 } },
], { x: M, y: 5.8, w: W - 2 * M, h: 0.7, fontSize: 12, margin: 0, isTextBox: true, valign: "top", objectName: name("hvinote") });
source(s, "ที่มา: NB07 — รวม 17 ตัวชี้วัดจาก NB02–NB06 · สมการ: วิธีคำนวณ ④");
s.addNotes("HVI รวมสามมิติ เขตอันดับต้นเป็นกลุ่มเมืองชั้นในฝั่งตะวันตก–เหนือ (บางซื่อ ดุสิต บางพลัด บางกอกน้อย) และเขตชานเมืองเหนือที่ร้อนจัด (สายไหม)");

s = content("ชุมชนผู้สมัครตั้งต้น (2 อันดับแรกของแต่ละเขต)", "การปรับตัวและ HVI");
const cand = [
  ["1 บางซื่อ", "ชุมชนวัดสร้อยทอง", "แออัด", "0.71", "1,003", "1,663", "45.8"],
  ["1 บางซื่อ", "ชุมชนหลังตลาดศรีเขมา", "แออัด", "0.71", "995", "1,533", "46.2"],
  ["2 บางกอกน้อย", "ชุมชนวัดสุวรรณาราม", "แออัด", "0.63", "768", "1,998", "45.7"],
  ["2 บางกอกน้อย", "ชุมชนซอยสุดสาคร", "แออัด", "0.63", "765", "2,314", "45.8"],
  ["3 ดุสิต", "ชุมชนบางกระบือ 14", "แออัด", "0.63", "866", "1,081", "44.7"],
  ["3 ดุสิต", "ชุมชนข้างวัดสุคันธาราม", "แออัด", "0.62", "193", "2,002", "45.4"],
  ["4 สายไหม", "ชุมชนหมู่บ้านพัฒนาหมู่ 2", "แออัด", "0.66", "556", "4,060", "46.6"],
  ["4 สายไหม", "ชุมชน กสบ. หมู่ 5", "แออัด", "0.65", "1,538", "3,920", "43.2"],
  ["5 บางพลัด", "ชุมชนบ้านญวน", "แออัด", "0.69", "1,376", "1,885", "46.4"],
  ["5 บางพลัด", "ชุมชนโค้งมะขาม", "แออัด", "0.67", "976", "2,264", "46.0"],
];
const ch = ["อันดับ/เขต", "ชุมชน", "ประเภท", "คะแนน", "ถึงที่หลบร้อน (ม.)", "ถึง ศบส. (ม.)", "LST (°C)"];
s.addTable([ch.map((t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 }, fontSize: 13, align: "center" } })),
  ...cand.map((r, i) => r.map((t, j) => ({ text: t, options: { color: HEX.dk1, fontSize: 13, fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 }, align: j < 3 ? "left" : "right" } })))], {
  x: M, y: 1.35, w: W - 2 * M, colW: [1.9, 3.3, 1.0, 1.0, 1.9, 1.6, 1.433], border: { type: "solid", pt: 0.5, color: "D5DAE1" },
  valign: "middle", margin: [0.04, 0.1, 0.04, 0.1], rowH: 0.42, objectName: name("candtable") });
source(s, "ที่มา: NB07 (candidate_communities.csv — 50 ชุมชน) · คะแนนชุมชน: วิธีคำนวณ ④ · รายชื่อตั้งต้นสำหรับลงพื้นที่ ไม่ใช่การคัดเลือกขั้นสุดท้าย");
s.addNotes("ใช้เป็นรายชื่อตั้งต้นสำหรับหารือกับสำนักงานเขตและ ศบส. เกณฑ์ในข้อเสนอยังต้องดู ความพร้อมของภาคี ขอบเขตชุมชนชัดเจน และไม่มีโครงการคล้ายกัน");

s = content("แผนที่ออนไลน์ (GeoLibre)", "การปรับตัวและ HVI");
fitImage(s, path.join(FIG, "geolibre_map_preview.png"), 1.667, M, 1.3, 7.9, 4.75, "ภาพหน้าจอแผนที่ออนไลน์ HEAT-SAFE Bangkok บน GeoLibre พร้อมคำอธิบายสัญลักษณ์");
s.addText([
  { text: `${GL_LAYERS} ชั้นข้อมูล`, options: { bold: true, color: C.text1, breakLine: true } },
  { text: "HVI, ผู้สูงอายุ (เขต/แขวง), ติดบ้าน/ติดเตียง, การเข้าถึงที่หลบร้อน, อสส., ที่หลบร้อน, ศบส., รพ., ชุมชน", options: { color: C.text2, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: `สถานี ${ST_TOTAL} แห่ง ตามเกณฑ์ กทม.`, options: { bold: true, color: C.text1, breakLine: true } },
  { text: "คลิกสถานีเพื่อดูจำนวนวันระดับเหลือง/ส้ม/แดงต่อฤดูร้อน และระดับของวันล่าสุด", options: { color: C.text2, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: `ราสเตอร์จาก GEE ${GL_RASTERS} ชั้น`, options: { bold: true, color: C.text1, breakLine: true } },
  { text: "LST กลางวัน/คืน, NDVI, ผู้สูงอายุ 100 ม., พื้นที่หน้าตัดรับลม — legend เปลี่ยนตามชั้นที่เปิด", options: { color: C.text2, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "สิทธิ์: unlisted", options: { bold: true, color: C.text1, breakLine: true } },
  { text: "เปิดได้เฉพาะผู้มีลิงก์ · ไม่มีข้อมูลรายบุคคล", options: { color: C.text2, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "เปิดแผนที่", options: { bold: true, color: C.accent2, hyperlink: { url: MAP_URL, tooltip: "เปิดแผนที่บน GeoLibre" } } },
], { x: 8.8, y: 1.35, w: W - M - 8.8, h: 4.9, fontSize: 14, margin: 0, isTextBox: true, valign: "top", objectName: name("mapinfo") });
source(s, `เวอร์ชัน ${MAP_VER} (${MAP_DATE}) · อัปเดตโดยรัน NB08 → อัปโหลดเป็นเวอร์ชันใหม่ ลิงก์เดิม`);
s.addNotes("แผนที่ออนไลน์สำหรับทีมวิจัย สำนักอนามัย สำนักงานเขต และ อสส. เปิดผ่านเว็บได้ทันที ราสเตอร์ฝังในไฟล์จึงไม่หมดอายุ");

// =====================================================================
// TARGET DISTRICTS (NB09) + FORECAST BACK TEST (Consolidated Weather) — ตัวเลขอ่านจากไฟล์
// =====================================================================
sectionSlide("เขตเป้าหมายและพยากรณ์", "เทียบ 12 เขตที่ทีมพิจารณากับ HVI · ความแม่นของพยากรณ์ล่วงหน้า 24/72/168 ชม. ที่สถานีใน กทม.", "เขตเป้าหมายและพยากรณ์");
{
  const n = (x) => Number(x);
  const td = readCsv(path.join(DATA, "target_districts.csv"));
  const inTop = td.filter((r) => r.hvi_top10 === "True").map((r) => r.dname);
  s = content(`12 เขตเป้าหมาย: อยู่ใน HVI 10 อันดับแรก ${inTop.length} เขต`, "เขตเป้าหมายและพยากรณ์");
  fitImage(s, path.join(FIG, "nb09_target_map.png"), 1, M, 1.25, W - 2 * M, 5.15, "แผนที่ HVI พร้อมหมุด 12 เขตเป้าหมาย และ HVI 10 อันดับแรกที่ไม่อยู่ในรายชื่อ");
  source(s, "ที่มา: NB09 · HVI ฉบับร่าง (NB07) · รายชื่อเขตเบื้องต้นจากทีม — ยืนยันอีกครั้งจากความเสี่ยงและความพร้อมของชุมชน");
  s.addNotes("รายชื่อ 12 เขตของทีมเน้นเขตชั้นใน ซ้อนกับ HVI 10 อันดับแรกเพียง 2 เขต อีก 3 เขตเป็นชานเมืองที่ HVI ต่ำมาก แต่มีพื้นที่เกษตรและผู้ทำงานกลางแจ้ง ถ้าเลือกเพื่อความหลากหลายควรเขียนเหตุผลไว้ในเกณฑ์คัดเลือก");

  s = content("12 เขตเป้าหมาย: แต่ละเขตเด่นคนละด้าน", "เขตเป้าหมายและพยากรณ์");
  fitImage(s, path.join(FIG, "nb09_target_ranks.png"), 1, M, 1.2, W - 2 * M, 5.25, "ตารางสีอันดับรายตัวชี้วัดของ 12 เขตเป้าหมายเทียบ 50 เขต");
  const tr = readCsv(path.join(DATA, "target_resolution.csv"));
  const fcRes = tr.filter((r) => r["แหล่งข้อมูล"].startsWith("พยากรณ์")).map((r) => `${r["แหล่งข้อมูล"].replace("พยากรณ์ ", "")} ${r["จำนวนค่าที่แตกต่างใน 12 เขต"]}`).join(" · ");
  source(s, `ตัวเลข = อันดับใน 50 เขต (1 = เปราะบาง/ร้อนที่สุด) · พยากรณ์แยก 12 เขตได้เพียง: ${fcRes} ค่า · MODIS/Landsat แยกได้ครบ 12 · NB09`);
  s.addNotes("ดินแดงและป้อมปราบฯ เด่นด้านภัยความร้อน คลองเตยด้านความไวและชุมชนแออัด พญาไทและราชเทวีร้อนกลางคืน หนองจอกและลาดกระบังมีวันร้อนจัดมากที่สุดตาม ERA5-Land แต่ HVI ต่ำ พยากรณ์อากาศแยกความต่างระหว่างเขตได้น้อย จึงต้องใช้สถานีและดาวเทียมประกอบ");

  const sc = readCsv(path.join(CW, "fc_backtest_scores.csv")).filter((r) => r.model === "ค่าเฉลี่ยหลายโมเดล");
  const get = (sub, v, l, k) => { const r = sc.find((x) => x.subset === sub && x.variable === v && x.lead === l); return r ? n(r[k]) : NaN; };
  const L = ["24 ชม.", "72 ชม.", "168 ชม."];
  const rows = [["อุณหภูมิ ทุกช่วง", "ทุกช่วง", "อุณหภูมิ", "°C"], ["อุณหภูมิ ฤดูร้อน", "ฤดูร้อน มี.ค.–พ.ค.", "อุณหภูมิ", "°C"],
    ["อุณหภูมิ วันร้อนจัด", "วันร้อนจัด (HI ≥ 42)", "อุณหภูมิ", "°C"], ["ความชื้น ทุกช่วง", "ทุกช่วง", "ความชื้น", "%"],
    ["Heat Index ฤดูร้อน", "ฤดูร้อน มี.ค.–พ.ค.", "Heat Index", "°C"], ["Heat Index วันร้อนจัด", "วันร้อนจัด (HI ≥ 42)", "Heat Index", "°C"]];
  const head = ["ตัวแปร / ช่วง", ...L.map((l) => `${l}  MAE · RMSE (bias)`)].map((x) => ({ text: x, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 } } }));
  const body = rows.map((r, i) => [{ text: `${r[0]} (${r[3]})`, options: { bold: true, color: HEX.dk1, fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 } } },
    ...L.map((l) => ({ text: `${get(r[1], r[2], l, "MAE").toFixed(2)} · ${get(r[1], r[2], l, "RMSE").toFixed(2)}  (${get(r[1], r[2], l, "bias") >= 0 ? "+" : ""}${get(r[1], r[2], l, "bias").toFixed(2)})`,
      options: { color: HEX.dk1, align: "center", fill: { color: i % 2 ? HEX.lt1 : HEX.lt2 } } }))]);
  s = content(`พยากรณ์ใน กทม.: อุณหภูมิผิดเฉลี่ย ${get("ทุกช่วง", "อุณหภูมิ", "72 ชม.", "MAE").toFixed(1)} °C (1–3 วัน) · ${get("ทุกช่วง", "อุณหภูมิ", "168 ชม.", "MAE").toFixed(1)} °C (7 วัน)`, "เขตเป้าหมายและพยากรณ์");
  s.addTable([head, ...body], { x: M, y: 1.35, w: W - 2 * M, colW: [3.4, 2.93, 2.93, 2.93], fontSize: 13, border: { type: "solid", pt: 0.5, color: "D5DAE1" },
    valign: "middle", margin: [0.06, 0.1, 0.06, 0.1], rowH: 0.48, objectName: name("bttable") });
  s.addText([
    { text: "อ่านอย่างไร: ", options: { bold: true, color: C.text1 } },
    { text: "MAE = ผิดเฉลี่ย · RMSE = ให้น้ำหนักครั้งที่พลาดมาก · bias − = ทายต่ำกว่าจริง · ค่าเฉลี่ยหลายโมเดล แยกแต่ละระยะ (ไม่รวมกัน)", options: { color: C.text2, breakLine: true } },
    { text: "ข้อสังเกต: ", options: { bold: true, color: C.text1 } },
    { text: `วันร้อนจัดพยากรณ์ HI ต่ำกว่าจริง ~${Math.min(...L.map((l) => -get("วันร้อนจัด (HI ≥ 42)", "Heat Index", l, "bias"))).toFixed(1)}–${Math.max(...L.map((l) => -get("วันร้อนจัด (HI ≥ 42)", "Heat Index", l, "bias"))).toFixed(1)} °C → ต้องปรับแก้ bias ก่อนเทียบเกณฑ์ 42 °C · ค่าเว็บ ~1.3 °C คือ MAE ราย 3 ชม. ทั่วประเทศ 30 วันล่าสุด`, options: { color: C.text2 } },
  ], { x: M, y: 4.95, w: W - 2 * M, h: 1.3, fontSize: 13, margin: 0, isTextBox: true, valign: "top", objectName: name("btnote") });
  source(s, "Open-Meteo Previous Runs 9 โมเดล (≥ 24/72/168 ชม.) เทียบค่าวัดรายชั่วโมง 7 สถานีใน กทม./รอบเขต 2024–ต.ค. 2026 · ตัดคลังพยากรณ์เสีย (CMA เม.ย.–มิ.ย. 2024) · Consolidated Weather (analysis/heat_forecast_backtest.ipynb)");
  s.addNotes("ผลเฉพาะ กทม. ที่ 24 72 และ 168 ชั่วโมง ทั้ง MAE และ RMSE ความคลาดเคลื่อนเพิ่มขึ้นตามระยะ วันร้อนจัดพยากรณ์ต่ำกว่าจริง จึงควรปรับแก้ bias ก่อนใช้เตือน");

  const al = readCsv(path.join(CW, "fc_alert_threshold.csv"));
  const pod42 = al.length ? Math.round(100 * al.reduce((a, r) => a + n(r["POD@42"]), 0) / al.length) : NaN;
  const thrs = al.map((r) => n(r["เกณฑ์ที่เลือก (°C)"]));
  s = content(`เตือนวันส้ม: เกณฑ์ 42 °C จับได้ ~${pod42}% (ทดสอบ 2026) · ลดเกณฑ์จับได้มากแต่เตือนเกิน`, "เขตเป้าหมายและพยากรณ์");
  fitImage(s, path.join(CW, "alert_skill.png"), 1, M, 1.25, 8.3, 3.7, "กราฟความแม่นการทายวันระดับส้มและความน่าเชื่อถือของความน่าจะเป็นจากหลายโมเดล");
  const rx = 8.85, rw = W - M - rx;
  al.forEach((r, i) => {
    statC(s, rx, 1.3 + i * 1.25, rw, 1.12, `≥ ${n(r["เกณฑ์ที่เลือก (°C)"]).toFixed(1)} °C · ${r.lead}`,
      `ทดสอบ 2026: POD ${n(r["POD@42"]).toFixed(2)} → ${n(r["POD@เกณฑ์ใหม่"]).toFixed(2)} · FAR ${n(r["FAR@42"]).toFixed(2)} → ${n(r["FAR@เกณฑ์ใหม่"]).toFixed(2)}`, C.accent1);
  });
  s.addText([
    { text: "ข้อเสนอการใช้: ", options: { bold: true, color: C.text1 } },
    { text: "4–7 วัน: ดูแนวโน้ม/ความน่าจะเป็นจากหลายโมเดล เพื่อเตรียมคนและทรัพยากร · 1–3 วัน: ตัดสินใจเตือนจากพยากรณ์รอบล่าสุดที่ปรับแก้ bias + ค่าวัดจริงในพื้นที่ (ตามที่ทีมเสนอ)", options: { color: C.text2 } },
  ], { x: M, y: 5.15, w: W - 2 * M, h: 1.0, fontSize: 13, margin: 0, isTextBox: true, valign: "top", objectName: name("alnote") });
  source(s, `ฤดูร้อน 2024–2026 · ค่าเฉลี่ยหลายโมเดล · เกณฑ์ใหม่เลือกจาก 2024–25 (CSI สูงสุด) ทดสอบกับ 2026 ที่ไม่ได้ใช้เลือก (${al.length ? n(al[0]["ทดสอบ 2026 วันส้มจริง"]) : "–"} สถานี-วันส้ม — ตัวอย่างยังน้อย) · Consolidated Weather`);
  s.addNotes(`ด้วยเกณฑ์ 42 องศาตรง ๆ พยากรณ์จับวันส้มได้ราว ${pod42} เปอร์เซ็นต์ในการทดสอบปี 2026 เพราะทายต่ำกว่าจริง ถ้าลดเกณฑ์ฝั่งพยากรณ์ลงเป็นประมาณ ${Math.min(...thrs)}–${Math.max(...thrs)} องศา จะจับได้เกือบทุกวันแต่เตือนเกินบ่อย`);
}

// =====================================================================
// LIMITATIONS & NEXT STEPS
// =====================================================================
sectionSlide("ข้อจำกัดและขั้นตอนถัดไป", "สิ่งที่ข้อมูลยังบอกไม่ได้ ข้อมูลที่ต้องขอ และงานต่อไป", "ข้อจำกัดและขั้นต่อไป");

s = content("ข้อจำกัดและช่องว่างข้อมูล", "ข้อจำกัดและขั้นต่อไป");
const lim = [
  "ประชากรตามทะเบียนไม่รวมประชากรแฝง",
  "ชั้น GIS ผู้ป่วยติดเตียงของ กทม. เปิดข้อมูลรายบุคคล — ใช้เฉพาะยอดรวม",
  "สถานี ISD/GSOD หยุดที่ 24 ส.ค. 2025 · Air4Thai เก็บย้อนหลัง ~2 เดือน",
  "Air4Thai/กทม. วัดเป็นจำนวนเต็ม หลายจุดอยู่ริมถนน",
  "ระยะเข้าถึงเป็นเส้นตรง · HVI น้ำหนักเท่ากัน (ฉบับร่าง)",
];
const gap = [
  "ผู้ป่วย/ผู้เสียชีวิตรายวัน ICD-10 T67, X30 (สปสช./รพ.)",
  "ผู้สูงอายุอยู่ลำพัง (สำมะโน 2563, สสช.)",
  "บัตรสวัสดิการแห่งรัฐรายเขต (กระทรวงการคลัง)",
  "จุดเสี่ยงความร้อน 379 จุด และ HI รายวันของศูนย์ข้อมูลคุณภาพอากาศ กทม.",
  "AWS กรมอุตุฯ และย้อนหลังสถานี กทม./คพ.",
  "ทะเบียนเกษตรกรรายเขต · ไรเดอร์ (ไม่มีข้อมูลเปิด)",
];
[[lim, "ข้อจำกัด", C.accent1], [gap, `ข้อมูลที่ต้องขอ (${catN("📨")} รายการ)`, C.accent2]].forEach((col, k) => {
  const x = M + k * ((W - 2 * M) / 2 + 0.15), w = (W - 2 * M) / 2 - 0.15;
  card(s, x, 1.35, w, 4.95);
  s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.6, w: 0.45, h: 0.45, fill: { color: col[2] }, line: { color: col[2] }, objectName: name("dot") });
  s.addText(col[1], { x: x + 0.95, y: 1.55, w: w - 1.2, h: 0.55, fontSize: 18, bold: true, color: C.text1, margin: 0, isTextBox: true, valign: "middle", objectName: name("colh") });
  s.addText(col[0].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < col[0].length - 1, paraSpaceAfter: 14 } })), {
    x: x + 0.3, y: 2.35, w: w - 0.6, h: 3.8, fontSize: 15, color: C.text2, margin: 0, isTextBox: true, valign: "top", objectName: name("colb") });
});
source(s, "รายการทั้งหมด: catalog/DATA_CATALOG.md (สถานะ “ต้องขอ” = ต้องทำหนังสือขอจากหน่วยงาน)");
s.addNotes("ข้อจำกัดที่สำคัญที่สุดคือยังไม่มีข้อมูลผลลัพธ์สุขภาพรายวันที่สัมพันธ์กับความร้อน ซึ่งจำเป็นต่อการตั้งเกณฑ์เตือนภัยและตรวจสอบ HVI");

s = pres.addSlide({ masterName: "CLOSING_DARK", sectionTitle: "ข้อจำกัดและขั้นต่อไป" });
s.addText("ขั้นตอนถัดไป", { placeholder: "title" });
const steps = [
  ["หารือกับ กทม.", "สำนักอนามัย สำนักงานเขต ศบส. ในฐานะผู้ใช้งานวิจัย ตามข้อเสนอแนะ วช."],
  ["ทำหนังสือขอข้อมูล", "จุดเสี่ยงความร้อน 379 จุด + HI ของศูนย์ข้อมูลคุณภาพอากาศ กทม., ผู้ป่วยจากความร้อนรายวัน, ผู้สูงอายุอยู่ลำพัง"],
  ["คัดเลือก 12 ชุมชนใน 2–3 เขต", "จากเขต HVI สูงและรายชื่อตั้งต้น ร่วมกับเกณฑ์ความพร้อมของภาคี"],
  ["ปรับ HVI และเกณฑ์เตือนภัย", "ใช้ 4 ระดับสีของ กทม. เป็นฐาน: สีส้ม/แดง + ระยะเวลาต่อเนื่อง + ความเปราะบางรายบุคคล"],
  ["ดูแลข้อมูลต่อเนื่อง", "รัน python run_pipeline.py ทุกเดือน (Air4Thai เก็บย้อนหลัง ~2 เดือน) · ออกเวอร์ชันเมื่อเพิ่มข้อมูล/ตัวชี้วัด"],
];
steps.forEach((v, i) => {
  const y = 1.45 + i * 0.98;
  s.addShape(pres.shapes.OVAL, { x: M, y: y + 0.1, w: 0.6, h: 0.6, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: name("stepdot") });
  s.addText(String(i + 1), { x: M, y: y + 0.1, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: name("stepn") });
  s.addText([{ text: v[0], options: { bold: true, color: C.background1, breakLine: true } }, { text: v[1], options: { color: C.background2 } }], {
    x: M + 0.9, y, w: W - 2 * M - 0.9, h: 0.85, fontSize: 16, margin: 0, isTextBox: true, valign: "middle", objectName: name("stept") });
});
s.addText([
  { text: "ข้อมูลและ notebook ทั้งหมด: ", options: { color: C.background2 } },
  { text: "github.com/Navavit/Heat-Safe-BKK (private)", options: { color: C.accent3, hyperlink: { url: REPO_URL, tooltip: "repo Heat-Safe-BKK" } } },
], { x: M, y: 6.45, w: 10, h: 0.4, fontSize: 13, margin: 0, isTextBox: true, objectName: name("repo") });
s.addNotes("ขั้นตอนถัดไปเรียงตามลำดับความสำคัญ เริ่มจากการให้ กทม. มีส่วนร่วมตามข้อเสนอแนะของ วช.");

pres.writeFile({ fileName: OUT }).then(async () => {
  await applyTheme(OUT, THEME);
  // ภาษาไทยเป็น complex script → ต้องตั้งฟอนต์ cs และ script="Thai" ของ theme ด้วย (ค่าเดิม Angsana/Cordia New)
  const JSZip = require("jszip"), fs = require("fs");
  const zip = await JSZip.loadAsync(fs.readFileSync(OUT));
  for (const f of Object.keys(zip.files).filter((f) => /^ppt\/theme\/theme\d+\.xml$/.test(f))) {
    const x = (await zip.file(f).async("string"))
      .replace(/<a:cs typeface="[^"]*"\/>/g, `<a:cs typeface="${THEME.bodyFontFace}"/>`)
      .replace(/script="Thai" typeface="[^"]*"/g, `script="Thai" typeface="${THEME.bodyFontFace}"`);
    zip.file(f, x);
  }
  fs.writeFileSync(OUT, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", OUT);
});
