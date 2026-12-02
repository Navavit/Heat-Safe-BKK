"""ทดสอบตรรกะที่กำหนดอันดับเขต — รัน: .venv/bin/python tests/test_core.py (หรือ pytest)"""
import contextlib
import io
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from heatsafe import names, scoring  # noqa: E402


def test_add_dcode_warns_on_partial_miss():
    for code in ("1001", 1001):                     # pandas 3 คืน NaN ไม่ใช่ None — เคยทำให้ไม่เตือน
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            out = names.add_dcode(pd.DataFrame({"d": ["เขตพระนคร", "ไม่มีเขตนี้"]}), "d", {"พระนคร": code})
        assert out.dcode.iloc[0] == code
        assert "ไม่มีเขตนี้" in buf.getvalue()


def test_minmax_direction():
    s = pd.Series([10.0, 20.0, 30.0])
    assert list(scoring.minmax(s, +1)) == [0.0, 0.5, 1.0]
    assert list(scoring.minmax(s, -1)) == [1.0, 0.5, 0.0]      # ค่าสูง = เปราะบางน้อย → คะแนนต่ำ


def test_domain_scores_skips_sparse_and_dropped():
    base = pd.DataFrame({"a": [1.0, 2.0, 3.0], "b": [3.0, 2.0, 1.0], "sparse": [1.0, None, None]})
    doms = {"x": [("a", +1), ("b", -1), ("sparse", +1)], "y": [("missing", +1)]}
    sc, used = scoring.domain_scores(base, doms, min_n=2)
    assert [u[1] for u in used] == ["a", "b"] and list(sc.columns) == ["x"]
    assert list(sc.x) == [0.0, 0.5, 1.0]
    assert [u[1] for u in scoring.domain_scores(base, doms, min_n=2, drop="a")[1]] == ["b"]


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok", name)
