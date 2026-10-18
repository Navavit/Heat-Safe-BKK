"""แปลง notebook ↔ ไฟล์ .py แบบ percent (# %% / # %% [markdown]) สำหรับแก้โค้ดนอก Jupyter

  python tools/nbtools.py export  <out_dir> notebooks/NB06_*.ipynb     # .ipynb → .py
  python tools/nbtools.py build   notebooks <src_dir>/NB06_*.py          # .py → .ipynb (ไม่มี output — รันใหม่หลัง build)
"""
import re
import sys
from pathlib import Path

import nbformat

KERNEL = {"name": "heatsafe-baseline", "display_name": "HEAT-SAFE Baseline (py3.11)", "language": "python"}


def export(out_dir, files):
    for p in files:
        nb = nbformat.read(p, 4)
        parts = []
        for c in nb.cells:
            if c.cell_type == "markdown":
                parts.append("# %% [markdown]\n" + "\n".join("# " + l if l else "#" for l in c.source.splitlines()))
            else:
                parts.append("# %%\n" + c.source)
        dest = Path(out_dir) / (Path(p).stem + ".py")
        dest.write_text("\n\n".join(parts) + "\n", encoding="utf-8")
        print("exported", dest)


def build(nb_dir, files):
    for src in files:
        chunks = re.split(r"^# %%(.*)$", Path(src).read_text(encoding="utf-8"), flags=re.M)
        nb = nbformat.v4.new_notebook()
        nb.metadata["kernelspec"] = KERNEL
        nb.metadata["language_info"] = {"name": "python"}
        for header, body in zip(chunks[1::2], chunks[2::2]):
            body = body.strip("\n")
            if "[markdown]" in header:
                nb.cells.append(nbformat.v4.new_markdown_cell(
                    "\n".join(re.sub(r"^# ?", "", l) for l in body.splitlines()).strip()))
            elif body.strip():
                nb.cells.append(nbformat.v4.new_code_cell(body))
        dest = Path(nb_dir) / (Path(src).stem + ".ipynb")
        nbformat.write(nb, dest)
        print("built", dest, len(nb.cells), "cells")


if __name__ == "__main__":
    cmd, target, *files = sys.argv[1:]
    {"export": export, "build": build}[cmd](target, files)
