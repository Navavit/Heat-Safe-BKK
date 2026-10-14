# NB06 — GEE heat environment (2017–2026) Summary
Generated: 2026-10-14 12:54

## What was done
- Landsat 8/9 LST+NDVI ฤดูร้อนรายปี, MODIS Aqua LST กลางวัน/คืน, ERA5-Land Tmax/Td → HI รายวันรายเขต
- Dynamic World (built/trees), Open Buildings 2.5D (ความสูงอาคาร), WorldPop อายุ 60+ / 0–4 → LST ถ่วงประชากรสูงอายุ และ % ผู้สูงอายุในพิกเซลร้อนจัด
- สรุประดับแขวง เขต และชุมชน (รัศมี 250 ม.) + ส่งออก GeoTIFF
- การระบายอากาศของเมือง: λp, λf ถ่วงทิศลมฤดูร้อน (NB05), ความสูงอาคาร, zd/z0 (Macdonald 1998) จาก Open Buildings 4 ม. รายแขวง/เขต + ราสเตอร์ λf 100 ม.
- ดัชนีการระบายอากาศ VI = ความสูงชั้นผสม × ลมในชั้นผสม จาก ERA5 รายชั่วโมง 2016–2026 (ค่าเฉลี่ยในขอบเขต กทม.)

## Headline metrics
| Metric | Value |
|---|---|
| ปี Landsat ที่มีภาพ | 10/10 (scene รวม 133) |
| P90 LST 2022–2026 | 45.9 °C |
| ช่วง LST ระหว่างเขต | 38.3 – 45.6 °C |
| ช่วง LST กลางคืนระหว่างเขต | 24.5 – 26.4 °C |
| % ผู้สูงอายุในพิกเซลร้อนจัด (ทั้ง กทม.) | 15.1% |
| ERA5 vs สถานี bias Tmax | -1.96 °C (r=0.76) |
| λf ฤดูร้อน ระหว่างเขต | 0.018 – 0.357 (ลมหลัก S) |
| z0 ระหว่างเขต | 0.08 – 2.58 ม. |
| VI รายวัน P25 / มัธยฐาน / P75 | 1,221 / 1,916 / 2,806 m²/s |
| VI ช่วงบ่าย มัธยฐาน ฤดูร้อน vs ธ.ค.–ก.พ. | 4,461 vs 4,156 m²/s |
| ลม ERA5 10 ม. vs ดอนเมือง (รายวัน) | r = 0.79 |
| ฤดูร้อน UTCI / WBGT สูงสุดรายวัน (เฉลี่ย) | 40.2 / 30.6 °C |
| ฤดูร้อน ชม. WBGT ≥ 30 (งานหนัก) ต่อวัน | 4.5 ชม. |
| HI ERA5 − HI ดอนเมือง (มัธยฐานรายวัน) | +0.1 °C |

## Notable observations
- LST เป็นอุณหภูมิพื้นผิว ไม่ใช่อุณหภูมิอากาศ — ใช้จัดลำดับพื้นที่ร้อน ไม่ใช่ค่าเตือนภัย
- WorldPop 2020 เป็นแบบจำลอง จำนวนผู้สูงอายุต่างจาก DOPA (NB02) — ใช้เพื่อการกระจายเชิงพื้นที่ภายในเขต
- ERA5-Land 9 กม. หยาบเกินกว่าจะแยกเขตชั้นในได้ — ใช้เป็นอนุกรมเวลาเมือง/ต่อปี 2026
- UTCI/WBGT จาก ERA5 เป็นค่าเฉลี่ยระดับเมือง ในที่โล่งกลางแดด (ไม่ใช่ใต้ร่ม/ในบ้าน) — Tmax ERA5 ต่ำกว่าสถานี ~2 °C แต่ความชื้นสูงกว่า จึงได้ HI ใกล้สถานีดอนเมือง (+0.1 °C) · ใช้ดูรูปแบบตามเวลา/ฤดู ไม่ใช่ค่าเตือนรายพื้นที่
- VI จาก ERA5 ~28 กม. เป็นค่าระดับเมือง ระดับต่ำ/กลาง/สูงเทียบภายในชุดข้อมูล ไม่ใช่เกณฑ์ทางการของกรมอุตุฯ
- λf/z0 คำนวณจากราสเตอร์ความสูงอาคาร 4 ม. (ไม่ใช่รูปอาคารรายหลัง) — ผนังติดกันระหว่างอาคารสูงต่างกันนับเป็นผนังรับลม; ใช้จัดลำดับพื้นที่

## Outputs produced
- data/processed/gee_subdistrict_annual.csv
- data/processed/gee_subdistrict_static.csv
- data/processed/gee_subdistrict_ventilation.csv
- data/processed/gee_district_summary.csv
- data/processed/gee_community.csv
- data/processed/era5_hotseason_daily.csv
- data/processed/ventilation_hourly_city.parquet
- data/processed/ventilation_daily_city.csv
- data/processed/heat_stress_hourly_city.parquet
- data/processed/heat_stress_daily_city.csv
- data/raw/gee/lst_hotseason_2022_2026_x100.tif
- data/raw/gee/ndvi_hotseason_2022_2026_x1000.tif
- data/raw/gee/worldpop2020_pop60.tif
- data/raw/gee/modis_night_2026_x100.tif
- data/raw/gee/urban_morph_100m.tif
- data/raw/gee/urban_frontal_index_hot_100m_x1000.tif
- data/raw/gee/urban_lambda_p_100m_x1000.tif
- data/raw/gee/urban_bldg_height_100m_x10.tif
- outputs/figures/nb06_lst_raster_transparent.png
- outputs/figures/nb06_gee_district_maps.png
- outputs/figures/nb06_urban_ventilation_maps.png
- outputs/figures/nb06_buildings_100m.png
- outputs/figures/nb06_gee_timeseries.png
- outputs/figures/nb06_ventilation_index.png
- outputs/figures/nb06_heat_stress_indices.png

## Recommended next steps
- NB07: รวมตาราง baseline ระดับเขต + ดัชนีความเปราะบางต่อความร้อนเบื้องต้น (HVI) + จัดลำดับเขต/ชุมชนผู้สมัคร
