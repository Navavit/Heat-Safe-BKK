# NB10 — Forecast back test at Bangkok stations (24/72/168 h) Summary
Generated: 2026-10-18 07:58

## What was done
- Open-Meteo Previous Runs 9 โมเดล (ล่วงหน้า ≥ 24/72/168 ชม.) รายชั่วโมง 2024-01-01 – 2026-10-17 ที่ 7 สถานีใน กทม./รอบเขต
- จับคู่กับค่าวัดรายชั่วโมง (NB05) → MAE, RMSE, bias ของอุณหภูมิ ความชื้น HI แยกระยะ: ทุกช่วง / ฤดูร้อน / วันร้อนจัด (HI ≥ 42)
- ทายวันระดับส้มรายวัน: POD/FAR/CSI และความน่าจะเป็นจากหลายโมเดล (Brier, reliability)

## Headline metrics
| Metric | Value |
|---|---|
| คู่พยากรณ์–ค่าวัด (ชั่วโมง) | 2,195,144 |
| อุณหภูมิ ค่าเฉลี่ยหลายโมเดล 24 ชม.: MAE / RMSE | 1.17 / 1.48 °C |
| อุณหภูมิ ค่าเฉลี่ยหลายโมเดล 72 ชม.: MAE / RMSE | 1.20 / 1.52 °C |
| อุณหภูมิ ค่าเฉลี่ยหลายโมเดล 168 ชม.: MAE / RMSE | 1.50 / 1.88 °C |
| HI วันร้อนจัด ค่าเฉลี่ยหลายโมเดล 24 ชม.: MAE / RMSE / bias | 2.48 / 3.06 / -1.61 °C |
| HI วันร้อนจัด ค่าเฉลี่ยหลายโมเดล 72 ชม.: MAE / RMSE / bias | 2.48 / 3.10 / -1.52 °C |
| HI วันร้อนจัด ค่าเฉลี่ยหลายโมเดล 168 ชม.: MAE / RMSE / bias | 3.05 / 3.69 / -2.27 °C |
| ทายวันส้ม 24 ชม.: POD / FAR / CSI | 0.35 / 0.11 / 0.34 |
| ทายวันส้ม 72 ชม.: POD / FAR / CSI | 0.38 / 0.15 / 0.35 |
| ทายวันส้ม 168 ชม.: POD / FAR / CSI | 0.27 / 0.28 / 0.25 |
| Brier skill (ความน่าจะเป็นหลายโมเดล) 24 ชม. | 0.19 |
| Brier skill (ความน่าจะเป็นหลายโมเดล) 72 ชม. | 0.21 |
| Brier skill (ความน่าจะเป็นหลายโมเดล) 168 ชม. | 0.03 |
| เกณฑ์พยากรณ์ใหม่ 24 ชม. (ทดสอบ 2026): POD / FAR / CSI | ≥ 39.5 °C → 0.97 / 0.67 / 0.33 (เทียบ @42: 0.35 / 0.07 / 0.34) |
| เกณฑ์พยากรณ์ใหม่ 72 ชม. (ทดสอบ 2026): POD / FAR / CSI | ≥ 39.5 °C → 0.97 / 0.69 / 0.30 (เทียบ @42: 0.19 / 0.22 / 0.18) |
| เกณฑ์พยากรณ์ใหม่ 168 ชม. (ทดสอบ 2026): POD / FAR / CSI | ≥ 39.0 °C → 0.95 / 0.73 / 0.27 (เทียบ @42: 0.19 / 0.56 / 0.15) |

## Notable observations
- ตัดค่าพยากรณ์ผิดปกติ 9,362 ค่า (ห่างจากมัธยฐานโมเดลอื่น > 6 °C) ส่วนใหญ่ CMA GRAPES เม.ย.–มิ.ย. 2024
- ค่าเว็บ consolidated-weather (~1.3 °C) = MAE อุณหภูมิราย 3 ชม. สถานีทั่วประเทศ 30 วันล่าสุด แยกระยะ — ตารางนี้เป็นเฉพาะ กทม. ย้อนหลังตั้งแต่ 2024
- MAE = ผิดเฉลี่ย · RMSE ≥ MAE เสมอ ยิ่งห่างกันมาก = มีบางครั้งที่พลาดมาก
- ค่าเฉลี่ยหลายโมเดลที่ 168 ชม. มีโมเดลน้อยกว่า (ICON, ARPEGE, UKMO ไม่มีระยะนี้ในคลังย้อนหลัง)
- โมเดลโลกกริด 9–28 กม. → สถานีใน กทม. หลายแห่งตกกริดเดียวกัน ความต่างระหว่างเขตมาจากค่าวัด ไม่ใช่จากพยากรณ์

## Outputs produced
- data/processed/fc_backtest_hourly.parquet
- data/processed/fc_backtest_scores.csv
- data/processed/fc_alert_scores.csv
- data/processed/fc_reliability.csv
- data/processed/fc_alert_threshold.csv
- data/processed/fc_heatsafe_calibration.json
- outputs/figures/nb10_backtest_errors.png
- outputs/figures/nb10_alert_skill.png

## Recommended next steps
- ปรับแก้ bias ของพยากรณ์ด้วยค่าวัดย้อนหลัง (bias correction) ก่อนใช้กับเกณฑ์ 42 °C
- ทดสอบ TMD WRF 2 กม. เมื่อมีคลังย้อนหลังพอ (เก็บอยู่ใน consolidated-weather)
