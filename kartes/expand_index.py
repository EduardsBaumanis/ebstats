#!/usr/bin/env python3
"""Expand the 1800-1900 Latvian map candidate index using:
  - Archive.org david-rumsey-map-collection (1800-1900 Baltic/Livonia/Courland/Riga/European Russia)
  - Archive.org general maps/atlases (1800-1900)
  - Rahvusarhiiv (ra.ee/kaardid) Livonia/Courland/Riga search (1800-1900)

Merges cleanly with existing kartes/cache/all_1800_1900.json and rebuilds
kartes/cache/by_year_1800_1900.json + coverage_1800_1900.txt.
"""
import html
import json
import re
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

UA = {"User-Agent": "LatviaMapResearch/1.0 (educational historical timeline; ebstats)"}
CACHE = Path(__file__).resolve().parent / "cache"
YEAR_RE = re.compile(r"(?<!\d)(18\d\d|1900)(?!\d)")
LIFE_RE = re.compile(r"\(\s*(?:dz\.\s*|b\.\s*)?1[6789]\d\d\s*[–—-]\s*(?:1[789]|20)\d\d\s*\)")


def fetch_bytes(url, timeout=30, retries=3):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


def fetch_json(url, timeout=30):
    return json.loads(fetch_bytes(url, timeout=timeout).decode("utf-8", "replace"))


def extract_years_19c(text):
    if not text:
        return []
    cleaned = LIFE_RE.sub(" ", str(text))
    return sorted({int(y) for y in YEAR_RE.findall(cleaned) if 1800 <= int(y) <= 1900})


def specificity_score(text):
    """Score how specifically a map focuses on Latvia vs broader Baltic/European Russia."""
    tl = text.lower()
    # Highest: explicitly Latvia / Livonia / Courland / Riga / Latvian cities
    tier1 = (
        "latv", "livon", "livland", "liivimaa", "liefland", "courland", "kurland", "kurzem",
        "vidzem", "zemgal", "semigall", "latgal", "inflant", "ostseeprovinz", "ost-see-provinz",
        "riga", "rīga", "riia", "mitau", "jelgav", "libau", "liepaj", "dünaburg", "dunaburg",
        "dvinsk", "daugav", "windau", "ventspil", "wenden", "goldingen", "wolmar", "tuckum",
        "курлянд", "лифлянд", "рига", "рижск", "митав", "либав", "двинск", "динабург",
        "kokenhusen", "koknese", "bausk", "dünamünde", "dunamunde",
    )
    if any(k in tl for k in tier1):
        return 100
    # Second: Baltic Sea / Baltic Provinces / Western Russia / Russia in Europe
    tier2 = (
        "baltic", "ostsee", "baltisch", "west-russland", "western russia",
        "russia in europe", "european russia", "russie d'europe", "europäisches russland",
        "europaischen russlands", "европейской россии", "западной части российской",
        "st. petersburg", "petersburg", "vitebsk", "витебск", "poland and russia",
    )
    if any(k in tl for k in tier2):
        return 45
    return 0


def harvest_rumsey_archive():
    print("[Rumsey@Archive] Querying david-rumsey-map-collection (1800-1900) ...", flush=True)
    queries = [
        'collection:david-rumsey-map-collection AND (Livonia OR Courland OR Livland OR Kurland OR Riga OR Mitau OR Libau OR Ostseeprovinzen OR "Baltic Provinces" OR Latvia) AND year:[1800 TO 1900]',
        'collection:david-rumsey-map-collection AND (title:("Russia in Europe" OR "European Russia" OR "Baltic" OR "Ostsee" OR "Western Russia" OR "Russie" OR "Russland" OR "Russian Empire" OR "Russia")) AND year:[1800 TO 1900]',
    ]
    seen = set()
    items = []
    for qi, q in enumerate(queries):
        for page in range(1, 5):
            params = {
                "q": q,
                "fl[]": ["identifier", "title", "creator", "year", "date", "subject", "description"],
                "rows": 250,
                "page": page,
                "output": "json",
            }
            url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(params, doseq=True)
            try:
                data = fetch_json(url, timeout=30)
            except Exception as e:
                print(f"[Rumsey@Archive] q{qi} p{page} err: {e}", flush=True)
                break
            docs = data.get("response", {}).get("docs", [])
            if not docs:
                break
            for doc in docs:
                ident = doc.get("identifier")
                if not ident or ident in seen:
                    continue
                seen.add(ident)
                title = str(doc.get("title") or ident)[:240]
                desc = str(doc.get("description") or "")[:240]
                subj = doc.get("subject")
                if isinstance(subj, list):
                    subj = ", ".join(str(s) for s in subj)
                else:
                    subj = str(subj or "")
                # Skip irrelevant US counties/cities named Riga/Baltic/etc. or Asia-only Russia
                tl = f"{title} {subj}".lower()
                if any(bad in tl for bad in (
                    "new york", "connecticut", "ohio", "michigan", "kansas", "indiana",
                    "california", "texas", "asia", "siberia", "alaska", "kamchatka",
                    "caucasus", "crimea", "black sea only", "turkestan", "china",
                    "borough of colchester", "town of colchester",
                )):
                    continue
                raw_date = str(doc.get("year") or doc.get("date") or "")
                years = extract_years_19c(raw_date)
                if not years:
                    continue
                spec = specificity_score(f"{title} {subj} {desc}")
                if spec == 0:
                    continue
                items.append({
                    "source": "David Rumsey (Archive.org)",
                    "tier": "A",
                    "title": title,
                    "author": str(doc.get("creator") or "")[:160],
                    "raw_date": raw_date[:80],
                    "years": years,
                    "page_url": f"https://archive.org/details/{ident}",
                    "image_url": "",  # resolved via archive.org/metadata/{ident}
                    "archive_id": ident,
                    "width": 0,
                    "height": 0,
                    "license": "CC BY-NC-SA 3.0 / Public Domain (David Rumsey)",
                    "description": f"{subj[:140]} {desc[:120]}".strip(),
                    "latvia_specific": spec >= 100,
                    "specificity": spec,
                })
            if len(docs) < 250:
                break
            time.sleep(0.5)
    print(f"[Rumsey@Archive] Indexed {len(items)} 1800-1900 maps", flush=True)
    return items


def harvest_ra_kaardid():
    """Search Estonian National Archives Map Database (ra.ee/kaardid) for Livonia/Courland/Riga 1800-1900."""
    print("[RA Kaardid] Querying ra.ee/kaardid ...", flush=True)
    items = []
    seen = set()
    # Check search URL structure on ra.ee/kaardid
    for term in ("Liivimaa", "Kuramaa", "Riia", "Livland", "Kurland"):
        params = {
            "r": "map/search",
            "MapSearch[title]": term,
            "MapSearch[date_from]": "1800",
            "MapSearch[date_to]": "1900",
        }
        url = "https://www.ra.ee/kaardid/index.php?" + urllib.parse.urlencode(params)
        try:
            page = fetch_bytes(url, timeout=20).decode("utf-8", "replace")
        except Exception as e:
            print(f"[RA Kaardid] {term} err: {e}", flush=True)
            continue
        # Extract map view links: index.php/et/map/view?id=...
        matches = re.findall(r'href="([^"]*map/view\?id=(\d+)[^"]*)"[^>]*>(.*?)</a>', page, re.S)
        print(f"[RA Kaardid] {term}: {len(matches)} links on p1", flush=True)
        for href, map_id, raw_title in matches[:40]:
            if map_id in seen:
                continue
            seen.add(map_id)
            title = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", raw_title))).strip()
            if not title or len(title) < 4:
                continue
            years = extract_years_19c(title)
            if not years:
                continue
            full_url = urllib.parse.urljoin("https://www.ra.ee/kaardid/", html.unescape(href))
            items.append({
                "source": "Estonian National Archives (ra.ee/kaardid)",
                "tier": "A",
                "title": title[:220],
                "author": "",
                "raw_date": str(years[0]),
                "years": years,
                "page_url": full_url,
                "image_url": "",
                "width": 0,
                "height": 0,
                "license": "Public Domain / National Archives of Estonia",
                "description": f"Matched term: {term}",
                "latvia_specific": True,
                "specificity": 100,
            })
        time.sleep(0.8)
    print(f"[RA Kaardid] Indexed {len(items)} dated 1800-1900 maps", flush=True)
    return items


def main():
    existing_path = CACHE / "all_1800_1900.json"
    existing = json.loads(existing_path.read_text(encoding="utf-8")) if existing_path.exists() else []
    # Keep existing non-duplicate entries and assign specificity
    by_url = {}
    for item in existing:
        # Filter out obvious US/non-Baltic false positives from earlier run
        tl = f"{item.get('title','')} {item.get('description','')}".lower()
        if any(bad in tl for bad in ("colchester", "new london", "new york", "asia", "krimas", "āzijas")):
            continue
        item["specificity"] = specificity_score(f"{item.get('title','')} {item.get('description','')}")
        if item["specificity"] == 0 and item.get("latvia_specific"):
            item["specificity"] = 100
        if item["source"] == "Internet Archive" and "/dr_" in item.get("page_url", ""):
            item["archive_id"] = item["page_url"].rsplit("/", 1)[-1]
        by_url[item["page_url"] or item["title"]] = item

    for new_item in harvest_rumsey_archive() + harvest_ra_kaardid():
        key = new_item["page_url"] or new_item["title"]
        if key not in by_url or new_item.get("archive_id"):
            by_url[key] = new_item

    all_items = list(by_url.values())
    existing_path.write_text(json.dumps(all_items, ensure_ascii=False, indent=2), encoding="utf-8")

    by_year = defaultdict(list)
    for item in all_items:
        exact = len(item["years"]) == 1
        spec = item.get("specificity", 45)
        for y in item["years"]:
            if 1800 <= y <= 1900:
                # Score heavily favors: Latvia/Livonia/Courland-specific + exact year + direct downloadable source
                dl_bonus = 0
                if item["source"] == "Wikimedia Commons" and max(item.get("width", 0), item.get("height", 0)) >= 1600:
                    dl_bonus = 50
                elif item["source"] == "David Rumsey (Archive.org)":
                    dl_bonus = 45
                elif item["source"] == "Internet Archive" and item.get("archive_id"):
                    dl_bonus = 40
                elif item["source"] == "LNB":
                    dl_bonus = 20  # needs kartes.lndb.lv / DOM lookup
                elif "ra.ee" in item["source"]:
                    dl_bonus = 35
                score = (100 if exact else 35) + spec + dl_bonus + (15 if max(item.get("width", 0), item.get("height", 0)) >= 2400 else 0)
                by_year[str(y)].append({**item, "_score": score, "_exact_year": exact})

    for y in by_year:
        by_year[y].sort(key=lambda x: (-x["_score"], -max(x.get("width", 0), x.get("height", 0))))

    ordered = {str(y): by_year.get(str(y), []) for y in range(1800, 1901)}
    (CACHE / "by_year_1800_1900.json").write_text(
        json.dumps(ordered, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    covered = [y for y in range(1800, 1901) if ordered[str(y)]]
    specific_cov = [y for y in range(1800, 1901) if any(i.get("specificity", 0) >= 100 for i in ordered[str(y)])]
    gaps = [y for y in range(1800, 1901) if not ordered[str(y)]]

    lines = [
        f"Total indexed 1800-1900 records: {len(all_items)}",
        f"Years with >=1 candidate (1800-1900):            {len(covered)} / 101",
        f"Years with >=1 Latvia/Baltic-specific candidate: {len(specific_cov)} / 101",
        f"Gap years (0 candidates):                        {len(gaps)} -> {gaps}",
        "",
        "Per-decade summary:",
    ]
    for start in range(1800, 1901, 10):
        end = min(start + 9, 1900)
        ys = list(range(start, end + 1))
        cov = sum(1 for y in ys if ordered[str(y)])
        sp = sum(1 for y in ys if any(i.get("specificity", 0) >= 100 for i in ordered[str(y)]))
        tot = sum(len(ordered[str(y)]) for y in ys)
        dg = [y for y in ys if not ordered[str(y)]]
        lines.append(f"  {start}-{end}: {cov}/{len(ys)} covered ({sp} Latvia-specific, {tot} total) | gaps: {dg}")

    report = "\n".join(lines)
    (CACHE / "coverage_1800_1900.txt").write_text(report, encoding="utf-8")
    print("\n" + report, flush=True)


if __name__ == "__main__":
    main()
