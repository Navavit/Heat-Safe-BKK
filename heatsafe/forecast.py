"""พยากรณ์ภัยความร้อน กรุงเทพมหานคร ระดับแขวง (180) และระดับเขต (50)

วิธีการ
  1. พยากรณ์รายชั่วโมงล่วงหน้า 7 วัน ณ จุดตัวแทนของ 180 แขวง (resources/subdistricts.csv)
     จาก Open-Meteo Forecast API เฉพาะโมเดลที่มีค่าปรับแก้ (resources/heatsafe_calibration.json)
     รายชื่อโมเดลตรงกับทะเบียนแบบจำลองของ BURANA (weather_core.DETERMINISTIC_MODELS)
  2. ดัชนีความร้อน (Heat Index) รายชั่วโมงของแต่ละโมเดลด้วยสมการของ NWS (Rothfusz 1990; Steadman 1979)
  3. ปรับแก้ความเอนเอียง (bias) ของ HI สูงสุดรายวันต่อโมเดลต่อระยะล่วงหน้า ด้วยผลทดสอบย้อนหลัง
     ที่สถานีในกรุงเทพมหานคร (analysis/heat_forecast_backtest.ipynb ซึ่งอ่านค่าตรวจวัดจาก BURANA)
  4. ระดับเตือนภัยตามเกณฑ์กรุงเทพมหานคร (สอดคล้องกรมอนามัย): เขียว 27.0–32.9 · เหลือง 33.0–41.9 · ส้ม 42.0–51.9 · แดง ≥ 52.0 °C
     ความน่าจะเป็นเกินเกณฑ์ = สัดส่วนของโมเดลที่ HI สูงสุด (ปรับแก้แล้ว) ถึงเกณฑ์ (multi-model ensemble)
  5. ระดับเขต = แขวงที่ร้อนที่สุดของเขตนั้นในแต่ละวัน (เตือนตามส่วนที่เสี่ยงที่สุดของพื้นที่)

ผลลัพธ์
  <archive>/latest.json              ผลรอบล่าสุด (คัดลอกขึ้นหน้าเว็บ → data/forecast.json)
  <archive>/daily/<วันที่>.csv.gz     ค่ารายวันต่อโมเดลต่อแขวง (วันละครั้ง สำหรับทดสอบย้อนหลัง)

ใช้งาน: python -m heatsafe.forecast <archive_dir> [<site_dir>]
"""
import gzip
import json
import shutil
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources"
URL = "https://api.open-meteo.com/v1/forecast"
BATCH = 10                                   # จุดต่อคำขอ
DAYS = 7
RAIN_MM = 1.0
LEVELS = [(27.0, "เขียว", "เฝ้าระวัง"), (33.0, "เหลือง", "เตือนภัย"), (42.0, "ส้ม", "อันตราย"), (52.0, "แดง", "อันตรายมาก")]
# คีย์ Open-Meteo → ชื่อ (ตามทะเบียนของ BURANA) · ใช้เฉพาะที่มีค่าปรับแก้ในไฟล์ calibration
MODELS = {"ecmwf_ifs": "ECMWF IFS", "ukmo_global_deterministic_10km": "UKMO UM", "kma_gdps": "KMA GDPS", "gfs_global": "NOAA GFS",
          "icon_global": "DWD ICON", "cma_grapes_global": "CMA GRAPES", "bom_access_global": "BOM ACCESS-G", "gem_global": "ECCC GEM",
          "ecmwf_aifs025_single": "ECMWF AIFS", "ncep_aigfs025": "NOAA AIGFS", "meteofrance_arpege_world": "MF ARPEGE", "jma_gsm": "JMA GSM"}


def heat_index_c(t_c, rh):
    """Heat Index (°C) ตามสมการ NWS — ใช้สมการอย่างง่ายเมื่อ HI < 80 °F และปรับแก้ช่วงความชื้นต่ำ/สูง"""
    t = np.asarray(t_c, dtype=float) * 9 / 5 + 32
    rh = np.asarray(rh, dtype=float)
    hi = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094)
    full = (-42.379 + 2.04901523 * t + 10.14333127 * rh - 0.22475541 * t * rh - 6.83783e-3 * t ** 2
            - 5.481717e-2 * rh ** 2 + 1.22874e-3 * t ** 2 * rh + 8.5282e-4 * t * rh ** 2 - 1.99e-6 * t ** 2 * rh ** 2)
    adj1 = ((13 - rh) / 4) * np.sqrt(np.clip((17 - np.abs(t - 95)) / 17, 0, None))
    full = np.where((rh < 13) & (t >= 80) & (t <= 112), full - adj1, full)
    full = np.where((rh > 85) & (t >= 80) & (t <= 87), full + ((rh - 85) / 10) * ((87 - t) / 5), full)
    return (np.where((hi + t) / 2 >= 80, full, hi) - 32) * 5 / 9


def level(v):
    """0 = ต่ำกว่าเฝ้าระวัง, 1 เขียว, 2 เหลือง, 3 ส้ม, 4 แดง"""
    return None if v is None or np.isnan(v) else int(np.digitize(v, [lv[0] for lv in LEVELS]))


def fetch(points, models):
    """พยากรณ์รายชั่วโมง (เวลาท้องถิ่น) → DataFrame ยาว: code, time, model, t, rh, rain"""
    s = requests.Session()
    rows = []
    for i in range(0, len(points), BATCH):
        part = points.iloc[i:i + BATCH]
        for attempt in range(4):
            r = s.get(URL, params={
                "latitude": ",".join(f"{x:.4f}" for x in part.lat), "longitude": ",".join(f"{x:.4f}" for x in part.lon),
                "hourly": "temperature_2m,relative_humidity_2m,precipitation", "models": ",".join(models),
                "forecast_days": DAYS, "timezone": "Asia/Bangkok"}, timeout=120)
            if r.status_code != 429 and r.status_code < 500:
                break
            time.sleep(30 * (attempt + 1))
        r.raise_for_status()
        js = r.json()
        js = js if isinstance(js, list) else [js]
        for code, j in zip(part.code, js):
            h = j["hourly"]
            t = pd.to_datetime(h["time"])
            for key, name in models.items():
                tt = h.get(f"temperature_2m_{key}")
                if tt is None or all(v is None for v in tt):
                    continue
                num = lambda v: pd.to_numeric(pd.Series(h.get(v)), errors="coerce")  # noqa: E731
                rows.append(pd.DataFrame({"code": code, "time": t, "model": name, "t": num(f"temperature_2m_{key}"),
                                          "rh": num(f"relative_humidity_2m_{key}"), "rain": num(f"precipitation_{key}")}))
        time.sleep(1)                                                 # เว้นจังหวะตามขีดจำกัดต่อนาทีของ Open-Meteo
    return pd.concat(rows, ignore_index=True)


def daily(df, cal, today):
    """ค่ารายวันต่อจุดต่อโมเดล พร้อม HI สูงสุดที่ปรับแก้แล้ว"""
    df = df.assign(hi=heat_index_c(df.t, df.rh), date=df.time.dt.normalize())
    d = df.groupby(["code", "model", "date"]).agg(n=("t", "size"), tmax=("t", "max"), tmin=("t", "min"), rh_min=("rh", "min"),
                                                  hi_max_raw=("hi", "max"), rain=("rain", "sum")).reset_index()
    d = d[d.n >= 20]                                                  # วันที่มีค่าเกือบครบ 24 ชม.
    d["lead_day"] = (d.date - today).dt.days
    d = d[d.lead_day.between(0, DAYS - 1)].copy()
    bias = cal["bias_himax_by_model_leadday"]
    d["bias"] = [bias.get(m, {}).get(str(max(1, min(7, ld))), np.nan) for m, ld in zip(d.model, d.lead_day)]
    d["hi_max"] = d.hi_max_raw - d.bias
    return d


def summarize(d):
    """ค่ารวมหลายโมเดลต่อจุดต่อวัน → {code: [day, ...]}"""
    out = {}
    for (code, date), x in d.groupby(["code", "date"]):
        hi = x.hi_max.dropna()
        med = float(hi.median()) if len(hi) else np.nan
        out.setdefault(code, []).append({
            "date": str(date.date()), "lead_day": int(x.lead_day.iloc[0]), "n_models": int(len(hi)),
            "hi": _r(med), "hi_raw": _r(x.hi_max_raw.median()), "hi_lo": _r(hi.min()), "hi_hi": _r(hi.max()),
            "lvl": level(med), "p_yellow": _p(hi >= 33), "p_orange": _p(hi >= 42), "p_red": _p(hi >= 52),
            "tmax": _r(x.tmax.median()), "tmin": _r(x.tmin.median()), "rh_min": _r(x.rh_min.median(), 0),
            "rain": _r(x.rain.median()), "p_rain": _p(x.rain >= RAIN_MM)})
    return out


def by_district(sub, units):
    """ระดับเขต: แต่ละวันใช้ค่าของแขวงที่ HI สูงสุดในเขตนั้น และบอกว่าเป็นแขวงใด (hot)"""
    out = {}
    for dcode, g in units.groupby("dcode"):
        days = {}
        for code in g.code:
            for day in sub.get(code, []):
                cur = days.get(day["date"])
                if cur is None or (day["hi"] if day["hi"] is not None else -99) > (cur["hi"] if cur["hi"] is not None else -99):
                    days[day["date"]] = {**day, "hot": code}
        out[dcode] = [days[k] for k in sorted(days)]
    return out


def build(df, units, cal, today):
    d = daily(df, cal, today)
    sub = summarize(d)
    dist = by_district(sub, units)
    u = units.set_index("code")
    subdistrict = [{"code": c, "name": r.sname, "name_en": r.sname_en, "dcode": r.dcode, "dname": r.dname, "dname_en": r.dname_en,
                    "lat": r.lat, "lon": r.lon, "days": sub.get(c, [])} for c, r in u.iterrows()]
    first = units.drop_duplicates("dcode").set_index("dcode")
    district = [{"code": dc, "name": first.loc[dc, "dname"], "name_en": first.loc[dc, "dname_en"],
                 "n_sub": int((units.dcode == dc).sum()), "days": days} for dc, days in dist.items()]
    return d, {"district": district, "subdistrict": subdistrict}


def _r(v, nd=1):
    return None if v is None or pd.isna(v) else round(float(v), nd)


def _p(mask):
    mask = pd.Series(mask)
    return None if not len(mask) else int(round(100 * mask.mean()))


def run(archive, site=None):
    archive = Path(archive)
    archive.mkdir(parents=True, exist_ok=True)
    cal = json.loads((RES / "heatsafe_calibration.json").read_text(encoding="utf-8"))
    units = pd.read_csv(RES / "subdistricts.csv", dtype={"scode": str, "dcode": str}).rename(columns={"scode": "code"})
    models = {k: n for k, n in MODELS.items() if n in cal["bias_himax_by_model_leadday"]}
    now = pd.Timestamp.now(tz="Asia/Bangkok")
    df = fetch(units, models)
    d, levels = build(df, units, cal, now.tz_localize(None).normalize())
    payload = {
        "generated": now.isoformat(timespec="minutes"),
        "models": sorted(df.model.unique()),
        "models_excluded": sorted(n for n in MODELS.values() if n not in models.values()),
        "levels": [{"min": lv[0], "color": lv[1], "label": lv[2]} for lv in LEVELS],
        "rain_threshold_mm": RAIN_MM,
        "calibration": {k: cal.get(k) for k in ("generated", "source", "method", "period", "stations", "skill_multimodel",
                                                "skill_hi_hotdays", "alert_orange", "brier_skill")},
        "units": levels,
    }
    (archive / "latest.json").write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False, separators=(",", ":")),
                                         encoding="utf-8")
    # เก็บวันละครั้ง (รอบแรกหลัง 07:00 น.) ไว้ทดสอบย้อนหลังรายวันที่ระยะ 0–6 วัน
    dfile = archive / "daily" / f"{now:%Y-%m-%d}.csv.gz"
    if now.hour >= 7 and not dfile.exists():
        dfile.parent.mkdir(exist_ok=True)
        with gzip.open(dfile, "wt", encoding="utf-8") as fh:
            d.rename(columns={"code": "scode"}).assign(issued=now.strftime("%Y-%m-%d %H:%M")).drop(columns=["n"]).round(2).to_csv(fh, index=False)
        # รอบเดียวกันเก็บเป็นผลย้อนหลังให้หน้าเว็บเลือกดู
        (archive / "hist").mkdir(exist_ok=True)
        shutil.copy(archive / "latest.json", archive / "hist" / f"{now:%Y-%m-%d}.json")
    print(f"HEAT-SAFE: {len(levels['subdistrict'])} แขวง · {len(levels['district'])} เขต · {len(models)} โมเดล · {now:%Y-%m-%d %H:%M}")
    if site:
        publish(archive, site)


def publish(archive, site):
    """หน้าเว็บ + ผลล่าสุด + ผลย้อนหลังรายวัน (data/hist/<วันที่>.json และรายการ index.json)"""
    archive, site = Path(archive), Path(site)
    shutil.copytree(ROOT / "web", site, dirs_exist_ok=True)
    (site / "data").mkdir(exist_ok=True)
    shutil.copy(archive / "latest.json", site / "data" / "forecast.json")
    if (archive / "hist").exists():
        shutil.copytree(archive / "hist", site / "data" / "hist", dirs_exist_ok=True)
        dates = sorted((f.stem for f in (archive / "hist").glob("*.json")), reverse=True)
        (site / "data" / "hist" / "index.json").write_text(json.dumps(dates))


def backfill(archive):
    """แปลงไฟล์รายวันรุ่นเดิม (รายเขต, คอลัมน์ dcode, ก่อนแยกจาก BURANA) เป็นผลย้อนหลัง hist/<วันที่>.json ระดับเขตอย่างเดียว"""
    archive = Path(archive)
    cal = json.loads((RES / "heatsafe_calibration.json").read_text(encoding="utf-8"))
    names = pd.read_csv(RES / "subdistricts.csv", dtype={"dcode": str}).drop_duplicates("dcode").set_index("dcode")
    (archive / "hist").mkdir(exist_ok=True)
    n = 0
    for f in sorted((archive / "daily").glob("*.csv.gz")):
        out = archive / "hist" / f"{f.name[:10]}.json"
        d = pd.read_csv(f, dtype={"dcode": str})
        if out.exists() or "dcode" not in d:
            continue
        d = d.rename(columns={"dcode": "code"}).assign(date=lambda x: pd.to_datetime(x.date))
        sub = summarize(d)
        district = [{"code": c, "name": names.loc[c, "dname"], "name_en": names.loc[c, "dname_en"], "days": days} for c, days in sub.items()]
        issued = pd.Timestamp(d.issued.iloc[0]).tz_localize("Asia/Bangkok")
        payload = {"generated": issued.isoformat(timespec="minutes"), "models": sorted(d.model.unique()), "models_excluded": [],
                   "rain_threshold_mm": RAIN_MM, "calibration": {}, "units": {"district": district, "subdistrict": []},
                   "note": "รุ่นเดิม: จุดตัวแทนรายเขต ยังไม่มีระดับแขวง"}
        out.write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False, separators=(",", ":")), encoding="utf-8")
        n += 1
    print(f"backfill: {n} วัน")


def _selfcheck():
    units = pd.DataFrame({"code": ["a1", "a2", "b1"], "dcode": ["A", "A", "B"]})
    sub = {"a1": [{"date": "2027-04-01", "hi": 40.0}], "a2": [{"date": "2027-04-01", "hi": 43.5}], "b1": [{"date": "2027-04-01", "hi": None}]}
    got = by_district(sub, units)
    assert got["A"][0]["hot"] == "a2" and got["A"][0]["hi"] == 43.5, got
    assert got["B"][0]["hot"] == "b1"
    assert level(42.0) == 3 and level(26.9) == 0 and abs(float(heat_index_c(35, 60)) - 45.1) < 0.3
    print("selfcheck ok")


if __name__ == "__main__":
    if sys.argv[1:] == ["--selfcheck"]:
        _selfcheck()
    elif sys.argv[1:2] == ["--backfill"]:
        backfill(sys.argv[2])
    else:
        run(sys.argv[1] if len(sys.argv) > 1 else ROOT / "archive", sys.argv[2] if len(sys.argv) > 2 else None)
