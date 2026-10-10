# NB06 — GEE heat environment (2017–2026) Summary
Generated: 2026-10-10 19:58

## What was done
- Landsat 8/9 LST+NDVI ฤดูร้อนรายปี, MODIS Aqua LST กลางวัน/คืน, ERA5-Land Tmax/Td → HI รายวันรายเขต
- Dynamic World (built/trees), Open Buildings 2.5D (ความสูงอาคาร), WorldPop อายุ 60+ / 0–4 → LST ถ่วงประชากรสูงอายุ และ % ผู้สูงอายุในพิกเซลร้อนจัด
- สรุประดับแขวง เขต และชุมชน (รัศมี 250 ม.) + ส่งออก GeoTIFF

## Headline metrics
| Metric | Value |
|---|---|
| ปี Landsat ที่มีภาพ | 10/10 (scene รวม 133) |
| P90 LST 2022–2026 | 45.9 °C |
| ช่วง LST ระหว่างเขต | 38.3 – 45.6 °C |
| ช่วง LST กลางคืนระหว่างเขต | 24.5 – 26.4 °C |
| % ผู้สูงอายุในพิกเซลร้อนจัด (ทั้ง กทม.) | 15.1% |
| ERA5 vs สถานี bias Tmax | -1.96 °C (r=0.76) |

## Notable observations
- LST เป็นอุณหภูมิพื้นผิว ไม่ใช่อุณหภูมิอากาศ — ใช้จัดลำดับพื้นที่ร้อน ไม่ใช่ค่าเตือนภัย
- WorldPop 2020 เป็นแบบจำลอง จำนวนผู้สูงอายุต่างจาก DOPA (NB02) — ใช้เพื่อการกระจายเชิงพื้นที่ภายในเขต
- ERA5-Land 9 กม. หยาบเกินกว่าจะแยกเขตชั้นในได้ — ใช้เป็นอนุกรมเวลาเมือง/ต่อปี 2026

## Outputs produced
- data/processed/gee_subdistrict_annual.csv
- data/processed/gee_subdistrict_static.csv
- data/processed/gee_district_summary.csv
- data/processed/gee_community.csv
- data/processed/era5_hotseason_daily.csv
- data/raw/gee/lst_hotseason_2022_2026_x100.tif
- data/raw/gee/ndvi_hotseason_2022_2026_x1000.tif
- data/raw/gee/worldpop2020_pop60.tif
- data/raw/gee/modis_night_2026_x100.tif
- outputs/figures/nb06_gee_district_maps.png
- outputs/figures/nb06_gee_timeseries.png

## Recommended next steps
- NB07: รวมตาราง baseline ระดับเขต + ดัชนีความเปราะบางต่อความร้อนเบื้องต้น (HVI) + จัดลำดับเขต/ชุมชนผู้สมัคร
