"""คะแนน HVI รายมิติ (NB07): ตัวชี้วัดแต่ละตัว → min-max 0–1 ตามทิศ แล้วเฉลี่ยในมิติ"""
import pandas as pd


def minmax(s, sign):
    """0–1 โดย 1 = เปราะบางที่สุด · sign +1: ค่าสูง = เปราะบาง, -1: ค่าสูง = เปราะบางน้อย"""
    s = s.astype(float)
    r = (s - s.min()) / (s.max() - s.min())
    return r if sign > 0 else 1 - r


def domain_scores(base, domains, min_n=40, drop=None):
    """คะแนนรายมิติของทุกเขต → (DataFrame คอลัมน์ละมิติ, รายการ (มิติ, ตัวชี้วัด, ทิศ) ที่ใช้จริง)
    ใช้เฉพาะตัวชี้วัดที่มีค่าอย่างน้อย min_n เขต · drop = ตัดตัวชี้วัดนี้ออก (ทดสอบความไวของอันดับ)"""
    out, used = pd.DataFrame(index=base.index), []
    for dom, inds in domains.items():
        cols = [(c, g) for c, g in inds if c != drop and c in base.columns and base[c].notna().sum() >= min_n]
        if cols:
            out[dom] = pd.concat({c: minmax(base[c], g) for c, g in cols}, axis=1).mean(axis=1)
            used += [(dom, c, g) for c, g in cols]
    return out, used
