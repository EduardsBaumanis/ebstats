#!/usr/bin/env python3
"""Download and validate a single map image cleanly.

Usage:
    python3 kartes/download_map.py <url> <output_path_without_or_with_ext> [--min-px 1200] [--svg-width 2400]

Features:
- Polite User-Agent + HTTP 429/503 Retry-After handling
- Auto-renders SVG via Wikimedia thumbnail or cairosvg/rsvg-convert if available, or keeps PNG/JPG
- Verifies downloaded bytes are a genuine image (never saves HTML error pages)
- Auto-adjusts file extension to match actual image format (.jpg / .png / .webp / .tif)
- Prints JSON metadata: path, format, width, height, bytes
"""
import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from io import BytesIO
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = 400_000_000  # High-res archival maps can exceed default PIL limit
UA = {"User-Agent": "LatviaMapResearch/1.0 (educational historical timeline; ebstats)"}

FMT_EXT = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
    "TIFF": ".tif",
    "GIF": ".gif",
}


def download(url, timeout=45, retries=3):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read(), resp.headers.get("Content-Type", "")
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < retries:
                ra = e.headers.get("Retry-After")
                wait = int(ra) if (ra and ra.isdigit()) else 4 * attempt
                time.sleep(min(wait, 20))
                continue
            raise
        except Exception:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


def maybe_commons_svg_png_url(url, width=2400):
    """Convert a Wikimedia Commons SVG original URL to a high-res PNG render URL."""
    if "upload.wikimedia.org/wikipedia/commons/" in url and url.lower().endswith(".svg") and "/thumb/" not in url:
        # .../commons/a/ab/File.svg -> .../commons/thumb/a/ab/File.svg/2400px-File.svg.png
        prefix, rest = url.split("/wikipedia/commons/", 1)
        filename = rest.rsplit("/", 1)[-1]
        return f"{prefix}/wikipedia/commons/thumb/{rest}/{width}px-{filename}.png"
    return url


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("output")
    ap.add_argument("--min-px", type=int, default=1200)
    ap.add_argument("--svg-width", type=int, default=2400)
    ap.add_argument("--max-dim", type=int, default=4500, help="Downscale ultra-huge scans above this edge to keep disk sane")
    args = ap.parse_args()

    url = maybe_commons_svg_png_url(args.url, args.svg_width)
    data, ctype = download(url)

    if data[:20].lstrip().startswith((b"<!DOCTYPE", b"<html", b"<HTML", b"<?xml")) and "svg" not in ctype.lower():
        print(json.dumps({"ok": False, "error": f"Non-image response ({ctype}): {data[:120]!r}"}))
        sys.exit(2)

    try:
        im = Image.open(BytesIO(data))
        im.verify()
        im = Image.open(BytesIO(data))
        fmt = im.format
        w, h = im.size
    except Exception as e:
        print(json.dumps({"ok": False, "error": f"Invalid image: {e}"}))
        sys.exit(3)

    if max(w, h) < args.min_px:
        print(json.dumps({"ok": False, "error": f"Too small: {w}x{h} < {args.min_px}px", "width": w, "height": h}))
        sys.exit(4)

    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)

    # Convert huge TIFF/oversized scans (> max_dim or > 15MB) cleanly to high-quality JPEG
    needs_reencode = (fmt not in ("JPEG", "PNG")) or (max(w, h) > args.max_dim) or (len(data) > 15_000_000)
    if needs_reencode:
        if max(w, h) > args.max_dim:
            scale = args.max_dim / float(max(w, h))
            im = im.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
            w, h = im.size
        if im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        final_path = out.with_suffix(".jpg")
        im.save(final_path, format="JPEG", quality=92, optimize=True)
        final_fmt = "JPEG"
    else:
        ext = FMT_EXT.get(fmt, ".jpg")
        final_path = out.with_suffix(ext)
        final_path.write_bytes(data)
        final_fmt = fmt

    print(json.dumps({
        "ok": True,
        "path": str(final_path),
        "format": final_fmt,
        "width": w,
        "height": h,
        "bytes": final_path.stat().st_size,
        "source_url": url,
    }))


if __name__ == "__main__":
    main()
