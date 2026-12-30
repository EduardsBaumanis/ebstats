#!/usr/bin/env python3
"""Bulk map discovery index builder for Latvia (1800-2026).

Harvests metadata (not full images) from Tier A open APIs/datasets:
  1. National Library of Latvia (LNB) open-data map catalog CSV (data.gov.lv)
  2. Wikimedia Commons map categories (MediaWiki API)
  3. Library of Congress Geography & Map Division JSON API (loc.gov/maps/)
  4. Internet Archive advanced search JSON API

Saves unified candidates indexed by year into kartes/cache/ so parallel
subagents can verify, select, and download one verified Latvian map per year
without hammering APIs redundantly.
"""
import csv
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

UA = {"User-Agent": "LatviaMapResearch/1.0 (educational historical timeline; ebstats)"}
CACHE = Path(__file__).resolve().parent / "cache"
CACHE.mkdir(parents=True, exist_ok=True)

YEAR_RE = re.compile(r"(?<!\d)(18\d\d|19\d\d|20[0-2]\d)(?!\d)")


def fetch_bytes(url, timeout=30, retries=3):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < retries:
                ra = e.headers.get("Retry-After")
                wait = int(ra) if (ra and ra.isdigit()) else 3 * attempt
                time.sleep(min(wait, 15))
                continue
            raise
        except Exception:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


def fetch_json(url, timeout=25):
    return json.loads(fetch_bytes(url, timeout=timeout).decode("utf-8", "replace"))


def clean_html(text):
    if not text:
        return ""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(text)))).strip()


def extract_years(text):
    if not text:
        return []
    # Ignore life-span ranges like (1820-1890)
    cleaned = re.sub(r"\(\s*(?:dz\.\s*|b\.\s*)?1[789]\d\d\s*[–—-]\s*(?:1[89]|20)\d\d\s*\)", " ", str(text))
    years = [int(y) for y in YEAR_RE.findall(cleaned)]
    return sorted({y for y in years if 1800 <= y <= 2026})


# ---------------------------------------------------------------------------
# 1. LNB Open Data CSV (data.gov.lv)
# ---------------------------------------------------------------------------
def harvest_lnb():
    csv_path = CACHE / "lnb_kartes.csv"
    url = (
        "https://data.gov.lv/dati/dataset/e03bd1b7-22b2-45c8-868c-be9579e7279b/"
        "resource/ae86e8ed-e17a-467d-a555-5ef0ff83e86c/download/lnb_kartes.csv"
    )
    if not csv_path.exists() or csv_path.stat().st_size < 1000:
        print("[LNB] Downloading lnb_kartes.csv from data.gov.lv ...", flush=True)
        try:
            data = fetch_bytes(url, timeout=45)
            csv_path.write_bytes(data)
            print(f"[LNB] Saved {len(data):,} bytes", flush=True)
        except Exception as e:
            print(f"[LNB] ERROR downloading CSV: {e}", flush=True)
            return []

    items = []
    text = csv_path.read_text(encoding="utf-8-sig", errors="replace")
    # Detect delimiter
    first_line = text.splitlines()[0] if text else ""
    delim = ";" if first_line.count(";") > first_line.count(",") else ","
    reader = csv.DictReader(text.splitlines(), delimiter=delim)
    print(f"[LNB] Columns: {reader.fieldnames}", flush=True)

    for row in reader:
        # Look for date column first, then fallback to whole row
        date_fields = [v for k, v in row.items() if k and any(w in k.lower() for w in ("dat", "gad", "year", "izd"))]
        years = extract_years(" ".join(str(x) for x in date_fields))
        if not years:
            years = extract_years(" ".join(str(v or "") for v in row.values()))
        if not years:
            continue

        # Identify URL, title, author, scale
        title = ""
        link = ""
        author = ""
        scale = ""
        raw_date = " ".join(str(x).strip() for x in date_fields if x and str(x).strip())
        for k, v in row.items():
            if not k or not v:
                continue
            kl = k.lower()
            vs = str(v).strip()
            if not title and any(w in kl for w in ("nosauk", "title")):
                title = vs
            if not author and any(w in kl for w in ("autor", "creator", "izdev")):
                author = vs
            if not scale and any(w in kl for w in ("merog", "mērog", "scale")):
                scale = vs
            if vs.startswith("http") and ("dom.lndb.lv" in vs or "kartes.lndb.lv" in vs or not link):
                link = vs

        items.append({
            "source": "LNB",
            "tier": "A",
            "title": title or str(next((v for v in row.values() if v), ""))[:200],
            "author": author,
            "raw_date": raw_date,
            "years": years,
            "scale": scale,
            "page_url": link,
            "image_url": "",
            "width": 0,
            "height": 0,
            "license": "Check LNB DOM record",
            "extra": {k: str(v)[:200] for k, v in row.items() if v},
        })
    print(f"[LNB] Indexed {len(items)} records with years 1800-2026", flush=True)
    return items


# ---------------------------------------------------------------------------
# 2. Wikimedia Commons API
# ---------------------------------------------------------------------------
COMMONS_ROOT_CATS = [
    "Category:Old maps of Latvia",
    "Category:Maps of Latvia",
    "Category:Maps of Latvia by year",
    "Category:Maps of the history of Latvia",
    "Category:Maps of Livonia",
    "Category:Maps of Courland",
    "Category:Maps of Riga",
    "Category:Old maps of Riga",
    "Category:Topographic maps of Latvia",
    "Category:Administrative maps of Latvia",
    "Category:Maps of the Latvian Soviet Socialist Republic",
    "Category:Historical maps of the Baltic states",
    "Category:Old maps of the Baltic states",
    "Category:Maps of Latgale",
    "Category:Maps of Vidzeme",
    "Category:Maps of Zemgale",
    "Category:Maps of Kurzeme",
]


def commons_api(params):
    params = {**params, "format": "json"}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return fetch_json(url, timeout=25)


def harvest_commons():
    visited_cats = set()
    queue = [(c, 0) for c in COMMONS_ROOT_CATS]
    file_titles = set()
    max_depth = 2

    print("[Commons] Crawling map categories ...", flush=True)
    while queue:
        cat, depth = queue.pop(0)
        if cat in visited_cats:
            continue
        visited_cats.add(cat)
        cont = {}
        pages_fetched = 0
        while pages_fetched < 6:
            try:
                data = commons_api({
                    "action": "query",
                    "list": "categorymembers",
                    "cmtitle": cat,
                    "cmtype": "file|subcat",
                    "cmlimit": 250,
                    **cont,
                })
            except Exception as e:
                print(f"[Commons] Cat error {cat}: {e}", flush=True)
                break
            pages_fetched += 1
            for m in data.get("query", {}).get("categorymembers", []):
                ns = m.get("ns")
                title = m.get("title", "")
                if ns == 6:
                    file_titles.add(title)
                elif ns == 14 and depth < max_depth:
                    tl = title.lower()
                    if any(k in tl for k in (
                        "latvia", "livonia", "courland", "kurland", "livland", "riga",
                        "baltic", "latgale", "vidzeme", "zemgale", "kurzeme", "daugav",
                        "liepaja", "jelgava", "ventspils", "cesis", "valmiera", "kuldiga",
                        "18", "19", "20",
                    )):
                        queue.append((title, depth + 1))
            cont = data.get("continue") or {}
            if not cont:
                break
            time.sleep(0.25)
        time.sleep(0.2)

    print(f"[Commons] Discovered {len(file_titles)} unique files across {len(visited_cats)} categories", flush=True)

    # Fetch imageinfo in batches of 40
    items = []
    titles_list = sorted(file_titles)
    for i in range(0, len(titles_list), 40):
        batch = titles_list[i:i + 40]
        try:
            data = commons_api({
                "action": "query",
                "titles": "|".join(batch),
                "prop": "imageinfo|categories",
                "iiprop": "url|size|mime|extmetadata",
                "cllimit": 20,
            })
        except Exception as e:
            print(f"[Commons] Batch {i} error: {e}", flush=True)
            time.sleep(1.5)
            continue

        for page in (data.get("query", {}).get("pages") or {}).values():
            info_list = page.get("imageinfo") or []
            if not info_list:
                continue
            info = info_list[0]
            mime = info.get("mime", "")
            if not any(m in mime for m in ("jpeg", "png", "tiff", "svg", "webp")):
                continue
            w, h = info.get("width", 0) or 0, info.get("height", 0) or 0
            if "svg" not in mime and max(w, h) < 1000:
                continue
            meta = info.get("extmetadata") or {}
            desc = clean_html((meta.get("ImageDescription") or {}).get("value", ""))
            date_orig = clean_html((meta.get("DateTimeOriginal") or {}).get("value", ""))
            artist = clean_html((meta.get("Artist") or {}).get("value", ""))
            lic = clean_html((meta.get("LicenseShortName") or {}).get("value", ""))
            cats = [c.get("title", "") for c in page.get("categories") or []]

            title = page.get("title", "")
            # Prefer date from DateTimeOriginal, then title, then description
            years = extract_years(date_orig)
            if not years:
                years = extract_years(title)
            if not years:
                years = extract_years(desc)
            if not years:
                years = extract_years(" ".join(cats))
            if not years:
                continue

            items.append({
                "source": "Wikimedia Commons",
                "tier": "A",
                "title": title.replace("File:", ""),
                "author": artist[:160],
                "raw_date": date_orig[:120],
                "years": years,
                "scale": "",
                "page_url": info.get("descriptionurl", ""),
                "image_url": info.get("url", ""),
                "mime": mime,
                "width": w,
                "height": h,
                "license": lic,
                "description": desc[:300],
            })
        time.sleep(0.25)

    print(f"[Commons] Indexed {len(items)} high-res map files with years 1800-2026", flush=True)
    return items


# ---------------------------------------------------------------------------
# 3. Library of Congress Geography & Map Division JSON API
# ---------------------------------------------------------------------------
def harvest_loc():
    queries = ["Latvia", "Livonia", "Courland", "Riga", "Mitau", "Libau", "Dvinsk", "Kurland", "Livland"]
    seen_urls = set()
    items = []
    print("[LoC] Querying loc.gov/maps/ JSON API ...", flush=True)

    for q in queries:
        for page in range(1, 5):
            params = {"q": q, "fo": "json", "c": 100, "sp": page}
            url = "https://www.loc.gov/maps/?" + urllib.parse.urlencode(params)
            try:
                data = fetch_json(url, timeout=25)
            except Exception as e:
                print(f"[LoC] Query {q} p{page} error: {e}", flush=True)
                break
            results = data.get("results") or []
            if not results:
                break
            for r in results:
                item_url = r.get("url") or r.get("id") or ""
                if not item_url or item_url in seen_urls:
                    continue
                seen_urls.add(item_url)
                raw_date = str(r.get("date") or "")
                title = str(r.get("title") or "")
                years = extract_years(raw_date) or extract_years(title)
                if not years:
                    continue
                imgs = r.get("image_url") or []
                best_img = imgs[-1] if isinstance(imgs, list) and imgs else (imgs if isinstance(imgs, str) else "")
                items.append({
                    "source": "Library of Congress",
                    "tier": "A",
                    "title": title[:220],
                    "author": ", ".join(r.get("contributor") or [])[:160],
                    "raw_date": raw_date[:80],
                    "years": years,
                    "scale": "",
                    "page_url": item_url,
                    "image_url": best_img,
                    "width": 0,
                    "height": 0,
                    "license": "Check LoC (often Public Domain)",
                    "description": ", ".join(r.get("subject") or [])[:250],
                })
            if len(results) < 100:
                break
            time.sleep(0.6)
        time.sleep(0.5)

    print(f"[LoC] Indexed {len(items)} map records with years 1800-2026", flush=True)
    return items


# ---------------------------------------------------------------------------
# 4. Internet Archive Search API
# ---------------------------------------------------------------------------
def harvest_archive():
    print("[Archive.org] Querying advancedsearch JSON API ...", flush=True)
    queries = [
        '(title:(Latvia OR Livonia OR Courland OR Livland OR Kurland OR Riga) AND title:(map OR karte OR charte OR plan OR atlas))',
        '(subject:(Latvia OR Livonia OR Courland) AND subject:Maps)',
    ]
    seen = set()
    items = []
    for q in queries:
        params = {
            "q": f"{q} AND year:[1800 TO 2026]",
            "fl[]": ["identifier", "title", "creator", "year", "date", "mediatype", "description"],
            "rows": 250,
            "page": 1,
            "output": "json",
        }
        url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(params, doseq=True)
        try:
            data = fetch_json(url, timeout=25)
        except Exception as e:
            print(f"[Archive.org] Error: {e}", flush=True)
            continue
        for doc in data.get("response", {}).get("docs", []):
            ident = doc.get("identifier")
            if not ident or ident in seen:
                continue
            seen.add(ident)
            raw_date = str(doc.get("year") or doc.get("date") or "")
            years = extract_years(raw_date)
            if not years:
                continue
            items.append({
                "source": "Internet Archive",
                "tier": "A",
                "title": str(doc.get("title") or ident)[:220],
                "author": str(doc.get("creator") or "")[:160],
                "raw_date": raw_date[:80],
                "years": years,
                "scale": "",
                "page_url": f"https://archive.org/details/{ident}",
                "image_url": "",
                "width": 0,
                "height": 0,
                "license": "Check Archive.org",
                "description": str(doc.get("description") or "")[:250],
            })
        time.sleep(0.5)
    print(f"[Archive.org] Indexed {len(items)} items with years 1800-2026", flush=True)
    return items


def main():
    all_items = []
    all_items.extend(harvest_lnb())
    all_items.extend(harvest_commons())
    all_items.extend(harvest_loc())
    all_items.extend(harvest_archive())

    (CACHE / "all_candidates.json").write_text(
        json.dumps(all_items, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    by_year = defaultdict(list)
    for item in all_items:
        # Prefer exact single-year items first
        exact = len(item["years"]) == 1
        for y in item["years"]:
            if 1800 <= y <= 2026:
                score = (
                    (100 if exact else 40)
                    + (30 if item["source"] == "Wikimedia Commons" and max(item["width"], item["height"]) >= 1600 else 0)
                    + (25 if item["source"] == "LNB" else 0)
                    + (20 if item["source"] == "Library of Congress" else 0)
                    + (10 if max(item["width"], item["height"]) >= 2400 else 0)
                )
                by_year[str(y)].append({**item, "_score": score, "_exact_year": exact})

    for y in by_year:
        by_year[y].sort(key=lambda x: (-x["_score"], -max(x["width"], x["height"])))

    ordered_by_year = {str(y): by_year.get(str(y), []) for y in range(1800, 2027)}
    (CACHE / "by_year.json").write_text(
        json.dumps(ordered_by_year, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    covered = [y for y in range(1800, 2027) if ordered_by_year[str(y)]]
    exact_covered = [y for y in range(1800, 2027) if any(i["_exact_year"] for i in ordered_by_year[str(y)])]
    gaps = [y for y in range(1800, 2027) if not ordered_by_year[str(y)]]

    lines = [
        f"Total indexed candidate records: {len(all_items)}",
        f"Years with >=1 candidate (1800-2026): {len(covered)} / 227",
        f"Years with >=1 exact-year candidate:  {len(exact_covered)} / 227",
        f"Gap years (0 candidates in index):    {len(gaps)} -> {gaps}",
        "",
        "Per-decade summary:",
    ]
    for start in range(1800, 2030, 10):
        end = min(start + 9, 2026)
        dec_years = list(range(start, end + 1))
        dec_cov = sum(1 for y in dec_years if ordered_by_year[str(y)])
        dec_tot = sum(len(ordered_by_year[str(y)]) for y in dec_years)
        dec_gaps = [y for y in dec_years if not ordered_by_year[str(y)]]
        lines.append(f"  {start}-{end}: {dec_cov}/{len(dec_years)} years covered ({dec_tot} candidates) | gaps: {dec_gaps}")

    report = "\n".join(lines)
    (CACHE / "coverage_report.txt").write_text(report, encoding="utf-8")
    print("\n" + report, flush=True)


if __name__ == "__main__":
    main()
