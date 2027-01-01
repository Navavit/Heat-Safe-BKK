"""อ่านข้อมูลอากาศจากแพลตฟอร์ม BURANA ผ่าน API v2 เท่านั้น (ไม่ต่อฐานข้อมูล wxdb โดยตรง)

    from heatsafe import burana
    burana.tmd_sites()                  # รายชื่อสถานีของกรมอุตุนิยมวิทยา (ชื่อไทย พิกัด จังหวัด)
    burana.gsod_csv(48455, 2020)        # ค่ารายวันของสถานี-ปี ในรูปแบบไฟล์ GSOD ของ NCEI (°F)
    burana.synop_hourly(48455, t)       # synop รายชั่วโมงหลังเวลา t (เวลาไทย)
    burana.sites(province="ปทุมธานี")    # ทะเบียนจุด กรองตามจังหวัด ชื่อ หน่วยงาน แหล่งข้อมูล
    burana.obs("tmd:48455", "2026-03-01", "2026-05-31")          # ค่าตรวจวัดตามช่วงวันที่ (UTC)
    burana.prevruns("tmd:48455", "2026-03-01", "2026-05-31")     # Open-Meteo Previous Runs ณ สถานี

API: ตั้ง BURANA_API (URL ของ /v2) และ BURANA_TOKEN (token ที่ขอจาก https://navavit.github.io/burana/api.html)
"""
import io
import os
from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
import requests

API = (os.environ.get("BURANA_API") or "https://burana-api.navavit-pon.workers.dev/v2").rstrip("/")
def _token():
    """BURANA_TOKEN จาก environment หรือไฟล์ Baseline/.env (ไม่ขึ้น git)"""
    t = os.environ.get("BURANA_TOKEN", "").strip()
    env = Path(__file__).resolve().parents[2] / ".env"
    if not t and env.exists():
        t = next((ln.split("=", 1)[1].strip().strip("'\"") for ln in env.read_text().splitlines() if ln.startswith("BURANA_TOKEN=")), "")
    return t


# User-Agent: Cloudflare ปฏิเสธ "Python-urllib" (error 1010) ซึ่ง pandas ใช้อ่าน URL
AUTH = {"Authorization": f"Bearer {t}", "User-Agent": "heatsafe-bkk"} if (t := _token()) else {}


def _get(path, **q):
    r = requests.get(f"{API}/{path}", params=q, headers=AUTH, timeout=300)
    if r.status_code == 404:
        return None
    r.raise_for_status()
    return r


@lru_cache(maxsize=None)
def _csv(path, **q):
    r = _get(path, **q)
    return None if r is None else pd.read_csv(io.StringIO(r.text))


def sites(**filters):
    """ทะเบียนจุด (/v2/sites) — กรองด้วย province= name= agency= source= network= site= (คั่นหลายค่าด้วย ,)"""
    r = _get("sites", **filters)
    return pd.DataFrame(r.json()["rows"], columns=r.json()["columns"]) if r is not None else pd.DataFrame()


def _by_year(path, site, start, end, **q):
    """ขอทีละปี (gateway จำกัดความกว้างของคำขอ) แล้วรวม"""
    t0, t1 = pd.Timestamp(start), pd.Timestamp(end)
    parts = [_csv(path, site=site, **q, **{"from": f"{max(t0, pd.Timestamp(y, 1, 1)):%Y-%m-%d}",
                                           "to": f"{min(t1, pd.Timestamp(y, 12, 31)):%Y-%m-%d}"})
             for y in range(t0.year, t1.year + 1)]
    parts = [p for p in parts if p is not None and len(p)]
    return pd.concat(parts, ignore_index=True) if parts else None


def obs(site, start, end, period="hourly"):
    """ค่าตรวจวัด (/v2/obs) ของจุดหนึ่งตามช่วงวันที่ (UTC) — hourly: time_utc t2m td2m rh2m ws wd precip · daily: date t2m td2m tmax tmin precip"""
    return _by_year("obs", site, start, end, period=period)


def prevruns(site, start, end):
    """Open-Meteo Previous Runs ณ สถานี (/v2/prevruns) → site_id time_utc model lead_day t2m rh2m"""
    return _by_year("prevruns", site, start, end)


@lru_cache(maxsize=None)
def tmd_sites():
    """สถานีของกรมอุตุนิยมวิทยา → DataFrame(wmo, name, province, lat, lon)"""
    d = sites(network="tmd").rename(columns={"native_id": "wmo"})
    d["province"] = d.province_th
    d["wmo"] = pd.to_numeric(d.wmo, errors="coerce")
    d = d.dropna(subset=["wmo", "lat"])[["wmo", "name", "province", "lat", "lon"]]
    return d.astype({"wmo": int}).drop_duplicates("wmo").sort_values("wmo").reset_index(drop=True)


def gsod_csv(wmo, year):
    """ค่ารายวันของสถานีหนึ่งในปีหนึ่ง จัดเป็นคอลัมน์เดียวกับไฟล์ GSOD ของ NCEI: DATE, TEMP, DEWP, MAX, MIN (°F)
    ค่าที่ไม่มีใช้ 9999.9 ตามรูปแบบต้นทาง · คืน None ถ้าไม่มีข้อมูล"""
    d = obs(f"tmd:{int(wmo)}", f"{year}-01-01", f"{year}-12-31", period="daily")
    if d is None or d.empty:
        return None
    f = lambda c: (d[c] * 9 / 5 + 32).round(1)  # noqa: E731
    out = pd.DataFrame({"DATE": d.date, "TEMP": f("t2m"), "DEWP": f("td2m"), "MAX": f("tmax"), "MIN": f("tmin")})
    return out.fillna(9999.9).reset_index(drop=True)


def synop_hourly(wmo, after):
    """synop รายชั่วโมงของสถานี TMD หลังเวลา after (เวลาไทย) — ใช้ต่อ ISD ที่หยุดเมื่อ ส.ค. 2025
    → DataFrame(station_id, time, temp, dewp, ws, wd) เวลาไทย · คืน None ถ้าไม่มีข้อมูล"""
    t0 = pd.Timestamp(after)
    d = obs(f"tmd:{int(wmo)}", t0 - pd.Timedelta(days=1), pd.Timestamp.now())
    if d is None or d.empty:
        return None
    t = pd.to_datetime(d.time_utc) + pd.Timedelta(hours=7)
    out = pd.DataFrame({"station_id": f"ISD:{int(wmo)}", "time": t, "temp": d.t2m.values, "dewp": d.td2m.values,
                        "ws": d.ws.values, "wd": d.wd.where(d.ws > 0).values})          # ลมสงบไม่มีทิศ (เหมือน ISD)
    out = out[out.time > t0]
    return out.dropna(subset=["temp"]).reset_index(drop=True) if len(out) else None


if __name__ == "__main__":                      # ตรวจสอบเร็ว: python -m heatsafe.burana
    s = tmd_sites()
    assert {"wmo", "name", "lat", "lon"} <= set(s.columns) and len(s) > 50, s.shape
    assert len(sites(province="กรุงเทพมหานคร", network="tmd")) >= 3
    g = gsod_csv(48455, 2020)
    assert g is not None and list(g.columns) == ["DATE", "TEMP", "DEWP", "MAX", "MIN"] and len(g) > 300, g
    h = synop_hourly(48455, "2026-01-01")
    assert h is not None and h.time.min() > pd.Timestamp("2026-01-01") and np.isfinite(h.temp).all()
    p = prevruns("tmd:48455", "2026-03-01", "2026-03-31")
    assert p is not None and {"model", "lead_day", "t2m"} <= set(p.columns) and len(p) > 1000
    print("ok:", len(s), "สถานี TMD ·", len(g), "วัน (2020) ·", len(h), "ชั่วโมง (2026) ·", len(p), "แถว Previous Runs")
