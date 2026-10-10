"""ทำชื่อเขต/แขวงให้ตรงกันข้ามแหล่งข้อมูล แล้วจับคู่กับรหัสเขต (DISTRICT_CODE 4 หลัก เช่น 1001 = พระนคร)

แต่ละแหล่งสะกดไม่เหมือนกัน เช่น "เขตพระนคร ", "พระนคร", "ราษฏร์บูรณะ" (ฏ) กับ "ราษฎร์บูรณะ" (ฎ)
"""
import re
import unicodedata

import pandas as pd

# สะกดแปรผันที่พบจริง → ชื่อมาตรฐาน (ตามชั้นขอบเขตของสำนักการวางผังฯ)
_ALIASES = {
    "ราษฏร์บูรณะ": "ราษฎร์บูรณะ",
    "ป้อมปราบ": "ป้อมปราบศัตรูพ่าย",
    "ป้อมปราบฯ": "ป้อมปราบศัตรูพ่าย",
    "บางกอกใหญ": "บางกอกใหญ่",
    "สัมพันธ์วงศ์": "สัมพันธวงศ์",
    "สัมพันธวงค์": "สัมพันธวงศ์",
    "บางคอแหลม ": "บางคอแหลม",
    "ทวีวัฒน": "ทวีวัฒนา",
    "บึ่งกุ่ม": "บึงกุ่ม",
}


def clean(name):
    """ตัดคำนำหน้า (เขต/แขวง/สำนักงานเขต) ช่องว่าง และ normalize unicode"""
    if name is None or (isinstance(name, float) and pd.isna(name)):
        return None
    s = unicodedata.normalize("NFC", str(name)).strip()
    s = s.replace("เเ", "แ")                  # พิมพ์ สระเอ 2 ตัว แทน สระแอ (พบบ่อย)
    s = re.sub(r"^(สำนักงานเขต|เขต|แขวง)\s*", "", s)
    s = re.sub(r"\s+", "", s)
    return _ALIASES.get(s, s)


def district_lookup(districts):
    """dict ชื่อเขต (clean) → DISTRICT_CODE จาก GeoDataFrame ขอบเขต (คอลัมน์ dcode, dname)"""
    return {clean(n): c for n, c in zip(districts["dname"], districts["dcode"])}


def add_dcode(df, col, lookup, out="dcode"):
    """เพิ่มคอลัมน์รหัสเขต แล้วเตือนถ้ามีชื่อที่จับคู่ไม่ได้ (ไม่ทิ้งแถวเงียบ ๆ)"""
    df = df.copy()
    df[out] = df[col].map(lambda x: lookup.get(clean(x)))
    miss = sorted({str(x) for x, c in zip(df[col], df[out]) if c is None and pd.notna(x)})
    if miss:
        print(f"⚠️ จับคู่รหัสเขตไม่ได้ {len(miss)} ชื่อ: {miss[:15]}")
    return df
