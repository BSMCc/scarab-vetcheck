"""Search the local dsh-market catalog cache for image-capable plugins."""
from __future__ import annotations

import glob
import json
import sys

paths = glob.glob(r"C:\Users\BSMC\.dsh\dsh-market\catalog-served\v1\*.json")
if not paths:
    print("No catalog cache found")
    sys.exit(1)
raw = json.load(open(paths[0], encoding="utf-8"))
payload = raw.get("data", raw)
plugins = payload["plugins"]
print("catalog version:", raw.get("version"), "| plugins:", len(plugins))
want_args = [a.strip() for a in sys.argv[1:]]


def desc_of(p):
    d = p.get("description", {})
    if isinstance(d, dict):
        return d.get("zh") or d.get("en") or ""
    return str(d)


def show(p):
    print(f"- {p.get('name')} | npm={p.get('npm')} | v{p.get('version')} | stars={p.get('stars')} | dl={p.get('downloads')} | cat={','.join(p.get('category', []))}")
    print("   ", desc_of(p)[:300].replace("\n", " "))
    caps = p.get("capabilities") or []
    if caps:
        print("    caps:", ",".join(str(c) for c in caps[:10]))


if want_args and want_args[0] == "--vision":
    rows = [p for p in plugins if "vision" in [str(c).lower() for c in p.get("category", [])]]
    rows.sort(key=lambda p: (p.get("downloads") or 0), reverse=True)
    print("vision category count:", len(rows))
    for p in rows[:45]:
        show(p)
elif want_args and want_args[0] == "--exact":
    for name in want_args[1:]:
        rows = [p for p in plugins if name.lower() in f"{p.get('name')} {p.get('npm')} {p.get('url')}".lower()]
        print(f"== {name}: {len(rows)} matches")
        for p in rows[:10]:
            show(p)
            print("    url:", p.get("url"), "| page:", p.get("page"), "| tarball:", p.get("tarball"))
else:
    keywords = [k.lower() for k in (want_args or ["识图", "图片", "图像", "视觉", "vision", "image", "ocr", "modlens", "看图", "多模态"])]
    rows = []
    for p in plugins:
        d = p.get("description", {})
        blob = f"{p.get('name')} {p.get('npm')} {desc_of(p)}".lower()
        if any(k in blob for k in keywords):
            rows.append(p)
    rows.sort(key=lambda p: (p.get("downloads") or 0), reverse=True)
    print("matched:", len(rows))
    for p in rows[:45]:
        show(p)
