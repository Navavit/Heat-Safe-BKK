# NB01 — Administrative boundaries & communities Summary
Generated: 2026-10-10 18:55

## What was done
- ดึงขอบเขต 50 เขต / 180 แขวง / พื้นที่รับผิดชอบ ศบส. จาก ArcGIS REST ของ กทม. (simplify ~5 ม.)
- ดึงจุดที่ตั้งชุมชนจดทะเบียน (data.bangkok.go.th) + รูปแปลงชุมชนไม่จดทะเบียน (survey layer)
- ทำชื่อเขต/แขวงให้เป็นมาตรฐาน กำหนดกุญแจร่วม dcode (4 หลัก) / scode (6 หลัก)

## Headline metrics
| Metric | Value |
|---|---|
| เขต / แขวง | 50 / 180 |
| พื้นที่รวม (ตร.กม.) | 1,571.9 |
| polygon พื้นที่รับผิดชอบ ศบส. | 183 (69 ศบส.) |
| ชุมชนจดทะเบียน | 2,017 |
|   - ชุมชนแออัด | 639 |
| พิกัดชุมชนตรงเขต | 99.7% |
| ชุมชนไม่จดทะเบียน | 331 |

## Notable observations
- ชั้น 'ขอบเขตชุมชน (ตรวจสอบแล้ว)' ของ กทม. ปิด query จึงมีเพียงจุดชุมชน — ถ้าต้องการรูปแปลงชุมชนสำหรับ 12 ชุมชนศึกษาต้องขอจากหน่วยงานหรือวาดเองกับ อสส.
- จุดชุมชนที่พิกัดไม่ตกในเขตที่ระบุ 6 จุด (รวมพิกัดนอก กทม. 1 จุดที่ลบตำแหน่งแล้ว) — ควรตรวจก่อนใช้คัดเลือกชุมชน

## Outputs produced
- data/processed/bkk_admin.gpkg
- data/processed/district_lookup.csv
- data/processed/subdistrict_lookup.csv
- outputs/figures/nb01_admin_communities.png

## Recommended next steps
- NB02: ประชากรรายอายุ (DOPA) 10 ปี ระดับเขต/แขวง join ด้วยชื่อ → dcode/scode
