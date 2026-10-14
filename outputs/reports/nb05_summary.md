# NB05 — City-scale heat hazard from all weather station networks (hourly) Summary
Generated: 2026-10-14 10:29

## What was done
- เก็บเฉพาะสถานีใน กทม. หรือห่างเส้นเขตไม่เกิน 10 กม. (ยกเว้น ISD:48419 เป็นสถานีอ้างอิงชานเมือง) — ตัดออก 5 สถานี
- ค้นทุกสถานี ISD ในรัศมี 60 กม. จาก isd-history แล้วโหลดรายชั่วโมง 2016–2025 (S3) — ใช้เฉพาะชั่วโมง synop เพื่อให้เทียบข้ามปีได้
- METAR ดอนเมือง/สุวรรณภูมิ จาก Iowa Mesonet 2016–ปัจจุบัน (รวมฤดูร้อน 2026)
- GSOD รายวันของสถานี ISD ชุดเดียวกัน โหลดจาก NOAA NCEI โดยตรง → ใช้ Tmax/Tmin จากเทอร์โมมิเตอร์สำหรับวันร้อน คืนร้อน คลื่นความร้อน
- Air4Thai + เครือข่าย กทม. 70 สถานี (Temp/RH/PM2.5 รายชั่วโมงช่วงที่ API เก็บไว้) — ต่อท้ายไฟล์สะสม
- ลมผิวพื้นรายชั่วโมง (ISD WND, METAR sknt/drct) → สรุปลมฤดูร้อนรายสถานี + ทิศลมหลักของเมือง (สนามบิน 2 แห่ง)
- Heat Index รายชั่วโมง → รายวัน → ตัวชี้วัดฤดูร้อน, แนวโน้ม Theil–Sen, คลื่นความร้อน (Tmax ≥ P95 ≥ 3 วัน), เมือง−ชานเมือง

## Headline metrics
| Metric | Value |
|---|---|
| สถานีทั้งหมด | 76 (ใน กทม. 67) |
|   Air4Thai (คพ.) | 19 สถานี, มี T+RH 9 |
|   METAR (IEM) | 2 สถานี, มี T+RH 2 |
|   NOAA ISD (TMD synop) | 7 สถานี, มี T+RH 6 |
|   กทม. (สำนักสิ่งแวดล้อม) via Air4Thai | 48 สถานี, มี T+RH 46 |
| แถวรายชั่วโมง | 841,568 |
| GSOD สถานี-วัน | 20,967 (6 สถานี) — จาก NCEI 90/99 ไฟล์ |
| Tmax GSOD − Tmax รายชั่วโมง (มัธยฐาน ฤดูร้อน) | +0.80 °C |
| Air4Thai ช่วงข้อมูล | 2026-08-01 – 2026-10-14 |
| วันตามระดับ กทม. ต่อฤดูร้อน สถานีกรุงเทพฯ (เฉลี่ย) เขียว/เหลือง/ส้ม/แดง | 1 / 38 / 52 / 0.3 |
| ช่วงเวลาที่ระดับส้ม+แดง ≥ 25% ของวัน (ดอนเมือง) | 13.00–16.00 น. |
| วัน HI ≥ 42 °C/ฤดูร้อน สถานีกรุงเทพฯ (เฉลี่ย, ช่วง) | 52 (28–69) ปี 2016–2025 |
| คืน Tmin ≥ 28 °C/ฤดูร้อน สถานีกรุงเทพฯ (เฉลี่ย) | 35 |
| ดอนเมือง ฤดูร้อน 2026: วัน HI ≥ 42 °C | 42 (เฉลี่ยทุกปี 49) |
| แนวโน้ม HI สูงสุดเฉลี่ย สถานีกรุงเทพฯ | +0.97 °C/ทศวรรษ (p=0.73) |
| P95 Tmax ฤดูร้อน สถานีกรุงเทพฯ | 38.4 °C |
| เหตุการณ์คลื่นความร้อน (ทุกสถานี) | 57 ครั้ง |
| เมือง − ชานเมือง กลางคืน / กลางวัน | +1.08 / -1.14 °C |
| ทิศลมหลักฤดูร้อน (สนามบิน) | S (55% ของชั่วโมงที่มีลม) |
| ลมเฉลี่ยฤดูร้อน สถานีกรุงเทพฯ / ดอนเมือง | 0.9 m/s / 3.3 m/s |

## Notable observations
- ISD = สถานี synop ของ TMD รายชั่วโมง ได้ HI ช่วงบ่ายจริง; GSOD = สรุปรายวันของสถานีเดียวกัน ให้ Tmax/Tmin จากเทอร์โมมิเตอร์ (รอบสังเกตทุก 3 ชม. พลาดยอดได้) — ทั้งสองหยุดที่ 24 ส.ค. 2025
- METAR ดอนเมือง/สุวรรณภูมิ เป็นแหล่งเปิดเดียวที่มีฤดูร้อน 2026 ครบ แต่เป็นสนามบินชานเมือง
- เครือข่าย กทม./Air4Thai หนาแน่นที่สุด แต่ API เก็บย้อนหลังแค่ ~2 เดือน → ต้องรัน NB05 ซ้ำอย่างน้อยเดือนละครั้ง และขอย้อนหลังจาก คพ./สำนักสิ่งแวดล้อม
- อุณหภูมิ Air4Thai เป็นจำนวนเต็ม (°C) และหลายสถานีติดริมถนน — เหมาะกับการเทียบเชิงพื้นที่ ไม่ใช่ค่าอ้างอิงมาตรฐาน
- ISD 48459 metadata ปนกันระหว่างชลบุรีกับสุวรรณภูมิ — อยู่ในบัญชีแต่ตัดออกจากการวิเคราะห์
- ใช้เกณฑ์แจ้งเตือนภัยความร้อน 4 ระดับสีของ กทม. (สอดคล้องกรมอนามัย) เป็นเกณฑ์หลัก — ฤดูร้อนแทบทุกวันอยู่ระดับเหลืองขึ้นไป ระบบ HEAT-SAFE จึงควรใช้ระดับส้ม/แดงร่วมกับระยะเวลาต่อเนื่อง (หลายวัน/คืนร้อน) และความเปราะบางรายบุคคล เพื่อเลี่ยงการเตือนบ่อยเกินไป
- 10 ปีสั้นเกินกว่าจะสรุปแนวโน้มภูมิอากาศ (ปี La Niña 2021–22 เย็นกว่า)
- ลมที่สถานีในเมือง (เช่น สุขุมวิท) อ่อนกว่าสนามบินมากเพราะอาคารบัง — ใช้สนามบินเป็นตัวแทนทิศลมของเมือง ใช้สถานีในเมืองดูลมระดับถนน

## Outputs produced
- data/processed/gsod_daily.parquet
- data/processed/station_inventory.csv
- data/processed/station_inventory.gpkg
- data/processed/station_hourly.parquet
- data/processed/station_daily.parquet
- data/processed/station_hotseason.csv
- data/processed/station_trends.csv
- data/processed/heatwave_events.csv
- data/processed/station_wind_hotseason.csv
- data/processed/wind_prevailing_hotseason.json
- outputs/figures/nb05_wind_rose_hotseason.png
- data/raw/stations/air4thai_hourly_accumulated.csv.gz
- outputs/figures/nb05_station_networks_map.png
- outputs/figures/nb05_station_coverage.png
- outputs/figures/nb05_heat_index_calendar.png
- outputs/figures/nb05_bma_level_days.png
- outputs/figures/nb05_bma_level_by_hour.png
- outputs/figures/nb05_warm_nights_uhi.png
- outputs/figures/nb05_hi42_hourly.png
- outputs/figures/nb05_air4thai_afternoon_hi.png

## Recommended next steps
- NB06 (GEE): LST/NDVI/ERA5 — เทียบ ERA5 กับสถานีกรุงเทพฯ (ISD:48455)
- ขอข้อมูลย้อนหลังรายชั่วโมงของเครือข่าย กทม./คพ. และ AWS ของ TMD เพื่อวิเคราะห์ความต่างภายในเมือง 10 ปี
