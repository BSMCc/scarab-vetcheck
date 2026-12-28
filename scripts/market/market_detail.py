"""Print non-screenshot metadata for marketplace plugins."""
from __future__ import annotations

import glob
import json
import sys

raw = json.load(open(glob.glob(r"C:\Users\BSMC\.dsh\dsh-market\catalog-served\v1\*.json")[0], encoding="utf-8"))
plugins = raw["data"]["plugins"]
for name in sys.argv[1:]:
    rows = [p for p in plugins if name.lower() in f"{p.get('name')} {p.get('npm')}".lower()]
    for p in rows[:2]:
        slim = {k: v for k, v in p.items() if k not in ("screenshots", "readme", "readmePreview", "changelog", "capabilityFindings", "scan")}
        print(json.dumps(slim, ensure_ascii=False, indent=1)[:6000])
        print("---")
