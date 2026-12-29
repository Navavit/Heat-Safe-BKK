"""Infographic สรุปภัยความร้อนรายวัน (PNG 1080×1350 สำหรับส่งต่อทาง LINE/โซเชียล) จากผลของ forecast.py

ส่วนประกอบ: แผนที่ระดับเตือนรายเขตของวันที่เลือก · จำนวนเขตต่อระดับ · แนวโน้ม 7 วัน (ระดับสูงสุดใน กทม.) ·
5 เขตที่ร้อนที่สุด · คำแนะนำตามระดับสูงสุด · เวลาที่ออก/แหล่งข้อมูล
สีระดับเตือนเป็นสีตามเกณฑ์กรุงเทพมหานคร และมีชื่อระดับกำกับทุกจุด (ไม่ใช้สีอย่างเดียว)

ใช้งาน: python -m heatsafe.infographic <forecast.json> <out.png> [--day N]
"""
import json
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib import font_manager  # noqa: E402
from matplotlib.collections import PolyCollection  # noqa: E402
from matplotlib.patches import FancyBboxPatch  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
COLORS = ["#d9d9d9", "#43A047", "#FDD835", "#FB8C00", "#D32F2F"]
NAMES = ["ต่ำกว่าเฝ้าระวัง", "เฝ้าระวัง", "เตือนภัย", "อันตราย", "อันตรายมาก"]
PARTNER_LOGOS = ["logo-stin.png", "logo-ku.png", "logo-sis.png", "logo-ku-arch.png", "logo-nmu.png", "logo-irides.png", "logo-nrct.png"]
COLOR_TH = ["เทา", "เขียว", "เหลือง", "ส้ม", "แดง"]
ADVICE = [
    "อากาศร้อนไม่ถึงระดับเฝ้าระวัง ดื่มน้ำตามปกติ",
    "ดื่มน้ำบ่อย ๆ แม้ไม่กระหาย · สวมเสื้อผ้าโปร่ง สีอ่อน",
    "เลี่ยงกิจกรรมกลางแจ้งช่วง 11:00–15:00 น. · ดูแลผู้สูงอายุ เด็ก และผู้มีโรคประจำตัวเป็นพิเศษ",
    "งดกิจกรรมกลางแจ้งที่ไม่จำเป็น · อยู่ในที่ร่มหรือห้องเย็น · โทร 1669 หากมีอาการเพลียแดด/ลมแดด",
    "อันตรายต่อชีวิต: อยู่ในที่เย็น ติดตามกลุ่มเปราะบางทุกคน · โทร 1669 ทันทีเมื่อมีอาการ",
]
INK, INK2, MUTED, PAGE, SURFACE = "#0b0b0b", "#52514e", "#898781", "#f9f9f7", "#ffffff"
THAI_FONTS = ["Sukhumvit Set", "Thonburi", "Noto Sans Thai", "Loma", "Garuda", "Umpush", "Tahoma"]


def _font():
    have = {f.name for f in font_manager.fontManager.ttflist}
    fam = [f for f in THAI_FONTS if f in have]
    assert fam, f"ไม่พบฟอนต์ภาษาไทย (ติดตั้ง fonts-thai-tlwg) — มี: {sorted(have)[:10]}"
    plt.rcParams["font.family"] = fam + ["DejaVu Sans"]


def _ink(hex_):
    r, g, b = (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in (r, g, b)]
    return INK if 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2] > 0.36 else "#ffffff"


def _thai_date(s, weekday=True):
    import datetime as dt
    d = dt.date.fromisoformat(s[:10])
    m = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."][d.month - 1]
    wd = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์", "อาทิตย์"][d.weekday()]
    return f"{'วัน' + wd + 'ที่ ' if weekday else ''}{d.day} {m} {d.year + 543}"


def _box(fig, x, y, w, h):
    fig.add_artist(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.012", transform=fig.transFigure,
                                  facecolor=SURFACE, edgecolor="#e1e0d9", linewidth=1, zorder=-5))


def make(data, out, day=None, geo=ROOT / "web" / "district.geojson"):
    """day = None: รอบที่ออกก่อน 15:00 น. แสดงวันนี้ หลังจากนั้นแสดงพรุ่งนี้"""
    _font()
    if day is None:
        day = 0 if int(data["generated"][11:13]) < 15 else 1
    dist = data["units"]["district"]
    days = dist[0]["days"]
    day = min(day, len(days) - 1)
    lv = {x["code"]: x["days"][day]["lvl"] for x in dist}
    target = days[day]["date"]
    gen = data["generated"]

    fig = plt.figure(figsize=(10.8, 13.5), dpi=100, facecolor=PAGE)
    # หัวเรื่อง
    logo = ROOT / "web" / "img" / "heatsafe-256.png"
    if logo.exists():                                        # โลโก้มุมขวาบน
        ax_l = fig.add_axes([0.895, 0.888, 0.065, 0.052])         # สี่เหลี่ยมจัตุรัส ~70 px บนภาพ 1080×1350
        ax_l.imshow(plt.imread(logo))
        ax_l.axis("off")
    fig.text(0.05, 0.955, "HEAT-SAFE Bangkok · พยากรณ์ภัยความร้อนรายวัน", fontsize=17, color=INK2, fontweight="bold", va="center")
    fig.text(0.05, 0.915, f"ภัยความร้อน กรุงเทพฯ {_thai_date(target)}", fontsize=27, color=INK, fontweight="bold", va="center")
    top = max((v for v in lv.values() if v is not None), default=0)
    n = [sum(1 for v in lv.values() if v == i) for i in range(5)]
    fig.text(0.05, 0.875, f"ระดับสูงสุด: {COLOR_TH[top]} · {NAMES[top]}   ({n[top]} จาก {len(dist)} เขต)", fontsize=18, color=INK, va="center")

    # แผนที่
    _box(fig, 0.04, 0.43, 0.56, 0.42)
    ax = fig.add_axes([0.05, 0.44, 0.54, 0.40])
    g = json.loads(Path(geo).read_text(encoding="utf-8"))
    polys, cols = [], []
    for f in g["features"]:
        geom = f["geometry"]
        parts = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        c = lv.get(f["properties"]["code"])
        for p in parts:
            polys.append(p[0])
            cols.append(COLORS[c] if c is not None else COLORS[0])
    ax.add_collection(PolyCollection(polys, facecolors=cols, edgecolors="#ffffff", linewidths=0.8))
    ax.autoscale()
    ax.set_aspect(1 / 0.9713)                                   # cos(13.75°) ให้สัดส่วนถูกที่ละติจูดกรุงเทพฯ
    ax.axis("off")

    # จำนวนเขตต่อระดับ (คำอธิบายสีของแผนที่)
    _box(fig, 0.62, 0.43, 0.34, 0.42)
    fig.text(0.645, 0.825, "จำนวนเขตตามระดับเตือน", fontsize=15, color=INK2, fontweight="bold")
    for i in range(4, -1, -1):
        y = 0.77 - (4 - i) * 0.062
        fig.add_artist(FancyBboxPatch((0.645, y - 0.022), 0.05, 0.044, boxstyle="round,pad=0,rounding_size=0.006",
                                      transform=fig.transFigure, facecolor=COLORS[i], edgecolor="none"))
        fig.text(0.67, y, str(n[i]), fontsize=17, color=_ink(COLORS[i]), ha="center", va="center", fontweight="bold")
        fig.text(0.71, y + 0.009, COLOR_TH[i], fontsize=15, color=INK, va="center", fontweight="bold")
        fig.text(0.71, y - 0.013, NAMES[i], fontsize=12.5, color=INK2, va="center")
    fig.text(0.645, 0.45, "ดัชนีความร้อน (°C): เขียว 27–32.9\nเหลือง 33–41.9 · ส้ม 42–51.9 · แดง ≥ 52", fontsize=11, color=MUTED, va="bottom")

    # แนวโน้ม 7 วัน: ระดับสูงสุดใน กทม. ของแต่ละวัน
    _box(fig, 0.04, 0.255, 0.92, 0.16)
    fig.text(0.06, 0.39, "แนวโน้ม 7 วัน (ระดับสูงสุดในกรุงเทพฯ · ดัชนีความร้อนสูงสุด)", fontsize=15, color=INK2, fontweight="bold")
    w = 0.88 / len(days)
    for i, d in enumerate(days):
        lvls = [x["days"][i]["lvl"] for x in dist if x["days"][i]["lvl"] is not None]
        his = [x["days"][i]["hi"] for x in dist if x["days"][i]["hi"] is not None]
        m = max(lvls, default=0)
        x0 = 0.06 + i * w
        fig.add_artist(FancyBboxPatch((x0 + 0.004, 0.27), w - 0.008, 0.095, boxstyle="round,pad=0,rounding_size=0.008",
                                      transform=fig.transFigure, facecolor=COLORS[m], edgecolor="#ffffff" if i != day else INK,
                                      linewidth=2.5 if i == day else 0))
        ink = _ink(COLORS[m])
        fig.text(x0 + w / 2, 0.348, _thai_date(d["date"], False)[:-5], fontsize=12.5, color=ink, ha="center", va="center")
        fig.text(x0 + w / 2, 0.318, f"{max(his):.1f}°" if his else "–", fontsize=20, color=ink, ha="center", va="center", fontweight="bold")
        fig.text(x0 + w / 2, 0.287, NAMES[m], fontsize=11, color=ink, ha="center", va="center")

    # 5 เขตที่ร้อนที่สุด + คำแนะนำ
    _box(fig, 0.04, 0.085, 0.44, 0.155)
    fig.text(0.06, 0.215, "5 เขตที่ร้อนที่สุด", fontsize=15, color=INK2, fontweight="bold")
    hot = sorted(dist, key=lambda x: -(x["days"][day]["hi"] or -99))[:5]
    for k, x in enumerate(hot):
        d = x["days"][day]
        y = 0.185 - k * 0.022
        fig.text(0.06, y, f"{k + 1}. {x['name']}", fontsize=13.5, color=INK, va="center")
        fig.text(0.46, y, f"{d['hi']:.1f} °C · {COLOR_TH[d['lvl'] or 0]}", fontsize=13.5, color=INK, va="center", ha="right")
    _box(fig, 0.50, 0.085, 0.46, 0.155)
    fig.text(0.52, 0.215, f"คำแนะนำ (ระดับ{COLOR_TH[top]})", fontsize=15, color=INK2, fontweight="bold")
    fig.text(0.52, 0.195, _wrap(ADVICE[top], 34), fontsize=13.5, color=INK, va="top", linespacing=1.5)

    # ท้ายภาพ
    fig.text(0.05, 0.066, f"ออกพยากรณ์ {_thai_date(gen, False)} {gen[11:16]} น. · ค่ากลางของ {len(data['models'])} แบบจำลอง ปรับแก้ด้วยผลทดสอบย้อนหลัง · "
             "ค่าของเขต = แขวงที่ร้อนที่สุด", fontsize=11, color=MUTED)
    fig.text(0.05, 0.047, "พยากรณ์จากแบบจำลองคอมพิวเตอร์ ไม่ใช่ประกาศเตือนภัยทางการ · ข้อมูล: BURANA, Open-Meteo · "
             "โครงการวิจัย HEAT-SAFE Bangkok (วช.)", fontsize=11, color=MUTED)
    fig.text(0.05, 0.018, "ดูรายแขวงและรายละเอียด: navavit.github.io/Heat-Safe-BKK", fontsize=12, color=INK2, fontweight="bold")
    # โลโก้สถาบันเล็ก ๆ มุมขวาล่าง (ชิดขวา เรียงตามท้ายหน้าเว็บ) — ไฟล์ที่ไม่มีจะข้าม
    x, h = 0.96, 0.022
    for f in reversed(PARTNER_LOGOS):
        p = ROOT / "web" / "img" / f
        if not p.exists():
            continue
        im = plt.imread(p)
        r = im.shape[1] / im.shape[0] * 13.5 / 10.8                # ความกว้าง/ความสูง ในพิกัดรูป (ภาพ 1080×1350)
        hh = min(h, 0.06 / r)                                      # โลโก้แนวนอน (SIS, IRIDeS) จำกัดกว้าง ~65 px ไม่ให้เด่นเกินอันอื่น
        w = hh * r
        x -= w
        ax = fig.add_axes([x, 0.008 + (h - hh) / 2, w, hh])
        ax.imshow(im)
        ax.axis("off")
        x -= 0.012
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(out, dpi=100, facecolor=PAGE)
    plt.close(fig)


def _wrap(text, n):
    """ตัดบรรทัดที่ช่องว่าง/· (ภาษาไทยไม่มีช่องว่างระหว่างคำ จึงตัดที่ตัวคั่นที่เขียนไว้)"""
    out, line = [], ""
    for part in text.replace(" · ", " ·|").split("|"):
        if line and len(line) + len(part) > n:
            out.append(line.rstrip())
            line = ""
        line += part + " "
    return "\n".join(out + [line.rstrip()])


if __name__ == "__main__":
    day = int(sys.argv[sys.argv.index("--day") + 1]) if "--day" in sys.argv else None
    make(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")), sys.argv[2], day)
