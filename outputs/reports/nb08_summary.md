# NB08 — GeoLibre online map Summary
Generated: 2026-10-10 19:58

## What was done
- สร้างโปรเจกต์ GeoLibre 20 ชั้น (choropleth เขต/แขวง + จุดทรัพยากร/ชุมชน/สถานี) พร้อม popup ภาษาไทยและแดชบอร์ด 4 กราฟ
- ข้อมูลฝังในไฟล์โปรเจกต์ (inline GeoJSON) จึงเปิดได้ทันทีโดยไม่ต้องมีเซิร์ฟเวอร์ข้อมูล

## Headline metrics
| Metric | Value |
|---|---|
| ขนาดไฟล์โปรเจกต์ | 2.88 MB |
| จำนวนชั้น | 20 |
| รวมชั้น GEE | ใช่ |
| สถานะเผยแพร่ | https://web.geolibre.app/?url=https://share.geolibre.app/navavit/heat-safe-bangkok-baseline.geolibre.json&layout=viewer |

## Notable observations
- ราสเตอร์ LST/NDVI 30 ม. จาก NB06 ฝังในโปรเจกต์ไม่ได้ (ต้องมี URL สาธารณะสำหรับ COG) — ตอนนี้แสดงเป็นค่าเฉลี่ยระดับเขตแทน
- ข้อมูลฝังในไฟล์ (repo private) → แก้ข้อมูลแล้วต้องรัน NB08 + อัปโหลดใหม่ทุกครั้ง
- web.geolibre.app ยังไม่ allowlist โดเมนอื่นสำหรับ runtime API — ถ้าจะฝังในเว็บโครงการและควบคุมแผนที่จากหน้าเว็บ ต้อง host GeoLibre เอง (Docker)

## Outputs produced
- outputs/geolibre/heatsafe-bangkok-baseline.geolibre.json
- outputs/geolibre/heatsafe_baseline_preview.html
- outputs/geolibre/share_links.json

## Recommended next steps
- ตั้ง GEOLIBRE_SHARE_TOKEN + publish=True เพื่อเผยแพร่
- หลังรัน NB06 ให้รัน NB07 → NB08 ใหม่เพื่อเพิ่มชั้น LST
