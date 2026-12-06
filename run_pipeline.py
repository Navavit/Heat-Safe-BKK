#!/usr/bin/env python
"""HEAT-SAFE Bangkok Baseline — รันทั้งระบบตามลำดับ แล้ว (ถ้าระบุ) ออกเวอร์ชันใหม่

ลำดับขั้น (ดูรายละเอียดใน README หัวข้อ "ลำดับการทำงานของระบบ"):

  1 collect   NB01–NB05  ดึงข้อมูลจากแหล่งต้นทาง + เตรียมข้อมูล (ขอบเขต ประชากร กลุ่มเปราะบาง การเข้าถึง สถานี/ลม)
  2 gee       NB06       ดาวเทียม/แบบจำลองจาก Google Earth Engine (LST, NDVI, ERA5, อาคาร, การระบายอากาศ)
  3 baseline  NB07       ตาราง baseline 50 เขต + HVI + ชุมชนผู้สมัคร
    targets   NB09       เทียบเขตเป้าหมายที่ทีมพิจารณากับ HVI/ตัวชี้วัด + ความละเอียดของข้อมูล + ชุมชน
    forecast  (BURANA)   ดึงผลทดสอบพยากรณ์ย้อนหลังที่สถานีใน กทม. จาก BURANA (analysis/heat_backtest) → data/burana/
  4 map       NB08       แผนที่ GeoLibre → อัปโหลดเป็นเวอร์ชันใหม่ (ลิงก์เดิม) + ลิงก์ใน README
  5 catalog   NB00       catalog แหล่งข้อมูล ตารางสรุป Excel และตารางใน README
  6 slides    build_deck.js  สไลด์ .pptx (อ่านรูป/ตาราง/catalog ล่าสุด)
  7 check     ลบ widget metadata, ตรวจไม่ให้มี GEE project id / token หลุด
  8 release   (เฉพาะเมื่อใส่ --version) VERSION + CHANGELOG → git commit + tag → push → GitHub release

ตัวอย่าง:
  python run_pipeline.py                         # รันทุกขั้น ยกเว้น release (อัปเดตข้อมูลประจำเดือน)
  python run_pipeline.py --version 2.1.0         # รันทุกขั้น แล้วออกเวอร์ชัน v2.1.0 (ต้องเขียน CHANGELOG ก่อน)
  python run_pipeline.py --from baseline         # เริ่มที่ NB07 (ข้อมูลต้นทางไม่เปลี่ยน)
  python run_pipeline.py --only slides           # สร้างสไลด์อย่างเดียว
  python run_pipeline.py --no-publish            # ไม่อัปโหลดแผนที่ขึ้น share.geolibre.app
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
NB = ROOT / "notebooks"
SLIDES = ROOT / "outputs" / "slides"
REPORTS = ROOT / "outputs" / "reports"
PY = ROOT / ".venv" / "bin" / "python"
JUPYTER = ROOT / ".venv" / "bin" / "jupyter"

STAGES = [
    ("collect", "ดึงข้อมูล + เตรียมข้อมูล", ["NB01", "NB02", "NB03", "NB04", "NB05"]),
    ("gee", "Google Earth Engine (ดาวเทียม/ERA5/การระบายอากาศ)", ["NB06"]),
    ("baseline", "ตาราง baseline + HVI", ["NB07"]),
    ("targets", "เปรียบเทียบเขตเป้าหมาย", ["NB09"]),
    ("forecast", "ผลทดสอบพยากรณ์ย้อนหลังจาก BURANA", []),
    ("map", "แผนที่ GeoLibre", ["NB08"]),
    ("catalog", "catalog + README", ["NB00"]),
    ("slides", "สไลด์ .pptx", []),
    ("check", "ตรวจความเรียบร้อย/ความลับ", []),
    ("release", "ออกเวอร์ชัน (git tag + push + GitHub release)", []),
]
NAMES = [s[0] for s in STAGES]


def log(msg):
    print(f"[{dt.datetime.now():%H:%M:%S}] {msg}", flush=True)


def run(cmd, **kw):
    log("$ " + " ".join(str(c) for c in cmd))
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def load_env():
    env = {}
    p = ROOT / ".env"
    if p.exists():
        for line in p.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip("'\"")
    return env


def execute_notebook(code, timeout):
    nb = next(NB.glob(f"{code}_*.ipynb"))
    run([JUPYTER, "nbconvert", "--to", "notebook", "--execute", "--inplace",
         f"--ExecutePreprocessor.timeout={timeout}", nb])


def strip_widgets():
    """ลบ widget state (ใหญ่และไม่จำเป็นบน GitHub) ออกจากทุก notebook"""
    import nbformat
    for p in NB.glob("*.ipynb"):
        nb = nbformat.read(p, 4)
        changed = nb.metadata.pop("widgets", None) is not None
        for c in nb.cells:
            for o in c.get("outputs", []):
                if o.get("data", {}).pop("application/vnd.jupyter.widget-view+json", None) is not None:
                    changed = True
        if changed:
            nbformat.write(nb, p)
            log(f"  ลบ widget metadata: {p.name}")


# ผลทดสอบพยากรณ์ย้อนหลัง (back test) ทำใน BURANA: analysis/heat_forecast_backtest.ipynb
# ตรึง commit เพื่อให้สไลด์ของแต่ละเวอร์ชันทำซ้ำได้ — เลื่อนเมื่อ BURANA ปรับผลทดสอบใหม่
BURANA_REF = "e71e3487bbcf55a7e3481a83282ffd87f5817b45"
BURANA_RAW = f"https://raw.githubusercontent.com/Navavit/burana/{BURANA_REF}/"
BURANA_FILES = ["analysis/heat_backtest/fc_backtest_scores.csv", "analysis/heat_backtest/fc_alert_threshold.csv",
            "analysis/heat_backtest/alert_skill.png", "analysis/heat_forecast_backtest_summary.md",
            "resources/heatsafe_calibration.json"]
BURANA_DIR = ROOT / "data" / "burana"


def fetch_burana_results():
    """ดาวน์โหลดผลล่าสุดจาก repository สาธารณะ BURANA สำหรับสไลด์ (ไม่ต้องมีสำเนาของ repository นั้นในเครื่อง)"""
    import urllib.request
    BURANA_DIR.mkdir(parents=True, exist_ok=True)
    for f in BURANA_FILES:
        dest = BURANA_DIR / Path(f).name
        with urllib.request.urlopen(BURANA_RAW + f, timeout=120) as r:
            dest.write_bytes(r.read())
        log(f"  ← {f}")


def check_secrets(env):
    """ไฟล์ที่จะขึ้น GitHub ต้องไม่มีค่า GEE project id หรือ token"""
    secrets = {k: v for k, v in env.items() if k in ("GEE_PROJECT", "GEOLIBRE_SHARE_TOKEN") and len(v) >= 6}
    files = subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], cwd=ROOT, capture_output=True,
                           text=True, check=True).stdout.split("\n")
    hits = []
    for f in filter(None, files):
        p = ROOT / f
        if not p.is_file() or p.stat().st_size > 50e6:
            continue
        try:
            txt = p.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        hits += [(f, k) for k, v in secrets.items() if v in txt]
    if hits:
        for f, k in hits:
            log(f"  ❌ พบ {k} ใน {f}")
        raise SystemExit("หยุด: พบค่าความลับในไฟล์ที่จะ commit — ลบออกก่อน")
    log(f"  ✅ ไม่พบค่าความลับใน {len(files)} ไฟล์")


def build_slides():
    if not (SLIDES / "node_modules" / "pptxgenjs").exists():
        run(["npm", "ci", "--no-audit", "--no-fund"], cwd=SLIDES)
    run(["node", "build_deck.js"], cwd=SLIDES)
    soffice = shutil.which("soffice") or os.environ.get("SOFFICE")
    if soffice:                                   # พรีวิว PDF สำหรับตรวจ (ไม่ commit)
        run([soffice, "--headless", "--convert-to", "pdf", "--outdir", SLIDES / "preview",
             SLIDES / "HEAT-SAFE_Bangkok_Baseline.pptx"], stdout=subprocess.DEVNULL)


def changelog_section(version):
    txt = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    m = re.search(rf"^## \[{re.escape(version)}\][^\n]*\n(.*?)(?=^## \[|\Z)", txt, flags=re.S | re.M)
    return m.group(1).strip() if m else None


def release(version, push, gh_release, trailer=""):
    strip_widgets()                                # --only/--from release ข้ามขั้น check จึงตรวจซ้ำที่นี่ก่อน commit
    check_secrets(load_env())
    notes = changelog_section(version)
    git = lambda *a, **kw: subprocess.run(["git", *a], cwd=ROOT, check=True, text=True, capture_output=True, **kw).stdout
    run(["git", "add", "-A"], cwd=ROOT)
    if git("status", "--porcelain").strip():
        msg = f"Release v{version}\n\n{notes}" + (f"\n\n{trailer}" if trailer else "")
        run(["git", "commit", "-q", "-m", msg], cwd=ROOT)
    run(["git", "tag", "-a", f"v{version}", "-m", f"HEAT-SAFE Bangkok Baseline v{version}"], cwd=ROOT)
    if push:
        run(["git", "push", "origin", "HEAD", f"v{version}"], cwd=ROOT)
        if gh_release and shutil.which("gh"):
            run(["gh", "release", "create", f"v{version}", "--title", f"HEAT-SAFE Bangkok Baseline v{version}",
                 "--notes", notes, SLIDES / "HEAT-SAFE_Bangkok_Baseline.pptx"], cwd=ROOT)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--version", help="ออกเวอร์ชันใหม่ เช่น 2.1.0 (ต้องมีหัวข้อ ## [2.1.0] ใน CHANGELOG.md)")
    ap.add_argument("--from", dest="start", choices=NAMES, default="collect", help="เริ่มที่ขั้นนี้")
    ap.add_argument("--only", choices=NAMES, help="รันขั้นเดียว")
    ap.add_argument("--no-publish", action="store_true", help="NB08 ไม่อัปโหลดแผนที่ขึ้น share.geolibre.app")
    ap.add_argument("--no-push", action="store_true", help="release: commit + tag ในเครื่อง ไม่ push")
    ap.add_argument("--no-gh-release", action="store_true", help="release: ไม่สร้าง GitHub release")
    ap.add_argument("--timeout", type=int, default=7200, help="วินาทีต่อ notebook")
    ap.add_argument("--trailer", default="", help="ข้อความท้าย commit ของ release (เช่น Co-Authored-By: ...)")
    a = ap.parse_args()

    env = load_env()
    if a.version:
        if not re.fullmatch(r"\d+\.\d+\.\d+", a.version):
            raise SystemExit("--version ต้องเป็นรูปแบบ X.Y.Z")
        if not changelog_section(a.version):
            raise SystemExit(f"เขียนหัวข้อ '## [{a.version}] - YYYY-MM-DD' ใน CHANGELOG.md ก่อน (ใช้เป็น release notes)")
        tags = subprocess.run(["git", "tag", "--list"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
        if f"v{a.version}" in tags:                    # ตรวจก่อนรันทุกขั้น ไม่ใช่หลัง commit
            raise SystemExit(f"tag v{a.version} มีอยู่แล้ว — เลือกเลขเวอร์ชันใหม่")
        (ROOT / "VERSION").write_text(a.version + "\n")        # NB08 และสไลด์อ่านเลขเวอร์ชันจากไฟล์นี้
        readme = ROOT / "README.md"
        txt = readme.read_text(encoding="utf-8")
        txt = re.sub(r"<!-- VERSION_START -->.*?<!-- VERSION_END -->",
                     f"<!-- VERSION_START -->\n**เวอร์ชัน {a.version}** · ดูการเปลี่ยนแปลงทุกเวอร์ชันที่ "
                     "[CHANGELOG.md](CHANGELOG.md)\n<!-- VERSION_END -->", txt, flags=re.S)
        readme.write_text(txt, encoding="utf-8")
    version = (ROOT / "VERSION").read_text().strip()
    os.environ["HEATSAFE_PUBLISH"] = "0" if a.no_publish else "1"

    todo = [a.only] if a.only else NAMES[NAMES.index(a.start):]
    if not a.version and "release" in todo and not a.only:
        todo.remove("release")
    log(f"HEAT-SAFE Baseline v{version} · ขั้นที่จะรัน: {', '.join(todo)}")

    run_log = REPORTS / "pipeline_runs.csv"
    new = not run_log.exists()
    started = dt.datetime.now().isoformat(timespec="seconds")
    with run_log.open("a", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        if new:
            w.writerow(["run_started", "version", "stage", "status", "seconds"])
        for name, label, nbs in STAGES:
            if name not in todo:
                continue
            log(f"━━ {NAMES.index(name) + 1}. {name}: {label}")
            t0, status = time.time(), "ok"
            try:
                for code in nbs:
                    execute_notebook(code, a.timeout)
                if name == "forecast":
                    fetch_burana_results()
                elif name == "slides":
                    build_slides()
                elif name == "check":
                    strip_widgets()
                    check_secrets(env)
                elif name == "release":
                    if not a.version:
                        raise SystemExit("release ต้องใช้ --version")
                    release(a.version, push=not a.no_push, gh_release=not a.no_gh_release, trailer=a.trailer)
            except BaseException:
                status = "failed"
                raise
            finally:
                w.writerow([started, version, name, status, round(time.time() - t0)])
                fh.flush()
    log(f"✅ เสร็จ ({', '.join(todo)})")


if __name__ == "__main__":
    main()
