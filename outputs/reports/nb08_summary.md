# NB08 — ข้อมูลแท็บแผนที่ความเสี่ยงบนเว็บ Summary
Generated: 2026-12-29 20:33

## What was done
- ส่งออก 26 ชั้น (พื้นที่ 10, จุด 10, ราสเตอร์ 6) เป็น API แบบมีเวอร์ชัน app/web/risk/v1/
- หน้าเว็บ HEAT-SAFE อ่าน manifest.json แล้วแสดงในแท็บ "แผนที่ความเสี่ยง" (แทนแผนที่ GeoLibre เดิม)

## Headline metrics
| Metric | Value |
|---|---|
| ขนาดรวม | 3.4 MB |
| จำนวนชั้น | 26 |
| รวมชั้น GEE | ใช่ |

## Notable observations
- ชั้นพื้นที่แบ่ง 5 ชั้นแบบ quantile (คำนวณใน notebook) หน้าเว็บไม่ต้องคำนวณเอง
- ราสเตอร์เป็นภาพแบ่งชั้นสี ดูค่าพิกเซลไม่ได้ ใช้ดูรูปแบบเชิงพื้นที่

## Outputs produced
- app/web/risk/v1/manifest.json

## Recommended next steps
- push แล้ว workflow forecast จะเผยแพร่ไฟล์ขึ้นหน้าเว็บในรอบถัดไป
