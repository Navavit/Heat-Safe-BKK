"""อ่านข้อมูลอากาศจากแพลตฟอร์ม BURANA ผ่าน API v1 เท่านั้น (ไม่ต่อฐานข้อมูล wxdb โดยตรง)

    from heatsafe import burana
    burana.tmd_sites()                  # รายชื่อสถานีของกรมอุตุนิยมวิทยา (ชื่อไทย พิกัด จังหวัด)
    burana.gsod_csv(48455, 2020)        # ค่ารายวันของสถานี-ปี ในรูปแบบไฟล์ GSOD ของ NCEI (°F)
    burana.synop_hourly(48455, t)       # synop รายชั่วโมงหลังเวลา t (เวลาไทย)

API: ตั้ง BURANA_API (URL) และ BURANA_TOKEN (token ที่ขอจาก https://navavit.github.io/burana/api.html) — ชุดสถานี "bkk" ของ BURANA
"""
import os
from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
import requests

API = (os.environ.get("BURANA_API") or "https://burana-api.navavit-pon.workers.dev/api-v1").rstrip("/")
def _token():
    """BURANA_TOKEN จาก environment หรือไฟล์ Baseline/.env (ไม่ขึ้น git)"""
    t = os.environ.get("BURANA_TOKEN", "").strip()
    env = Path(__file__).resolve().parents[2] / ".env"
    if not t and env.exists():
        t = next((ln.split("=", 1)[1].strip().strip("'\"") for ln in env.read_text().splitlines() if ln.startswith("BURANA_TOKEN=")), "")
    return t


# User-Agent: Cloudflare ปฏิเสธ "Python-urllib" (error 1010) ซึ่ง pandas ใช้อ่าน URL
AUTH = {"Authorization": f"Bearer {t}", "User-Agent": "heatsafe-bkk"} if (t := _token()) else {}


@lru_cache(maxsize=None)
def _json(name):
    r = requests.get(f"{API}/{name}", headers=AUTH, timeout=60)
    r.raise_for_status()
    return r.json()


@lru_cache(maxsize=None)
def _csv(url):
    return pd.read_csv(url, storage_options=AUTH or None)


def stations(stationset="bkk"):
    """ดัชนีชุดสถานี: sites, และ URL ของไฟล์ hourly/daily (รายปี) prevruns (รายเดือน)"""
    return _json(f"stations_{stationset}.json")


def _part(kind, key, stationset="bkk"):
    url = stations(stationset)[kind]["files"].get(str(key))
    return None if url is None else _csv(url)


@lru_cache(maxsize=None)
def tmd_sites():
    """สถานีของกรมอุตุนิยมวิทยา → DataFrame(wmo, name, province, lat, lon)"""
    j = _json("sites_tmd.json")
    d = pd.DataFrame(j["rows"], columns=j["columns"])
    d["wmo"] = pd.to_numeric(d.wmo, errors="coerce")
    return d.dropna(subset=["wmo"]).astype({"wmo": int}).sort_values("wmo").reset_index(drop=True)


def gsod_csv(wmo, year):
    """ค่ารายวันของสถานีหนึ่งในปีหนึ่ง จัดเป็นคอลัมน์เดียวกับไฟล์ GSOD ของ NCEI: DATE, TEMP, DEWP, MAX, MIN (°F)
    ค่าที่ไม่มีใช้ 9999.9 ตามรูปแบบต้นทาง · คืน None ถ้าไม่มีข้อมูล (สถานีนอกชุด bkk หรือปีที่ไม่มี)"""
    d = _part("daily", year)
    if d is None:
        return None
    d = d[d.site_id == f"tmd:{int(wmo)}"]
    if d.empty:
        return None
    f = lambda c: (d[c] * 9 / 5 + 32).round(1)  # noqa: E731
    out = pd.DataFrame({"DATE": d.date, "TEMP": f("t2m"), "DEWP": f("td2m"), "MAX": f("tmax"), "MIN": f("tmin")})
    return out.fillna(9999.9).reset_index(drop=True)


def synop_hourly(wmo, after):
    """synop รายชั่วโมงของสถานี TMD หลังเวลา after (เวลาไทย) — ใช้ต่อ ISD ที่หยุดเมื่อ ส.ค. 2025
    → DataFrame(station_id, time, temp, dewp, ws, wd) เวลาไทย · คืน None ถ้าไม่มีข้อมูล"""
    t0 = pd.Timestamp(after)
    parts = [_part("hourly", y) for y in range(t0.year, pd.Timestamp.now().year + 1)]
    d = pd.concat([p[p.site_id == f"tmd:{int(wmo)}"] for p in parts if p is not None], ignore_index=True) if any(
        p is not None for p in parts) else pd.DataFrame()
    if d.empty:
        return None
    t = pd.to_datetime(d.time_utc) + pd.Timedelta(hours=7)
    out = pd.DataFrame({"station_id": f"ISD:{int(wmo)}", "time": t, "temp": d.t2m.values, "dewp": d.td2m.values,
                        "ws": d.ws.values, "wd": d.wd.where(d.ws > 0).values})          # ลมสงบไม่มีทิศ (เหมือน ISD)
    out = out[out.time > t0]
    return out.dropna(subset=["temp"]).reset_index(drop=True) if len(out) else None


if __name__ == "__main__":                      # ตรวจสอบเร็ว: python -m heatsafe.burana
    s = tmd_sites()
    assert {"wmo", "name", "lat", "lon"} <= set(s.columns) and len(s) > 50, s.shape
    g = gsod_csv(48455, 2020)
    assert g is not None and list(g.columns) == ["DATE", "TEMP", "DEWP", "MAX", "MIN"] and len(g) > 300, g
    h = synop_hourly(48455, "2026-01-01")
    assert h is not None and h.time.min() > pd.Timestamp("2026-01-01") and np.isfinite(h.temp).all()
    print("ok:", len(s), "สถานี TMD ·", len(g), "วัน (2020) ·", len(h), "ชั่วโมง (2026)")
