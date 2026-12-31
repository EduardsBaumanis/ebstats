#!/usr/bin/env python3
"""Export high-resolution textures from galvenā karte/ and kartes/*/karte.svg into game/assets/maps/.

1. Stitches galvenā karte/tiles/3/ (3706x5330 full real 1898 Debes scan) into 2x2 GPU-safe
   high-res JPEG tiles (1853x2665 each) in game/assets/maps/base_1898/ so every street, town,
   and physical book margin renders razor-sharp on all GPUs (<=4096).
2. Renders all 21 inner-frame period maps (kartes/1800-1804/karte.svg .. 1900-1904/karte.svg)
   via local Headless Chromium at crisp 2175x2873 and saves them as high-quality WebP
   in game/assets/maps/periods/<folder>.webp (only ~400-500 KB each!).
3. Writes game/assets/maps/periods/groups.json from galvenā karte/groups.js.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path("/home/eduards/ebstats")
GALVENA = ROOT / "galvenā karte"
KARTES = ROOT / "kartes"
GAME_MAPS = ROOT / "game" / "assets" / "maps"
BASE_OUT = GAME_MAPS / "base_1898"
PERIODS_OUT = GAME_MAPS / "periods"
CHROME = "/home/eduards/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"

# Level 3 tile pyramid covers 7412x10660 at half resolution = 3706x5330 (tileSize=1024)
L3_W, L3_H = 3706, 5330
RENDER_W, RENDER_H = 2175, 2873  # 1.5x of SVG viewBox 1450 x 1915.5 (exact aspect ratio!)


def stitch_base_1898():
    BASE_OUT.mkdir(parents=True, exist_ok=True)
    if all((BASE_OUT / f"base_{tag}.jpg").exists() for tag in ("0_0", "1_0", "0_1", "1_1")):
        print("[1898 Base] 2x2 tiles already cached", flush=True)
        return
    t3_dir = GALVENA / "tiles" / "3"
    full = Image.new("RGB", (L3_W, L3_H), (48, 59, 55))
    for ty in range(6):
        for tx in range(4):
            tp = t3_dir / f"{tx}_{ty}.webp"
            if not tp.exists():
                continue
            tile = Image.open(tp).convert("RGB")
            full.paste(tile, (tx * 1024, ty * 1024))

    # Split into 2x2 crisp tiles (1853 x 2665 each, <= 4096 GPU safe!)
    hw, hh = L3_W // 2, L3_H // 2
    rects = [
        (0, 0, hw, hh, "0_0"),
        (hw, 0, L3_W, hh, "1_0"),
        (0, hh, hw, L3_H, "0_1"),
        (hw, hh, L3_W, L3_H, "1_1"),
    ]
    total_b = 0
    for x0, y0, x1, y1, tag in rects:
        crop = full.crop((x0, y0, x1, y1))
        outp = BASE_OUT / f"base_{tag}.jpg"
        crop.save(outp, format="JPEG", quality=91, optimize=True)
        total_b += outp.stat().st_size
    print(f"[1898 Base] Stitched {L3_W}x{L3_H} into 2x2 tiles ({total_b / 1024 / 1024:.2f} MB total)", flush=True)


def render_periods():
    PERIODS_OUT.mkdir(parents=True, exist_ok=True)
    # Parse groups.js -> groups.json
    gjs = (GALVENA / "groups.js").read_text(encoding="utf-8")
    m = re.search(r"const\s+groups\s*=\s*(\[.*\])\s*;", gjs, re.S)
    assert m, "Could not parse galvenā karte/groups.js"
    groups = json.loads(m.group(1))
    (PERIODS_OUT / "groups.json").write_text(json.dumps(groups, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[Periods] Found {len(groups)} historical periods in groups.js", flush=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        total_b = 0
        for idx, g in enumerate(groups, 1):
            folder = g["folder"]
            svg_path = KARTES / folder / "karte.svg"
            out_webp = PERIODS_OUT / f"{folder}.webp"
            if not svg_path.exists():
                print(f"  WARN: missing {svg_path}", flush=True)
                continue

            # Wrap SVG in a zero-margin HTML page sized exactly to RENDER_W x RENDER_H
            html_path = tmp_path / f"{folder}.html"
            png_path = tmp_path / f"{folder}.png"
            html_path.write_text(
                f'<!doctype html><html><head><meta charset="utf-8">'
                f'<style>html,body{{margin:0;padding:0;width:{RENDER_W}px;height:{RENDER_H}px;overflow:hidden;background:#c6d6c6;}}'
                f'img{{display:block;width:{RENDER_W}px;height:{RENDER_H}px;}}</style></head>'
                f'<body><img src="file://{svg_path}"></body></html>',
                encoding="utf-8",
            )

            cmd = [
                CHROME,
                "--no-sandbox",
                "--disable-gpu",
                "--disable-dev-shm-usage",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={RENDER_W},{RENDER_H}",
                f"--screenshot={png_path}",
                f"file://{html_path}",
            ]
            env = {**os.environ, "HOME": str(tmp_path), "XDG_CONFIG_HOME": str(tmp_path), "XDG_CACHE_HOME": str(tmp_path)}
            res = subprocess.run(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
            if res.returncode != 0 or not png_path.exists():
                raise RuntimeError(f"Chromium failed for {folder}: {res.stderr.decode('utf-8', 'replace')[:300]}")

            im = Image.open(png_path).convert("RGB")
            if im.size != (RENDER_W, RENDER_H):
                im = im.crop((0, 0, min(im.width, RENDER_W), min(im.height, RENDER_H)))
            im.save(out_webp, format="WEBP", quality=88, method=4)
            sz = out_webp.stat().st_size
            total_b += sz
            png_path.unlink(missing_ok=True)
            print(f"  [{idx:2d}/{len(groups)}] {folder}.webp -> {im.size[0]}x{im.size[1]} ({sz // 1024} KB)", flush=True)

        print(f"[Periods] Rendered all {len(groups)} maps ({total_b / 1024 / 1024:.2f} MB total)", flush=True)


def main():
    stitch_base_1898()
    render_periods()


if __name__ == "__main__":
    main()
