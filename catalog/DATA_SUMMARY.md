# ตารางสรุปข้อมูลผลลัพธ์ (Data Summary) — HEAT-SAFE Bangkok Baseline

สร้างอัตโนมัติจาก `notebooks/NB00_data_catalog.ipynb` เมื่อ 2026-10-18 07:49

## ตัวเลขสำคัญ

| หมวด | ตัวชี้วัด | ค่า | ไฟล์ |
|---|---|---|---|
| ประชากร | ประชากรตามทะเบียน (ระบุอายุ) 2568 | 5,280,172 | `pop_indicators_district.csv` |
| ประชากร | ผู้สูงอายุ 60+ 2568 | 1,305,293 (24.7%) | `pop_indicators_district.csv` |
| ประชากร | % 60+ 2559 → 2568 | 17.0% → 24.7% | `pop_indicators_district.csv` |
| ประชากร | ผู้สูงอายุ 80+ 2568 | 203,161 | `pop_indicators_district.csv` |
| ประชากร | เด็ก 0–4 ปี 2568 | 145,111 | `pop_indicators_district.csv` |
| กลุ่มเปราะบาง | ผู้ป่วยติดบ้าน | 4,855 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | ผู้ป่วยติดเตียง | 4,787 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | ผู้สูงอายุติดสังคม | 27,285 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | คนพิการที่มีบัตร | 111,244 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | อสส. | 13,840 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | ชุมชนแออัด (แห่ง) | 632 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | ประชากรชุมชนแออัด | 598,797 | `vuln_bma_district.csv` |
| กลุ่มเปราะบาง | ผู้ค้าหาบเร่ในจุดผ่อนผัน | 3,007 | `vuln_bma_district.csv` |
| การปรับตัว | ห้องหลบร้อน / จุดหลบร้อน (2569) | 313 / 279 | `resources.gpkg` |
| การปรับตัว | % ชุมชนมีพื้นที่หลบร้อน ≤ 500 ม. | 35.6% | `access_community.csv` |
| การปรับตัว | ระยะมัธยฐานชุมชน → ศบส. | 1,832 ม. | `access_community.csv` |
| ภัยความร้อน | สถานีตรวจอากาศที่เข้าถึงได้ (มี T+RH) | 76 (63) | `station_inventory.csv` |
| ภัยความร้อน | วัน HI ≥ 42 °C/ฤดูร้อน สถานีกรุงเทพฯ (รายชั่วโมง) | เฉลี่ย 52 วัน (2016–2025) | `station_hotseason.csv` |
| ภัยความร้อน | วัน HI ≥ 42 °C ดอนเมือง ฤดูร้อน 2026 | 42 วัน | `station_hotseason.csv` |
| ภัยความร้อน | LST กลางวัน ฤดูร้อน ระดับเขต (ต่ำสุด–สูงสุด) | 38.3–45.6 °C | `gee_district_summary.csv` |
| ภัยความร้อน | LST กลางคืน ฤดูร้อน ระดับเขต (ต่ำสุด–สูงสุด) | 24.5–26.4 °C | `gee_district_summary.csv` |
| ภัยความร้อน | % ผู้สูงอายุในพิกเซลร้อนจัด (≥P90) | 15.1% | `gee_district_summary.csv` |
| ลมและการระบายอากาศ | ทิศลมหลักฤดูร้อน (สนามบิน 2 แห่ง) | S (55% ของชั่วโมงที่มีลม) | `wind_prevailing_hotseason.json` |
| ลมและการระบายอากาศ | ลมเฉลี่ยฤดูร้อน สถานีกรุงเทพฯ / ดอนเมือง | 0.9 / 3.3 m/s · ลมสงบ 43% / 4% | `station_wind_hotseason.csv` |
| ลมและการระบายอากาศ | VI ช่วงบ่าย ฤดูร้อน (มัธยฐาน) | 4,461 m²/s · กลางคืน 1,404 m²/s | `ventilation_daily_city.csv` |
| ลมและการระบายอากาศ | % วัน VI ต่ำ ฤดูร้อน / ต.ค.–ม.ค. | 15% / 42% | `ventilation_daily_city.csv` |
| ลมและการระบายอากาศ | λf ฤดูร้อน ระดับเขต (ต่ำสุด–สูงสุด) | 0.02 (หนองจอก) – 0.36 (บางรัก) | `baseline_district.csv` |
| HVI (ร่าง) | 5 เขต HVI สูงสุด | บางซื่อ, บางกอกน้อย, ดุสิต, สายไหม, บางพลัด | `hvi_district.csv` |

## ไฟล์ข้อมูลใน `data/processed/`

| ไฟล์ | NB | หน่วย | แถว | คอลัมน์ | ช่วงเวลา | คำอธิบาย |
|---|---|---|---|---|---|---|
| `data/processed/bkk_admin.gpkg [communities]` | NB01 | เขต/แขวง/ศบส./ชุมชน | 2,017 | 5 |  | ขอบเขตการปกครอง พื้นที่รับผิดชอบ ศบส. จุดชุมชน ชุมชนไม่จดทะเบียน |
| `data/processed/bkk_admin.gpkg [communities_unregistered]` | NB01 | เขต/แขวง/ศบส./ชุมชน | 331 | 7 |  | ขอบเขตการปกครอง พื้นที่รับผิดชอบ ศบส. จุดชุมชน ชุมชนไม่จดทะเบียน |
| `data/processed/bkk_admin.gpkg [districts]` | NB01 | เขต/แขวง/ศบส./ชุมชน | 50 | 4 |  | ขอบเขตการปกครอง พื้นที่รับผิดชอบ ศบส. จุดชุมชน ชุมชนไม่จดทะเบียน |
| `data/processed/bkk_admin.gpkg [phc_catchment]` | NB01 | เขต/แขวง/ศบส./ชุมชน | 183 | 4 |  | ขอบเขตการปกครอง พื้นที่รับผิดชอบ ศบส. จุดชุมชน ชุมชนไม่จดทะเบียน |
| `data/processed/bkk_admin.gpkg [subdistricts]` | NB01 | เขต/แขวง/ศบส./ชุมชน | 180 | 7 |  | ขอบเขตการปกครอง พื้นที่รับผิดชอบ ศบส. จุดชุมชน ชุมชนไม่จดทะเบียน |
| `data/processed/district_lookup.csv` | NB01 | เขต | 50 | 4 |  | รหัส–ชื่อเขต (ไทย/อังกฤษ) และพื้นที่ |
| `data/processed/subdistrict_lookup.csv` | NB01 | แขวง | 180 | 7 |  | รหัส–ชื่อแขวง และพื้นที่ |
| `data/processed/pop_age_long.parquet` | NB02 | กทม./เขต/แขวง × อายุ × ปี | 235,008 | 11 | year_be: 2559 – 2568 | ประชากรตามทะเบียนรายอายุ 0–101 แยกเพศ |
| `data/processed/pop_indicators_district.csv` | NB02 | เขต × ปี | 500 | 19 | year_be: 2559 – 2568 | ตัวชี้วัดอายุ: % 0–4, 0–14, 60+, 70+, 80+, ageing index |
| `data/processed/pop_indicators_subdistrict.csv` | NB02 | แขวง × ปี | 1,787 | 21 | year_be: 2559 – 2568 | ตัวชี้วัดอายุระดับแขวง |
| `data/processed/heatstroke_bma_hospitals.csv` | NB03 | โรงพยาบาล | 10 | 14 |  | ผู้ป่วย heat stroke รพ. สังกัด กทม. แยกเพศ/อายุ |
| `data/processed/vuln_bma_district.csv` | NB03 | เขต | 50 | 35 |  | ติดบ้าน/ติดเตียง, คนพิการ, เบี้ยยังชีพ, NCD, อสส., ชุมชนแออัด, หาบเร่ |
| `data/processed/vuln_bma_subdistrict.csv` | NB03 | แขวง | 179 | 6 |  | ติดบ้าน/ติดเตียง/ติดสังคม และ อสส. รายแขวง |
| `data/processed/access_community.csv` | NB04 | ชุมชน | 2,016 | 16 |  | ระยะจากชุมชนถึงที่หลบร้อน/ศบส./รพ./น้ำดื่ม/สวน ที่ใกล้ที่สุด |
| `data/processed/access_community.gpkg [access_community]` | NB04 | ชุมชน | 2,016 | 16 |  | เหมือน access_community.csv พร้อมพิกัด |
| `data/processed/access_district.csv` | NB04 | เขต | 50 | 29 |  | จำนวน/ความจุพื้นที่หลบร้อน, % ชุมชนเข้าถึง, พื้นที่สีเขียว, ต้นไม้ |
| `data/processed/resources.gpkg [cool_point]` | NB04 | จุด | 279 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [cool_room]` | NB04 | จุด | 313 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [hospital_bma]` | NB04 | จุด | 15 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [hospital_gov]` | NB04 | จุด | 30 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [hospital_private]` | NB04 | จุด | 91 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [park]` | NB04 | จุด | 48 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [phc]` | NB04 | จุด | 69 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/resources.gpkg [water]` | NB04 | จุด | 207 | 6 |  | ห้อง/จุดหลบร้อน, ศบส., รพ., ตู้น้ำดื่ม, สวนสาธารณะ |
| `data/processed/gsod_daily.parquet` | NB05 | สถานี × วัน | 20,967 | 6 | date: 2016-01-01 – 2025-08-24 | Tmax/Tmin/Tmean/จุดน้ำค้าง รายวัน GSOD (เทอร์โมมิเตอร์) ของสถานี ISD |
| `data/processed/heatwave_events.csv` | NB05 | เหตุการณ์ | 57 | 8 |  | คลื่นความร้อน (Tmax ≥ P95 ฤดูร้อน ติดกัน ≥ 3 วัน) ทุกสถานีที่มีข้อมูล 10 ปี |
| `data/processed/station_daily.parquet` | NB05 | สถานี × วัน | 33,049 | 17 | date: 2016-01-01 – 2026-10-14 | Tmax/Tmin รายวัน (สถานี ISD ใช้ GSOD) + HI สูงสุดจากค่ารายชั่วโมง |
| `data/processed/station_hotseason.csv` | NB05 | สถานี × ฤดูร้อน | 72 | 14 | year: 2016 – 2026 | ตัวชี้วัดฤดูร้อนจาก HI รายชั่วโมง |
| `data/processed/station_hourly.parquet` | NB05 | สถานี × ชั่วโมง | 841,568 | 11 | time: 2016-01-01 – 2026-10-14 | อุณหภูมิ ความชื้น จุดน้ำค้าง HI (PM2.5 สำหรับ Air4Thai) |
| `data/processed/station_inventory.csv` | NB05 | สถานี | 76 | 20 | first: 2016-01-01 – 2026-08-01 | บัญชีสถานีทุกเครือข่าย: พิกัด เขต ช่วงข้อมูล วัด T+RH หรือไม่ |
| `data/processed/station_inventory.gpkg [station_inventory]` | NB05 | สถานี | 76 | 20 |  | เหมือน station_inventory.csv พร้อมพิกัด |
| `data/processed/station_trends.csv` | NB05 | สถานี × ตัวแปร | 28 | 7 |  | แนวโน้ม Theil–Sen ต่อทศวรรษ ของตัวชี้วัดฤดูร้อน |
| `data/processed/station_wind_hotseason.csv` | NB05 | สถานี | 8 | 9 |  | ลมฤดูร้อน: ความเร็วเฉลี่ย บ่าย กลางคืน % ลมสงบ ทิศหลัก |
| `data/processed/wind_sectors_hotseason.csv` | NB05 | สถานี × ทิศ | 64 | 3 |  | ความถี่ทิศลม 8 ทิศ ฤดูร้อน |
| `data/processed/era5_hotseason_daily.csv` | NB06 | เขต × วัน | 46,000 | 6 | date: 2017-03-01 – 2026-05-31 | ERA5-Land Tmax/Tmin/จุดน้ำค้าง/HI ฤดูร้อน 2017–2026 |
| `data/processed/gee_community.csv` | NB06 | ชุมชน (รัศมี 250 ม.) | 2,016 | 11 |  | LST/NDVI/สิ่งปลูกสร้าง/ความสูงอาคาร/LST กลางคืน รอบชุมชน |
| `data/processed/gee_district_summary.csv` | NB06 | เขต | 50 | 24 |  | สรุปตัวชี้วัด GEE ระดับเขต |
| `data/processed/gee_subdistrict_annual.csv` | NB06 | แขวง × ปี | 1,800 | 8 | year: 2017 – 2026 | LST Landsat, NDVI, LST MODIS กลางวัน/คืน ฤดูร้อนรายปี |
| `data/processed/gee_subdistrict_static.csv` | NB06 | แขวง | 180 | 20 |  | LST/NDVI ล่าสุด, Dynamic World, อาคาร, WorldPop, การสัมผัสความร้อนของผู้สูงอายุ |
| `data/processed/gee_subdistrict_ventilation.csv` | NB06 | แขวง | 180 | 11 |  | การระบายอากาศของเมือง: λp, λf ตามทิศลม, ความสูงอาคาร, z0, zd |
| `data/processed/heat_stress_daily_city.csv` | NB06 | วัน (เมือง) | 3,935 | 18 | date: 2016-01-01 – 2026-10-09 | สรุปรายวัน: UTCI/WBGT/HI สูงสุด ชั่วโมงเกินเกณฑ์ แดด เมฆ ฝน + HI ดอนเมือง |
| `data/processed/heat_stress_hourly_city.parquet` | NB06 | ชั่วโมง (เมือง) | 94,391 | 19 | time: 2016-01-01 – 2026-10-09 | ERA5: อุณหภูมิ ความชื้น HI รังสีดวงอาทิตย์/คลื่นยาว เมฆ ฝน → MRT, UTCI, WBGT รายชั่วโมง |
| `data/processed/ventilation_daily_city.csv` | NB06 | วัน (เมือง) | 3,935 | 12 | date: 2016-01-01 – 2026-10-09 | VI รายวัน: เฉลี่ย บ่าย กลางคืน + ระดับเตือนภัย กทม. ของวัน (ดอนเมือง) |
| `data/processed/ventilation_hourly_city.parquet` | NB06 | ชั่วโมง (เมือง) | 94,391 | 13 | time: 2016-01-01 – 2026-10-09 | ERA5 ความสูงชั้นผสม ลม 10/100 ม./850 hPa และดัชนีการระบายอากาศ VI รายชั่วโมง |
| `data/processed/baseline_data_dictionary.csv` | NB07 | - | 92 | 6 |  | คำอธิบาย หน่วย แหล่ง ปี ของทุกคอลัมน์ใน baseline |
| `data/processed/baseline_district.csv` | NB07 | เขต | 50 | 98 |  | ตาราง baseline รวมทุกตัวชี้วัด + HVI |
| `data/processed/baseline_district.gpkg [baseline_district]` | NB07 | เขต | 50 | 98 |  | เหมือน baseline_district.csv พร้อมขอบเขต |
| `data/processed/candidate_communities.csv` | NB07 | ชุมชน | 50 | 12 |  | ชุมชนผู้สมัคร (ร่าง) ใน 10 เขต HVI สูงสุด |
| `data/processed/hvi_district.csv` | NB07 | เขต | 50 | 8 |  | คะแนน HVI รายมิติ อันดับ และเสถียรภาพ |
| `data/processed/hvi_indicators_used.csv` | NB07 | - | 17 | 3 |  | ตัวชี้วัดและทิศทางที่ใช้ใน HVI |
| `data/processed/hvi_scenario_ventilation.csv` | NB07 | เขต | 50 | 7 |  | HVI ทางเลือกที่รวม λf (การระบายอากาศของเมือง) — เทียบอันดับกับ HVI หลัก |
| `data/processed/target_communities.csv` | NB09 | ชุมชน | 443 | 23 |  | ชุมชนใน 12 เขตเป้าหมาย + คะแนนชุมชน |
| `data/processed/target_districts.csv` | NB09 | เขต | 12 | 33 |  | 12 เขตเป้าหมาย: HVI ตัวชี้วัด และอันดับใน 50 เขต |
| `data/processed/target_resolution.csv` | NB09 | แหล่งข้อมูล | 7 | 4 |  | ความละเอียดของแหล่งข้อมูล: แยก 12 เขตได้กี่ค่า |
| `data/processed/fc_alert_scores.csv` | NB10 | โมเดล × ระยะ | 27 | 16 |  | ทายวันระดับส้ม POD FAR CSI + MAE/RMSE ของ Tmax Tmin HI สูงสุดรายวัน |
| `data/processed/fc_alert_threshold.csv` | NB10 | ระยะ | 3 | 11 |  | เกณฑ์พยากรณ์ที่เลือกจาก 2024–25 และผลทดสอบ 2026 |
| `data/processed/fc_backtest_hourly.parquet` | NB10 | สถานี × ชั่วโมง × โมเดล × ระยะ | 2,195,144 | 14 | date: 2024-01-01 – 2026-10-14 | คู่พยากรณ์–ค่าวัด อุณหภูมิ ความชื้น HI |
| `data/processed/fc_backtest_scores.csv` | NB10 | โมเดล × ระยะ × ชุดข้อมูล | 243 | 9 |  | MAE RMSE bias: ทุกช่วง / ฤดูร้อน / วันร้อนจัด |
| `data/processed/fc_reliability.csv` | NB10 | ระยะ × ช่วงความน่าจะเป็น | 18 | 6 |  | ความน่าเชื่อถือของความน่าจะเป็นจากหลายโมเดล |

คำอธิบายรายคอลัมน์ของตาราง baseline: [`data/processed/baseline_data_dictionary.csv`](../data/processed/baseline_data_dictionary.csv) · ทุกตารางรวมในไฟล์เดียว: [`catalog/data_catalog.xlsx`](data_catalog.xlsx)
