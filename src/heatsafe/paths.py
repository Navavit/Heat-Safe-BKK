"""ตำแหน่งโฟลเดอร์มาตรฐานของโครงการ (อ้างอิงจากตำแหน่งไฟล์นี้ ไม่ขึ้นกับ cwd)"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
RAW = DATA / "raw"
INTERIM = DATA / "interim"
PROCESSED = DATA / "processed"
OUTPUTS = ROOT / "outputs"
FIGURES = OUTPUTS / "figures"
MAPS = OUTPUTS / "maps"
REPORTS = OUTPUTS / "reports"
CATALOG = ROOT / "catalog"

for _p in (RAW, INTERIM, PROCESSED, FIGURES, MAPS, REPORTS, CATALOG):
    _p.mkdir(parents=True, exist_ok=True)


def raw(*parts):
    """path ใต้ data/raw พร้อมสร้างโฟลเดอร์แม่"""
    p = RAW.joinpath(*parts)
    p.parent.mkdir(parents=True, exist_ok=True)
    return p
