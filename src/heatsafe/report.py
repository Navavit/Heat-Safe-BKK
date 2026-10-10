"""เขียน summary report ท้าย notebook ตามแม่แบบ nb-pipeline → outputs/reports/nbXX_summary.md"""
from datetime import datetime

from . import paths


def _rel(p):
    try:
        return str(p.relative_to(paths.ROOT))
    except (ValueError, AttributeError):
        return str(p)


def write_summary(nb_id, topic, done, metrics, observations, outputs, next_steps):
    """
    nb_id: "nb02" ; metrics: dict หรือ list ของ (ชื่อ, ค่า) ; อื่น ๆ: list ของข้อความ/Path
    """
    items = metrics.items() if isinstance(metrics, dict) else metrics
    lines = [
        f"# {nb_id.upper()} — {topic} Summary",
        f"Generated: {datetime.now():%Y-%m-%d %H:%M}",
        "", "## What was done", *[f"- {x}" for x in done],
        "", "## Headline metrics", "| Metric | Value |", "|---|---|",
        *[f"| {k} | {v} |" for k, v in items],
        "", "## Notable observations", *[f"- {x}" for x in observations],
        "", "## Outputs produced", *[f"- {_rel(x)}" for x in outputs],
        "", "## Recommended next steps", *[f"- {x}" for x in next_steps], "",
    ]
    text = "\n".join(lines)
    p = paths.REPORTS / f"{nb_id}_summary.md"
    p.write_text(text, encoding="utf-8")
    return text
