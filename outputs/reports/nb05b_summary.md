# NB05B — All weather station networks (hourly) Summary
Generated: 2026-10-10 19:20

## What was done
- ค้นทุกสถานี ISD ในรัศมี 60 กม. จาก isd-history แล้วโหลดรายชั่วโมง 2016–2025 (S3)
- METAR ดอนเมือง/สุวรรณภูมิ จาก Iowa Mesonet 2016–ปัจจุบัน (รวมฤดูร้อน 2026)
- Air4Thai + เครือข่าย กทม. 70 สถานี (Temp/RH/PM2.5 รายชั่วโมงช่วงที่ API เก็บไว้) — ต่อท้ายไฟล์สะสม
- คำนวณ Heat Index รายชั่วโมง → ค่าสูงสุดรายวัน → ตัวชี้วัดฤดูร้อน และเทียบกับค่าประมาณจาก GSOD

## Headline metrics
| Metric | Value |
|---|---|
| สถานีทั้งหมด | 81 (ใน กทม. 67) |
|   Air4Thai (คพ.) | 22 สถานี, มี T+RH 10 |
|   METAR (IEM) | 2 สถานี, มี T+RH 2 |
|   NOAA ISD (TMD synop) | 9 สถานี, มี T+RH 8 |
|   กทม. (สำนักสิ่งแวดล้อม) via Air4Thai | 48 สถานี, มี T+RH 46 |
| แถวรายชั่วโมง | 892,969 |
| Air4Thai ช่วงข้อมูล | 2026-08-01 – 2026-10-10 |
| GSOD HI − hourly HI (มัธยฐาน) | +0.7 °C |

## Notable observations
- ISD ใช้สถานีเดียวกับ GSOD (TMD synop) แต่เป็นรายชั่วโมง ทำให้ได้ HI ช่วงบ่ายจริง — ใช้แทนค่าประมาณใน NB05
- METAR เป็นแหล่งเปิดเดียวที่มีฤดูร้อน 2026 ครบ แต่เป็นสนามบินชานเมือง
- เครือข่าย กทม./Air4Thai หนาแน่นที่สุด แต่ API เก็บย้อนหลังแค่ ~2 เดือน → ต้องเก็บสะสม (รัน NB05b ซ้ำหรือ GitHub Action) และขอย้อนหลังจาก คพ./สำนักสิ่งแวดล้อม
- อุณหภูมิ Air4Thai เป็นจำนวนเต็ม (°C) และหลายสถานีติดริมถนน — เหมาะกับการเทียบเชิงพื้นที่ ไม่ใช่ค่าอ้างอิงมาตรฐาน
- ISD 48459 metadata ปนกันระหว่างชลบุรีกับสุวรรณภูมิ — อยู่ในบัญชีแต่ตัดออกจากการวิเคราะห์ (ใช้ 48429 / METAR VTBS แทน)

## Outputs produced
- data/processed/station_inventory.csv
- data/processed/station_inventory.gpkg
- data/processed/station_hourly.parquet
- data/processed/station_daily.parquet
- data/processed/station_hotseason.csv
- data/raw/stations/air4thai_hourly_accumulated.csv.gz
- outputs/figures/nb05b_station_networks_map.png
- outputs/figures/nb05b_station_coverage.png
- outputs/figures/nb05b_hi42_hourly.png
- outputs/figures/nb05b_air4thai_afternoon_hi.png

## Recommended next steps
- NB07/NB08: เพิ่มชั้นสถานีทุกเครือข่าย และใช้ HI รายชั่วโมงแทนค่าจาก GSOD
- ตั้ง GitHub Action เก็บ Air4Thai ทุกวันใน repo ข้อมูลของโครงการ
