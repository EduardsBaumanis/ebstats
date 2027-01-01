#!/usr/bin/env python3
"""Export high-resolution textures from galvenā karte/ and kartes/*/karte.svg into game/assets/maps/.

1. Stitches galvenā karte/tiles/3/ (3706x5330 full real 1898 Debes scan) into 2x2 GPU-safe
   high-res JPEG tiles (1853x2665 each) in game/assets/maps/base_1898/ so every street, town,
   and physical book margin renders razor-sharp on all GPUs (<=4096).
2. Writes the coast, lakes, roads, borders and towns of kartes/*/karte.svg to map_vectors.bin/.json
   as shapes that stay sharp at any zoom, see map_vectors.py. The rivers come from the painted map,
   see map_rivers.py. The background base_map.webp is the painted map, see background.py.
3. Writes game/assets/maps/periods/groups.json from galvenā karte/groups.js.
4. Takes the place names off those pictures and writes them to game/assets/maps/names.json.
   The game keeps one set of names, the grid, and shows a name from the map when it is clicked.
   Town dots, depths, scale and compass stay on the map; the legend is left out.
5. Finds the places of the railway stations and writes map_stations.json, see map_stations.py, and the
   shipping lanes and harbours in map_lanes.json, see map_lanes.py. Then sets up the telegraph poles in
   map_telegraph.json, see map_telegraph.py.

    python3 export_galvena_karte.py             what the game uses
    python3 export_galvena_karte.py --background  also draws the older plain background (sea, paper, hills of
                                                karte.svg) over the painted one, with Headless Chromium
    python3 export_galvena_karte.py --pictures  also one picture of each period with the names painted
                                                in, periods/*.webp; the game shows them only when
                                                map_vectors.bin is missing
"""
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

import map_lanes
import map_relief
import map_stations
import map_telegraph
import map_vectors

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
BACK_W, BACK_H = 4350, 5746      # 3x for the shared background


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


# SVG user units -> game world, the same as FRAME_* in galvena_karte_layer.gd
SCAN_TO_WORLD = 4272.0 / 7412.0
VIEW = (10.0, 7.0, 1460.0, 1922.5)
NS = "{http://www.w3.org/2000/svg}"
# Names written on two lines on the map
TWO_LINES = {"Danziger": "Bucht", "Pskowskoje-": "See"}
RIVERS = {"Düna", "Aa", "Livl. Aa", "Windau", "Memel (Njemen)", "Njemen", "Wilija", "Weichsel", "Bug", "Narew", "Pregel",
          "Dnjepr", "Pripjet", "Beresina", "Sosh", "Desna", "Dnjestr", "Welikaja", "Wolchow", "Luga", "Horyn", "Styr", "San",
          "Warta", "Pilica", "Dniepr-Bug-Kanal", "Oginski-K."}
WATER_INK = {"#305366", "#355558", "#2f5266"}


def is_name(text):
    return re.search(r"[^\W\d_]", text) is not None


def tidy(text):
    """'G O T L A N D' -> 'Gotland', 'ST. PETERSBURG' -> 'St. Petersburg'"""
    text = text.strip()
    parts = text.split()
    if len(parts) > 3 and all(len(p) == 1 for p in parts):
        text = "".join(parts)
    return text.title() if text.upper() == text else text


def map_names(svg):
    """All names painted on one map: (kind, name, x, y, a, b, angle) in world units.

    kind t = town (a = tier 1..5); others are lettering a x b wide, turned by angle:
    w = sea or lake, r = river, g = province or country, l = land feature, c = sea route or cable
    """
    root = ET.fromstring(svg)
    parent = {c: p for p in root.iter() for c in p}

    def inherited(e, key):
        while e is not None:
            if e.get(key) is not None:
                return e.get(key)
            e = parent.get(e)
        return None

    def world(x, y):
        return (800.0 + 4.0 * x) * SCAN_TO_WORLD, (1480.0 + 4.0 * y) * SCAN_TO_WORLD

    out = []
    pending = None
    for e in root.iter(NS + "text"):
        chain, p = [], parent.get(e)
        while p is not None:
            chain.append(p.get("class") or "")
            p = parent.get(p)
        text = "".join(e.itertext())
        if "legend-box" in chain or "scale-box" in chain or "compass-rose" in chain or not is_name(text):
            continue
        name = tidy(text)
        if "towns" in chain:
            dot = parent[e].find(NS + "circle")
            r = float(dot.get("r"))
            tier = {3.6: 1, 2.8: 2, 2.0: 3, 1.4: 4}.get(r, 5)
            x, y = world(float(dot.get("cx")), float(dot.get("cy")))
            out.append(("t", name, x, y, tier, 0.0, 0.0))
            continue
        x, y, size = float(e.get("x")), float(e.get("y")), float(inherited(e, "font-size"))
        spacing = float(e.get("letter-spacing") or 0.0)
        turn = re.match(r"rotate\((-?[\d.]+)", e.get("transform") or "")
        angle = math.radians(float(turn.group(1))) if turn else 0.0
        w = len(text) * (size * 0.56 + spacing)
        shift = 0.0 if inherited(e, "text-anchor") == "middle" else w / 2
        up = size * 0.33
        cx = x + shift * math.cos(angle) + up * math.sin(angle)
        cy = y + shift * math.sin(angle) - up * math.cos(angle)
        ink = inherited(e, "fill")
        if "region-titles" in chain or (ink not in WATER_INK and size == 11.5):
            kind = "g"
        elif "maritime" in chain or ink == "#3a535a":
            kind = "c"
        elif name in RIVERS:
            kind = "r"
        elif ink in WATER_INK:
            kind = "w"
        else:
            kind = "l"
        if pending is not None:
            first, px, py, pw, ph = pending
            name = first + ("" if first.endswith("-") else " ") + name
            cx, cy, w, size = (cx + px) / 2, (cy + py) / 2, max(w, pw), ph + size + abs(cy - py)
            pending = None
        elif TWO_LINES.get(name) or (kind == "w" and (x, y) == (606.0, 487.0)):
            pending = (name, cx, cy, w, size)
            continue
        if not (VIEW[0] < cx < VIEW[2] and VIEW[1] < cy < VIEW[3]):
            continue
        k = 4.0 * SCAN_TO_WORLD
        out.append((kind, name, *world(cx, cy), w * k, size * 1.15 * k, angle))
    assert pending is None
    return out


def without_names(svg):
    """The same SVG with every name removed, and the lines under the names of capitals."""
    head_end = svg.index('<g class="legend-box"')
    head, rest = svg[:head_end], svg[head_end:]
    compass = head.index('<g class="compass-rose"')
    compass_end = head.index("</g></g>", compass) if "</g></g>" in head[compass:] else compass

    def drop(m):
        inside = compass <= m.start() < compass_end
        return m.group(0) if inside or not is_name(re.sub(r"<[^>]+>", "", m.group(0))) else ""

    head = re.sub(r"<text\b[^>]*>.*?</text>", drop, head, flags=re.S)
    towns = head.index('<g class="towns">')
    head = head[:towns] + re.sub(r"<line\b[^>]*/>", "", head[towns:])
    return head + rest


def without_legend(svg):
    start = svg.index('<g class="legend-box"')
    return svg[:start] + svg[svg.index('<g class="scale-box"'):]


def render(folder, svg_path, tmp_path, out_webp, RENDER_W=RENDER_W, RENDER_H=RENDER_H, quality=88):
    # Each run gets its own home, so several can work side by side
    home = tmp_path / folder
    home.mkdir()
    html_path = home / "karte.html"
    png_path = home / "karte.png"
    # Wrap SVG in a zero-margin HTML page sized exactly to RENDER_W x RENDER_H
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
    env = {**os.environ, "HOME": str(home), "XDG_CONFIG_HOME": str(home), "XDG_CACHE_HOME": str(home)}
    res = subprocess.run(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
    if res.returncode != 0 or not png_path.exists():
        raise RuntimeError(f"Chromium failed for {folder}: {res.stderr.decode('utf-8', 'replace')[:300]}")

    im = Image.open(png_path).convert("RGB")
    if im.size != (RENDER_W, RENDER_H):
        im = im.crop((0, 0, min(im.width, RENDER_W), min(im.height, RENDER_H)))
    if folder == "base_map" and map_relief.SOURCE.exists():
        im = map_relief.shade(im, (VIEW[0], VIEW[1], VIEW[2] - VIEW[0], VIEW[3] - VIEW[1]))
    im.save(out_webp, format="WEBP", quality=quality, method=4)
    png_path.unlink(missing_ok=True)
    print(f"  {folder}.webp -> {im.size[0]}x{im.size[1]} ({out_webp.stat().st_size // 1024} KB)", flush=True)
    return out_webp.stat().st_size


def render_periods(pictures=False):
    PERIODS_OUT.mkdir(parents=True, exist_ok=True)
    # Parse groups.js -> groups.json
    gjs = (GALVENA / "groups.js").read_text(encoding="utf-8")
    m = re.search(r"const\s+groups\s*=\s*(\[.*\])\s*;", gjs, re.S)
    assert m, "Could not parse galvenā karte/groups.js"
    groups = json.loads(m.group(1))
    (PERIODS_OUT / "groups.json").write_text(json.dumps(groups, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[Periods] Found {len(groups)} historical periods in groups.js", flush=True)

    names = {}  # one name at one place -> bit mask of the periods that show it
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        jobs, drawings = [], []
        for idx, g in enumerate(groups):
            folder = g["folder"]
            svg_path = KARTES / folder / "karte.svg"
            if not svg_path.exists():
                print(f"  WARN: missing {svg_path}", flush=True)
                continue
            svg = svg_path.read_text(encoding="utf-8")
            for kind, name, x, y, a, b, angle in map_names(svg):
                key = (kind, name, round(x, 1), round(y, 1), round(a, 1), round(b, 1), round(angle, 3))
                names[key] = names.get(key, 0) | (1 << idx)
            drawings.append((folder, without_names(svg)))
            if pictures:
                svg_path = tmp_path / f"{folder}.svg"
                svg_path.write_text(without_legend(svg), encoding="utf-8")
                jobs.append((folder, svg_path, tmp_path, PERIODS_OUT / f"{folder}.webp"))

        svg_path = tmp_path / "base_map.svg"
        map_vectors.MARSHES = "--background" in sys.argv[1:]
        svg_path.write_text(map_vectors.build(drawings, GAME_MAPS), encoding="utf-8")
        if "--background" in sys.argv[1:] or not (GAME_MAPS / "base_map.webp").exists():  # else the painted map stays, see background.py
            render("base_map", svg_path, tmp_path, GAME_MAPS / "base_map.webp", BACK_W, BACK_H, 90)
        if jobs:
            with ThreadPoolExecutor(4) as pool:
                total_b = sum(pool.map(lambda j: render(*j), jobs))
            print(f"[Periods] Rendered all {len(jobs)} maps ({total_b / 1024 / 1024:.2f} MB total)", flush=True)

    rows = [[*key, mask] for key, mask in names.items()]
    text = ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in rows)
    folders = json.dumps([g["folder"] for g in groups])
    (GAME_MAPS / "names.json").write_text('{"folders":%s,\n"names":[\n%s\n]}\n' % (folders, text), encoding="utf-8")
    print(f"[Names] {len(rows)} names from the maps -> names.json", flush=True)
    map_stations.build(GAME_MAPS)
    map_lanes.build(GAME_MAPS)
    map_telegraph.build(GAME_MAPS)


def main():
    stitch_base_1898()
    render_periods("--pictures" in sys.argv[1:])


if __name__ == "__main__":
    main()
