"""Fetch npm package metadata/README for candidate vision plugins."""
from __future__ import annotations

import json
import sys
import urllib.request
from pathlib import Path

out_dir = Path(__file__).resolve().parent.parent.parent / "docs" / "plugin-notes"
out_dir.mkdir(parents=True, exist_ok=True)
for name in sys.argv[1:]:
    url = "https://registry.npmjs.org/" + name.replace("/", "%2f")
    try:
        req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "dsh-plugin-evaluation"})
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.load(resp)
        latest = data.get("dist-tags", {}).get("latest")
        info = data.get("versions", {}).get(latest, {})
        slug = name.replace("@", "").replace("/", "__")
        readme = data.get("readme") or info.get("readme") or ""
        (out_dir / f"{slug}-README.md").write_text(readme, encoding="utf-8")
        meta = {k: info.get(k) for k in ("name", "version", "description", "engines", "peerDependencies", "dependencies", "keywords", "homepage", "repository", "license", "bin")}
        meta["distTags"] = data.get("dist-tags")
        meta["latestTarball"] = info.get("dist", {}).get("tarball")
        (out_dir / f"{slug}-meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"{name} latest={latest} readme={len(readme)} chars tarball={meta.get('latestTarball')}")
        print("  engines:", meta.get("engines"), "peer:", meta.get("peerDependencies"))
        print("  description:", meta.get("description"))
    except Exception as exc:  # noqa: BLE001
        print(f"{name}: ERROR {exc}")
