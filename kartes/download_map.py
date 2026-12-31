#!/usr/bin/env python3
"""Download and validate a single map image cleanly.

Usage:
    python3 kartes/download_map.py <url_or_archive_details_url> <output_path_stem_or_file> [--min-px 1200]

Supports:
  - Direct image URLs (Wikimedia Commons, IIIF, direct JPEG/PNG/TIFF)
  - Wikimedia Commons SVG URLs (auto-requests 2400px PNG render)
  - Archive.org item URLs (https://archive.org/details/<id>) — auto-resolves the
    highest-resolution non-thumbnail JPEG (or JP2) from archive.org/metadata/<id>
  - Verifies image integrity with Pillow, rejects HTML/corrupt responses, rejects < min-px
  - Caps ultra-huge scans at 4200px longest side as high-quality JPEG (q=92) so repo stays clean
"""
import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = 500_000_000
UA = {"User-Agent": "LatviaMapResearch/1.0 (educational historical timeline; ebstats)"}

FMT_EXT = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
    "TIFF": ".tif",
}


def download(url, timeout=60, retries=3):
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


def resolve_archive_org(url):
    """Given https://archive.org/details/<id>, find the best map JPEG/JP2 download URL."""
    ident = url.rstrip("/").split("/details/", 1)[-1].split("?")[0].split("#")[0]
    meta_bytes, _ = download(f"https://archive.org/metadata/{urllib.parse.quote(ident)}", timeout=30)
    meta = json.loads(meta_bytes.decode("utf-8", "replace"))
    files = meta.get("files") or []

    # Filter out thumbnails and non-image derivatives
    jpgs = []
    jp2s = []
    for f in files:
        name = f.get("name", "")
        nl = name.lower()
        size = int(f.get("size") or 0)
        if "__ia_thumb" in nl or "_thumb" in nl or "marc" in nl:
            continue
        if nl.endswith((".jpg", ".jpeg")):
            jpgs.append((size, name))
        elif nl.endswith(".jp2"):
            jp2s.append((size, name))

    jpgs.sort(reverse=True)
    jp2s.sort(reverse=True)

    # Prefer a large JPEG (>= 150 KB); otherwise use the largest JP2 (if PIL supports it) or largest JPEG
    chosen = None
    if jpgs and jpgs[0][0] >= 150_000:
        chosen = jpgs[0][1]
    elif jp2s:
        chosen = jp2s[0][1]
    elif jpgs:
        chosen = jpgs[0][1]

    if not chosen:
        raise RuntimeError(f"No downloadable JPG/JP2 map file found in Archive.org item {ident}")

    return f"https://archive.org/download/{urllib.parse.quote(ident)}/{urllib.parse.quote(chosen)}"


def maybe_commons_svg_png_url(url, width=2400):
    if "upload.wikimedia.org/wikipedia/commons/" in url and url.lower().endswith(".svg") and "/thumb/" not in url:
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
    ap.add_argument("--max-dim", type=int, default=4000)
    args = ap.parse_args()

    url = args.url
    if "archive.org/details/" in url:
        url = resolve_archive_org(url)
    url = maybe_commons_svg_png_url(url, args.svg_width)

    data, ctype = download(url)
    if data[:30].lstrip().startswith((b"<!DOCTYPE", b"<html", b"<HTML", b"<?xml")) and "svg" not in ctype.lower():
        print(json.dumps({"ok": False, "error": f"Non-image response ({ctype}): {data[:120]!r}", "resolved_url": url}))
        sys.exit(2)

    try:
        im = Image.open(BytesIO(data))
        im.verify()
        im = Image.open(BytesIO(data))
        fmt = im.format
        w, h = im.size
    except Exception as e:
        print(json.dumps({"ok": False, "error": f"Invalid image: {e}", "resolved_url": url}))
        sys.exit(3)

    if max(w, h) < args.min_px:
        print(json.dumps({"ok": False, "error": f"Too small: {w}x{h} < {args.min_px}px", "width": w, "height": h, "resolved_url": url}))
        sys.exit(4)

    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)

    needs_reencode = (fmt not in ("JPEG", "PNG")) or (max(w, h) > args.max_dim) or (len(data) > 10_000_000)
    if needs_reencode:
        if max(w, h) > args.max_dim:
            scale = args.max_dim / float(max(w, h))
            im = im.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
            w, h = im.size
        if im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        final_path = out.with_suffix(".jpg")
        im.save(final_path, format="JPEG", quality=90, optimize=True)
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
        "resolved_url": url,
    }))


if __name__ == "__main__":
    main()
