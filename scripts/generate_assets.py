"""Generate clearly-labelled synthetic microscopy demo images.

Brand icons and logo PNGs are rendered from the SVG sources by
scripts/render_icons.mjs. All demo images below are synthetic illustrations
produced by this script. They are NOT photographs and must never be used as
diagnostic references.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SAMPLES = PUBLIC / "samples"
SAMPLES.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------------------------------- #
# Demo image helpers
# --------------------------------------------------------------------------- #
def make_field(w: int, h: int, bg: tuple[int, int, int], seed: int, debris: int = 110) -> Image.Image:
    rng = np.random.default_rng(seed)
    py_rng = random.Random(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = xx / w, yy / h
    arr = np.zeros((h, w, 3), dtype=np.float32)
    for c in range(3):
        grad = (ny - 0.5) * 9 + (nx - 0.5) * 5
        arr[..., c] = bg[c] + grad
    # vignette
    dist = np.sqrt((nx - 0.5) ** 2 + (ny - 0.5) ** 2) / 0.7071
    vig = 1 - 0.2 * np.clip(dist, 0, 1) ** 2.0
    arr *= vig[..., None]
    # soft uneven illumination blobs
    for _ in range(5):
        bx, by = py_rng.uniform(0, w), py_rng.uniform(0, h)
        br = py_rng.uniform(w * 0.15, w * 0.4)
        blob = np.exp(-(((xx - bx) ** 2 + (yy - by) ** 2) / (2 * br * br)))
        arr += blob[..., None] * py_rng.uniform(-9, 9)
    arr += rng.normal(0, 3.2, size=(h, w, 1))
    base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

    # out-of-focus debris
    debris_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(debris_layer)
    for _ in range(debris):
        x, y = py_rng.uniform(0, w), py_rng.uniform(0, h)
        r = py_rng.uniform(1, w * 0.012)
        tone = py_rng.choice([(70, 60, 45), (105, 90, 70), (240, 235, 210), (140, 120, 90)])
        alpha = py_rng.randint(15, 70)
        dd.ellipse([x - r, y - r, x + r, y + r * py_rng.uniform(0.5, 1.3)], fill=(*tone, alpha))
    base = Image.alpha_composite(base, debris_layer)
    return base


def stamp(base: Image.Image, layer: Image.Image, center: tuple[float, float], angle: float):
    if angle:
        layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    x = int(center[0] - layer.width / 2)
    y = int(center[1] - layer.height / 2)
    base.alpha_composite(layer, dest=(max(x, 0), max(y, 0)), source=(max(-x, 0), max(-y, 0)))


def new_layer(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def finish(base: Image.Image, path: Path, blur: float = 0.35, grain: float = 3.0, seed: int = 1):
    img = base.filter(ImageFilter.GaussianBlur(blur)).convert("RGB")
    rng = np.random.default_rng(seed + 99)
    arr = np.asarray(img).astype(np.float32) + rng.normal(0, grain, size=(img.height, img.width, 1))
    out = path.with_suffix(".webp")
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(out, format="WEBP", quality=86, method=6)
    return out


# ------------------------------ objects ------------------------------------ #
def toxocara_egg(diam: int) -> Image.Image:
    R = diam // 2
    pad = 10
    img = new_layer(diam + pad * 2, diam + pad * 2)
    d = ImageDraw.Draw(img)
    c = pad + R
    # thick, dark, pitted shell
    d.ellipse([c - R, c - R, c + R, c + R], fill=(96, 62, 30, 255))
    rng = random.Random(21)
    for i in range(54):
        ang = i / 54 * math.tau + rng.uniform(-0.04, 0.04)
        rad = R - R * 0.075
        px, py = c + math.cos(ang) * rad, c + math.sin(ang) * rad
        rr = R * rng.uniform(0.028, 0.055)
        d.ellipse([px - rr, py - rr * 0.7, px + rr, py + rr * 0.7], fill=(64, 38, 16, 255))
    d.ellipse([c - R * 0.84, c - R * 0.84, c + R * 0.84, c + R * 0.84], fill=(172, 122, 68, 255))
    # inner mass
    d.ellipse([c - R * 0.62, c - R * 0.62, c + R * 0.62, c + R * 0.62], fill=(120, 78, 38, 255))
    rng2 = random.Random(8)
    for _ in range(30):
        ang = rng2.uniform(0, math.tau)
        rad = rng2.uniform(0, R * 0.48)
        px, py = c + math.cos(ang) * rad, c + math.sin(ang) * rad
        rr = R * rng2.uniform(0.035, 0.075)
        light = rng2.random() > 0.5
        col = (184, 138, 82, 190) if light else (78, 48, 22, 170)
        d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=col)
    # soft highlight
    d.arc([c - R * 0.93, c - R * 0.93, c + R * 0.93, c + R * 0.93], start=205, end=262, fill=(255, 222, 164, 150), width=max(3, R // 15))
    return img.filter(ImageFilter.GaussianBlur(1.1))


def hookworm_egg(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 16, h + 16)
    d = ImageDraw.Draw(layer)
    box = [8, 8, 8 + w, 8 + h]
    d.ellipse(box, fill=(198, 195, 168, 255), outline=(104, 96, 74, 255), width=4)
    d.ellipse([16, 16, 8 + w - 8, 8 + h - 8], fill=(212, 208, 184, 255))
    # morula: clustered blastomeres
    cols, rows = 4, 5
    for row in range(rows):
        for col in range(cols):
            if (row in (0, rows - 1)) and col in (0, cols - 1):
                continue
            cx = 8 + w * (0.3 + 0.4 * (col / (cols - 1)))
            cy = 8 + h * (0.24 + 0.52 * (row / (rows - 1)))
            rr = w * 0.105
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(141, 128, 96, 255), outline=(96, 86, 62, 255), width=2)
            d.arc([cx - rr * 0.6, cy - rr * 0.6, cx + rr * 0.6, cy + rr * 0.6], 195, 255, fill=(219, 208, 174, 180), width=2)
    d.arc(box, 200, 250, fill=(255, 255, 240, 150), width=4)
    return layer.filter(ImageFilter.GaussianBlur(0.9))


def trichuris_egg(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 30, h + 44)
    d = ImageDraw.Draw(layer)
    cx, cy = layer.width / 2, layer.height / 2
    bh = h * 0.76
    bbox = [cx - w / 2, cy - bh / 2, cx + w / 2, cy + bh / 2]
    d.rounded_rectangle(bbox, radius=w * 0.46, fill=(142, 95, 45, 255), outline=(76, 48, 22, 255), width=4)
    # inner layer
    d.rounded_rectangle([cx - w * 0.36, cy - bh * 0.35, cx + w * 0.36, cy + bh * 0.35], radius=w * 0.32, fill=(188, 138, 80, 255))
    # granular center
    rng = random.Random(14)
    for _ in range(16):
        px = cx + rng.uniform(-w * 0.24, w * 0.24)
        py = cy + rng.uniform(-bh * 0.25, bh * 0.25)
        rr = w * rng.uniform(0.04, 0.08)
        d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=rng.choice([(132, 92, 46, 220), (214, 172, 112, 200)]))
    # bipolar plugs
    for sign in (-1, 1):
        py = cy + sign * bh * 0.45
        plug = [cx - w * 0.28, py - h * 0.135, cx + w * 0.28, py + h * 0.135]
        d.ellipse(plug, fill=(205, 165, 108, 255), outline=(78, 50, 24, 255), width=4)
        d.arc(plug, 190, 260, fill=(247, 224, 176, 160), width=3)
    return layer.filter(ImageFilter.GaussianBlur(1.0))


def coccidia_oocyst(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 20, h + 20)
    d = ImageDraw.Draw(layer)
    box = [10, 10, 10 + w, 10 + h]
    d.ellipse(box, fill=(186, 195, 146, 255), outline=(88, 99, 62, 255), width=3)
    # clear halo
    d.ellipse([10 + w * 0.15, 10 + h * 0.14, 10 + w * 0.85, 10 + h * 0.86], fill=(212, 214, 172, 255))
    # sporoblast
    rr = w * 0.3
    cx, cy = 10 + w * 0.5, 10 + h * 0.54
    d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(126, 139, 86, 255), outline=(82, 93, 56, 255), width=2)
    d.arc([cx - rr, cy - rr, cx + rr, cy + rr], 195, 255, fill=(232, 234, 198, 190), width=2)
    for gx, gy in ((-rr * 0.35, -rr * 0.3), (rr * 0.35, rr * 0.35), (rr * 0.2, -rr * 0.45)):
        d.ellipse([cx + gx - rr * 0.28, cy + gy - rr * 0.28, cx + gx + rr * 0.28, cy + gy + rr * 0.28], fill=(176, 184, 140, 180))
    d.arc(box, 200, 250, fill=(250, 248, 220, 160), width=3)
    return layer.filter(ImageFilter.GaussianBlur(0.7))


def giardia_cyst(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 16, h + 16)
    d = ImageDraw.Draw(layer)
    box = [8, 8, 8 + w, 8 + h]
    d.ellipse(box, fill=(186, 192, 150, 255), outline=(82, 92, 58, 255), width=3)
    d.ellipse([12, 12, 8 + w - 4, 8 + h - 4], fill=(204, 207, 170, 255))
    cx, cy = 8 + w * 0.5, 8 + h * 0.5
    # two nuclei + median body + axostyle
    for sign in (-1, 1):
        nx, ny = cx + sign * w * 0.14, cy - h * 0.12
        rr = w * 0.07
        d.ellipse([nx - rr, ny - rr, nx + rr, ny + rr], fill=(72, 82, 52, 255))
    d.line([cx, cy - h * 0.15, cx, cy + h * 0.32], fill=(78, 88, 58, 255), width=max(2, w // 14))
    d.arc([cx - w * 0.25, cy - h * 0.02, cx + w * 0.25, cy + h * 0.33], 200, 340, fill=(92, 102, 68, 255), width=max(2, w // 14))
    return layer.filter(ImageFilter.GaussianBlur(0.5))


def otodectes_mite(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 130, h + 140)
    d = ImageDraw.Draw(layer)
    cx, cy = layer.width / 2, layer.height / 2
    body = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]
    # legs behind body
    leg_col = (112, 88, 60, 255)
    for side in (-1, 1):
        for i in range(4):
            by = cy - h * 0.25 + i * h * 0.165
            sx = cx + side * w * 0.36
            kx, ky = cx + side * w * (0.53 + 0.022 * i), by + (i - 1.5) * h * 0.035
            ex, ey = cx + side * w * (0.5 + 0.055 * (i % 2)), by + h * (0.15 if i < 2 else -0.13)
            d.line([sx, by, kx, ky], fill=leg_col, width=9)
            d.line([kx, ky, ex, ey], fill=leg_col, width=7)
            # terminal sucker / seta
            d.ellipse([ex - 7, ey - 7, ex + 7, ey + 7], fill=(120, 96, 68, 255))
        # mouth palps
        d.line([cx + side * w * 0.16, cy - h * 0.45, cx + side * w * 0.22, cy - h * 0.54], fill=leg_col, width=9)
    d.ellipse(body, fill=(198, 177, 140, 255), outline=(92, 70, 48, 255), width=6)
    d.ellipse([cx - w * 0.38, cy - h * 0.35, cx + w * 0.38, cy + h * 0.33], fill=(224, 207, 174, 255))
    # dorsal shield / striations
    for i in range(8):
        yy = cy - h * 0.2 + i * h * 0.06
        d.arc([cx - w * 0.34, yy - h * 0.05, cx + w * 0.34, yy + h * 0.07], 200, 340, fill=(144, 120, 88, 170), width=2)
    d.arc(body, 200, 248, fill=(250, 236, 204, 150), width=5)
    return layer.filter(ImageFilter.GaussianBlur(0.9))


def demodex_mite(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 90, h + 120)
    d = ImageDraw.Draw(layer)
    cx, cy = layer.width / 2, layer.height / 2
    # opisthosoma (posterior cigar)
    post = [cx - w * 0.05, cy - h * 0.36, cx + w * 0.48, cy + h * 0.36]
    d.rounded_rectangle(post, radius=h * 0.36, fill=(190, 178, 152, 255), outline=(94, 82, 62, 255), width=5)
    d.rounded_rectangle([cx + w * 0.02, cy - h * 0.25, cx + w * 0.4, cy + h * 0.25], radius=h * 0.25, fill=(210, 200, 176, 255))
    # transverse striations
    for i in range(13):
        xx = cx + w * 0.06 + i * w * 0.027
        d.line([xx, cy - h * 0.22, xx, cy + h * 0.22], fill=(140, 128, 104, 150), width=2)
    # podosoma (anterior)
    podo = [cx - w * 0.44, cy - h * 0.42, cx + w * 0.07, cy + h * 0.42]
    d.rounded_rectangle(podo, radius=h * 0.3, fill=(201, 190, 164, 255), outline=(94, 82, 62, 255), width=5)
    # gnathosoma (mouth)
    d.ellipse([cx - w * 0.53, cy - h * 0.19, cx - w * 0.36, cy + h * 0.19], fill=(174, 160, 134, 255), outline=(94, 82, 62, 255), width=4)
    # 4 pairs of stubby legs
    for side in (-1, 1):
        for i in range(4):
            bx = cx - w * 0.32 + i * w * 0.095
            by = cy + side * h * 0.4
            ey = cy + side * h * (0.62 + (0.05 if i % 2 else 0))
            d.line([bx, by, bx - w * 0.02, ey], fill=(104, 88, 66, 255), width=9)
            d.ellipse([bx - w * 0.036, ey - 6, bx + w * 0.036, ey + 6], fill=(108, 90, 68, 255))
    d.arc(podo, 195, 250, fill=(250, 242, 224, 150), width=4)
    return layer.filter(ImageFilter.GaussianBlur(0.8))


def flea_adult(w: int, h: int) -> Image.Image:
    layer = new_layer(w + 120, h + 150)
    d = ImageDraw.Draw(layer)
    cx, cy = layer.width / 2, layer.height / 2
    brown = (94, 55, 30, 255)
    dark = (56, 31, 16, 255)
    # hind legs (folded close to the body — fleas are laterally compressed)
    for side in (-1, 1):
        hip = (cx + w * 0.08, cy + side * h * 0.18)
        knee = (cx + w * 0.36, cy + side * h * 0.36)
        ankle = (cx + w * 0.2, cy + side * h * 0.43)
        toe = (cx + w * 0.42, cy + side * h * 0.46)
        d.line([hip, knee], fill=dark, width=12)
        d.line([knee, ankle], fill=dark, width=10)
        d.line([ankle, toe], fill=dark, width=8)
        # mid & front legs
        for i, xoff in enumerate((-0.12, -0.26)):
            sx, sy = cx + w * xoff, cy + side * h * 0.22
            kx, ky = sx + w * 0.02, sy + side * h * (0.14 + 0.025 * i)
            ex, ey = kx + w * 0.1, ky + side * h * 0.1
            d.line([sx, sy, kx, ky], fill=dark, width=9)
            d.line([kx, ky, ex, ey], fill=dark, width=7)
    # abdomen
    abd = [cx - w * 0.22, cy - h * 0.28, cx + w * 0.46, cy + h * 0.28]
    d.ellipse(abd, fill=brown, outline=dark, width=5)
    # head + pronotum
    d.ellipse([cx - w * 0.46, cy - h * 0.2, cx - w * 0.08, cy + h * 0.2], fill=(108, 65, 36, 255), outline=dark, width=5)
    d.ellipse([cx - w * 0.25, cy - h * 0.29, cx - w * 0.02, cy + h * 0.29], fill=(112, 68, 38, 255), outline=dark, width=5)
    # eye + mouthparts
    d.ellipse([cx - w * 0.4, cy - h * 0.12, cx - w * 0.36, cy - h * 0.08], fill=(25, 18, 12, 255))
    d.line([cx - w * 0.45, cy + h * 0.02, cx - w * 0.54, cy + h * 0.18], fill=dark, width=6)
    # abdominal tergite bands
    for i in range(6):
        xx = cx - w * 0.08 + i * w * 0.07
        d.arc([xx, cy - h * 0.32, xx + w * 0.1, cy + h * 0.32], 250, 110, fill=(64, 38, 20, 180), width=3)
    # bristles
    rng = random.Random(5)
    for _ in range(26):
        ang = rng.uniform(0, math.tau)
        px = cx + w * 0.12 + math.cos(ang) * w * rng.uniform(0.2, 0.32)
        py = cy + math.sin(ang) * h * rng.uniform(0.2, 0.31)
        d.line([px, py, px + 10, py + rng.uniform(-6, 6)], fill=(52, 30, 16, 190), width=2)
    d.arc(abd, 210, 250, fill=(180, 120, 74, 110), width=5)
    return layer.filter(ImageFilter.GaussianBlur(0.8))


# ------------------------------ scenes -------------------------------------- #
def build_toxocara():
    base = make_field(900, 680, (206, 184, 146), seed=11)
    for (x, y, diam, ang) in ((250, 220, 128, 10), (610, 190, 114, -20), (470, 480, 134, 34), (760, 505, 100, 5)):
        stamp(base, toxocara_egg(diam), (x, y), ang)
    finish(base, SAMPLES / "demo-toxocara.png", seed=11)


def build_hookworm():
    base = make_field(900, 680, (199, 190, 186), seed=22, debris=130)
    for (x, y, ang) in ((230, 220, 24), (500, 170, -14), (700, 330, 38), (360, 470, -32), (650, 545, 12), (170, 560, 60)):
        stamp(base, hookworm_egg(78, 116), (x, y), ang)
    finish(base, SAMPLES / "demo-hookworm.png", seed=22)


def build_trichuris():
    base = make_field(900, 680, (218, 199, 164), seed=33, debris=120)
    for (x, y, ang) in ((260, 250, 18), (560, 200, -22), (660, 490, 40), (330, 520, -8)):
        stamp(base, trichuris_egg(74, 134), (x, y), ang)
    finish(base, SAMPLES / "demo-trichuris.png", seed=33)


def build_coccidia():
    base = make_field(900, 680, (194, 207, 197), seed=44, debris=90)
    rng = random.Random(44)
    spots = [(180, 160, 20), (340, 120, -15), (520, 210, 30), (700, 160, 8), (790, 330, -24), (280, 360, 40),
             (470, 400, 12), (650, 450, -30), (190, 560, -10), (410, 585, 24), (600, 610, 5), (800, 585, 36)]
    for i, (x, y, ang) in enumerate(spots):
        scale = rng.uniform(0.85, 1.08)
        stamp(base, coccidia_oocyst(int(52 * scale), int(68 * scale)), (x, y), ang)
    finish(base, SAMPLES / "demo-coccidia.png", seed=44)


def build_giardia():
    base = make_field(900, 680, (213, 203, 178), seed=55, debris=110)
    rng = random.Random(55)
    placed: list[tuple[float, float]] = []
    attempts = 0
    while len(placed) < 16 and attempts < 400:
        attempts += 1
        x, y = rng.uniform(100, 800), rng.uniform(90, 590)
        if all((x - px) ** 2 + (y - py) ** 2 > 150 ** 2 for px, py in placed):
            placed.append((x, y))
    for x, y in placed:
        scale = rng.uniform(0.85, 1.15)
        stamp(base, giardia_cyst(int(31 * scale), int(46 * scale)), (x, y), rng.uniform(-60, 60))
    finish(base, SAMPLES / "demo-giardia.png", seed=55)


def build_otodectes():
    base = make_field(900, 680, (188, 172, 151), seed=66, debris=150)
    for (x, y, ang) in ((260, 250, -18), (610, 235, 22), (430, 500, 8)):
        stamp(base, otodectes_mite(166, 118), (x, y), ang)
    finish(base, SAMPLES / "demo-otodectes.png", seed=66, blur=0.9)


def build_demodex():
    base = make_field(900, 680, (213, 195, 181), seed=77, debris=105)
    for (x, y, ang) in ((245, 200, 26), (630, 210, -20), (300, 430, -14), (610, 470, 36), (460, 590, 4)):
        stamp(base, demodex_mite(220, 62), (x, y), ang)
    finish(base, SAMPLES / "demo-demodex.png", seed=77, blur=0.8)


def build_flea():
    base = make_field(900, 680, (209, 194, 170), seed=88, debris=160)
    for (x, y, ang) in ((285, 300, 8), (635, 430, -12)):
        stamp(base, flea_adult(250, 96), (x, y), ang)
    finish(base, SAMPLES / "demo-flea.png", seed=88, blur=0.8)


if __name__ == "__main__":
    build_toxocara()
    build_hookworm()
    build_trichuris()
    build_coccidia()
    build_giardia()
    build_otodectes()
    build_demodex()
    build_flea()
    print("Assets generated:", sorted(p.name for p in SAMPLES.glob("*.webp")))
