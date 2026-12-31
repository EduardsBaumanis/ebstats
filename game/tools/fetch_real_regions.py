#!/usr/bin/env python3
"""Download real smallest-level geographic administrative regions (GeoJSON) for Latvia & neighbors.

Sources (all Open Data):
  1. Latvia (data.gov.lv): Official parishes (pagasti) & towns (pilsētas) + Rīga neighborhoods (apkaimes)
  2. geoBoundaries gbOpen API (https://www.geoboundaries.org/api/current/gbOpen/):
     Finest available level (ADM3 -> ADM2 -> ADM1) for LVA, EST, LTU, POL, BLR, RUS, UKR, SWE, FIN

Downloads into game/tools/geo_cache/ (re-uses cached files on rerun).
"""
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

CACHE = Path(__file__).resolve().parent / "geo_cache"
CACHE.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "LatviaMapGameBuilder/1.0 (educational atlas; ebstats)"}


def fetch_bytes(url, timeout=45, retries=3):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


def fetch_json(url, timeout=30):
    return json.loads(fetch_bytes(url, timeout=timeout).decode("utf-8", "replace"))


def discover_data_gov_lv():
    print("=== Querying data.gov.lv CKAN API for Latvia parishes (pagasti) & Riga apkaimes ===", flush=True)
    queries = [
        ("pagasti", "teritorialas vienibas"),
        ("admin2021", "administrativas teritorijas"),
        ("apkaimes", "Rigas apkaimes"),
    ]
    found = {}
    for tag, q in queries:
        url = "https://data.gov.lv/dati/api/3/action/package_search?" + urllib.parse.urlencode({"q": q, "rows": 8})
        try:
            d = fetch_json(url)
            for pkg in d.get("result", {}).get("results", []):
                title = pkg.get("title", "")
                for res in pkg.get("resources", []):
                    fmt = (res.get("format") or "").upper()
                    rurl = res.get("url") or ""
                    rname = res.get("name") or ""
                    if "GEOJSON" in fmt or rurl.lower().endswith(".geojson") or rurl.lower().endswith(".json") or "JSON" in fmt:
                        print(f"  [{tag}] {title[:55]} -> {rname[:45]} ({fmt}) | {rurl}", flush=True)
                        found.setdefault(tag, []).append({"pkg": title, "name": rname, "fmt": fmt, "url": rurl})
        except Exception as e:
            print(f"  [{tag}] err: {e}", flush=True)
        time.sleep(0.4)
    (CACHE / "datagovlv_discovery.json").write_text(json.dumps(found, ensure_ascii=False, indent=2))
    return found


def fetch_geoboundaries():
    print("\n=== Querying geoBoundaries gbOpen API for finest ADM level ===", flush=True)
    # Country -> preferred level order (finest real polygons first, keeping reasonable detail/size)
    # Note: EST ADM3 has 4,600 tiny villages; ADM2 has 79 municipalities (or we can check both!).
    targets = {
        "LVA": ["ADM3", "ADM2", "ADM1"],
        "EST": ["ADM3", "ADM2", "ADM1"],
        "LTU": ["ADM3", "ADM2", "ADM1"],
        "POL": ["ADM3", "ADM2", "ADM1"],
        "BLR": ["ADM2", "ADM1"],
        "RUS": ["ADM2", "ADM1"],
        "UKR": ["ADM2", "ADM1"],
        "SWE": ["ADM2", "ADM1"],
        "FIN": ["ADM3", "ADM2", "ADM1"],
    }
    manifest = {}
    for iso, levels in targets.items():
        # Query ALL available levels for this country
        try:
            all_meta = fetch_json(f"https://www.geoboundaries.org/api/current/gbOpen/{iso}/ALL/", timeout=25)
            by_lvl = {m.get("boundaryType"): m for m in all_meta if isinstance(m, dict)}
            print(f"  {iso}: available = {sorted(by_lvl.keys())}", flush=True)
            chosen = None
            for lvl in levels:
                if lvl in by_lvl:
                    chosen = by_lvl[lvl]
                    break
            if not chosen:
                continue
            lvl_name = chosen["boundaryType"]
            # Prefer simplifiedGeometryGeoJSON for giant countries (RUS/POL/EST ADM3) to avoid 200MB files,
            # or gjDownloadURL for Latvia / Baltic countries!
            gj_url = chosen.get("simplifiedGeometryGeoJSON") or chosen.get("gjDownloadURL")
            if iso == "LVA" and chosen.get("gjDownloadURL"):
                gj_url = chosen["gjDownloadURL"]
            out_path = CACHE / f"{iso}_{lvl_name}.geojson"
            if not out_path.exists() or out_path.stat().st_size < 1000:
                print(f"    Downloading {iso} {lvl_name} from {gj_url} ...", flush=True)
                raw = fetch_bytes(gj_url, timeout=90)
                out_path.write_bytes(raw)
                print(f"    Saved {out_path.name} ({len(raw):,} B)", flush=True)
            else:
                print(f"    Cached {out_path.name} ({out_path.stat().st_size:,} B)", flush=True)

            # Quick feature count
            gj = json.loads(out_path.read_text(encoding="utf-8", errors="replace"))
            feats = gj.get("features", [])
            print(f"    Features in {iso}_{lvl_name}: {len(feats)}", flush=True)
            manifest[iso] = {
                "level": lvl_name,
                "file": out_path.name,
                "features": len(feats),
                "source": chosen.get("boundarySource-1", "geoBoundaries"),
                "license": chosen.get("boundaryLicense", ""),
            }
        except Exception as e:
            print(f"  {iso} ERROR: {e}", flush=True)
        time.sleep(0.4)

    (CACHE / "geoboundaries_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    return manifest


def main():
    discover_data_gov_lv()
    fetch_geoboundaries()


if __name__ == "__main__":
    main()
