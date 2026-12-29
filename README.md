# HEAT-SAFE Bangkok — แอปพยากรณ์ภัยความร้อน

แอปของโครงการวิจัย HEAT-SAFE Bangkok (วช. 2570) ที่ทำงานบนแพลตฟอร์มข้อมูลอากาศ [BURANA](https://github.com/Navavit/burana)

**หน้าเว็บ:** https://navavit.github.io/heatsafe-app/ · เลือกดู **รายเขต (50)** หรือ **รายแขวง (180)** ได้ (`?unit=subdistrict`, `?lang=en`)

## ภาพรวม

```mermaid
flowchart LR
  B[(BURANA<br>ค่าตรวจวัดสถานี)] --> T[ทดสอบย้อนหลัง<br>ค่าปรับแก้]
  O[แบบจำลองพยากรณ์<br>หลายโมเดล] --> F[ดัชนีความร้อน<br>รายแขวง]
  T --> F
  F --> D[รายเขต<br>= แขวงที่ร้อนที่สุด]
  F --> W[หน้าเว็บ]
  D --> W
```

| ส่วน | ไฟล์ |
|---|---|
| พยากรณ์ทุก 3 ชม. (GitHub Actions → Pages) | `heatsafe/forecast.py`, `.github/workflows/forecast.yml` |
| จุดตัวแทน 180 แขวง / ขอบเขต | `resources/subdistricts.csv`, `web/*.geojson` (BMA GIS) |
| ค่าปรับแก้ความเอนเอียงต่อโมเดลต่อระยะล่วงหน้า | `resources/heatsafe_calibration.json` |
| ทดสอบย้อนหลังที่สถานีใน กทม. (สร้างค่าปรับแก้) | `analysis/heat_forecast_backtest.ipynb`, `analysis/heat_backtest/` |
| ผลสะสมรายวันต่อโมเดลต่อแขวง | branch `data`: `daily/<วันที่>.csv.gz` (ก่อน 2026-12-30 เป็นรายเขต จาก BURANA) |
| ผลย้อนหลังให้หน้าเว็บเลือกดู (`?run=<วันที่>`) | branch `data`: `hist/<วันที่>.json` (รอบแรกหลัง 07:00 น. ของแต่ละวัน) |

## ขอบเขตของ repository นี้

- เก็บเฉพาะผลที่เปิดเผยได้: พยากรณ์ ระดับเตือน และผลทดสอบย้อนหลัง
- ข้อมูลรายบุคคล ทะเบียนความเสี่ยง และดัชนีความเปราะบาง (HVI) อยู่ในระบบที่ต้องยืนยันตัวตน ไม่อยู่ที่นี่
- พยากรณ์นี้มาจากโมเดลคอมพิวเตอร์ ไม่ใช่ประกาศเตือนภัยทางการ

## ใช้งานในเครื่อง

```bash
pip install -r requirements.txt
python -m heatsafe.forecast --selfcheck
python -m heatsafe.forecast archive site   # แล้วเปิด site/index.html ผ่าน http server
```

ข้อมูลพยากรณ์: Open-Meteo (CC BY 4.0) · ขอบเขตเขตและแขวง: กรุงเทพมหานคร
