<p align="center"><img src="app/web/img/heatsafe-256.png" width="96" alt="HEAT-SAFE Bangkok"></p>

# HEAT-SAFE Bangkok

**การพัฒนาระบบประเมินความเสี่ยง เตือนภัย และตอบสนองต่อความร้อนโดยชุมชนมีส่วนร่วมเพื่อคุ้มครองสุขภาพกลุ่มเปราะบางในกรุงเทพมหานคร**<br>
*Development and Evaluation of HEAT-SAFE Bangkok: A Community-Based Heat–Health Risk Assessment, Early Warning and Response System for Vulnerable Urban Populations*

ทุนวิจัย “การปรับตัวต่อการผันแปรและการเปลี่ยนแปลงสภาพภูมิอากาศ” โครงการวิจัยเชิงกลยุทธ์ (Strategic Fund) ปีงบประมาณ 2570 สำนักงานการวิจัยแห่งชาติ (วช.) · แผนงานย่อย N33 (S2P16) · รหัสโครงการ 4895180

🌡️ **เว็บพยากรณ์ภัยความร้อนและแผนที่ความเสี่ยง → https://navavit.github.io/Heat-Safe-BKK/**

<!-- VERSION_START -->
**เวอร์ชัน 2.2.1** · ดูการเปลี่ยนแปลงทุกเวอร์ชันที่ [CHANGELOG.md](CHANGELOG.md)
<!-- VERSION_END -->

## 📌 โครงการ

วัตถุประสงค์ 4 ข้อ
1. ประเมินความเสี่ยงจากความร้อนระดับชุมชน ครัวเรือน และรายบุคคล — ปัจจัยอุตุนิยมวิทยาและรังสีดวงอาทิตย์ มิติเชิงพื้นที่และเวลา แผนที่และทะเบียนกลุ่มเปราะบาง
2. ร่วมออกแบบและพัฒนาระบบ HEAT-SAFE Bangkok รวมแผนจัดพื้นที่ชุมชนเพื่อลดการสัมผัสความร้อน
3. ประเมินประสิทธิผลของระบบต่อความรอบรู้ด้านสุขภาพจากความร้อน อาการ พฤติกรรมป้องกัน และการตอบสนองต่อคำเตือน
4. ประเมินการนำระบบไปใช้ ความพร้อมของชุมชน และการขยายผลสู่งานประจำของหน่วยงานในกรุงเทพมหานคร

พื้นที่ดำเนินงาน 2 ระดับ: **ระดับเมือง** ฐานข้อมูลและแผนที่ความเสี่ยงทั้ง 50 เขต จากข้อมูลทุติยภูมิ (repository นี้) · **ระดับภาคสนาม** 10 เขต เขตละ 2 ชุมชน รวม 20 ชุมชน ขับเคลื่อนโดยอาสาสมัครสาธารณสุข (อสส.) และเครือข่ายเยาวชน

| หน่วยงาน | |
|---|---|
| <img src="app/web/img/logo-stin.png" height="40"> | สถาบันการพยาบาลศรีสวรินทิรา สภากาชาดไทย (หน่วยงานดำเนินการหลัก) |
| <img src="app/web/img/logo-ku.png" height="40"> <img src="app/web/img/logo-sis.png" height="40"> <img src="app/web/img/logo-ku-arch.png" height="40"> | มหาวิทยาลัยเกษตรศาสตร์ — วิทยาลัยบูรณาการศาสตร์ · คณะสถาปัตยกรรมศาสตร์ |
| <img src="app/web/img/logo-nmu.png" height="40"> | คณะพยาบาลศาสตร์เกื้อการุณย์ มหาวิทยาลัยนวมินทราธิราช |
| <img src="app/web/img/logo-irides.png" height="40"> | IRIDeS, Tohoku University (เครือข่ายวิชาการต่างประเทศ) |
| <img src="app/web/img/logo-nrct.png" height="40"> | สำนักงานการวิจัยแห่งชาติ (วช.) — ผู้ให้ทุน |

## 📦 ใน repository นี้

| ส่วน | เนื้อหา |
|---|---|
| **เว็บ HEAT-SAFE** ([`app/`](app/)) | พยากรณ์ภัยความร้อนรายเขต/รายแขวง 7 วัน (9 แบบจำลอง ปรับแก้ความเอนเอียง ระดับเตือนตามเกณฑ์ กทม.) · ผลย้อนหลัง · ภาพสรุปรายวัน · แท็บแผนที่ความเสี่ยง — อัปเดตทุก 3 ชม. |
| **ข้อมูลตั้งต้น** (`notebooks/` NB00–NB09) | ขอบเขต ประชากร กลุ่มเปราะบาง ที่หลบร้อน/สถานบริการ สถานีตรวจอากาศ ดาวเทียม → ดัชนีความเปราะบาง (HVI) 50 เขต และการคัดเลือกเขตเป้าหมาย · รันทั้งระบบด้วย `python run_pipeline.py` |
| **ข้อมูลอากาศ** | อ่านจากแพลตฟอร์มกลาง [BURANA (บูรณา)](https://github.com/Navavit/burana) ผ่าน API เท่านั้น |

- **ขอบเขตข้อมูล:** กรุงเทพมหานคร 50 เขต / 180 แขวง / ~2,000 ชุมชน · ย้อนหลังไม่เกิน 10 ปี (2016–2026)
- **แหล่งข้อมูล:** ข้อมูลเปิดของไทย (กรมการปกครอง, data.bangkok.go.th, GIS ของ กทม., Air4Thai), สถานีตรวจอากาศใน กทม. และห่างเขตไม่เกิน 10 กม., Google Earth Engine (ดาวเทียม, ERA5, อาคาร)
- **ข้อมูลส่วนบุคคล:** repository และเว็บมีเฉพาะค่ารวมระดับเขต/แขวงและจุดสาธารณะ — ทะเบียนความเสี่ยงรายบุคคลและข้อมูลภาคสนามอยู่ในระบบที่ต้องยืนยันตัวตนเท่านั้น

## 🌡️ พยากรณ์ภัยความร้อน

[![พยากรณ์ภัยความร้อนบนเว็บ HEAT-SAFE Bangkok](outputs/figures/web_forecast_preview.png)](https://navavit.github.io/Heat-Safe-BKK/)

## 🗺️ แผนที่ความเสี่ยง

**[เปิดแผนที่ความเสี่ยง](https://navavit.github.io/Heat-Safe-BKK/?tab=risk)** — แท็บในเว็บเดียวกับพยากรณ์ภัยความร้อน

[![แผนที่ความเสี่ยงบนเว็บ HEAT-SAFE Bangkok](outputs/figures/web_risk_map_preview.png)](https://navavit.github.io/Heat-Safe-BKK/?tab=risk)

- ชั้นรายเขต/รายแขวง (HVI, ผู้สูงอายุ, ติดบ้าน+ติดเตียง, การเข้าถึงที่หลบร้อน, อสส., LST, การระบายอากาศ) · จุดที่หลบร้อน ศบส. รพ. ตู้น้ำ ชุมชน สถานีตรวจอากาศ · ภาพดาวเทียมจาก GEE
- ค่ารวมและจุดสาธารณะเท่านั้น ไม่มีข้อมูลรายบุคคล · ข้อมูลเปิดแบบมีเวอร์ชันที่ [`app/web/risk/v1/manifest.json`](app/web/risk/v1/manifest.json)
- อัปเดต: รัน [NB08](notebooks/NB08_web_risk_map.ipynb) แล้ว push — หน้าเว็บเผยแพร่ในรอบถัดไปของ workflow พยากรณ์

## 🔀 การไหลของข้อมูล

```mermaid
flowchart LR
  subgraph SRC["แหล่งข้อมูล"]
    direction TB
    S1["หน่วยงาน กทม. และภาครัฐ<br/>ขอบเขต · ประชากร · กลุ่มเปราะบาง<br/>สถานบริการ · จุดหลบร้อน"]
    S2["ข้อมูลอากาศ<br/>สถานีตรวจวัด · คุณภาพอากาศ<br/>เกณฑ์เตือนภัยความร้อน"]
    S3["ดาวเทียมและแบบจำลอง<br/>อุณหภูมิพื้นผิว · พืชพรรณ · อาคาร<br/>การระบายอากาศ"]
    S4["BURANA (ระบบกลาง)<br/>ข้อมูลอากาศทั้งประเทศ<br/>ผลทดสอบพยากรณ์"]
  end
  subgraph AN["HEAT-SAFE Bangkok"]
    direction TB
    A1["เตรียมข้อมูลราย 50 เขต<br/>และรายชุมชน"]
    A2["ดัชนีความเปราะบาง<br/>ต่อความร้อน (HVI)"]
    A3["วิเคราะห์เขตเป้าหมาย<br/>และความแม่นของพยากรณ์"]
    A1 --> A2 --> A3
  end
  subgraph OUT["ผลลัพธ์"]
    direction TB
    O1["ข้อมูลตั้งต้น 50 เขต<br/>และชุมชนผู้สมัคร"]
    O2["เว็บพยากรณ์และแผนที่ความเสี่ยง"]
    O3["บัญชีข้อมูลและแหล่งที่มา"]
  end
  S1 & S2 & S3 & S4 --> A1
  S4 --> A3
  A2 & A3 --> O1 & O2 & O3
```

ข้อมูลอากาศมาจากระบบกลาง BURANA ส่วนข้อมูลเชิงพื้นที่และกลุ่มเปราะบางดึงจากหน่วยงานต้นทางโดยตรง · ข้อมูลรายบุคคลไม่ถูกดึงออกจาก server ของ กทม. · รายละเอียดขั้นตอนและ notebook ของแต่ละขั้นดูที่หัวข้อลำดับการทำงานของระบบด้านล่าง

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

## 🌦️ ข้อมูลอุตุนิยมวิทยาและแบบจำลองพยากรณ์ (BURANA)

ข้อมูลพยากรณ์อากาศ ค่าตรวจวัดจากสถานี และพยากรณ์ย้อนหลัง มาจากแพลตฟอร์มข้อมูลกลาง [BURANA](https://github.com/Navavit/burana) (repository สาธารณะ แยกจาก repository นี้)
**repository นี้อ่านข้อมูลของ BURANA ผ่าน API แบบมีเวอร์ชันเท่านั้น** — ไม่ต่อฐานข้อมูลของ BURANA โดยตรง และไม่เรียกแหล่งพยากรณ์เอง

```mermaid
flowchart LR
  BUR["BURANA<br/>แพลตฟอร์มข้อมูลอากาศ<br/>ทั้งประเทศไทย"]
  API["API v2<br/>(gateway + token)"]
  HS["HEAT-SAFE Bangkok<br/>notebook + แอปพยากรณ์"]
  BUR --> API --> HS
```

| API v2 ของ BURANA (`https://burana-api.navavit-pon.workers.dev/v2/`, ต้องใช้ token) | ข้อมูล | ใช้ที่ |
|---|---|---|
| `points/bkk_subdistrict` | พยากรณ์รายวัน 7 วัน ทุกแบบจำลอง ณ จุดตัวแทน 180 แขวง (ปรับทุก ~6 ชม.) | แอปพยากรณ์ (`app/heatsafe/forecast.py`) |
| `obs?site=&from=&to=&period=hourly\|daily` | ค่าตรวจวัดรายชั่วโมง/รายวัน กรองตามจุด จังหวัด เจ้าของข้อมูล ช่วงเวลา (2000–) | NB05 (ต่อ ISD หลัง ส.ค. 2025, สำรอง GSOD) · ทดสอบย้อนหลังของแอป |
| `prevruns?site=&from=&to=` | พยากรณ์ย้อนหลัง (Open-Meteo Previous Runs) ณ สถานีใน กทม. และรอบเขต ล่วงหน้า 1–7 วัน (2024–) | ทดสอบย้อนหลังและค่าปรับแก้ของแอป |
| `sites?network=tmd` (กรองด้วย `province` `name` `agency` `source` ได้) | รายชื่อ/ชื่อไทย/พิกัด/จังหวัด/เจ้าของข้อมูลของจุดตรวจวัด | NB05 |

ตัวช่วยอ่าน API: `src/heatsafe/burana.py` (ตั้ง `BURANA_API` เพื่อชี้ไปที่อื่น และ `BURANA_TOKEN` เมื่ออ่านผ่าน gateway) · token: secret `BURANA_TOKEN` (workflow) หรือบรรทัด `BURANA_TOKEN=` ใน `.env` (notebook ในเครื่อง ไม่ขึ้น git) · ขอ token: https://navavit.github.io/burana/api.html · ข้อกำหนด: ข้อมูลที่เป็นของโครงการ เช่น HVI และการคัดเลือกพื้นที่เป้าหมาย ไม่เผยแพร่ใน BURANA

## ⚙️ ลำดับการทำงานของระบบ (pipeline)

ทั้งระบบรันด้วยคำสั่งเดียว `python run_pipeline.py` ซึ่งรัน notebook ตามลำดับ แล้วสร้างแผนที่ สไลด์ และ (ถ้าระบุ `--version`) ออกเวอร์ชันใหม่บน GitHub

```mermaid
flowchart LR
  A["ดึงและเตรียมข้อมูล"] --> B["ดาวเทียม<br/>และการระบายอากาศ"]
  B --> C["ข้อมูลตั้งต้น 50 เขต<br/>+ HVI"]
  C --> T["เขตเป้าหมาย"]
  T --> FC["ผลทดสอบพยากรณ์<br/>จากระบบกลาง"]
  FC --> D["แผนที่ออนไลน์"]
  D --> E["บัญชีข้อมูล"]
  E --> G["ตรวจความเรียบร้อย<br/>และความลับ"]
  G --> H["ออกเวอร์ชัน"]
```

| ขั้น | ทำอะไร | ผลลัพธ์ | ต้องมี |
|---|---|---|---|
| 1 collect | NB01–NB05 ดึงข้อมูลจากแหล่งต้นทาง (GIS กทม., data.bangkok, กรมการปกครอง, NOAA, IEM, Air4Thai) แล้วเตรียมเป็นตาราง | `data/processed/*` | อินเทอร์เน็ต |
| 2 gee | NB06 ดาวเทียม/แบบจำลองจาก GEE (มี cache — ดึงเฉพาะช่วงใหม่) | `gee_*.csv`, `ventilation_*` | `GEE_PROJECT` |
| 3 baseline | NB07 รวมเป็นตาราง baseline + HVI + ชุมชนผู้สมัคร | `baseline_district.*`, `hvi_*` | — |
| targets | NB09 เทียบเขตเป้าหมายที่ทีมพิจารณากับ HVI/ตัวชี้วัด + ความละเอียดของข้อมูล + ชุมชน | `target_*.csv`, รูป `nb09_*` | — |
| forecast | ดาวน์โหลดผลทดสอบพยากรณ์ย้อนหลังที่สถานีใน กทม. จาก BURANA (`analysis/heat_backtest`, ค่าปรับแก้) ให้สไลด์ | `data/burana/*` (ไม่ขึ้น GitHub) | อินเทอร์เน็ต |
| 4 map | NB08 ส่งออกชั้นข้อมูลแผนที่ความเสี่ยงให้เว็บ HEAT-SAFE (API แบบมีเวอร์ชัน) | `app/web/risk/v1/*` | — |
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
ข้อมูลที่ใช้แล้ว 36 ชุด จากทั้งหมด 67 รายการ (อัปเดตอัตโนมัติโดย NB00 · 2026-10-27)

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
| [NB08](notebooks/NB08_web_risk_map.ipynb) | ข้อมูลแท็บ "แผนที่ความเสี่ยง" บนเว็บ HEAT-SAFE (ชั้นเขต/แขวง จุด ราสเตอร์ + manifest) | `app/web/risk/v1/*` |

ลำดับการรัน: NB01 → NB02 → NB03 → NB04 → NB05 → NB06 → NB07 → NB09 → ดึงผลทดสอบพยากรณ์จาก BURANA → NB08 → NB00 → สไลด์ (`run_pipeline.py` ทำให้ทั้งหมด)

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

`data/raw/` ไม่อยู่ใน git — notebook จะโหลดใหม่เองเมื่อรัน (ยกเว้น Air4Thai ที่ API เก็บย้อนหลังแค่ ~2 เดือน: ไฟล์สะสม `data/raw/stations/air4thai_hourly_accumulated.csv.gz` ควรสำรองไว้)

## โครงสร้าง

```
├── notebooks/        NB00–NB08
├── src/heatsafe/     ตัวช่วยร่วม: io (CKAN/ArcGIS), names (ชื่อเขต→รหัส), viz (ฟอนต์ไทย/แผนที่), report (summary)
├── data/processed/   ตารางและชั้นข้อมูลที่ทำความสะอาดแล้ว — กุญแจร่วม dcode (เขต 4 หลัก) / scode (แขวง 6 หลัก)
├── catalog/          DATA_CATALOG.md, DATA_SUMMARY.md, data_catalog.xlsx
├── outputs/          figures/ (+ panels/ แผนที่แยกช่อง), maps/, reports/, slides/ (build_deck.js + .pptx)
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
