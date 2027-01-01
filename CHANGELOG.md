# CHANGELOG — HEAT-SAFE Bangkok Baseline

เลขเวอร์ชัน X.Y.Z · X = เปลี่ยนกรอบหรือเพิ่มมิติการวิเคราะห์ · Y = เพิ่มชุดข้อมูล/ตัวชี้วัด/ผลลัพธ์ · Z = อัปเดตข้อมูลตามรอบหรือแก้ไขเล็กน้อย
ออกเวอร์ชันด้วย `python run_pipeline.py --version X.Y.Z` (ใช้หัวข้อของเวอร์ชันนั้นในไฟล์นี้เป็น release notes)

## [Unreleased]
- **ย้ายไปใช้ API v2 ของ BURANA** (กรองตามจุด จังหวัด เจ้าของข้อมูล ช่วงเวลา): แอปพยากรณ์อ่าน `/v2/points/bkk_subdistrict` · `src/heatsafe/burana.py` อ่าน `/v2/sites` `/v2/obs` `/v2/prevruns` (ขอทีละปี) · notebook ทดสอบย้อนหลังขอค่าตรวจวัดและ Previous Runs รายสถานีแทนการโหลดไฟล์ทั้งชุด · เลิกใช้ API v1
- เว็บ: คำอธิบายสี legend ดัชนีความร้อนสูงสุดพร้อมช่วง °C · แท็บแผนที่ความเสี่ยงแสดงคำอธิบายชั้นข้อมูลใต้ตัวเลือก (ความหมาย วิธีอ่านค่า ที่มา)

### เปลี่ยน
- **เลิกใช้แผนที่ GeoLibre** — แทนด้วยแท็บ "แผนที่ความเสี่ยง" บนเว็บ HEAT-SAFE (https://navavit.github.io/Heat-Safe-BKK/?tab=risk) ในเว็บเดียวกับพยากรณ์ภัยความร้อน
- NB08 เปลี่ยนเป็น `NB08_web_risk_map.ipynb`: ส่งออกชั้นเขต/แขวง จุด และราสเตอร์ GEE เป็นข้อมูลแบบมีเวอร์ชัน `app/web/risk/v1/` (manifest.json + geojson + png) ให้หน้าเว็บอ่าน ไม่ต้องใช้ token
- สไลด์หน้าแผนที่ใช้ภาพและจำนวนชั้นจากแท็บใหม่
- **อ่านข้อมูลของ BURANA ผ่าน API v1 เท่านั้น** (ไม่ต่อฐานข้อมูล wxdb โดยตรง): `src/heatsafe/burana.py` อ่าน `sites_tmd.json` และ `stations_bkk.json` (ค่าตรวจวัดรายชั่วโมง/รายวัน) · NB05 ต่อ ISD หลัง ส.ค. 2025 ด้วย synop จาก API (`synop_hourly`) · notebook ทดสอบย้อนหลังของแอปอ่านค่าตรวจวัดและ Previous Runs จาก API แทนการเรียก wxdb และ Open-Meteo เอง
- **อ่าน API ของ BURANA ด้วย token:** แอปพยากรณ์อ่าน `bkk_subdistrict.json` ผ่าน gateway ของ BURANA (variable `HEATSAFE_API`, secret `BURANA_TOKEN`) · `src/heatsafe/burana.py` และ notebook ทดสอบย้อนหลังส่ง token เมื่อตั้ง `BURANA_TOKEN` (ไม่ตั้ง = URL สาธารณะเดิม)
- ย้าย "powered by BURANA" ไปที่ footer ของเว็บ · ไม่นับ notebook และ `outputs/` ในสถิติภาษาของ GitHub (`.gitattributes`)

### ลบ
- `outputs/geolibre/*`, `outputs/figures/geolibre_map_preview.png`, แพ็กเกจ `geolibre`, ตัวแปร `GEOLIBRE_SHARE_TOKEN` และตัวเลือก `--no-publish` ของ `run_pipeline.py` · แพ็กเกจ `wxdb` ออกจาก requirements

## [2.3.0] - 2026-10-26

### เปลี่ยน
- **แยกบทบาทกับระบบกลาง Consolidated Weather (CW):** repository นี้เป็นงานประยุกต์ที่อ่านข้อมูลอากาศจาก CW ผ่านแพ็กเกจ `wxdb` ตรึงเวอร์ชัน `wxdb-v1.0.0` (`src/heatsafe/cw.py`) — NB05 ใช้ CW เป็นแหล่งสำรองของ GSOD และรายชื่อ/ชื่อไทยของสถานี TMD แทนการอ่านโฟลเดอร์ CW ในเครื่อง
- **ย้าย NB10 (back test พยากรณ์) ไป CW** เป็น `analysis/heat_forecast_backtest.ipynb` ซึ่งอ่านค่าวัดจาก wxdb (METAR ดอนเมือง/สุวรรณภูมิ + synop กรมอุตุฯ) และเขียนค่าปรับแก้ลง `resources/heatsafe_calibration.json` ของ CW โดยตรง
- ขั้น `forecast` ของ `run_pipeline.py` ดาวน์โหลดผลทดสอบจาก CW (`analysis/heat_backtest`) ไว้ที่ `data/cw/` (ต่อมาเปลี่ยนเป็น `data/burana/`) ให้สไลด์ใช้ แทนการรัน NB10
- แผนภาพการไหลของข้อมูลและลำดับ pipeline ใน README แสดง NB09 ขั้น targets/forecast และ CW
- ระบบกลางเปลี่ยนชื่อจาก Consolidated Weather เป็น **BURANA (บูรณา)** และ repository เปลี่ยนจาก `Navavit/consolidated-weather` เป็น `Navavit/burana` (หน้าเว็บ https://navavit.github.io/burana/) · `wxdb` ตรึงที่ `wxdb-v1.1.0`
- สไลด์ back test คำนวณหัวข้อและบันทึกผู้บรรยายจากผลล่าสุด (เดิมเขียนตัวเลขตายตัว) — ผลชุดใหม่มีข้อมูลสถานี synop ของปี 2026 เพิ่ม: เกณฑ์ 42 °C จับวันส้มได้ ~10% ในการทดสอบปี 2026 (เดิม ~1 ใน 3 จากตัวอย่าง 37 สถานี-วัน)

### ลบ
- `notebooks/NB10_forecast_backtest.ipynb`, ผลลัพธ์ `data/processed/fc_*`, รูป `nb10_*`, `outputs/reports/nb10_summary.md` และ catalog D68 (Open-Meteo Previous Runs ไม่ใช่แหล่งข้อมูลของ repository นี้แล้ว)

### แก้ไข (ตรวจคุณภาพโค้ด 2026-12-02)
- `names.add_dcode` เตือนชื่อเขตที่จับคู่ไม่ได้ทุกกรณี (pandas 3 คืน NaN แทน None ทำให้เดิมเตือนเฉพาะเมื่อไม่ตรงทั้งตาราง)
- `run_pipeline.py`: release ตรวจค่าความลับเองก่อน commit (กรณี `--only/--from release`) · ตรวจ tag ซ้ำก่อนเริ่มรัน · ส่ง release notes ให้ `gh` โดยตรง ไม่เขียนไฟล์ · ตรึง commit ของผลทดสอบพยากรณ์จาก BURANA (`CW_REF`)
- `io._get` ข้ามการตรวจ TLS เฉพาะโดเมน `.go.th` / `air4thai.com` และแจ้งเมื่อข้าม · `ckan_download_all` ไม่ทับไฟล์ที่ชื่อซ้ำ · ลบฟังก์ชันที่ไม่ได้ใช้
- NB05 รายงานสถานี Air4Thai ที่โหลดไม่ได้ · NB07 คำนวณคะแนน HVI ผ่าน `src/heatsafe/scoring.py` ที่เดียว (ผลเหมือนเดิมทุกค่า) · เพิ่ม `tests/test_core.py`
- ใช้ชื่อ BURANA แทน Consolidated Weather/CW ทุกที่: `heatsafe.cw` → `heatsafe.burana`, `data/cw/` → `data/burana/`, `CW_REF` → `BURANA_REF`

## [2.2.1] - 2026-10-18

### เปลี่ยน
- รูป back test (NB10) ระบุแหล่งข้อมูลและช่วงเวลาใต้รูป: โมเดลพยากรณ์ 9 ตัว (Open-Meteo Previous Runs, ≥ 24/72/168 ชม.), สถานีค่าวัดและช่วงข้อมูลของแต่ละเครือข่าย (ISD ถึง ส.ค. 2568, METAR ถึง ต.ค. 2569), ช่วงทดสอบ จำนวนคู่ข้อมูล นิยามฤดูร้อน/วันร้อนจัด และจำนวนค่าที่ตัดทิ้ง — คำนวณจากข้อมูลจริงทุกครั้งที่รัน

## [2.2.0] - 2026-10-18

### เพิ่ม
- **NB09 เปรียบเทียบ 12 เขตเป้าหมาย** ที่ทีมพิจารณา (ดินแดง สาทร คลองสาน ป้อมปราบศัตรูพ่าย สัมพันธวงศ์ ราชเทวี พญาไท บางกอกใหญ่ คลองเตย บางขุนเทียน หนองจอก ลาดกระบัง) กับ HVI และตัวชี้วัดทุกมิติ (อันดับใน 50 เขต), วัน HI ≥ 42 ต่อฤดูร้อนรายเขต (ERA5-Land), ความละเอียดของแหล่งข้อมูล (แยก 12 เขตได้กี่ค่า), สถานีวัดในแต่ละเขต และคะแนนชุมชนทุกชุมชนใน 12 เขต
- **NB10 back test พยากรณ์** 9 โมเดล (Open-Meteo Previous Runs, ล่วงหน้า ≥ 24/72/168 ชม.) เทียบค่าวัดรายชั่วโมง 7 สถานีใน กทม./รอบเขต 2024–ต.ค. 2026: MAE, RMSE, bias ของอุณหภูมิ ความชื้น Heat Index (ทุกช่วง / ฤดูร้อน / วันร้อนจัด), Tmax/Tmin/HI สูงสุดรายวัน, การทายวันระดับส้ม (POD/FAR/CSI), ความน่าจะเป็นจากหลายโมเดล (Brier, reliability), เกณฑ์พยากรณ์ที่ปรับแล้ว (เลือก 2024–25 ทดสอบ 2026)
- ตรวจคุณภาพคลังพยากรณ์: ตัดค่าที่ห่างจากมัธยฐานของโมเดลอื่น > 6 °C (CMA GRAPES เม.ย.–มิ.ย. 2024 ต่ำกว่าจริง ~9 °C)
- catalog D68 (Open-Meteo Previous Runs) · pipeline ขั้น `targets`, `forecast` · สไลด์หมวดเขตเป้าหมายและพยากรณ์ · `tools/nbtools.py` (แปลง notebook ↔ .py)

## [2.1.0] - 2026-10-14

### เพิ่ม
- **ความร้อนที่ร่างกายได้รับ (แดด ลม ความชื้น)** (NB06): ดึงตัวแปรเพิ่มจาก ERA5 รายชั่วโมง 2016–2026 — อุณหภูมิ จุดน้ำค้าง อุณหภูมิผิวพื้น รังสีดวงอาทิตย์ (ลง/สุทธิ/ตรง) รังสีคลื่นยาว (ลง/สุทธิ) เมฆ ฝน
- คำนวณ **MRT, UTCI, WBGT** รายชั่วโมงระดับเมืองด้วย `thermofeel` (ECMWF) + มุมดวงอาทิตย์ (สมการ NOAA) · ระดับความเครียด UTCI · ชั่วโมง WBGT เกินเกณฑ์กฎกระทรวงความร้อนในที่ทำงาน (2559) — `heat_stress_hourly_city.parquet`, `heat_stress_daily_city.csv`
- สไลด์: วิธีคำนวณ ⑥ และผล UTCI/WBGT · คำอธิบายตัวแปรใหม่ใน DATA_FEATURES.md

### เปลี่ยน
- `ventilation_hourly_city.parquet` เก็บเฉพาะตัวแปรการระบายอากาศ
- catalog D67 (ERA5 รายชั่วโมง) ระบุตัวแปรที่ดึงครบ · `requirements.txt` เพิ่ม `thermofeel`

## [2.0.1] - 2026-10-14

### เพิ่ม
- **พจนานุกรมตัวแปร (features)** ของทุกไฟล์ผลลัพธ์: 49 ไฟล์/ชั้น 705 ตัวแปร พร้อมคำอธิบาย หน่วย ชนิด % มีค่า ช่วงค่า/ตัวอย่าง — `catalog/DATA_FEATURES.md`, `data_features.csv`, ชีต `features (ตัวแปร)` ใน Excel (คำอธิบายจาก `src/heatsafe/features.py` + `baseline_data_dictionary.csv`)
- คอลัมน์ **ตัวแปรที่ใช้** ใน catalog: ฟิลด์ที่ดึงจากแหล่งต้นทางของทั้ง 36 ชุดที่ใช้ (ใน DATA_CATALOG.md และตารางข้อมูลใน README)
- ตัวเลขสำคัญหมวด **ลมและการระบายอากาศ** (ทิศลมหลัก, ลมในเมือง vs สนามบิน, VI, λf)
- สไลด์ "ตัวแปร (features) ที่ได้" สรุปตัวแปรหลักและจำนวนตัวแปรของแต่ละ notebook

### แก้ไข
- รหัสชุดข้อมูลใน catalog คงที่ข้ามเวอร์ชัน: ชุดใหม่ต่อท้าย (ERA5 รายชั่วโมง = **D67**) — v2.0.0 แทรกกลางทำให้รหัส D18–D66 เลื่อน
- NB00 ไม่ค้างเมื่อ data.bangkok.go.th ไม่ตอบ: ตรวจ portal ก่อน ถ้าไม่ตอบใช้วันที่อัปเดตครั้งก่อนพร้อมหมายเหตุ
- คำอธิบาย `hvi_scenario_ventilation.csv` ในตารางสรุปไฟล์

ชุดข้อมูลต้นทาง: 67 รายการ ใช้แล้ว 36 (v1.0.0: 66 / 35 — เพิ่ม ERA5 รายชั่วโมง)

## [2.0.0] - 2026-10-14

### เพิ่ม
- **การระบายอากาศของบรรยากาศ** (NB06): ดัชนี VI = ความสูงชั้นผสมอากาศ × ลมในชั้นผสม จาก ERA5 รายชั่วโมง 2016–2026 ระดับเมือง เทียบกับระดับเตือนภัยความร้อน กทม. — `ventilation_hourly_city.parquet`, `ventilation_daily_city.csv`
- **การระบายอากาศของเมือง** (NB06): λp, λf (พื้นที่หน้าตัดรับลม ถ่วงทิศลมฤดูร้อน), ความสูงอาคาร, zd/z0 (Macdonald 1998) จาก Open Buildings 2.5D 4 ม. รายแขวง/เขต + ราสเตอร์ λf 100 ม. — `gee_subdistrict_ventilation.csv`
- **ลมผิวพื้น** (NB05): ความเร็ว/ทิศลมรายชั่วโมงจาก ISD (`WND`) และ METAR (`sknt`, `drct`), สรุปลมฤดูร้อนรายสถานี, ลมกุหลาบ, ทิศลมหลักของเมือง — `station_wind_hotseason.csv`, `wind_prevailing_hotseason.json`
- HVI ทางเลือกที่รวม λf ในมิติภัย/การสัมผัส (NB07, `hvi_scenario_ventilation.csv`) — ยังไม่ใช้เป็น HVI หลัก
- ชั้นข้อมูลการระบายอากาศบนแผนที่ GeoLibre (ระดับเขต + ราสเตอร์ 100 ม.)
- สไลด์: วิธีคำนวณ ⑤ การระบายอากาศ, ผลการระบายอากาศ 2 หน้า, ลำดับการทำงานของระบบ, เลขเวอร์ชันบนหน้าปก
- **ลำดับการทำงานของทั้งระบบ** `run_pipeline.py`: collect → gee → baseline → map → catalog → slides → check → release (VERSION, CHANGELOG, git tag, GitHub release)
- เครื่องมือสร้างสไลด์อยู่ใน repo (`outputs/slides/package.json`, `lib/apply_theme.js`) และอ่านไฟล์แบบ relative path

### เปลี่ยน
- catalog: เพิ่ม ERA5 รายชั่วโมง และหมายเหตุการใช้ลม/อาคาร
- README: หัวข้อลำดับการทำงานของระบบ เลขเวอร์ชัน และสถานีตามเกณฑ์ ≤ 10 กม.

## [1.0.0] - 2026-10-11

ฉบับแรกของ baseline (commit `60b778a`)
- NB00–NB08: ขอบเขต, ประชากรรายอายุ 2559–2568, กลุ่มเปราะบาง, การเข้าถึงที่หลบร้อน/บริการสุขภาพ, สถานีตรวจอากาศ (ISD + GSOD จาก NCEI, METAR, Air4Thai) ใน กทม. + ห่างเขต ≤ 10 กม., ข้อมูล GEE, ตาราง baseline 50 เขต + HVI ฉบับร่าง, แผนที่ GeoLibre (unlisted)
- ระดับเตือนภัยความร้อน 4 สีของ กทม. (สอดคล้องกรมอนามัย) เป็นเกณฑ์หลัก
- catalog 66 แหล่ง (ใช้แล้ว 35) พร้อมลิงก์ต้นทาง, flowchart การไหลของข้อมูล, สไลด์ .pptx (TH Sarabun New)
