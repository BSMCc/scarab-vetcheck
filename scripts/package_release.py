"""Build a portable delivery archive (source + prebuilt PWA + docs + key evidence)."""
from __future__ import annotations

import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT.parent / "圣甲虫宠检-v1.0.0-交付包.zip"

include_dirs = ["src", "public", "dist", "docs", "scripts"]
include_files = [
    "package.json",
    "pnpm-lock.yaml",
    "README.md",
    ".gitignore",
    "index.html",
    "vite.config.ts",
    "tsconfig.json",
    "tsconfig.app.json",
    "tsconfig.node.json",
    "启动预览.cmd",
    "启动开发版.cmd",
]
evidence = [
    "artifacts/screens/desktop-dashboard.png",
    "artifacts/screens/desktop-atlas.png",
    "artifacts/screens/desktop-detail.png",
    "artifacts/screens/desktop-identify-result.png",
    "artifacts/screens/desktop-treatment.png",
    "artifacts/screens/desktop-dose-modal.png",
    "artifacts/screens/desktop-report.png",
    "artifacts/screens/desktop-case-form.png",
    "artifacts/screens/desktop-about.png",
    "artifacts/screens/mobile-dashboard.png",
    "artifacts/screens/mobile-identify-result-crop.png",
    "artifacts/screens/mobile-identify-candidate.png",
    "artifacts/screens/mobile-dose-modal.png",
    "artifacts/screens/mobile-case-form.png",
    "artifacts/screens/mobile-about-vision.png",
    "artifacts/screens/mobile-detail-crop.png",
    "artifacts/screens/print-preview.png",
    "artifacts/screens/print-preview.pdf",
    "artifacts/screens/report.pdf",
    "artifacts/screens/e2e-summary.json",
    "artifacts/screens/identify-results.json",
    "artifacts/screens/offline-qa.json",
    "artifacts/screens/mobile-qa.json",
]

with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for d in include_dirs:
        base = ROOT / d
        for path in sorted(base.rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts:
                zf.write(path, Path("pet-parasite-desk") / path.relative_to(ROOT))
    for f in include_files:
        path = ROOT / f
        if path.exists():
            zf.write(path, Path("pet-parasite-desk") / f)
    for f in evidence:
        path = ROOT / f
        if path.exists():
            zf.write(path, Path("pet-parasite-desk") / f)
    count = len(zf.namelist())

size = OUT.stat().st_size
print(f"archive: {OUT}")
print(f"files: {count} | size: {size/1024/1024:.2f} MB")
