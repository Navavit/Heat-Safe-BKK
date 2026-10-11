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
    """บันทึก PNG ใน outputs/figures แล้วคืน path
    รูปจาก map_grid บันทึกแผนที่แยกทีละช่องไว้ที่ outputs/figures/panels/{name}_{i}.png ด้วย (ใช้จัดวางในสไลด์)"""
    p = paths.FIGURES / f"{name}.png"
    fig.savefig(p)
    panels = getattr(fig, "_hs_panels", None)
    if panels:
        from matplotlib.transforms import Bbox
        out = paths.FIGURES / "panels"
        out.mkdir(exist_ok=True)
        fig.canvas.draw()
        r = fig.canvas.get_renderer()
        for i, ax in enumerate(panels, start=1):
            parts = [ax] + list(getattr(ax, "_hs_extra", []))
            bb = Bbox.union([a.get_tightbbox(r) for a in parts]).transformed(fig.dpi_scale_trans.inverted())
            fig.savefig(out / f"{name}_{i}.png", bbox_inches=bb.padded(0.1))
    return p


MAP_SIZE = 11  # นิ้ว (กว้าง) ต่อแผนที่ 1 ช่อง — แผนที่ทุกรูปใช้ขนาดนี้ (ใหญ่พอให้อ่านชื่อเขต)
MAP_ASPECT = 0.66  # สูง/กว้าง: กทม. กว้างกว่าสูง (รวมหัวเรื่องและ colorbar)


def map_grid(n, ncols=2):
    """สร้างรูปแผนที่ n ช่อง เรียงไม่เกิน ncols คอลัมน์ ช่องละ MAP_SIZE นิ้ว → (fig, axes แบบ list)"""
    ncols = min(ncols, n)
    nrows = -(-n // ncols)
    fig, axes = plt.subplots(nrows, ncols, figsize=(MAP_SIZE * ncols, MAP_SIZE * MAP_ASPECT * nrows), squeeze=False)
    axes = list(axes.ravel())
    for ax in axes[n:]:
        ax.set_axis_off()
    fig._hs_panels = axes[:n]
    return fig, axes[:n]


def choropleth(gdf, column, ax=None, title="", cmap=HEAT_CMAP, legend_label="", scheme=None, k=5,
               label_col=None, fmt="{:.0f}"):
    """แผนที่ระดับเขตแบบมาตรฐาน: เส้นขอบบาง ไม่มีแกน มี legend"""
    if ax is None:
        fig, ax = plt.subplots(figsize=(MAP_SIZE, MAP_SIZE * MAP_ASPECT))
    kw = dict(column=column, cmap=cmap, linewidth=0.4, edgecolor="white", ax=ax,
              missing_kwds={"color": "#dddddd", "label": "ไม่มีข้อมูล"})
    if scheme:
        kw.update(scheme=scheme, k=k, legend=True,
                  legend_kwds={"title": legend_label, "fmt": "{:.1f}", "loc": "lower left", "fontsize": 12, "title_fontsize": 12})
    else:
        kw.update(legend=True, legend_kwds={"label": legend_label, "shrink": 0.6})
    n_axes = len(ax.figure.axes)
    gdf.plot(**kw)
    ax._hs_extra = ax.figure.axes[n_axes:]  # colorbar ที่เพิ่งสร้าง (ตัดภาพรายช่องให้รวม colorbar)
    for cb in ax._hs_extra:
        cb.tick_params(labelsize=12)
        cb.yaxis.label.set_size(13)
    if label_col:
        for _, r in gdf.iterrows():
            pt = r.geometry.representative_point()
            ax.annotate(str(r[label_col]), (pt.x, pt.y), ha="center", fontsize=8.5, color="#333")
    ax.set_axis_off()
    ax.set_title(title, fontsize=17)
    return ax
