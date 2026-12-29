# HEAT-SAFE Bangkok — แอปพยากรณ์ภัยความร้อน (`app/`)

แอปของโครงการวิจัย HEAT-SAFE Bangkok (วช. 2570) ที่ทำงานบนแพลตฟอร์มข้อมูลอากาศ [BURANA](https://github.com/Navavit/burana)

**หน้าเว็บ:** https://navavit.github.io/Heat-Safe-BKK/ · เลือกดู **รายเขต (50)** หรือ **รายแขวง (180)** ได้ (`?unit=subdistrict`, `?lang=en`)

## ภาพรวม

```mermaid
flowchart LR
  B[(BURANA<br>แพลตฟอร์มข้อมูล)] -- "API พยากรณ์รายแขวง<br>ทุกแบบจำลอง" --> F[ปรับแก้ + ระดับเตือน<br>รายแขวง]
  B -- "API ค่าตรวจวัดสถานี<br>+ พยากรณ์ย้อนหลัง" --> T[ทดสอบย้อนหลัง<br>ค่าปรับแก้]
  T --> F
  F --> D[รายเขต<br>= แขวงที่ร้อนที่สุด]
  F --> W[หน้าเว็บ + ผลย้อนหลัง]
  D --> W
  D --> I[ภาพสรุปรายวัน]
```

แอปนี้ไม่ดึงข้อมูลจากแหล่งพยากรณ์และไม่ต่อฐานข้อมูลของ BURANA โดยตรง: อ่านเฉพาะ API v1 ของ BURANA
(`bkk_subdistrict.json` สำหรับพยากรณ์ และ `stations_bkk.json` สำหรับทดสอบย้อนหลัง) · workflow อ่านผ่าน gateway ของ BURANA ด้วย token: variable `HEATSAFE_API` + secret `BURANA_TOKEN` (ไม่ตั้ง = URL สาธารณะเดิม `navavit.github.io/burana/data/api/v1/points/`)

| ส่วน | ไฟล์ |
|---|---|
| อ่าน API ของ BURANA ทุก 3 ชม. → ปรับแก้ ระดับเตือน (GitHub Actions → Pages) | `heatsafe/forecast.py`, `.github/workflows/forecast.yml` |
| ภาพสรุปรายวัน 1080×1350 (`data/infographic.png`) | `heatsafe/infographic.py` |
| จุดตัวแทน 180 แขวง / ขอบเขต | `resources/subdistricts.csv`, `web/*.geojson` (BMA GIS) |
| ค่าปรับแก้ความเอนเอียงต่อโมเดลต่อระยะล่วงหน้า | `resources/heatsafe_calibration.json` |
| ทดสอบย้อนหลังที่สถานีใน กทม. (สร้างค่าปรับแก้) | `analysis/heat_forecast_backtest.ipynb`, `analysis/heat_backtest/` |
| ผลสะสมรายวันต่อโมเดลต่อแขวง | branch `data` (workflow `.github/workflows/forecast.yml` ที่รากของ repository): `daily/<วันที่>.csv.gz` (ก่อน 2026-12-30 เป็นรายเขต จาก BURANA) |
| ผลย้อนหลังให้หน้าเว็บเลือกดู (`?run=<วันที่>`) | branch `data`: `hist/<วันที่>.json` (รอบแรกหลัง 07:00 น. ของแต่ละวัน) |

## ขอบเขตของ repository นี้

- เก็บเฉพาะผลที่เปิดเผยได้: พยากรณ์ ระดับเตือน และผลทดสอบย้อนหลัง
- ข้อมูลรายบุคคล ทะเบียนความเสี่ยง และดัชนีความเปราะบาง (HVI) อยู่ในระบบที่ต้องยืนยันตัวตน ไม่อยู่ที่นี่
- พยากรณ์นี้มาจากโมเดลคอมพิวเตอร์ ไม่ใช่ประกาศเตือนภัยทางการ

## ใช้งานในเครื่อง

```bash
pip install -r requirements.txt
python -m heatsafe.forecast --selfcheck
cd app && python -m heatsafe.forecast archive site   # แล้วเปิด site/index.html ผ่าน http server
```

ข้อมูลพยากรณ์: BURANA ← Open-Meteo (CC BY 4.0) · ขอบเขตเขตและแขวง: กรุงเทพมหานคร
