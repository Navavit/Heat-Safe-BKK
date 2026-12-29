"""พยากรณ์ภัยความร้อน กรุงเทพมหานคร ระดับแขวง (180) และระดับเขต (50)

ข้อมูลเข้า: API ของแพลตฟอร์ม BURANA (ไม่เรียกแหล่งพยากรณ์โดยตรง)
  data/api/v1/points/bkk_subdistrict.json = ค่ารายวันต่อแบบจำลอง 7 วัน ณ 180 แขวง (tmax, tmin, rh_min, hi_max_raw, rain)
  hi_max_raw = ดัชนีความร้อนสูงสุดรายวัน ตามสมการ NWS (Rothfusz 1990) ยังไม่ปรับแก้

วิธีการ (ส่วนของแอป)
  1. ปรับแก้ความเอนเอียงของ HI สูงสุดต่อโมเดลต่อระยะล่วงหน้า (resources/heatsafe_calibration.json
     จาก analysis/heat_forecast_backtest.ipynb ซึ่งอ่านค่าตรวจวัดจาก BURANA) — ใช้เฉพาะโมเดลที่มีค่าปรับแก้
  2. ระดับเตือนภัยตามเกณฑ์กรุงเทพมหานคร (สอดคล้องกรมอนามัย): เขียว 27.0–32.9 · เหลือง 33.0–41.9 · ส้ม 42.0–51.9 · แดง ≥ 52.0 °C
     ความน่าจะเป็นเกินเกณฑ์ = สัดส่วนของโมเดลที่ HI สูงสุด (ปรับแก้แล้ว) ถึงเกณฑ์ (multi-model ensemble)
  3. ระดับเขต = แขวงที่ร้อนที่สุดของเขตนั้นในแต่ละวัน (เตือนตามส่วนที่เสี่ยงที่สุดของพื้นที่)

ผลลัพธ์
  <archive>/latest.json              ผลรอบล่าสุด (หน้าเว็บ → data/forecast.json)
  <archive>/daily/<วันที่>.csv.gz     ค่ารายวันต่อโมเดลต่อแขวง (วันละครั้ง สำหรับทดสอบย้อนหลัง)
  <archive>/hist/<วันที่>.json        ผลย้อนหลังให้หน้าเว็บเลือกดู

ใช้งาน: python -m heatsafe.forecast <archive_dir> [<site_dir>]   (HEATSAFE_API=<url> เพื่อใช้ API อื่น)
"""
import gzip
import json
import os
import shutil
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources"
# API ของ BURANA ต้องใช้ token (secret BURANA_TOKEN) — ไม่มี token ยังอ่าน URL สาธารณะเดิมได้จนกว่าจะปิด
API = os.environ.get("HEATSAFE_API") or "https://navavit.github.io/burana/data/api/v1/points/bkk_subdistrict.json"
AUTH = {"Authorization": f"Bearer {t}"} if (t := os.environ.get("BURANA_TOKEN", "").strip()) else {}
RAIN_MM = 1.0
LEVELS = [(27.0, "เขียว", "เฝ้าระวัง"), (33.0, "เหลือง", "เตือนภัย"), (42.0, "ส้ม", "อันตราย"), (52.0, "แดง", "อันตรายมาก")]


def level(v):
    """0 = ต่ำกว่าเฝ้าระวัง, 1 เขียว, 2 เหลือง, 3 ส้ม, 4 แดง"""
    return None if v is None or np.isnan(v) else int(np.digitize(v, [lv[0] for lv in LEVELS]))


def load_api(url=API):
    """API ของ BURANA → (ค่ารายวันต่อจุดต่อโมเดล, เวลาออกพยากรณ์, รายชื่อโมเดล)"""
    if url.startswith("http"):
        r = requests.get(url, headers=AUTH, timeout=120)
        r.raise_for_status()
        js = r.json()
    else:
        js = json.loads(Path(url).read_text(encoding="utf-8"))
    d = pd.DataFrame(js["rows"], columns=js["columns"]).astype({"code": str})
    d["date"] = pd.to_datetime(d.date)
    return d, pd.Timestamp(js["generated"]), [m["name"] for m in js["models"]]


def correct(d, cal):
    """ปรับแก้ HI สูงสุดต่อโมเดลต่อระยะล่วงหน้า · ตัดโมเดลที่ไม่มีค่าปรับแก้"""
    bias = cal["bias_himax_by_model_leadday"]
    d = d[d.model.isin(bias)].copy()
    d["bias"] = [bias[m].get(str(max(1, min(7, ld))), np.nan) for m, ld in zip(d.model, d.lead_day)]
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


def build(d, units):
    sub = summarize(d)
    dist = by_district(sub, units)
    u = units.set_index("code")
    subdistrict = [{"code": c, "name": r.sname, "name_en": r.sname_en, "dcode": r.dcode, "dname": r.dname, "dname_en": r.dname_en,
                    "lat": r.lat, "lon": r.lon, "days": sub.get(c, [])} for c, r in u.iterrows()]
    first = units.drop_duplicates("dcode").set_index("dcode")
    district = [{"code": dc, "name": first.loc[dc, "dname"], "name_en": first.loc[dc, "dname_en"],
                 "n_sub": int((units.dcode == dc).sum()), "days": days} for dc, days in dist.items()]
    return {"district": district, "subdistrict": subdistrict}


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
    raw, issued, api_models = load_api()
    d = correct(raw, cal)
    levels = build(d, units)
    now = pd.Timestamp.now(tz="Asia/Bangkok")
    payload = {
        "generated": issued.isoformat(timespec="minutes"),
        "fetched": now.isoformat(timespec="minutes"),
        "models": sorted(d.model.unique()),
        "models_excluded": sorted(set(api_models) - set(d.model)),
        "levels": [{"min": lv[0], "color": lv[1], "label": lv[2]} for lv in LEVELS],
        "rain_threshold_mm": RAIN_MM,
        "calibration": {k: cal.get(k) for k in ("generated", "source", "method", "period", "stations", "skill_multimodel",
                                                "skill_hi_hotdays", "alert_orange", "brier_skill")},
        "units": levels,
    }
    (archive / "latest.json").write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False, separators=(",", ":")),
                                         encoding="utf-8")
    # เก็บวันละครั้ง (รอบแรกของ BURANA ที่ออกหลัง 07:00 น.) ไว้ทดสอบย้อนหลังรายวันที่ระยะ 0–6 วัน
    dfile = archive / "daily" / f"{issued:%Y-%m-%d}.csv.gz"
    if issued.hour >= 7 and not dfile.exists():
        dfile.parent.mkdir(exist_ok=True)
        with gzip.open(dfile, "wt", encoding="utf-8") as fh:
            d.rename(columns={"code": "scode"}).assign(date=d.date.dt.strftime("%Y-%m-%d"), issued=issued.strftime("%Y-%m-%d %H:%M")).round(2).to_csv(fh, index=False)
        # รอบเดียวกันเก็บเป็นผลย้อนหลังให้หน้าเว็บเลือกดู
        (archive / "hist").mkdir(exist_ok=True)
        shutil.copy(archive / "latest.json", archive / "hist" / f"{issued:%Y-%m-%d}.json")
    print(f"HEAT-SAFE: {len(levels['subdistrict'])} แขวง · {len(levels['district'])} เขต · {d.model.nunique()} โมเดล · ออก {issued:%Y-%m-%d %H:%M}")
    if site:
        publish(archive, site)


def publish(archive, site):
    """หน้าเว็บ + ผลล่าสุด + ผลย้อนหลังรายวัน (data/hist/<วันที่>.json และรายการ index.json)"""
    archive, site = Path(archive), Path(site)
    shutil.copytree(ROOT / "web", site, dirs_exist_ok=True)
    (site / "data").mkdir(exist_ok=True)
    shutil.copy(archive / "latest.json", site / "data" / "forecast.json")
    try:                                                           # ภาพสรุปรายวัน — ถ้าสร้างไม่ได้ หน้าเว็บยังขึ้นได้
        from heatsafe import infographic
        infographic.make(json.loads((archive / "latest.json").read_text(encoding="utf-8")), site / "data" / "infographic.png")
    except Exception as e:
        print(f"⚠️ infographic: {e}")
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
    assert level(42.0) == 3 and level(26.9) == 0
    cal = {"bias_himax_by_model_leadday": {"M": {"1": -2.0}}}
    x = correct(pd.DataFrame({"model": ["M", "X"], "lead_day": [0, 0], "hi_max_raw": [40.0, 40.0]}), cal)
    assert list(x.model) == ["M"] and x.hi_max.iloc[0] == 42.0, x
    print("selfcheck ok")


if __name__ == "__main__":
    if sys.argv[1:] == ["--selfcheck"]:
        _selfcheck()
    elif sys.argv[1:2] == ["--backfill"]:
        backfill(sys.argv[2])
    else:
        run(sys.argv[1] if len(sys.argv) > 1 else ROOT / "archive", sys.argv[2] if len(sys.argv) > 2 else None)
