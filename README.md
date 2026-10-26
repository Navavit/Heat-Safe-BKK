# HEAT-SAFE Bangkok — Baseline Data

ฐานข้อมูลตั้งต้น (baseline) สำหรับโครงการ **ผลของโปรแกรมการศึกษาและระบบแจ้งเตือนและตอบสนองต่อคลื่นความร้อนระดับชุมชนเมือง… (HEAT-SAFE Bangkok)** วช. ปีงบ 2570 รหัส 4895180

<!-- VERSION_START -->
**เวอร์ชัน 2.2.1** · ดูการเปลี่ยนแปลงทุกเวอร์ชันที่ [CHANGELOG.md](CHANGELOG.md)
<!-- VERSION_END -->

- **บทบาท:** งานประยุกต์ (application) ด้านความร้อนของกรุงเทพมหานคร ต่อยอดจากระบบกลาง [Consolidated Weather](https://github.com/Navavit/consolidated-weather) ซึ่งรวบรวมข้อมูลอากาศและแบบจำลองพยากรณ์ทั่วประเทศ — repository นี้**อ่าน**ข้อมูลอากาศจากระบบกลาง แล้วเพิ่มข้อมูลเชิงพื้นที่ ความเปราะบาง (HVI) แผนที่ และการวิเคราะห์เฉพาะโครงการ
- **ขอบเขต:** กรุงเทพมหานคร 50 เขต / 180 แขวง / ~2,000 ชุมชน · ย้อนหลังไม่เกิน 10 ปี (2016–2026)
- **แหล่งข้อมูล:** ข้อมูลเปิดของไทย (กรมการปกครอง, data.bangkok.go.th, GIS ของ กทม., Air4Thai), สถานีตรวจอากาศใน กทม. และห่างเขตไม่เกิน 10 กม. (NOAA ISD รายชั่วโมง + GSOD รายวัน, METAR, เครือข่าย กทม./คพ.) รวมข้อมูลลม, Google Earth Engine (ดาวเทียม, ERA5, อาคาร)
- **วิธีทำงาน:** ทุกขั้นตอนอยู่ใน Jupyter notebook — รันทั้งระบบตามลำดับด้วย `python run_pipeline.py` (ดู [ลำดับการทำงานของระบบ](#️-ลำดับการทำงานของระบบ-pipeline)) แต่ละ notebook เขียน summary ไว้ที่ `outputs/reports/nbXX_summary.md`

## 🗺️ แผนที่ออนไลน์ (GeoLibre)

<!-- MAP_LINK_START -->
**[เปิดแผนที่ HEAT-SAFE Bangkok Baseline](https://web.geolibre.app/?url=https://share.geolibre.app/navavit/heat-safe-bangkok-baseline.geolibre.json&layout=viewer)** · [หน้าโปรเจกต์บน share.geolibre.app](https://share.geolibre.app/navavit/heat-safe-bangkok-baseline)

[![แผนที่ HEAT-SAFE Bangkok Baseline บน GeoLibre](outputs/figures/geolibre_map_preview.png)](https://web.geolibre.app/?url=https://share.geolibre.app/navavit/heat-safe-bangkok-baseline.geolibre.json&layout=viewer)

- สิทธิ์: **unlisted** — เปิดได้เฉพาะผู้มีลิงก์ (ไม่แสดงในแกลเลอรีสาธารณะ) · ไม่มีข้อมูลรายบุคคล
- 28 ชั้นข้อมูล: LST กลางวัน ฤดูร้อน 2022–2026 (Landsat 30 ม.), NDVI ฤดูร้อน 2022–2026 (Landsat 30 ม.), ผู้สูงอายุ 60+ ต่อพิกเซล 100 ม. (WorldPop 2020), LST กลางคืน ฤดูร้อน (MODIS 1 กม.), พื้นที่หน้าตัดรับลมฤดูร้อน λf (100 ม.; สูง = ระบายอากาศไม่ดี), สัดส่วนพื้นที่หลังคาอาคาร λp (Open Buildings 2023, 100 ม.), ความสูงอาคารเฉลี่ย (Open Buildings 2023, 100 ม.), HVI เบื้องต้น (ระดับเขต) ฯลฯ — เปิด/ปิดชั้นได้ที่แผง Layers
- เวอร์ชัน 10 · อัปเดตล่าสุด 2026-10-14 11:25 น. · อัปเดต: รัน [NB08](notebooks/NB08_geolibre_online_map.ipynb) → อัปโหลดเป็นเวอร์ชันใหม่ **ลิงก์เดิม**
<!-- MAP_LINK_END -->

## 🔀 การไหลของข้อมูล

```mermaid
flowchart LR
  subgraph SRC["แหล่งข้อมูล"]
    direction TB
    S1["GIS กทม.<br/>ขอบเขต · ศบส. · ชุมชน"]
    S2["กรมการปกครอง<br/>ประชากรรายอายุ 2559–2568"]
    S3["data.bangkok + GIS กทม.<br/>ติดบ้าน/ติดเตียง · คนพิการ · อสส."]
    S4["GIS กทม.<br/>ห้อง/จุดหลบร้อน · ศบส. · รพ."]
    S5["ISD + GSOD · METAR · Air4Thai<br/>+ เกณฑ์เตือนภัย กทม./กรมอนามัย"]
    S6["Google Earth Engine<br/>Landsat · MODIS · ERA5 · อาคาร · WorldPop"]
    S7["Consolidated Weather (ระบบกลาง)<br/>wxdb · ผลทดสอบพยากรณ์ย้อนหลัง"]
  end
  subgraph PREP["เตรียมข้อมูล (notebook)"]
    direction TB
    N1["NB01 ขอบเขต + รหัสร่วม"]
    N2["NB02 ประชากรรายอายุ"]
    N3["NB03 กลุ่มเปราะบาง"]
    N4["NB04 ที่หลบร้อน/การเข้าถึง"]
    N5["NB05 สถานี + Heat Index + ลม"]
    N6["NB06 ดาวเทียม + การระบายอากาศ (GEE)"]
  end
  subgraph MERGE["รวม · วิเคราะห์ · เผยแพร่"]
    direction TB
    N7["NB07 Baseline + HVI"]
    N9["NB09 เขตเป้าหมาย"]
    N8["NB08 แผนที่ GeoLibre"]
    N0["NB00 Catalog + ตารางสรุป"]
  end
  subgraph OUT["ผลลัพธ์"]
    direction TB
    O1[("ตาราง baseline 50 เขต<br/>HVI · ชุมชนผู้สมัคร")]
    O2["แผนที่ออนไลน์ (unlisted)"]
    O3["Catalog · ตารางสรุป<br/>README · Excel"]
    O4["สไลด์ .pptx"]
  end
  S1 --> N1
  S2 --> N2
  S3 --> N3
  S4 --> N4
  S5 --> N5
  S6 --> N6
  S7 -. "GSOD/รายชื่อสถานีสำรอง" .-> N5
  S7 -- "ผลทดสอบพยากรณ์ (ขั้น forecast)" --> O4
  PREP --> N7
  PREP --> N8
  N7 --> N8
  N7 --> N9
  PREP -.-> N0
  N7 -.-> N0
  N7 --> O1
  N8 --> O2
  N0 --> O3
  O1 & O2 & O3 & N9 --> O4
```

เส้นประ = NB00 อ่านผลลัพธ์ทุก notebook เพื่อทำ catalog/ตารางสรุป · ภายในกลุ่มเตรียมข้อมูล: **NB01** ให้รหัสเขต/แขวงแก่ทุก notebook, **NB02** ให้ตัวหารประชากรแก่ NB03/NB04, **NB06** ใช้ข้อมูลสถานีจาก **NB05** ตรวจสอบ ERA5 · NB07 ใช้ NB02–NB04 และ NB06 · NB08 ใช้ NB01, NB02, NB04–NB07 · NB09 ใช้ NB07 · ข้อมูลอากาศและผลทดสอบพยากรณ์มาจากระบบกลาง Consolidated Weather (อ่านผ่าน `wxdb` และขั้น `forecast`) · ข้อมูลรายบุคคลไม่ถูกดึงออกจาก server ของ กทม.

<!-- FLOW_SOURCES_START -->
**ลิงก์แหล่งข้อมูลต้นทางของแต่ละกล่อง** (อัปเดตอัตโนมัติโดย NB00 จาก catalog)

| notebook | แหล่งข้อมูลต้นทาง (คลิกได้) |
|---|---|
| **NB01** | [ขอบเขต 50 เขต / 180 แขวง](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/risk_bkk/RISK_ADMIN_BMA_District/FeatureServer/0?f=pjson) (สำนักการวางผังฯ กทม.) · [พื้นที่รับผิดชอบ ศบส.](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/ThematicUrbanData/พื้นที่รับผิดชอบของศูนย์บริการสาธารณสุข/FeatureServer/0?f=pjson) (สำนักอนามัย กทม.) · [ที่ตั้งชุมชนจดทะเบียน](https://data.bangkok.go.th/dataset/chumchon) (กทม.) · [ชุมชนที่ยังไม่จดทะเบียน (survey)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/ีืUnregistered_Communiities_View/FeatureServer/0?f=pjson) (กทม.) |
| **NB02** | [ประชากรรายอายุ (0–100+) × เพศ](https://stat.bora.dopa.go.th/new_stat/webPage/statByAgeMonth.php) (กรมการปกครอง) |
| **NB03** | [รายชื่อชุมชน ประเภท ประชากร](https://data.bangkok.go.th/dataset/soc_626755a649135) (สำนักพัฒนาสังคม กทม.) · [ผู้สูงอายุรับเบี้ยยังชีพ](https://data.bangkok.go.th/dataset/elders) (สำนักพัฒนาสังคม กทม.) · [ผู้ป่วยติดบ้าน/ติดเตียง/ติดสังคม (รายงาน ศบส.)](https://data.bangkok.go.th/dataset/homeward_data) (กองการพยาบาลสาธารณสุข กทม.) · [ทะเบียน Home Health Care / LTC (ADL)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/risk_bkk/RISK_ADMIN_BedriddenPatient01_02032569/FeatureServer/0?f=pjson) (สำนักอนามัย กทม.) · [คนพิการที่มีบัตร แยกประเภทความพิการ](https://data.bangkok.go.th/dataset/disabled_id_card) (สำนักพัฒนาสังคม กทม.) · [ผู้รับเบี้ยความพิการ](https://data.bangkok.go.th/dataset/disabledperson) (สำนักพัฒนาสังคม กทม.) · [ผลคัดกรองเสี่ยง DM/HT/ไขมัน/อ้วน/ซึมเศร้า](https://data.bangkok.go.th/dataset/screening_risk_disease) (สำนักการแพทย์ กทม.) · [ผู้ป่วย Heat stroke รพ. สังกัด กทม.](https://data.bangkok.go.th/dataset/heat-stroke) (สยป. กทม.) · [อาสาสมัครสาธารณสุข (อสส.)](https://data.bangkok.go.th/dataset/volunteer) (กองสร้างเสริมสุขภาพ กทม.) · [ผู้ค้าหาบเร่-แผงลอยในจุดผ่อนผัน](https://data.bangkok.go.th/dataset/ced37) (สำนักเทศกิจ กทม.) |
| **NB04** | [พื้นที่สีเขียวรายเขต (7/9 ประเภท)](https://data.bangkok.go.th/dataset/parkinbangkok) (สำนักสิ่งแวดล้อม กทม.) · [ต้นไม้ล้านต้น (ความหนาแน่นรายเขต)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/OKR2568/HighValueDataset/FeatureServer/5?f=pjson) (สำนักการวางผังฯ กทม.) · [สวนสาธารณะหลัก](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/PUBLIC_PARK/FeatureServer/0?f=pjson) (สำนักสิ่งแวดล้อม กทม.) · [ห้องหลบร้อน (ความจุ/เวลาเปิด)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/Cool_500m/FeatureServer/0?f=pjson) (กทม.) · [จุดหลบร้อน (โรงเรียน/วัด)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/Rest_500m/FeatureServer/0?f=pjson) (กทม.) · [ศูนย์บริการสาธารณสุข](https://data.bangkok.go.th/dataset/phc_2025) (สำนักอนามัย กทม.) · [โรงพยาบาล กทม./รัฐ/เอกชน](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/ด้านสาธารณสุข/FeatureServer?f=pjson) (กทม.) · [ตู้น้ำดื่มฟรี](https://data.bangkok.go.th/dataset/free-drinking-water) (สำนักงานสุขาภิบาลสิ่งแวดล้อม) |
| **NB05** | [เกณฑ์แจ้งเตือนภัยความร้อน 4 ระดับสี (เขียว/เหลือง/ส้ม/แดง)](https://webportal.bangkok.go.th/environmentbma/page/sub/6671/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C/0/info/511488/) (กทม. (สอดคล้องเกณฑ์กรมอนามัย)) · [Tmax/Tmin รายวันจากเทอร์โมมิเตอร์ สถานีอุตุฯ (NOAA GSOD)](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/) (NOAA NCEI (จาก TMD)) · [อุณหภูมิ/ความชื้นรายชั่วโมง NOAA ISD (synop TMD)](https://noaa-global-hourly-pds.s3.amazonaws.com/) (NOAA NCEI (จาก TMD)) · [METAR สนามบินดอนเมือง/สุวรรณภูมิ](https://mesonet.agron.iastate.edu/request/download.phtml?network=TH__ASOS) (TMD/บวท. → Iowa Environmental Mesonet) · [อุณหภูมิ/ความชื้น/PM2.5 รายชั่วโมง เครือข่าย กทม. + คพ. (Air4Thai)](https://air4thai.com/forweb/getHistoryData.php) (คพ. / สำนักสิ่งแวดล้อม กทม.) |
| **NB06** | [LST กลางวัน + NDVI ฤดูร้อน (Landsat 8/9)](https://developers.google.com/earth-engine/datasets/catalog/LANDSAT_LC08_C02_T1_L2) (USGS/NASA) · [LST กลางวัน/กลางคืน (MODIS Aqua)](https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MYD11A1) (NASA) · [Tmax/Td → Heat Index (ERA5-Land)](https://developers.google.com/earth-engine/datasets/catalog/ECMWF_ERA5_LAND_DAILY_AGGR) (ECMWF/Copernicus) · [สิ่งปลูกสร้าง/ต้นไม้ (Dynamic World)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) (Google/WRI) · [ความสูง/ความหนาแน่นอาคาร (Open Buildings 2.5D)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1) (Google Research) · [ประชากรรายอายุ 100 ม. (WorldPop)](https://developers.google.com/earth-engine/datasets/catalog/WorldPop_GP_100m_pop_age_sex) (WorldPop) · [พื้นที่เกษตร (สัดส่วน crops/grass)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) (Google/WRI) · [ERA5 รายชั่วโมง: ชั้นผสมอากาศ ลม แดด เมฆ ฝน ความชื้น → VI, UTCI, WBGT](https://developers.google.com/earth-engine/datasets/catalog/ECMWF_ERA5_HOURLY) (ECMWF/Copernicus) |
<!-- FLOW_SOURCES_END -->

## 🌦️ ข้อมูลอุตุนิยมวิทยาและแบบจำลองพยากรณ์ (Consolidated Weather)

ข้อมูลพยากรณ์อากาศ ค่าตรวจวัดจากสถานี และผลการตรวจสอบความถูกต้องของแบบจำลอง มาจาก**ระบบกลาง** (ไม่ใช่ส่วนหนึ่งของ repository นี้) ซึ่งดำเนินการใน repository สาธารณะ [Navavit/consolidated-weather](https://github.com/Navavit/consolidated-weather) ซึ่งเก็บข้อมูลอัตโนมัติทุกชั่วโมงและจัดเก็บในฐานข้อมูลระยะยาว **wxdb** ครอบคลุมทั้งประเทศไทย ([โครงสร้างและ ER diagram](https://github.com/Navavit/consolidated-weather/blob/main/docs/DATABASE.md)) ส่วน repository นี้เป็นงานประยุกต์ ได้แก่ ขอบเขต ประชากร ดาวเทียม HVI แผนที่ และสไลด์ โดยอ่านข้อมูลจาก Consolidated Weather ตามความจำเป็น
(ข้อยกเว้นชั่วคราว: โมดูลพยากรณ์ภัยความร้อนรายเขตรันอยู่ใน Consolidated Weather พร้อมการทดสอบย้อนหลังที่สร้างค่าปรับแก้ — เดิมคือ NB10 ของ repository นี้ ย้ายไปเป็น `analysis/heat_forecast_backtest.ipynb` ของ Consolidated Weather ตั้งแต่ v2.3.0)

```mermaid
flowchart LR
  CW["Consolidated Weather (สาธารณะ)<br/>พยากรณ์ 12 แบบจำลอง · กริด 0.25°<br/>สถานี TMD/ThaiWater · คู่ตรวจสอบ<br/>ข้อมูลย้อนหลังตั้งแต่ 2000<br/>ฐานข้อมูล wxdb (GitHub Releases)"]
  HS["HEAT-SAFE Baseline (repository นี้)<br/>NB00–NB09 · HVI · แผนที่ · สไลด์"]
  CW -- "พยากรณ์ภัยความร้อนรายเขต<br/>(หน้าเว็บ #heat)" --> HS
  CW -- "wxdb (ตรึงเวอร์ชัน)<br/>GSOD · สถานี TMD" --> HS
  CW -- "ผลทดสอบพยากรณ์ย้อนหลัง<br/>(analysis/heat_backtest)" --> HS
```

| ข้อมูล | ที่จัดเก็บ | การใช้ในโครงการ |
|---|---|---|
| พยากรณ์ภัยความร้อนรายเขต 50 เขต ล่วงหน้า 7 วัน (HI ปรับแก้แล้ว, ความน่าจะเป็นเกินเกณฑ์) | หน้าเว็บ [แท็บภัยความร้อนรายเขต](https://navavit.github.io/consolidated-weather/#heat) และตาราง `forecast_district` | การแจ้งเตือนล่วงหน้า 1–3 วัน และการเตรียมความพร้อม 4–7 วัน |
| พยากรณ์บนกริด 0.25° (ECMWF IFS/AIFS, NOAA GFS) และ ณ จุด (12 แบบจำลอง) | ตาราง `forecast_grid`, `forecast_point` | การประเมินความไม่แน่นอนและการทดสอบย้อนหลัง |
| ค่าตรวจวัดราย 3 ชม./รายวัน (TMD) และรายชั่วโมง (ThaiWater) | ตาราง `observation` | ค่าอ้างอิงสำหรับการตรวจสอบ |
| ค่าตรวจวัดย้อนหลังที่สถานีกรมอุตุฯ: NOAA GHCNh รายชั่วโมง และ GSOD รายวัน (2000–) | ตาราง `observation` (`site_id = tmd:<WMO>`) | อนุกรมอุณหภูมิ/ความชื้นระยะยาวสำหรับค่าปกติและแนวโน้มความร้อน |
| ERA5-Land, CHIRPS, IMERG, GSMaP รายวันบนกริด 0.25° (2000–) | ตาราง `reanalysis_daily` | ข้อมูลเชิงพื้นที่เสริมในพื้นที่ที่ไม่มีสถานี |
| พยากรณ์ย้อนหลัง 9 แบบจำลอง ณ สถานีกรมอุตุฯ (ก.ค. 2024 – ก.ย. 2026) | ตาราง `forecast_prevrun` | การทดสอบย้อนหลังหลายฤดูกาล |
| คู่พยากรณ์–ค่าตรวจวัด | ตาราง `verification_pair` | MAE, RMSE, POD, FAR, Brier score รายแบบจำลองและระยะล่วงหน้า |

**การเชื่อมต่อ:** repository นี้อ่านข้อมูลของ Consolidated Weather ผ่านแพ็กเกจ `wxdb` **เวอร์ชัน `wxdb-v1.0.0`** (ตรึงใน `requirements.txt` และ `requirements.lock.txt`) จาก GitHub Releases โดยตรง ไม่ต้องมีสำเนาของ repository นั้นในเครื่อง ตัวช่วยอยู่ที่ `src/heatsafe/cw.py`
(NB05 ใช้เป็นแหล่งสำรองของ GSOD เมื่อ NCEI ไม่ตอบ และรายชื่อ/ชื่อไทยของสถานีกรมอุตุนิยมวิทยา) · เปลี่ยนเวอร์ชันได้ด้วยการแก้ tag ใน requirements แล้วรัน notebook ที่เกี่ยวข้องใหม่

ข้อกำหนด: ข้อมูลที่เป็นของโครงการ เช่น HVI และการคัดเลือกพื้นที่เป้าหมาย ไม่เผยแพร่ใน Consolidated Weather เนื่องจากเป็น repository สาธารณะ

## ⚙️ ลำดับการทำงานของระบบ (pipeline)

ทั้งระบบรันด้วยคำสั่งเดียว `python run_pipeline.py` ซึ่งรัน notebook ตามลำดับ แล้วสร้างแผนที่ สไลด์ และ (ถ้าระบุ `--version`) ออกเวอร์ชันใหม่บน GitHub

```mermaid
flowchart LR
  A["1 collect<br/>NB01–NB05<br/>ดึงข้อมูลต้นทาง<br/>+ เตรียมข้อมูล"] --> B["2 gee<br/>NB06<br/>ดาวเทียม · ERA5<br/>· การระบายอากาศ"]
  B --> C["3 baseline<br/>NB07<br/>ตาราง 50 เขต<br/>+ HVI"]
  C --> T["targets<br/>NB09<br/>เขตเป้าหมาย"]
  T --> FC["forecast<br/>ดึงผลทดสอบพยากรณ์<br/>จาก Consolidated Weather"]
  FC --> D["4 map<br/>NB08<br/>GeoLibre<br/>เวอร์ชันใหม่"]
  D --> E["5 catalog<br/>NB00<br/>catalog · README<br/>· Excel"]
  E --> F["6 slides<br/>build_deck.js<br/>.pptx"]
  F --> G["7 check<br/>ลบ widget<br/>ตรวจความลับ"]
  G --> H["8 release<br/>VERSION · CHANGELOG<br/>git tag · push<br/>GitHub release"]
```

| ขั้น | ทำอะไร | ผลลัพธ์ | ต้องมี |
|---|---|---|---|
| 1 collect | NB01–NB05 ดึงข้อมูลจากแหล่งต้นทาง (GIS กทม., data.bangkok, กรมการปกครอง, NOAA, IEM, Air4Thai) แล้วเตรียมเป็นตาราง | `data/processed/*` | อินเทอร์เน็ต |
| 2 gee | NB06 ดาวเทียม/แบบจำลองจาก GEE (มี cache — ดึงเฉพาะช่วงใหม่) | `gee_*.csv`, `ventilation_*` | `GEE_PROJECT` |
| 3 baseline | NB07 รวมเป็นตาราง baseline + HVI + ชุมชนผู้สมัคร | `baseline_district.*`, `hvi_*` | — |
| targets | NB09 เทียบเขตเป้าหมายที่ทีมพิจารณากับ HVI/ตัวชี้วัด + ความละเอียดของข้อมูล + ชุมชน | `target_*.csv`, รูป `nb09_*` | — |
| forecast | ดาวน์โหลดผลทดสอบพยากรณ์ย้อนหลังที่สถานีใน กทม. จาก Consolidated Weather (`analysis/heat_backtest`, ค่าปรับแก้) ให้สไลด์ | `data/cw/*` (ไม่ขึ้น GitHub) | อินเทอร์เน็ต |
| 4 map | NB08 สร้างแผนที่ แล้วอัปโหลดเป็น**เวอร์ชันใหม่ลิงก์เดิม** | `outputs/geolibre/*`, ลิงก์ใน README | `GEOLIBRE_SHARE_TOKEN` |
| 5 catalog | NB00 ทำ catalog + ตารางสรุป + ตารางใน README | `catalog/*` | — |
| 6 slides | `outputs/slides/build_deck.js` อ่านรูป/ตาราง/catalog ล่าสุด → สไลด์ | `HEAT-SAFE_Bangkok_Baseline.pptx` | Node.js, ฟอนต์ TH Sarabun New |
| 7 check | ลบ widget metadata, ตรวจว่าไม่มี GEE project id / token ในไฟล์ที่จะ commit | — | — |
| 8 release | เขียน `VERSION`, commit, tag `vX.Y.Z`, push, สร้าง GitHub release แนบสไลด์ | tag + release | `--version`, หัวข้อใน `CHANGELOG.md`, `gh` |

```bash
.venv/bin/python run_pipeline.py                      # อัปเดตข้อมูลทั้งหมด (ไม่ออกเวอร์ชัน) — แนะนำทุกเดือน (Air4Thai เก็บย้อนหลัง ~2 เดือน)
.venv/bin/python run_pipeline.py --version 2.1.0      # อัปเดตทั้งหมด + ออกเวอร์ชัน v2.1.0 (เขียน ## [2.1.0] ใน CHANGELOG.md ก่อน)
.venv/bin/python run_pipeline.py --from baseline      # เริ่มที่ NB07 เมื่อข้อมูลต้นทางไม่เปลี่ยน
.venv/bin/python run_pipeline.py --only slides        # สร้างสไลด์อย่างเดียว
.venv/bin/python run_pipeline.py --no-publish         # ไม่อัปโหลดแผนที่
```

**หลักการเลขเวอร์ชัน:** X = เปลี่ยนกรอบหรือเพิ่มมิติการวิเคราะห์ · Y = เพิ่มชุดข้อมูล/ตัวชี้วัด/ผลลัพธ์ · Z = อัปเดตข้อมูลตามรอบหรือแก้ไขเล็กน้อย — เลขเวอร์ชันเดียวกันแสดงบนหน้าปกสไลด์ ข้อความเวอร์ชันของแผนที่ GeoLibre และ tag บน GitHub

## ตารางสรุปข้อมูล

| ต้องการ | ไฟล์ |
|---|---|
| แหล่งข้อมูลทั้งหมด (ลิงก์ หน่วยงาน ระดับพื้นที่ ช่วงเวลา สถานะ) | [catalog/DATA_CATALOG.md](catalog/DATA_CATALOG.md) |
| ไฟล์ผลลัพธ์ทุกไฟล์ (แถว คอลัมน์ ช่วงเวลา คำอธิบาย) + ตัวเลขสำคัญ | [catalog/DATA_SUMMARY.md](catalog/DATA_SUMMARY.md) |
| **ตัวแปร (features) ทุกคอลัมน์ของทุกไฟล์** — คำอธิบาย หน่วย ชนิด % มีค่า ช่วงค่า | [catalog/DATA_FEATURES.md](catalog/DATA_FEATURES.md) |
| ทุกตารางรวมในไฟล์เดียว (หลายชีต) | [catalog/data_catalog.xlsx](catalog/data_catalog.xlsx) |
| คำอธิบายรายคอลัมน์ของตาราง baseline | [data/processed/baseline_data_dictionary.csv](data/processed/baseline_data_dictionary.csv) |
| สิ่งที่แต่ละ notebook ทำ ผลลัพธ์ และข้อจำกัด | [outputs/reports/](outputs/reports/) |

### ข้อมูลที่ใช้

<!-- DATA_TABLE_START -->
ข้อมูลที่ใช้แล้ว 36 ชุด จากทั้งหมด 67 รายการ (อัปเดตอัตโนมัติโดย NB00 · 2026-10-26)

| id | ชุดข้อมูล (ลิงก์) | หน่วยงาน | ระดับพื้นที่ | ช่วงเวลา | NB | ตัวแปรที่ใช้ |
|---|---|---|---|---|---|---|
| D01 | [เกณฑ์แจ้งเตือนภัยความร้อน 4 ระดับสี (เขียว/เหลือง/ส้ม/แดง)](https://webportal.bangkok.go.th/environmentbma/page/sub/6671/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C/0/info/511488/) | กทม. (สอดคล้องเกณฑ์กรมอนามัย) | - | ฤดูร้อน 2569 | NB05 | ระดับสี 4 ระดับ (เขียว/เหลือง/ส้ม/แดง) · ช่วง Heat Index (°C) · คำแนะนำของแต่ละระดับ |
| D07 | [Tmax/Tmin รายวันจากเทอร์โมมิเตอร์ สถานีอุตุฯ (NOAA GSOD)](https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/) | NOAA NCEI (จาก TMD) | สถานี (8) | 2016–2025* | NB05 | MAX, MIN, TEMP, DEWP (°F → °C) รายวัน · DATE · STATION |
| D08 | [อุณหภูมิ/ความชื้นรายชั่วโมง NOAA ISD (synop TMD)](https://noaa-global-hourly-pds.s3.amazonaws.com/) | NOAA NCEI (จาก TMD) | สถานี (9) | 2016–2025* | NB05 | TMP, DEW (°C ×10) · WND (ทิศองศา, ความเร็ว m/s ×10, ชนิดลมสงบ) · DATE (UTC) · STATION |
| D09 | [METAR สนามบินดอนเมือง/สุวรรณภูมิ](https://mesonet.agron.iastate.edu/request/download.phtml?network=TH__ASOS) | TMD/บวท. → Iowa Environmental Mesonet | สถานี (2) | 2016–ปัจจุบัน | NB05 | tmpc, dwpc, relh · sknt (knot → m/s), drct (องศา) · valid (UTC) · station |
| D10 | [อุณหภูมิ/ความชื้น/PM2.5 รายชั่วโมง เครือข่าย กทม. + คพ. (Air4Thai)](https://air4thai.com/forweb/getHistoryData.php) | คพ. / สำนักสิ่งแวดล้อม กทม. | สถานี (70 มี T+RH 56) | ~60 วันล่าสุด | NB05 | Temp, RH, PM25 รายชั่วโมง · DATETIMEDATA · stationID, nameTH, areaTH, lat, long |
| D15 | [LST กลางวัน + NDVI ฤดูร้อน (Landsat 8/9)](https://developers.google.com/earth-engine/datasets/catalog/LANDSAT_LC08_C02_T1_L2) | USGS/NASA | 30 ม. → แขวง/เขต/ชุมชน | 2017–2026 | NB06 | ST_B10 → LST (°C) · SR_B4, SR_B5 → NDVI · QA_PIXEL bit 1–4 (เมฆ/เงา) |
| D16 | [LST กลางวัน/กลางคืน (MODIS Aqua)](https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MYD11A1) | NASA | 1 กม. | 2017–2026 | NB06 | LST_Day_1km (13:30), LST_Night_1km (01:30) → °C |
| D17 | [Tmax/Td → Heat Index (ERA5-Land)](https://developers.google.com/earth-engine/datasets/catalog/ECMWF_ERA5_LAND_DAILY_AGGR) | ECMWF/Copernicus | ~9 กม. → เขต | 2017–2026 | NB06 | temperature_2m_max, temperature_2m_min, dewpoint_temperature_2m (K → °C) → Heat Index |
| D19 | [สิ่งปลูกสร้าง/ต้นไม้ (Dynamic World)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) | Google/WRI | 10 ม. | 2025 | NB06 | ความน่าจะเป็น built, trees, grass, crops, water (เฉลี่ยทั้งปี) |
| D20 | [ความสูง/ความหนาแน่นอาคาร (Open Buildings 2.5D)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1) | Google Research | 4 ม. | 2016–2023 | NB06 | building_presence (0–1), building_height (ม.) ที่ 4 ม. → λp, λf, z0, ความสูงอาคาร |
| D23 | [พื้นที่สีเขียวรายเขต (7/9 ประเภท)](https://data.bangkok.go.th/dataset/parkinbangkok) | สำนักสิ่งแวดล้อม กทม. | เขต | 2569 | NB04 | พื้นที่สีเขียวแยกประเภท (ตร.ม.) รายเขต |
| D24 | [ต้นไม้ล้านต้น (ความหนาแน่นรายเขต)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/OKR2568/HighValueDataset/FeatureServer/5?f=pjson) | สำนักการวางผังฯ กทม. | เขต | 2568 | NB04 | จำนวนต้นไม้ที่ปลูก รายเขต |
| D25 | [สวนสาธารณะหลัก](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/PUBLIC_PARK/FeatureServer/0?f=pjson) | สำนักสิ่งแวดล้อม กทม. | จุด | - | NB04 | ชื่อ ขอบเขตสวนสาธารณะ |
| D26 | [ขอบเขต 50 เขต / 180 แขวง](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/risk_bkk/RISK_ADMIN_BMA_District/FeatureServer/0?f=pjson) | สำนักการวางผังฯ กทม. | เขต/แขวง | 2560 | NB01 | รหัส/ชื่อเขต แขวง (ไทย/อังกฤษ) · ขอบเขต polygon |
| D27 | [พื้นที่รับผิดชอบ ศบส.](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/ThematicUrbanData/พื้นที่รับผิดชอบของศูนย์บริการสาธารณสุข/FeatureServer/0?f=pjson) | สำนักอนามัย กทม. | polygon (183) | - | NB01 | ชื่อ/เลข ศบส. · ขอบเขตพื้นที่รับผิดชอบ |
| D28 | [ที่ตั้งชุมชนจดทะเบียน](https://data.bangkok.go.th/dataset/chumchon) | กทม. | จุด (2,017) | 2566 | NB01 | ชื่อ ประเภทชุมชน พิกัด เขต แขวง |
| D30 | [ชุมชนที่ยังไม่จดทะเบียน (survey)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/ีืUnregistered_Communiities_View/FeatureServer/0?f=pjson) | กทม. | polygon (331) | 2569 | NB01 | ชื่อ จำนวนบ้าน ประเภทที่ดิน ระยะ/สถานะการอยู่อาศัย ปัญหา · ขอบเขต |
| D31 | [รายชื่อชุมชน ประเภท ประชากร](https://data.bangkok.go.th/dataset/soc_626755a649135) | สำนักพัฒนาสังคม กทม. | ชุมชน | 2565–2567 | NB03 | ชื่อ ประเภทชุมชน ประชากร ครัวเรือน รายเขต |
| D33 | [ประชากรรายอายุ (0–100+) × เพศ](https://stat.bora.dopa.go.th/new_stat/webPage/statByAgeMonth.php) | กรมการปกครอง | เขต/แขวง | 2559–2568 | NB02 | ประชากรชาย/หญิง/รวม รายอายุ 0–100+ ระดับ กทม./เขต/แขวง (ธ.ค. ทุกปี 2559–2568) |
| D34 | [ประชากรรายอายุ 100 ม. (WorldPop)](https://developers.google.com/earth-engine/datasets/catalog/WorldPop_GP_100m_pop_age_sex) | WorldPop | 100 ม. | 2020 | NB06 | population · M/F_60–80 (5 ปี) → 60+ · M/F_0, M/F_1 → 0–4 ปี (100 ม.) |
| D35 | [ผู้สูงอายุรับเบี้ยยังชีพ](https://data.bangkok.go.th/dataset/elders) | สำนักพัฒนาสังคม กทม. | เขต | 2561–2566 | NB03 | จำนวนผู้รับเบี้ยยังชีพผู้สูงอายุ รายเขต |
| D39 | [ผู้ป่วยติดบ้าน/ติดเตียง/ติดสังคม (รายงาน ศบส.)](https://data.bangkok.go.th/dataset/homeward_data) | กองการพยาบาลสาธารณสุข กทม. | แขวง | 2569 | NB03 | num_HomeBound, num_BedBound, num_SocialBound รายแขวง (ศบส.) |
| D40 | [ทะเบียน Home Health Care / LTC (ADL)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/risk_bkk/RISK_ADMIN_BedriddenPatient01_02032569/FeatureServer/0?f=pjson) | สำนักอนามัย กทม. | รายบุคคล → เขต | 2569 | NB03 | นับจำนวนติดบ้าน/ติดเตียงบน server (outStatistics) รายเขต — ไม่ดึงรายบุคคล |
| D41 | [คนพิการที่มีบัตร แยกประเภทความพิการ](https://data.bangkok.go.th/dataset/disabled_id_card) | สำนักพัฒนาสังคม กทม. | เขต | 2568 | NB03 | คนพิการมีบัตรแยกประเภท (การเห็น ได้ยิน เคลื่อนไหว จิตใจ สติปัญญา ฯลฯ) รายเขต |
| D42 | [ผู้รับเบี้ยความพิการ](https://data.bangkok.go.th/dataset/disabledperson) | สำนักพัฒนาสังคม กทม. | เขต | 2564–2569 | NB03 | จำนวนผู้รับเบี้ยความพิการ รายเขต |
| D43 | [ผลคัดกรองเสี่ยง DM/HT/ไขมัน/อ้วน/ซึมเศร้า](https://data.bangkok.go.th/dataset/screening_risk_disease) | สำนักการแพทย์ กทม. | เขต | 2567 | NB03 | ผู้ถูกคัดกรอง · ผู้เสี่ยงเบาหวาน ความดัน ไขมัน อ้วน ซึมเศร้า รายเขต |
| D46 | [ผู้ป่วย Heat stroke รพ. สังกัด กทม.](https://data.bangkok.go.th/dataset/heat-stroke) | สยป. กทม. | โรงพยาบาล | ไม่ระบุปี | NB03 | ผู้ป่วย heat stroke ราย รพ. × เพศ × กลุ่มอายุ |
| D50 | [ห้องหลบร้อน (ความจุ/เวลาเปิด)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/Cool_500m/FeatureServer/0?f=pjson) | กทม. | จุด (313) | 2569 | NB04 | ชื่อ พิกัด ความจุ (คน) เวลาเปิด |
| D51 | [จุดหลบร้อน (โรงเรียน/วัด)](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/Rest_500m/FeatureServer/0?f=pjson) | กทม. | จุด (279) | 2569 | NB04 | ชื่อ พิกัด ความจุ (คน) เวลาเปิด |
| D52 | [ศูนย์บริการสาธารณสุข](https://data.bangkok.go.th/dataset/phc_2025) | สำนักอนามัย กทม. | จุด (69) | 2568 | NB04 | ชื่อ พิกัด ศบส. |
| D53 | [โรงพยาบาล กทม./รัฐ/เอกชน](https://cpudgiportal.bangkok.go.th/arcgis/rest/services/ด้านสาธารณสุข/FeatureServer?f=pjson) | กทม. | จุด (136) | - | NB04 | ชื่อ สังกัด จำนวนเตียง พิกัด |
| D54 | [ตู้น้ำดื่มฟรี](https://data.bangkok.go.th/dataset/free-drinking-water) | สำนักงานสุขาภิบาลสิ่งแวดล้อม | จุด (207) | 2569 | NB04 | ชื่อ พิกัดตู้น้ำ |
| D55 | [อาสาสมัครสาธารณสุข (อสส.)](https://data.bangkok.go.th/dataset/volunteer) | กองสร้างเสริมสุขภาพ กทม. | แขวง (ศบส.) | 2569 | NB03 | จำนวน อสส. อายุเฉลี่ย รายแขวง/ศบส. |
| D58 | [ผู้ค้าหาบเร่-แผงลอยในจุดผ่อนผัน](https://data.bangkok.go.th/dataset/ced37) | สำนักเทศกิจ กทม. | จุด → เขต | 2568 | NB03 | จุดผ่อนผัน จำนวนผู้ค้า รายเขต |
| D65 | [พื้นที่เกษตร (สัดส่วน crops/grass)](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) | Google/WRI | 10 ม. | 2025 | NB06 | ความน่าจะเป็น crops, grass (Dynamic World) |
| D67 | [ERA5 รายชั่วโมง: ชั้นผสมอากาศ ลม แดด เมฆ ฝน ความชื้น → VI, UTCI, WBGT](https://developers.google.com/earth-engine/datasets/catalog/ECMWF_ERA5_HOURLY) | ECMWF/Copernicus | ~28 กม. → ระดับเมือง | 2016–2026 | NB06 | boundary_layer_height · u/v ลมที่ 10 ม., 100 ม., 850 hPa → VI · temperature_2m, dewpoint_temperature_2m, skin_temperature · surface_solar_radiation_downwards, surface_net_solar_radiation, total_sky_direct_solar_radiation_at_surface, surface_thermal_radiation_downwards, surface_net_thermal_radiation → MRT, UTCI, WBGT · total_cloud_cover, total_precipitation |

รายการทั้งหมด รวมชุดที่ยังเป็นช่องว่าง/ต้องขอ: [catalog/DATA_CATALOG.md](catalog/DATA_CATALOG.md) · ตารางสรุปไฟล์ผลลัพธ์และตัวเลขสำคัญ: [catalog/DATA_SUMMARY.md](catalog/DATA_SUMMARY.md)
<!-- DATA_TABLE_END -->

## Notebooks

| NB | เนื้อหา | ผลลัพธ์หลัก |
|---|---|---|
| [NB00](notebooks/NB00_data_catalog.ipynb) | บัญชีรายการข้อมูล + ตารางสรุป + อัปเดตตารางใน README | `catalog/` |
| [NB01](notebooks/NB01_admin_boundaries.ipynb) | ขอบเขตเขต/แขวง, พื้นที่รับผิดชอบ ศบส., จุดชุมชน | `bkk_admin.gpkg` |
| [NB02](notebooks/NB02_population_age_dopa.ipynb) | ประชากรรายอายุ 0–100+ × เพศ ปี 2559–2568 (DOPA) | `pop_indicators_district.csv` |
| [NB03](notebooks/NB03_vulnerable_groups_bma.ipynb) | ติดบ้าน/ติดเตียง, คนพิการ, NCD, อสส., ชุมชนแออัด, หาบเร่, heat stroke | `vuln_bma_district.csv` |
| [NB04](notebooks/NB04_cooling_health_access.ipynb) | ห้อง/จุดหลบร้อน 2569, ศบส., รพ., ตู้น้ำ, พื้นที่สีเขียว + ระยะเข้าถึงของชุมชน | `access_district.csv`, `access_community.csv` |
| [NB05](notebooks/NB05_weather_stations.ipynb) | **สถานีตรวจอากาศทุกเครือข่าย ใน กทม. + ห่างเขต ≤ 10 กม. 2016–2026** (ISD รายชั่วโมง + GSOD รายวัน, METAR, กทม./Air4Thai): Heat Index ช่วงบ่าย, ตัวชี้วัดฤดูร้อน, แนวโน้ม, คลื่นความร้อน, เมือง−ชานเมือง, **ลมผิวพื้นและทิศลมหลักฤดูร้อน** — **รันซ้ำอย่างน้อยเดือนละครั้ง** (Air4Thai เก็บย้อนหลังแค่ ~2 เดือน) | `station_inventory.csv`, `station_hourly.parquet`, `gsod_daily.parquet`, `station_daily.parquet`, `station_hotseason.csv`, `heatwave_events.csv`, `station_wind_hotseason.csv` |
| [NB06](notebooks/NB06_gee_heat_environment.ipynb) | GEE: LST Landsat/MODIS, NDVI, ERA5-Land HI (รวม 2026), Dynamic World, Open Buildings, WorldPop + **การระบายอากาศ**: ของเมือง (λp, λf, z0 จากอาคาร) และของบรรยากาศ (VI จาก ERA5 รายชั่วโมง) | `gee_*.csv`, `ventilation_*` |
| [NB07](notebooks/NB07_district_baseline_hvi.ipynb) | ตาราง baseline ระดับเขต + พจนานุกรมข้อมูล + HVI เบื้องต้น + ชุมชนผู้สมัคร | `baseline_district.csv/.gpkg` |
| [NB09](notebooks/NB09_target_districts.ipynb) | เปรียบเทียบ 12 เขตเป้าหมายที่ทีมพิจารณากับ HVI/ตัวชี้วัด · ความละเอียดของแหล่งข้อมูล · คะแนนชุมชนใน 12 เขต | `target_districts.csv`, `target_communities.csv` |
| [NB08](notebooks/NB08_geolibre_online_map.ipynb) | แผนที่ออนไลน์ GeoLibre + แดชบอร์ด | `outputs/geolibre/*.geolibre.json` |

ลำดับการรัน: NB01 → NB02 → NB03 → NB04 → NB05 → NB06 → NB07 → NB09 → ดึงผลทดสอบพยากรณ์จาก Consolidated Weather → NB08 → NB00 → สไลด์ (`run_pipeline.py` ทำให้ทั้งหมด)

## เริ่มต้นใช้งาน

```bash
uv venv --python 3.11 .venv            # หรือ python3.11 -m venv .venv
uv pip install --python .venv/bin/python -r requirements.txt
.venv/bin/python -m ipykernel install --user --name heatsafe-baseline --display-name "HEAT-SAFE Baseline (py3.11)"
cp .env.example .env                   # แล้วแก้ค่าใน .env
.venv/bin/jupyter lab                  # หรือเปิดใน VS Code แล้วเลือก kernel "HEAT-SAFE Baseline (py3.11)"
```

| ตัวแปรใน `.env` | ใช้ใน | ได้จาก |
|---|---|---|
| `GEE_PROJECT` | NB06 | project ID ที่ลงทะเบียน Earth Engine — รัน `earthengine authenticate` ครั้งแรก |
| `GEOLIBRE_SHARE_TOKEN` | NB08 | share.geolibre.app/settings → API tokens |
| `CW_GSOD_CACHE` (ไม่บังคับ) | NB05 | สำรองเท่านั้น: cache GSOD ของ repo consolidated-weather ใช้เมื่อ NCEI เข้าไม่ได้ (ปกติโหลดจาก NCEI โดยตรง) |
| `CW_STATIONS` (ไม่บังคับ) | NB05 | รายชื่อสถานี TMD สำรองจาก repo consolidated-weather (ใช้เมื่อ TMD API ไม่ตอบ) |

`data/raw/` ไม่อยู่ใน git — notebook จะโหลดใหม่เองเมื่อรัน (ยกเว้น Air4Thai ที่ API เก็บย้อนหลังแค่ ~2 เดือน: ไฟล์สะสม `data/raw/stations/air4thai_hourly_accumulated.csv.gz` ควรสำรองไว้)

## โครงสร้าง

```
├── notebooks/        NB00–NB08
├── src/heatsafe/     ตัวช่วยร่วม: io (CKAN/ArcGIS), names (ชื่อเขต→รหัส), viz (ฟอนต์ไทย/แผนที่), report (summary)
├── data/processed/   ตารางและชั้นข้อมูลที่ทำความสะอาดแล้ว — กุญแจร่วม dcode (เขต 4 หลัก) / scode (แขวง 6 หลัก)
├── catalog/          DATA_CATALOG.md, DATA_SUMMARY.md, data_catalog.xlsx
├── outputs/          figures/ (+ panels/ แผนที่แยกช่อง), maps/, geolibre/, reports/, slides/ (build_deck.js + .pptx)
├── run_pipeline.py   รันทั้งระบบตามลำดับ + ออกเวอร์ชัน
├── VERSION           เลขเวอร์ชันปัจจุบัน
└── CHANGELOG.md      การเปลี่ยนแปลงแต่ละเวอร์ชัน
```

## ข้อควรระวัง

- **ข้อมูลส่วนบุคคล:** ชั้น GIS ผู้ป่วยติดเตียงของ กทม. เปิดข้อมูลรายบุคคล (ที่อยู่/พิกัด/ADL) สู่สาธารณะ — โครงการใช้เฉพาะยอดรวมที่นับบน server ไม่ดาวน์โหลดรายบุคคล และควรแจ้ง กทม.
- HVI ใน NB07 เป็น **ฉบับร่างเพื่อหารือ** (น้ำหนักเท่ากัน)
- ประชากรจาก DOPA เป็นประชากรตามทะเบียน ไม่รวมประชากรแฝง
- อุณหภูมิจากสถานีคุณภาพอากาศ (Air4Thai/กทม.) เป็นจำนวนเต็มและหลายจุดอยู่ริมถนน — ใช้เทียบเชิงพื้นที่ ไม่ใช่ค่าอ้างอิงมาตรฐาน
- ช่องว่างข้อมูลที่ต้องทำหนังสือขอ ดูสถานะ 📨 ใน [catalog/DATA_CATALOG.md](catalog/DATA_CATALOG.md)
