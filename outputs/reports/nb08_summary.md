# NB08 — GeoLibre online map Summary
Generated: 2026-10-14 11:25

## What was done
- สร้างโปรเจกต์ GeoLibre 28 ชั้น (choropleth เขต/แขวง + จุดทรัพยากร/ชุมชน/สถานี) พร้อม popup ภาษาไทยและแดชบอร์ด 4 กราฟ
- ข้อมูลฝังในไฟล์โปรเจกต์ (inline GeoJSON) จึงเปิดได้ทันทีโดยไม่ต้องมีเซิร์ฟเวอร์ข้อมูล

## Headline metrics
| Metric | Value |
|---|---|
| ขนาดไฟล์โปรเจกต์ | 5.41 MB |
| จำนวนชั้น | 28 |
| รวมชั้น GEE | ใช่ |
| ชั้นราสเตอร์ GEE (ภาพฝัง) | 7: LST กลางวัน ฤดูร้อน 2022–2026 (Landsat 30 ม.), NDVI ฤดูร้อน 2022–2026 (Landsat 30 ม.), ผู้สูงอายุ 60+ ต่อพิกเซล 100 ม. (WorldPop 2020), LST กลางคืน ฤดูร้อน (MODIS 1 กม.), พื้นที่หน้าตัดรับลมฤดูร้อน λf (100 ม.; สูง = ระบายอากาศไม่ดี), สัดส่วนพื้นที่หลังคาอาคาร λp (Open Buildings 2023, 100 ม.), ความสูงอาคารเฉลี่ย (Open Buildings 2023, 100 ม.) |
| legend | panel bottom-right (อัตโนมัติ + ราสเตอร์ 7) |
| สถานะเผยแพร่ | https://web.geolibre.app/?url=https://share.geolibre.app/navavit/heat-safe-bangkok-baseline.geolibre.json&layout=viewer |

## Notable observations
- ราสเตอร์จาก GEE ฝังเป็นภาพ PNG แบ่งชั้นสี (ไม่ใช่ COG) จึงดูค่าพิกเซลไม่ได้ ใช้ดูรูปแบบเชิงพื้นที่ — ค่าที่ใช้วิเคราะห์อยู่ในตาราง NB06
- legend ของชั้นเวกเตอร์สร้างอัตโนมัติจากชั้นที่เปิดอยู่ ส่วนราสเตอร์ใช้ legend ที่กำหนดเองใน legend.customEntries
- ข้อมูลฝังในไฟล์ (repo private) → แก้ข้อมูลแล้วต้องรัน NB08 + อัปโหลดใหม่ทุกครั้ง
- web.geolibre.app ยังไม่ allowlist โดเมนอื่นสำหรับ runtime API — ถ้าจะฝังในเว็บโครงการและควบคุมแผนที่จากหน้าเว็บ ต้อง host GeoLibre เอง (Docker)

## Outputs produced
- outputs/geolibre/heatsafe-bangkok-baseline.geolibre.json
- outputs/geolibre/heatsafe_baseline_preview.html
- outputs/geolibre/share_links.json

## Recommended next steps
- ตั้ง GEOLIBRE_SHARE_TOKEN + publish=True เพื่อเผยแพร่
- หลังรัน NB06 ให้รัน NB07 → NB08 ใหม่เพื่อเพิ่มชั้น LST
