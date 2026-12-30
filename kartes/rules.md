# Skill & Rules: Finding and Scraping Maps of Latvia (`1800–2026`)

Goal: systematically discover, verify, and scrape high-resolution historical and modern maps of Latvia covering **1800–2026** for the `ebstats` timeline project (alongside [`../ainavas/rules.md`](../ainavas/rules.md), [`../cilvēki/rules.md`](../cilvēki/rules.md), and [`../laika linija/NOTEIKUMI.md`](../laika%20linija/NOTEIKUMI.md)).

If the user has not specified the target **time period/year**, **geographic scope** (all of Latvia, historical region, or specific city), or **map category** (general, topographic, city plan, thematic), ask before starting a large batch.

---

## 1. Time Structure & Map Categories (`1800–2026`)

When building a chronological collection across `1800–2026`, follow the same **5-year period** grid used in `ainavas/` and `cilvēki/` (`1800-1804`, `1805-1809`, …, `2025-2029` — 46 periods total). If the user requests a single year or specific region/topic instead, organize by that request while keeping the same metadata and verification rules.

| Category | Filename prefix | What belongs here |
| :--- | :--- | :--- |
| **Whole Latvia / Baltic provinces** | `latvija-<n>` | General political, physical, or administrative maps showing all (or most) of Latvia's territory |
| **Region / Topographic sheet** | `regions-<n>` | Maps of Kurzeme, Vidzeme, Zemgale, Latgale, Sēlija, or military/civil topographic survey sheets (e.g., 1-verst, 1:75k, 1:25k, 1:50k) |
| **City / Town plan** | `pilseta-<n>` | Street plans, fortress/harbor plans, cadastral plans of Rīga, Jelgava, Liepāja, Daugavpils, Ventspils, Cēsis, Kuldīga, Valmiera, Rēzekne, etc. |
| **Thematic map** | `tematiska-<n>` | Railways, postal/road networks, borders, military frontlines, ethnographic/language, economic, electoral, or administrative reform maps |

### Dating Rules (Avoid Common Map Pitfalls)
- **Publication year vs. depicted year:** A 1935 atlas map showing "Livonia in 1600" is a **1935** cartographic artifact. Always record both `Publication year` and `Survey / Depicted year`. Never file a modern retrospective map under an earlier period.
- **Survey year vs. reprint year:** Military topographic sheets (Tsarist 1-verst/3-verst, Wehrmacht reprints, Soviet General Staff) were often surveyed decades before printing. Check the sheet margin for survey (`съемка`, `uzmērīts`, `Stand`) and print/edition dates and record both.
- **Approximate dates:** Mark uncertain dates as approximate (`ap 1840`, `1920s`). If a date range spans outside the target 5-year period, do not silently assign it without noting the range.

---

## 2. Historical Cartographic Eras & Multilingual Search Lexicon

Searching only for `"Latvia"` misses almost everything before 1918. Always translate queries into the administrative languages and historical toponyms of the target era:

| Era | Historical Territory & Key Map Series | Required Search Terms (LV / DE / RU / EN / PL / LA) |
| :--- | :--- | :--- |
| **1800–1859**<br>*Imperial Governorates & Early Lithography* | Split across Courland, Livonia, and Vitebsk (Latgale) Governorates. Key works: Mellin (*Atlas von Liefland*), Rücker (*Specialcharte von Livland*, 1839), Neumann (*Charte von Kurland*), Schubert 10-verst / 3-verst surveys, early town plans. | `Kurzeme`, `Vidzeme`, `Latgale`, `Kurland`, `Livland`, `Ostseeprovinzen`, `Polnisch-Livland`, `Inflanty Polskie`, `Courland`, `Livonia`, `Курляндская губерния`, `Лифляндская губерния`, `Витебская губерния`, `Riga`, `Mitau`, `Libau`, `Dünaburg`, `Wenden`, `Goldingen`, `Windau`, `Митава`, `Либава`, `Динабург` |
| **1860–1914**<br>*Railways, Verst Surveys & First Latvian Maps* | Russian 3-verst (1:126,000) & 1-verst (1:42,000) military topo surveys, Strelbitsky 10-verst, railway & postal maps, Baltic-German school/tourist maps, ethnographic maps, **Matīss Siliņš** (first Latvian-language maps, 1889–1914). | Add: `Военно-топографическая карта`, `верстовка`, `железнодорожная карта`, `Baltija`, `Baltijas guberņas`, `Matīss Siliņš`, `Dvinsk`, `Двинск`, `Режица`, `Люцин`, `Baedeker Riga` |
| **1915–1919**<br>*WWI, Ober Ost & Independence War* | German *Karte des westlichen Russlands* (1:100,000, K.d.w.R.), *Übersichtskarte von Mitteleuropa* (1:300,000), frontline/trench maps, Allied boundary & ethnographic maps, first Republic of Latvia border maps. | Add: `Karte des westlichen Russlands`, `Ober Ost`, `Lettland`, `Lettonie`, `Latvija 1918`, `Latvija 1919`, `Brīvības cīņas`, `frontes karte` |
| **1920–1940**<br>*First Republic Golden Age* | Latvian Army Topographic Service (*Armijas štāba Ģeodēzijas-topogrāfijas daļa*) **1:75,000** & **1:25,000** topo series, 1:200,000 road maps, **Pēteris Mantnieks** (*Mantnieka Kartogrāfiskais institūts*), parish (*pagastu*) & cadastral maps, Skujenieks statistical atlas, interwar city plans. | `Latvijas karte`, `Latvijas topogrāfiskā karte`, `1:75000`, `1:25000`, `Mantnieks`, `Latvijas ceļu karte`, `Rīgas pilsētas plāns`, `pagastu karte`, `apriņķi`, `Latvia 1920..1940` |
| **1940–1945**<br>*WWII Occupation & Military Maps* | RKKA (Red Army) 1:100,000 / 1:50,000 sheets, Wehrmacht *Osteuropa* / *Generalbezirk Lettland* / *Ostland* maps, Courland Pocket (*Kurzemes katls*) operational maps. | `Generalbezirk Lettland`, `Ostland`, `Kurland 1944`, `Kurland 1945`, `РККА Латвия`, `Латвийская ССР 1940`, `Heereskarte Lettland` |
| **1945–1990**<br>*Latvian SSR, Soviet GenStaff & Exile/Cold War* | Soviet *GUGK* (*ГУГК*) administrative/tourist/road maps, Soviet General Staff (*Генштаб*) 1:100k / 1:50k sheets, US Army Map Service (**AMS Series N501 / M501**, 1:250,000 — US public domain), CIA maps, diaspora maps (Mantnieks Brussels/USA). | `Latvijas PSR`, `Латвийская ССР`, `ГУГК`, `Генштаб`, `AMS N501 Latvia`, `Baltic States map`, `Rīga tūrisma shēma`, `rajoni` |
| **1991–2026**<br>*Restored Republic & Open Geospatial Era* | **LĢIA** open topographic maps (1:10k, 1:50k), orthophoto cycles (1994–2026), LiDAR elevation/hillshade, 2009 & 2021 administrative reform (*novadi*) maps, GeoLatvija, Wikimedia/OSM thematic maps. | `Latvijas novadi`, `administratīvais iedalījums`, `LĢIA`, `ortofoto`, `topogrāfiskā karte`, `Latvia administrative map`, `geolatvija`, `data.gov.lv` |

---

## 3. Whitelisted Sources (Search in Priority Order)

Always start with **Tier A**, then **Tier B**. Use **Tier C** only to identify a map's title, cartographer, or year — then locate an archival scan in Tier A/B.

### Tier A — Primary Archives, National Libraries & Official Open Data

| Source | Coverage | Best Scraping / Acquisition Method | Notes & Rights |
| :--- | :--- | :--- | :--- |
| **LNB Open Data Index + DOM + Map Browser**<br>[`data.gov.lv` LNB Maps CSV](https://data.gov.lv/dati/dataset/e03bd1b7-22b2-45c8-868c-be9579e7279b/resource/ae86e8ed-e17a-467d-a555-5ef0ff83e86c/download/lnb_kartes.csv)<br>[`kartes.lndb.lv`](https://kartes.lndb.lv/) / [`dom.lndb.lv`](https://dom.lndb.lv/) | **6,000+ maps of Latvia** (16th c.–present); best single source for 1800–1990 Latvian maps & city plans | Download `lnb_kartes.csv` once into `kartes/cache/`, filter locally in Python by year/region, then fetch `dom.lndb.lv/data/obj/{ID}` metadata/files or open in `kartes.lndb.lv` | Some post-1940 maps are restricted to LNB reading-room IPs; check access status before downloading |
| **Wikimedia Commons**<br>[`Category:Old maps of Latvia`](https://commons.wikimedia.org/wiki/Category:Old_maps_of_Latvia)<br>[`Category:Maps of Latvia`](https://commons.wikimedia.org/wiki/Category:Maps_of_Latvia) | Broad 1800–2026 coverage (historical scans + modern SVG/PNG administrative & thematic maps) | **MediaWiki API** (`commons.wikimedia.org/w/api.php`) with `prop=imageinfo` to filter by pixel dimensions & license before downloading originals | Check source attribution on file page; verify uploader didn't misdate the map |
| **Library of Congress (Maps)**<br>[`loc.gov/maps/`](https://www.loc.gov/maps/) | 1800–1995: Baltic governorates, WWI/WWII, US AMS 1:250k, CIA maps, Riga plans | **Native JSON API**: `https://www.loc.gov/maps/?q=Latvia&fo=json` (also query `Livonia`, `Courland`, `Riga`). Download full JPEG/JP2/TIFF or IIIF image from `resources` | Most pre-1929 and US government maps are Public Domain; use `/maps/` endpoint (not generic `/search/`) |
| **LĢIA & GeoLatvija & data.gov.lv**<br>[`kartes.lgia.gov.lv`](https://kartes.lgia.gov.lv/)<br>[`geolatvija.lv`](https://geolatvija.lv/)<br>[`data.gov.lv`](https://data.gov.lv/) | **1994–2026** official topographic maps (1:10k–1:50k), multi-cycle orthophotos, LiDAR relief, toponyms, boundaries | **OGC WMS / WMTS** (`http://services.lgia.gov.lv/arcfree/services/` & GeoLatvija WMS URLs) or direct open-data downloads on `data.gov.lv` | Typically **CC BY 4.0** (attribution to LĢIA required); native CRS is **EPSG:3059 (LKS-92 TM)** |
| **Estonian National Archives (`ra.ee/kaardid`) & DIGAR (`digar.ee`)**<br>[`ra.ee/kaardid`](https://www.ra.ee/kaardid/)<br>[`digar.ee`](https://www.digar.ee/) | **1800–1940** Livonia (*Vidzeme*), manor/estate plans, 19th-c. Baltic atlases, border maps | Search by German/Estonian/Latvian toponyms (`Liivimaa`, `Livland`, `Kurland`, `Riia`, `Valga`); use built-in high-res Download link on item page | Essential for northern/central Latvia (Vidzeme) before 1918 |
| **David Rumsey Map Collection**<br>[`davidrumsey.com`](https://www.davidrumsey.com/) | **1800–1950** very high-res scans of Courland, Livonia, Russian Empire, Skujenieks historical maps | **IIIF Image API** (`info.json` → `full/max/0/default.jpg` or tile stitch) or built-in export button | Mostly CC BY-NC-SA 3.0 / Public Domain; ultra-crisp archival scans |
| **Europeana**<br>[`europeana.eu`](https://www.europeana.eu/) | Aggregated European libraries & archives (LNB, Polish, German, Swedish, Dutch, Estonian) | Web search or REST API filtered by `TYPE=IMAGE` + `what:map` + year range; always follow link back to primary provider for full resolution | Explicit rights URI per item |
| **Polona (`polona.pl`) & Gallica (`gallica.bnf.fr`)**<br>[`polona.pl`](https://polona.pl/) / [`gallica.bnf.fr`](https://gallica.bnf.fr/) | **1800–1945**: Latgale (*Inflanty Polskie*), Courland, interwar Polish-Latvian border, 19th-c. French atlases | **IIIF Image API** (both Polona and Gallica support IIIF manifests & direct high-res image URLs) | Rich Public Domain holdings |
| **Internet Archive**<br>[`archive.org`](https://archive.org/) | Scanned 19th/20th-c. atlases, Baedeker city plans (Riga, Mitau, Libau), military map sets | **JSON Search & Metadata APIs** (`archive.org/advancedsearch.php`, `archive.org/metadata/{id}`) → download JP2/PDF/page images | Verify publication year on the title page |
| **periodika.lv**<br>[`periodika.lv`](https://periodika.lv/) | **1822–2026** maps published in Latvian newspapers & magazines (war fronts, railways, election maps) | Search with `karte`, `plāns`, `shēma` + year filter; download full page image (typically ~1600–2950 px) | Great fallback for rare interwar/19th-c. thematic maps |

### Tier B — Georeferenced Tile Viewers & Specialized Map Archives

| Source | Coverage | Scraping / Use Policy |
| :--- | :--- | :--- |
| **`vesture.dodies.lv`** | Georeferenced tiles: 1908 Tsarist 1-verst, 1914–1919 K.d.w.R., 1920–1940 Latvian Army 1:25k & 1:75k, Soviet topo, historical Riga plans | Best for comparing a specific town/parish across eras or generating localized georeferenced crops. Respect rate limits; for full archival sheets with margins/legends, prefer LNB or Mapster. |
| **Mapster** ([`igrek.amzp.pl`](http://igrek.amzp.pl/)) | Pre-1945 topographic sheets covering Latvia (K.d.w.R. 1:100k, Latvian Army, RKKA, Wehrmacht, WIG) | Direct high-res JPEG/DJVU sheet downloads organized by series & index grid. |
| **OldMapsOnline** ([`oldmapsonline.org`](https://www.oldmapsonline.org/)) | Bounding-box + year search index across dozens of world libraries | Use as a **discovery index** to draw Latvia's bbox + year range, then scrape from the primary library it links to. |
| **NMKK** ([`nmkk.lv`](https://www.nmkk.lv/)) & **LNA** ([`arhivi.gov.lv`](https://www.arhivi.gov.lv/)) | Museum & State Historical Archive catalog records | Metadata & inventory numbers (online previews are usually small thumbnails; cross-check LNB/Commons or note archive call number). |

### Tier C (Leads Only) & Do Not Use
- **Tier C (leads only — never save images from here):** Antique map dealer sites (Ruderman, Altea, eBay, AbeBooks), watermarked stock sites, low-res blogs, Zudusī Latvija watermarked previews. Use only to discover a map title/author/year.
- **Do Not Use:** AI-generated or AI-upscaled maps, Pinterest/social-media reuploads without provenance, proprietary/paid map tiles scraped against Terms of Service (e.g., paid `Jāņa sēta` layers, Google Maps imagery).

---

## 4. Scraping Etiquette & Hard Boundaries

Follow these rules on **every** automated request:

1. **Check `robots.txt` first** before running a script against any new domain; honor `Disallow` rules and `Crawl-delay`.
2. **Use an honest `User-Agent`**, e.g. `LatviaMapResearch/1.0 (educational historical timeline)`.
3. **Throttle every loop:**
   - API / metadata queries: `0.5–1.5 s` pause between pages.
   - Large full-res images or map tiles: `1–3 s` pause; **never exceed 2–3 concurrent requests** to one host; cap at **200 requests per host per run**.
   - On HTTP `429` or `503`: obey `Retry-After` (or exponential backoff once). Never hammer a failing server.
4. **Never bypass access controls:** If a host blocks automated requests, returns `403`, demands login, or shows a CAPTCHA / anti-bot challenge, retry **at most once**, then stop and either switch to another whitelisted source or ask the user to download it manually in a browser.
5. **Time budget (per 5-year period):** Target **≤ 10 minutes** of active searching per period and **≤ 2 minutes** per stuck candidate. Save each verified map immediately rather than batching until the end.

---

## 5. Technical Scraping Playbook

Choose the cleanest acquisition method supported by the source — **always prefer Method 1 → 2 → 3 → 4** in that order. Never take lossy browser screenshots when an original file, IIIF endpoint, or WMS/tile service exists.

### Method 1 — Bulk Metadata Filtering & Direct APIs (Zero-Noise Discovery)

#### A. LNB Cartographic Open Data Index (`lnb_kartes.csv`)
Download the official CSV once into `kartes/cache/lnb_kartes.csv` and query it offline in Python to find every digitized LNB map for a target year range without scraping HTML pages:

```python
import csv, re, urllib.request
from pathlib import Path

cache = Path("kartes/cache/lnb_kartes.csv")
cache.parent.mkdir(parents=True, exist_ok=True)
if not cache.exists():
    url = "https://data.gov.lv/dati/dataset/e03bd1b7-22b2-45c8-868c-be9579e7279b/resource/ae86e8ed-e17a-467d-a555-5ef0ff83e86c/download/lnb_kartes.csv"
    req = urllib.request.Request(url, headers={"User-Agent": "LatviaMapResearch/1.0"})
    cache.write_bytes(urllib.request.urlopen(req, timeout=30).read())

year_from, year_to = 1920, 1924
with cache.open(encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        blob = " ".join(row.values())
        years = [int(y) for y in re.findall(r"(?<!\d)(18\d\d|19\d\d|20[0-2]\d)(?!\d)", blob)]
        if any(year_from <= y <= year_to for y in years):
            print(row)
```

#### B. Wikimedia Commons API (Pre-Filter by Resolution & License)
Query Commons JSON API so you only download maps meeting the pixel threshold (`≥ 1600 px`):

```python
import json, urllib.parse, urllib.request

def search_commons_maps(query, min_px=1600, limit=25):
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
        "gsrnamespace": 6,  # File: namespace
        "gsrlimit": limit,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "format": "json",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "LatviaMapResearch/1.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=20).read())
    results = []
    for page in (data.get("query", {}).get("pages") or {}).values():
        info = (page.get("imageinfo") or [{}])[0]
        w, h = info.get("width", 0), info.get("height", 0)
        if max(w, h) >= min_px:
            meta = info.get("extmetadata") or {}
            results.append({
                "title": page["title"],
                "size": f"{w}x{h}",
                "url": info.get("url"),
                "page_url": info.get("descriptionurl"),
                "license": (meta.get("LicenseShortName") or {}).get("value", "unknown"),
                "date": (meta.get("DateTimeOriginal") or {}).get("value", ""),
            })
    return results
```

#### C. Library of Congress Maps JSON API
Use the `/maps/` format endpoint (`fo=json`) with historical terms (`Latvia`, `Livonia`, `Courland`, `Riga`, `Mitau`, `Libau`):

```python
import json, urllib.parse, urllib.request

def search_loc_maps(query, date_range=None):
    # date_range example: "1800/1899" or "1920/1939"
    params = {"q": query, "fo": "json", "c": 40}
    if date_range:
        params["dates"] = date_range
    url = "https://www.loc.gov/maps/?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "LatviaMapResearch/1.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=20).read())
    for item in data.get("results", []):
        print(item.get("date"), "|", item.get("title"), "|", item.get("url"))
```

Inspect an individual item's JSON by appending `?fo=json` to `item["url"]`, then pick the largest image URL in `resources[*].files` (preferring full JPEG/TIFF or IIIF service URL).

---

### Method 2 — IIIF Image API Extraction (Rumsey, LoC, Gallica, Polona, Europeana Partners)

Many high-resolution map archives serve scans via **IIIF Image API** (`.../info.json`):

1. Find the `info.json` URL from the IIIF manifest or item page metadata.
2. Read `width`, `height`, and `@context` (v2 vs. v3) from `info.json`.
3. Request a single full-resolution JPEG directly:
   - **IIIF v3:** `{base_url}/full/max/0/default.jpg`
   - **IIIF v2:** `{base_url}/full/full/0/default.jpg`
   - **Safe capped size** (if the server rejects huge unbounded `max` requests): `{base_url}/full/!4000,4000/0/default.jpg`
4. **If the server only permits tiled downloads:** Read `tiles[0].width` (e.g., `512` or `1024`) and iterate regions `{x},{y},{w},{h}/full/0/default.jpg` with a `0.5–1 s` pause between tiles, then stitch cleanly in Python (`PIL.Image.paste`) into a single lossless image.

---

### Method 3 — OGC WMS / WMTS & XYZ Tile Stitching (Modern LĢIA & Georeferenced Layers)

Use this for `1991–2026` official Latvian maps (`services.lgia.gov.lv`, `geolatvija.lv`) or georeferenced historical tile layers.

#### Latvia Bounding Boxes & Projections
- **Official National CRS — `EPSG:3059` (LKS-92 / Latvia TM):**
  - Full Latvia bbox: `minX=310000, minY=170000, maxX=765000, maxY=445000`
  - Rīga bbox: `minX=495000, minY=300000, maxX=525000, maxY=325000`
- **Geographic CRS — `EPSG:4326` (WGS84 lon/lat):**
  - Full Latvia bbox: `lon 20.90–28.25, lat 55.65–58.10`
- **Web Mercator — `EPSG:3857`:** standard for XYZ / WMTS slippy tiles.

#### A. OGC WMS (`GetCapabilities` → `GetMap`)
1. Always inspect available layers and supported CRS first:
   `{WMS_BASE_URL}?SERVICE=WMS&REQUEST=GetCapabilities`
2. Fetch a crisp raster map directly with `GetMap` (respect server max pixel limits, typically `2048–4096 px`):

```python
import urllib.parse, urllib.request

def fetch_wms_map(base_url, layers, bbox_3059, width=3200, height=1934, out_path="map.png"):
    params = {
        "SERVICE": "WMS",
        "VERSION": "1.3.0",
        "REQUEST": "GetMap",
        "LAYERS": layers,
        "STYLES": "",
        "CRS": "EPSG:3059",
        "BBOX": ",".join(map(str, bbox_3059)),  # Note: verify axis order in GetCapabilities!
        "WIDTH": width,
        "HEIGHT": height,
        "FORMAT": "image/png",
    }
    url = base_url + ("&" if "?" in base_url else "?") + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "LatviaMapResearch/1.0"})
    data = urllib.request.urlopen(req, timeout=30).read()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"Server returned non-PNG: {data[:200]!r}"
    with open(out_path, "wb") as f:
        f.write(data)
```

> **WMS 1.3.0 axis-order warning:** `EPSG:4326` uses `minLat,minLon,maxLat,maxLon` in WMS 1.3.0 (reversed vs. WMS 1.1.1), and some `EPSG:3059` services expect `Northing,Easting` (`Y,X`) while others expect `Easting,Northing` (`X,Y`). Always check the `<BoundingBox>` element in `GetCapabilities` before requesting.

#### B. XYZ / WMTS Tile Stitching (When No Single-Image Export Exists)
- Choose zoom level `z` carefully so tile count stays modest (`≤ 150` tiles per map):
  - Whole Latvia: `z = 8` or `z = 9` (~15–60 tiles).
  - Single region / parish: `z = 11`–`12`.
  - City plan (Rīga, Jelgava, Liepāja): `z = 13`–`14`.
- Convert `(lon, lat)` corners to Web Mercator `(x, y)` tile indices, fetch tiles sequentially with `time.sleep(0.5)`, check HTTP 200 + valid image magic bytes, stitch with `Pillow`, and optionally write a `.jgw`/`.pgw` world file to retain georeferencing.

---

### Method 4 — Browser-Assisted Extraction (JS-Rendered Archives)
When a legitimate archive (`kartes.lndb.lv`, `ra.ee/kaardid`, `digar.ee`) renders maps inside a dynamic web viewer:
1. Open the item page in the browser and look first for a built-in **Download / Export / PDF / High-Res** control.
2. Check the item's underlying DOM/metadata record (e.g., `dom.lndb.lv/data/obj/{ID}.xml`) for direct file references.
3. Only if no direct export exists, inspect the browser's Network panel to identify the tile/IIIF manifest endpoint, and adhere to Section 4 rate limits.

---

## 6. Quality, Integrity & Visual Verification Gates

Maps rely on tiny text (place names, boundaries, scale bars, legends), so resolution standards are **stricter** than for paintings or portraits:

| Longest side | Verdict |
| :--- | :--- |
| **≥ 2400 px** | **Preferred** (sharp, legible toponyms and legends) |
| **1600–2399 px** | **Acceptable** (save if place names are legible) |
| **1200–1599 px** | **Low-resolution fallback** — save only if no better scan exists; note `"low-resolution fallback"` and where you searched |
| **< 1200 px** | **Reject** (do not save; log under `Excluded candidates` in `saraksts.md`) |

### Mandatory Checks Before Accepting Any Map
1. **File validity:** Confirm the downloaded file is a real image (not an HTML error page or truncated stream) and that its extension matches its true MIME/format:
   ```bash
   python3 -c '
   import sys
   from PIL import Image
   im = Image.open(sys.argv[1])
   im.verify()
   im = Image.open(sys.argv[1])
   print(sys.argv[1], im.format, im.size, im.mode)
   ' kartes/<period>/<filename>
   ```
2. **Visual inspection:** Always view the saved image with `read_file` to verify:
   - Latvia (or the requested city/region) is clearly shown and legible, not an unreadable postage stamp on a world/Europe map.
   - No watermarks, UI overlays, browser chrome, or harsh JPEG blocking.
   - No artificial upscaling, stretching, or wrong rotation.
   - **Margins preserved:** Keep the original title cartouche, legend, scale bar, and imprint intact — never crop away historical map margins.
3. **Deduplication:** Check existing `kartes/*/saraksts.md` files so the same map edition is never saved twice across different periods.

---

## 7. Storage Layout & `saraksts.md` Template

```text
kartes/
  rules.md
  cache/                     # local open-data indexes (e.g., lnb_kartes.csv)
  1800-1804/
    saraksts.md
    latvija-1.jpg
    regions-1.jpg
    pilseta-1.jpg
    tematiska-1.jpg
  1805-1809/
    ...
  2025-2029/
    ...
```

### `saraksts.md` Template

```markdown
# Kartes: 1920–1924

**Historical cartographic context:** <1–2 sentences on borders/mapping agencies in this period>
**Summary:** <total maps saved; breakdown by category; any low-res fallbacks or gaps>

## Maps

### latvija-1.jpg — <Original map title> (<Latvian/English gloss if foreign>)
- Cartographer / Publisher: <name or "unknown">
- Publication year: <exact year or approximate range>
- Survey / Depicted year: <year if different from publication year, else "same">
- Category: <latvija | regions | pilseta | tematiska>
- Area covered: <e.g. All of Latvia / Vidzeme / Rīga>
- Scale: <e.g. 1:75 000 or "not stated">
- Language(s): <e.g. Latvian / German / Russian>
- Resolution: <width × height px; note if < 1600 px>
- Georeferenced: <no | yes (CRS, e.g. EPSG:3059 / world file)>
- Source: <archive/collection, call or inventory number, direct clickable URL>
- Rights / License: <Public Domain | CC BY 4.0 | In Copyright (educational archive) | unknown>
- Status: <verified | found, unverified>

## Excluded / Unresolved Candidates
- <Title, year, URL, and why excluded (e.g. <1200 px, blocked, duplicate, wrong era)>
```

### Copyright & Attribution Policy
Consistent with [`../ainavas/rules.md`](../ainavas/rules.md) and [`../cilvēki/rules.md`](../cilvēki/rules.md), this collection is for **educational research**, so active copyright alone does not forbid archiving a map locally — **however**, always record the exact license/copyright status for every entry:
- Latvia's standard copyright term is **70 years after the author's death** (or 70 years after publication for anonymous/corporate cartographic works).
- **LĢIA / `data.gov.lv`** maps generally require **CC BY 4.0** attribution (`© Latvijas Ģeotelpiskās informācijas aģentūra`).
- **US government maps (AMS / CIA)** and most pre-1925 archival maps are **Public Domain**.
- Never strip watermarks or claim an In-Copyright map is Public Domain.

---

## 8. Step-by-Step Execution Workflow

1. **Clarify scope:** Confirm target years/periods within `1800–2026`, target regions/cities, and how many maps per period are requested.
2. **Build era queries:** Pick the matching row(s) from Section 2 and prepare multilingual search strings (Latvian + German/Russian/English/Polish/Latin as appropriate).
3. **Run Tier A discovery first:**
   - Filter local `kartes/cache/lnb_kartes.csv` for LNB holdings.
   - Query Wikimedia Commons API and Library of Congress JSON API.
   - Check `ra.ee/kaardid`, David Rumsey, Europeana, Polona/Gallica, Internet Archive, `periodika.lv`, or (for `1991–2026`) LĢIA / `data.gov.lv` / GeoLatvija.
4. **Verify before downloading:** Check publication date vs. depicted date, geographic coverage, and pixel dimensions from metadata.
5. **Scrape cleanly:** Download the highest-resolution original via direct URL, IIIF, WMS `GetMap`, or throttled tile stitch (Section 5), strictly observing Section 4 etiquette.
6. **Inspect & save immediately:** Validate image integrity with Pillow, visually inspect legibility with `read_file`, save under `kartes/<period>/`, and write the full entry to `saraksts.md` before moving to the next map.
7. **Report honestly:** If a period or category cannot be filled within the time budget, mark it `"nav atrasts"` (not found) with a short note listing which archives were checked, rather than substituting the wrong era or a low-quality screenshot.

---

## 9. Final Verification Checklist

- [ ] Target period(s) fall within `1800–2026`, and every map's **publication year** (not merely depicted historical era) matches its assigned folder.
- [ ] Multilingual historical search terms (Section 2) were used for pre-1918 and occupation-era periods.
- [ ] Every map comes from a Tier A or Tier B whitelisted source; zero Tier C / watermarked / AI-generated / ToS-violating tiles.
- [ ] `robots.txt`, rate limits, and anti-bot/CAPTCHA boundaries were respected.
- [ ] Every saved image opens cleanly, matches its file extension, is `≥ 1600 px` (or explicitly flagged as a `1200–1599 px` fallback), and passed visual inspection with `read_file`.
- [ ] Original map margins, title cartouche, scale bar, and legend are preserved where available.
- [ ] `saraksts.md` is complete with exact source URLs, scale, publication vs. survey/depicted year, resolution, and license/rights status.
- [ ] No duplicate maps across periods; any remaining gaps are honestly logged with searched sources.
