# NB07 — District baseline table & preliminary HVI Summary
Generated: 2026-10-14 12:54

## What was done
- รวมผล NB02–NB06 เป็นตาราง baseline 50 เขต พร้อมพจนานุกรมข้อมูล (คำอธิบาย/หน่วย/แหล่ง/ปี)
- HVI เบื้องต้น: 3 มิติ, 17 ตัวชี้วัด, min–max + น้ำหนักเท่ากัน, ทดสอบความไวแบบตัดตัวชี้วัดทีละตัว
- คัดชุมชนผู้สมัครตั้งต้น 50 ชุมชนใน 10 เขต HVI สูงสุด + แผนที่ interactive

## Headline metrics
| Metric | Value |
|---|---|
| เขต × คอลัมน์ | 50 × 98 |
| รวม GEE แล้วหรือยัง | ใช่ |
| HVI อันดับ 1–5 | บางซื่อ, บางกอกน้อย, ดุสิต, สายไหม, บางพลัด |
| เสถียรภาพ top-10 (ตัดทีละตัวชี้วัด) | เฉลี่ย 8.5/10, ต่ำสุด 7/10 |
| ตัวชี้วัดที่กระทบอันดับมากที่สุด | ndvi_recent |
| ชุมชนผู้สมัคร | 50 |
| ทางเลือก HVI + λf (การระบายอากาศ): top-10 คงเดิม | 10/10 (ยังไม่ใช้เป็น HVI หลัก) |

## Notable observations
- HVI รวมครบ 3 มิติ
- slum_pop_pct ใช้ตัวเศษ (ประชากรชุมชนจาก สนพ.) และตัวส่วน (ทะเบียนราษฎร) ต่างแหล่ง — เขตชั้นในมีค่าสูงผิดปกติ ควรเปลี่ยนเป็นจำนวนชุมชนแออัดต่อพื้นที่หรือขอข้อมูลประชากรชุมชนแบบเดียวกันทั้งเขต
- น้ำหนักเท่ากันเป็นสมมติฐาน — ควรหารือกับทีม/ผู้ทรงคุณวุฒิ (เช่น AHP/Delphi) และตรวจกับข้อมูลผลลัพธ์สุขภาพ (heat-related ED visit) เมื่อได้รับ

## Outputs produced
- data/processed/baseline_district.csv
- data/processed/baseline_district.gpkg
- data/processed/baseline_data_dictionary.csv
- data/processed/hvi_district.csv
- data/processed/hvi_indicators_used.csv
- data/processed/hvi_scenario_ventilation.csv
- data/processed/candidate_communities.csv
- outputs/maps/baseline_map.html
- outputs/figures/nb07_hvi_maps.png
- outputs/figures/nb07_hvi_ranking.png

## Recommended next steps
- ตั้ง GEE_PROJECT แล้วรัน NB06 → รัน NB07 ซ้ำ เพื่อเติมมิติ hazard/exposure
- หารือรายชื่อเขต/ชุมชนผู้สมัครกับ สำนักอนามัย/สำนักงานเขต (ตามข้อเสนอแนะ วช. ให้ กทม. เป็น research user)
- ทำ notebook ระดับแขวง/ชุมชนเมื่อได้ชุมชนศึกษา 12 แห่ง (เชื่อมกับทะเบียนความเสี่ยงรายบุคคลของระบบ HEAT-SAFE)
