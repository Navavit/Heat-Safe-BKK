# NB05 — City-scale heat hazard from weather stations (GSOD 2016–2025) Summary
Generated: 2026-10-10 19:21

## What was done
- รวม GSOD รายวัน 7 สถานี (กทม. 5 + ชานเมืองอ้างอิง 2) ปี 2016–2025 จาก cache consolidated-weather {'cache': 0, 'ncei': 0, 'missing': 0}
- คำนวณ Heat Index (Rothfusz, Tmax + RH จากจุดน้ำค้าง) และระดับเตือนภัยตามเกณฑ์ TMD
- ตัวชี้วัดฤดูร้อน (มี.ค.–พ.ค.), แนวโน้ม Theil–Sen, คลื่นความร้อน (Tmax ≥ P95 ติดกัน ≥ 3 วัน), UHI สถานีเมือง−ชานเมือง

## Headline metrics
| Metric | Value |
|---|---|
| station-days | 24,465 |
| Tmax เฉลี่ยฤดูร้อน (สถานี กทม.) | 35.4 °C |
| วัน HI ≥ 42 °C ต่อฤดูร้อน (เฉลี่ย / สูงสุด) | 70 / 85 (ปี 2016) |
| คืน Tmin ≥ 28 °C ต่อฤดูร้อน (เฉลี่ย) | 35 |
| HI สูงสุดที่พบ | 52.6 °C |
| แนวโน้ม Tmin ฤดูร้อน (°C/ทศวรรษ) | +0.00 (p=1.00) |
| P95 Tmax ฤดูร้อน (เกณฑ์คลื่นความร้อน) | 38.4 °C |
| เหตุการณ์คลื่นความร้อน (สถานี กทม.) | 4 ครั้ง |
| UHI กลางคืนเฉลี่ย (เมือง − ปทุมธานี) | +1.08 °C |

## Notable observations
- ฤดูร้อนแทบทุกวันมี HI อยู่ระดับ 'เตือนภัย' ขึ้นไป — เกณฑ์ TMD ระดับเตือนภัยเพียงอย่างเดียวจะทำให้เตือนบ่อยเกินไป (alert fatigue) ควรใช้ระดับอันตราย/P95 + ระยะเวลาต่อเนื่อง + ความเปราะบางรายบุคคลร่วมกัน
- เมืองร้อนกว่าชานเมืองชัดเจนในเวลากลางคืนมากกว่ากลางวัน — สนับสนุนการติดตามอุณหภูมิในบ้านช่วงกลางคืนของครัวเรือน sentinel
- GSOD จบที่ 24 ส.ค. 2025; ฤดูร้อน 2026 ต้องใช้ ERA5-Land หรือข้อมูล TMD (API Weather3Hours ที่ consolidated-weather เก็บอยู่ตั้งแต่ ก.ย. 2026)
- HI คำนวณจาก Tmax + จุดน้ำค้างเฉลี่ยรายวัน ซึ่งสูงกว่าจุดน้ำค้างช่วงบ่ายราว 1–2 °C → HI น่าจะสูงเกินจริง ~1–3 °C และจำนวนวัน HI ≥ 42 สูงเกินจริง — ใช้เพื่อเปรียบเทียบระหว่างปี/สถานี ไม่ใช่ค่าสัมบูรณ์ ควรเทียบกับ HI รายชั่วโมงของ TMD
- แนวโน้ม Tmin ฤดูร้อน 10 ปีแบน (ปี 2018, 2021–22 เย็นกว่า ซึ่งตรงกับช่วง La Niña) — 10 ปีสั้นเกินกว่าจะสรุปแนวโน้มภูมิอากาศ

## Outputs produced
- data/processed/gsod_daily_bkk.parquet
- data/processed/heat_station_annual.csv
- data/processed/heatwave_events.csv
- outputs/figures/nb05_heat_index_calendar.png
- outputs/figures/nb05_annual_heat_uhi.png
- outputs/figures/nb05_station_map.png

## Recommended next steps
- NB06 (GEE): LST กลางวัน/กลางคืน, NDVI, สิ่งปลูกสร้าง, ERA5-Land HI 2017–2026, WorldPop อายุ — ระดับเขต/แขวง (ต้องตั้ง GEE_PROJECT)
