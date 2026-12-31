#!/usr/bin/env python3
"""Targeted gap-year searcher for a specific year (1800-1900).

Usage:
    python3 kartes/search_more.py 1805
    python3 kartes/search_more.py 1868 1869

Searches:
  1. Archive.org david-rumsey-map-collection for exact year covering Latvia/Baltic/Russia/Northern Europe/Europe
  2. Wikimedia Commons File search for exact year + Livland/Kurland/Riga/Baltic/Russia
"""
import json
import sys
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "LatviaMapResearch/1.0 (educational historical timeline; ebstats)"}


def fetch_json(url, timeout=25):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search_year(year):
    print(f"\n=== Year {year} ===")
    # 1. David Rumsey @ Archive.org: prioritized from specific -> regional -> European Russia / Northern Europe
    queries = [
        ("Rumsey-Specific", f'collection:david-rumsey-map-collection AND year:{year} AND (Livonia OR Courland OR Livland OR Kurland OR Riga OR Mitau OR Libau OR Baltic OR Ostsee OR Latvia)'),
        ("Rumsey-Russia/NorthEU", f'collection:david-rumsey-map-collection AND year:{year} AND (title:("Russia" OR "Russie" OR "Russland" OR "Northern Europe" OR "Europe" OR "Poland" OR "Sweden" OR "Prussia"))'),
    ]
    seen = set()
    for label, q in queries:
        url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode({
            "q": q,
            "fl[]": ["identifier", "title", "creator", "year", "subject"],
            "rows": 25,
            "output": "json",
        }, doseq=True)
        try:
            d = fetch_json(url)
            docs = d.get("response", {}).get("docs", [])
            hits = []
            for doc in docs:
                ident = doc["identifier"]
                if ident in seen:
                    continue
                tl = f"{doc.get('title','')} {doc.get('subject','')}".lower()
                if any(b in tl for b in ("asia", "siberia", "alaska", "united states", "new york", "ohio", "connecticut", "south", "africa", "america", "india", "china", "central europe only", "italy", "spain", "france only", "british isles")):
                    continue
                seen.add(ident)
                hits.append(doc)
            print(f"[{label}] {len(hits)} filtered hits:")
            for doc in hits[:12]:
                print(f"  - {doc.get('year')} | {str(doc.get('title'))[:95]} | {str(doc.get('creator',''))[:40]} | https://archive.org/details/{doc['identifier']}")
        except Exception as e:
            print(f"[{label}] err: {e}")
        time.sleep(0.5)

    # 2. Wikimedia Commons exact-year search
    for term in (
        f"Livland OR Kurland OR Livonia OR Courland OR Riga {year}",
        f"map OR karte Russia OR Baltic OR Ostsee {year}",
    ):
        params = {
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {term}",
            "gsrnamespace": 6,
            "gsrlimit": 12,
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "format": "json",
        }
        try:
            d = fetch_json("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params))
            pages = (d.get("query", {}).get("pages") or {}).values()
            good = []
            for p in pages:
                info = (p.get("imageinfo") or [{}])[0]
                w, h = info.get("width", 0) or 0, info.get("height", 0) or 0
                if max(w, h) >= 1200:
                    good.append((max(w, h), w, h, p["title"], info.get("url", ""), info.get("descriptionurl", "")))
            good.sort(reverse=True)
            if good:
                print(f"[Commons '{term[:40]}'] {len(good)} hits:")
                for _, w, h, title, img_url, page_url in good[:6]:
                    print(f"  - {w}x{h} | {title} | {img_url} | {page_url}")
        except Exception as e:
            print(f"[Commons] err: {e}")
        time.sleep(1.0)


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        search_year(int(arg))
