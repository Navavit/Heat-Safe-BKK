"""รูปแบบกราฟ/แผนที่ร่วมกัน: ฟอนต์ไทย สีตามธีมความร้อน และการบันทึกรูป"""
import matplotlib as mpl
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm

from . import paths

THAI_FONTS = ["Sarabun", "TH Sarabun New", "Thonburi", "Tahoma", "Noto Sans Thai"]
HEAT_CMAP = "YlOrRd"          # ค่าสูง = ร้อน/เสี่ยงมาก
GREEN_CMAP = "YlGn"
DIVERGE_CMAP = "RdBu_r"


def setup():
    """ตั้งฟอนต์ไทยตัวแรกที่มีในเครื่อง + ค่าเริ่มต้นของกราฟ"""
    have = {f.name for f in fm.fontManager.ttflist}
    font = next((f for f in THAI_FONTS if f in have), None)
    if font:
        mpl.rcParams["font.family"] = font
    else:
        print("⚠️ ไม่พบฟอนต์ไทย ตัวอักษรไทยในกราฟอาจแสดงเป็นกล่อง — ติดตั้ง Sarabun จาก Google Fonts")
    mpl.rcParams.update({
        "figure.dpi": 110, "savefig.dpi": 200, "savefig.bbox": "tight",
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.titleweight": "bold", "axes.titlesize": 13, "font.size": 11,
    })
    return font


def save(fig, name):
    """บันทึก PNG ใน outputs/figures แล้วคืน path"""
    p = paths.FIGURES / f"{name}.png"
    fig.savefig(p)
    return p


def choropleth(gdf, column, ax=None, title="", cmap=HEAT_CMAP, legend_label="", scheme=None, k=5,
               label_col=None, fmt="{:.0f}"):
    """แผนที่ระดับเขตแบบมาตรฐาน: เส้นขอบบาง ไม่มีแกน มี legend"""
    if ax is None:
        fig, ax = plt.subplots(figsize=(8, 7.5))
    kw = dict(column=column, cmap=cmap, linewidth=0.4, edgecolor="white", ax=ax,
              missing_kwds={"color": "#dddddd", "label": "ไม่มีข้อมูล"})
    if scheme:
        kw.update(scheme=scheme, k=k, legend=True,
                  legend_kwds={"title": legend_label, "fmt": "{:.1f}", "loc": "lower left", "fontsize": 8})
    else:
        kw.update(legend=True, legend_kwds={"label": legend_label, "shrink": 0.6})
    gdf.plot(**kw)
    if label_col:
        for _, r in gdf.iterrows():
            pt = r.geometry.representative_point()
            ax.annotate(str(r[label_col]), (pt.x, pt.y), ha="center", fontsize=5.5, color="#333")
    ax.set_axis_off()
    ax.set_title(title)
    return ax
