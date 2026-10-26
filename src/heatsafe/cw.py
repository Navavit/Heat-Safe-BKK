"""อ่านข้อมูลอากาศจากระบบกลาง Consolidated Weather (แพ็กเกจ wxdb ที่ระบุเวอร์ชันใน requirements.txt)

ข้อมูลอ่านจาก GitHub Releases ของ Navavit/consolidated-weather โดยตรง ไม่ต้องมีสำเนาของ repository นั้นในเครื่อง
    from heatsafe import cw
    cw.tmd_sites()                  # รายชื่อสถานีของกรมอุตุนิยมวิทยา (ชื่อไทย พิกัด จังหวัด)
    cw.gsod_csv(48455, 2020)        # GSOD รายวันของสถานี-ปี ในรูปแบบไฟล์ต้นทางของ NCEI (°F)
"""
from functools import lru_cache

import numpy as np
import pandas as pd


@lru_cache(maxsize=None)
def _con(tables):
    """connection เดียวต่อชุดตาราง (โหลด manifest ครั้งเดียว) — ทุกการค้นใช้ cursor() ของตัวเอง"""
    import wxdb
    return wxdb.connect(tables=list(tables))


@lru_cache(maxsize=None)
def tmd_sites():
    """สถานีของกรมอุตุนิยมวิทยาในตาราง site → DataFrame(wmo, name, province, lat, lon)"""
    d = _con(("site",)).cursor().sql("""SELECT native_id AS wmo, name, province, lat, lon FROM site
                                WHERE network = 'tmd' AND lat IS NOT NULL ORDER BY wmo""").df()
    return d.drop_duplicates("wmo").reset_index(drop=True)


def gsod_csv(wmo, year):
    """GSOD ของสถานีหนึ่งในปีหนึ่ง (source = noaa_gsod) จัดเป็นคอลัมน์เดียวกับไฟล์ของ NCEI: DATE, TEMP, DEWP, MAX, MIN (°F)
    ค่าที่ไม่มีใช้ 9999.9 ตามรูปแบบต้นทาง · ใน wxdb เวลาเป็นปลายช่วง (00 UTC วันถัดไป) จึงเลื่อนกลับ 1 วัน
    คืน None ถ้าไม่มีข้อมูล"""
    # cursor แยกต่อการเรียก: notebook เรียกพร้อมกันหลายเธรด
    d = _con(("observation",)).cursor().sql(f"""
        SELECT time, var_id, value FROM observation
        WHERE source_id = 'noaa_gsod' AND site_id = 'tmd:{int(wmo)}' AND period_h = 24
          AND var_id IN ('t2m', 'td2m', 'tmax', 'tmin')
          AND time > TIMESTAMP '{year}-01-01' AND time <= TIMESTAMP '{year + 1}-01-01'""").df()
    if d.empty:
        return None
    w = d.pivot_table(index="time", columns="var_id", values="value")
    f = lambda c: (w[c] * 9 / 5 + 32).round(1) if c in w else pd.Series(np.nan, index=w.index)  # noqa: E731
    out = pd.DataFrame({"DATE": (w.index - pd.Timedelta(days=1)).strftime("%Y-%m-%d"),
                        "TEMP": f("t2m"), "DEWP": f("td2m"), "MAX": f("tmax"), "MIN": f("tmin")})
    return out.fillna(9999.9).reset_index(drop=True)
