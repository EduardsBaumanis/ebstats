# Full Quality Audit of *Laika līnija* (`1817–2026`)

**Audit Date:** December 21, 2026  
**Scope:** All **210 year files** (`1817.html`–`2026.html` = **630 artifacts + 630 testimonies = 1,260 cards**) and all **201 local image files** in `atteli/`  
**Evaluation Framework:** 40 criteria across 7 dimensions + Hard Disqualifiers + 5-Tier Card Quality Rubric (`quality_criteria.md`, [NOTEIKUMI.md](NOTEIKUMI.md), [gadi.py](gadi.py), and `../linija.html`)

---

## 1. Executive Summary & Global Scorecard

All **210 HTML files** pass basic structural loading in [gadi.py](gadi.py): every year `1817–2026` exists, parses valid `cardData` JSON with `3` artifacts and `3` testimonies, includes the back-link `../linija.html?year=YYYY`, places `.source` above `.content`, and synchronizes `.conf` classes between HTML and `cardData`. However, **99.8% of cards (`1,257 / 1,260`) claim `"conf": "verified"`** (only `1821 L1`, `1824 L3`, and `1890 A2` use `"unverified"`; `0` use `"none"`), masking dramatic quality disparities across four distinct authoring regimes.

### 1.1 Global 5-Tier Quality Distribution (`1,260` Cards)

| Score | Tier | All Cards (`1,260`) | Share | Artifacts (`630`) | Testimonies (`630`) | Defining Profile in Corpus |
|---:|---|---:|---:|---:|---:|---|
| **5** | **Exemplary** | **162** | 12.9% | 114 | 48 | Contemporary `Y` local archival visual (`16:10`-safe, crisp) or primary text with verbatim voice / purchasing-power grounding |
| **4** | **Strong** | **148** | 11.7% | 84 | 64 | Verified contemporary `Y` primary visual or press/law/stat document with minor framing, length, or single-domain trade-offs |
| **3** | **Acceptable** | **396** | 31.4% | 308 | 88 | Authentic surviving `Y` building in modern photo or solid academic/encyclopedic synthesis (`enciklopedija.lv`, `ADB`, multi-year wage template) |
| **2** | **Weak** | **415** | 32.9% | 75 | 340 | Wikipedia-only summary, `Ai == Li` duplicate source, modern memorial/foreign substitute, `<360px` thumbnail, fragile hotlink, or AV synopsis |
| **1** | **Defective** | **139** | 11.0% | 49 | 90 | Hard Disqualifier: Fraktur misreading, visual anachronism, missing `<img>`/HTML mismatch, photo-as-testimony, dead/bare URL, or leaked prompt text |
| — | **Mean Score** | **2.82 / 5.00** | **100%** | **3.21** | **2.43** | Artifacts outperform testimonies due to heavy Wikipedia reliance (`340` Tier-2 testimonies) and `30` photo/poster non-testimonies |

### 1.2 Performance Across the Four Authoring Batches

Close inspection reveals that the 210 timeline files were produced in **four distinct methodological regimes**, explaining abrupt year-to-year quality jumps (e.g., [1980.html](1980.html) at **4.50** vs. [1981.html](1981.html) at **2.17**; [2017.html](2017.html) at **3.83** vs. [2018.html](2018.html) at **3.00** vs. [2019.html](2019.html) at **4.50** vs. [2020.html](2020.html) at **1.67**):

| Authoring Batch / Regime | Years Covered | Pages | Cards | Mean Score | Core Strengths & Characteristic Failure Modes |
|---|---|---:|---:|---:|---|
| **A. LNB / Local Archival Primary Batch** | `1856, 1858–1860, 1870, 1876–1879, 1960–1980, 1990–2000, 2004, 2006, 2009–2017, 2019` | **53** | 318 | **3.92** | **Project gold standard.** Local images in `atteli/`, deep links to `dom.lndb.lv` PDFs (`#page=N`), `likumi.lv`, `saeima.lv`, `vestnesis.lv`, `lsm.lv`, strict entailment. *Localized defects:* `1961–1979` & `1992–1994` frequently use **photo/poster descriptions as testimonies**; `1998–2009` has tiny `<350px` `vestnesis.lv` thumbnails; `2000` is 100% *Latvijas Vēstnesis* monoculture. |
| **B. Early Scholarly / Archival Hybrid** | `1817–1830, 1851–1855, 1857, 1875, 1890` | **22** | 132 | **2.78** | Strong regional/estate nuance (Kurzeme vs. Vidzeme vs. Latgale), explicit `.scope-note`/`.caveat`, mixes `ADB`, `Tartu DSpace`, `LVVA` quotes (`1820 L1`), and Brotze/portrait visuals. *Defects:* `10` fragile `openvirtualworlds.org` Omeka hotlinks, untranslated English in `1851 L2`/`1854 L3`, anachronisms in `1825 A1` & `1875 A1`. |
| **C. Experimental Newspaper-Scan Batch** | `1861–1869, 1871–1874` | **13** | 78 | **2.15** | Uses genuine 1860s–1870s *Periodika* / `dom.lndb.lv` primary scans, **but** suffers severe execution defects: **Fraktur misreading** (`1868 A2/L2`), **4 artifacts missing `<img>` in HTML** (`1866 A1–A2, 1867 A1–A2`), HTML/JSON contradiction (`1866 A1`), duplicate image URL (`1867 A1==A2`), cover-only/empty testimonies (`1863, 1865, 1867`), `Ai == Li` duplication (`1862–1864, 1871–1874`), walls of unillustrated Fraktur text, and 2.4 MB uncompressed scans. |
| **D. Wikipedia / Secondary Synthesis Batch** | `1831–1850, 1880–1889, 1891–1959, 1981–1989, 2001–2003, 2005, 2007–2008, 2018, 2020–2026` | **122** | 732 | **2.43** | **43 entire years** (`556 / 1,260 = 44.1%` of all cards) cite *only* Wikipedia/Wikimedia. Heavy reliance on modern photos of surviving buildings (with **93 hidden date caveats** omitted from `cardData`), **30+ visual anachronisms**, **27 leaked prompt strings**, **38 of 39 bare root-domain links**, **8 of 9 dead `archiv.org.lv` links**, and mechanical wage boilerplate in `2020–2026`. |

### 1.3 Benchmark Gold-Standard Years vs. Lowest-Scoring Priority Years

- **Top Benchmark Years (`4.67–5.00`):**
  - **[2014.html](2014.html) (`5.00`):** Triangulates CSB dairy statistics, regional Kuldīga/Skrunda/Lutriņi/Jūrmala scenes, redacted PII on `atteli/2014-3.jpg`, eyewitness rural post-office euro conversion (`L1`), and verbatim opposing Saeima stenogram quotes (`L3`).
  - **[1870.html](1870.html), [2010.html](2010.html), [2011.html](2011.html), [2013.html](2013.html), [2015.html](2015.html) (`4.83`):** Crisp local visuals, multi-domain primary triangulation, zero anachronisms, concrete household budgets and prices.
  - **[1856.html](1856.html), [1876.html](1876.html), [1878.html](1878.html), [2012.html](2012.html), [2016.html](2016.html) (`4.67`):** Exemplary 19th-century purchasing-power grounding (`1856 L1` 1:1 herring-to-rye barter; `1878 L2` 40-ruble prize = 20 annual newspaper subscriptions; `1878 L3` 10,000-ruble mayor vs. 400-ruble messenger) and strict entailment (`"Vai kāds rīdzinieks pieteicās, sludinājums nerāda"`).
- **Lowest-Scoring Years Requiring Immediate Overhaul (`1.00–1.83`):**
  - **[1983.html](1983.html) (`1.00`):** All 6 cards link to defunct `archiv.org.lv`.
  - **[1867.html](1867.html) (`1.33`):** `A1`/`A2` missing `<img>` in HTML and share duplicate thumbnail `123805.png`; `L2`/`L3` content-free; non-standard `<h3>`/`<h2>` structure.
  - **[1865.html](1865.html) (`1.50`):** `L1`/`L2` read only book front covers; `L3` describes a photograph; `A1–A3` narrow low-res crops.
  - **[1946.html](1946.html) (`1.50`):** All 3 artifacts are anachronistic/wrong-place (`Dec 1947 Moscow` ration card, `1950s` skyscraper, `1984` postal envelope crop).
  - **[1956.html](1956.html) (`1.50`):** `2` dead `archiv.org.lv` links + `7` bare root-domain links + Budapest substitute photo.
  - **[1835.html](1835.html), [1863.html](1863.html), [1896.html](1896.html), [2020.html](2020.html), [2025.html](2025.html) (`1.67`)** and **[1902.html](1902.html), [1925.html](1925.html), [1932.html](1932.html), [2026.html](2026.html) (`1.83`)**.

---

## 2. Priority 0 — Hard Disqualifiers (Tier 1 / Fix First)

### 2.1 Primary-Source Paleography / Fraktur Misreading (`2` Cards)

- **[1868.html](1868.html) — `A2` (line 38) & `L2` (line 78) (Criterion 10):**
  - **Defect 1 (Misread Fraktur noun):** `L2` claims the confirmed statutes of the Riga Latvian Society (*Rīgas Latviešu biedrība*) planned *"šaha spēli"* (chess): *"rīkot dziesmu vakarus, šaha spēli un priekšlasījumus"*. Visual inspection of `atteli/1868-4.jpg` (column 1, line 9 of *Baltijas Vēstnesis* sample issue) clearly reads **`skattu spehlehm`** (*skatu spēlēm* — **stage plays / theatre performances**, the birth of Latvian theatre under Ādolfs Alunāns, not chess).
  - **Defect 2 (Unread masthead):** Both `A2` and `L2` state *"numura numurs skenā nav droši salasāms"*. The masthead of `atteli/1868-4.jpg` is completely legible: **`(Prohwes nummurs.)`** on the left and **`Nr. 0.`** on the right, dated `Rihgâ, 25. Oktoberî 1868`.
  - **Fix:** Replace *"šaha spēli"* with *"skatu spēles (teātra izrādes)"* and cite *Baltijas Vēstnesis*, Nr. 0 (*Proves numurs*), October 25, 1868.

### 2.2 HTML ↔ `cardData` Subject Contradiction, Missing `<img>` Tags & Broken Markup (`6` Cards)

| File & Card | Line | Defect Type (Criteria 25, 27, 36, 40) | Exact Finding & Required Fix |
|---|---:|---|---|
| [1866.html](1866.html) `A1` | 46, 118 | **HTML ↔ `cardData` contradiction + Missing `<img>` + Anachronism** | HTML `<figure class="content">` has **no `<img>` tag** and describes *Baltische Monatsschrift* vol. 13 (1866) p. 185 (`"Die neue Landgemeindeordnung"`), whereas `cardData.artifacts[0]` displays a modern Panoramio photo of **Old St. Gertrude's Church** (which was only completed and consecrated in **1869**). Replace both HTML and `cardData` with a genuine local 1866 visual artifact. |
| [1866.html](1866.html) `A2` | 62, 123 | **Missing `<img>` in HTML + Non-image bitstream URL in `cardData`** | HTML `<figure class="content">` has **no `<img>` tag**, and `cardData.artifacts[1].img` points to `https://dspace.ut.ee/server/api/core/bitstreams/46795304-fc4d-4bfe-bac3-07c2b5bbae1a/content` (a raw DSpace bitstream download endpoint, breaking `<img>` rendering on `linija.html`). Also duplicates `1866 L2`. |
| [1867.html](1867.html) `A1` | 47, 136 | **Missing `<img>` in HTML + Duplicate `cardData` image URL + Non-standard `<h3>`** | HTML `<div class="content">` has **no `<img>` tag**; `cardData.artifacts[0].img` hotlinks `https://dom.lndb.lv/data/obj/123805.png` (*"Numura vāka sīktēls"*); `<h3>` omits `"Artefakts Nr. 1 —"`; duplicates `1867 L1` (Jakob Demand poem). |
| [1867.html](1867.html) `A2` | 60, 141 | **Missing `<img>` in HTML + Exact duplicate `cardData` image URL** | HTML `<div class="content">` has **no `<img>` tag**; `cardData.artifacts[1].img` reuses the **exact same URL** `https://dom.lndb.lv/data/obj/123805.png` as `1867 A1`; duplicates `1867 L2`. Note: [1867.html](1867.html) also appends a non-standard 3rd `<h2 class="section">` at line 122. |
| [1821.html](1821.html) `A2` | 66 | **Broken `alt` attribute + Fragile hotlink** | `<img ... alt="\">` contains a single literal backslash instead of descriptive `alt` text, and hotlinks `jvmm.lv/app/uploads/2023/01/...`. |

*(Minor structural note: `4` artifacts include **two** `<img>` tags inside their HTML `<figure>` while `cardData` can only display one: [1817.html](1817.html) `A3` L81, [1819.html](1819.html) `A2` L66, [1861.html](1861.html) `A3` L37, and [1862.html](1862.html) `A1` L47.)*

### 2.3 Hard Visual Anachronisms & Wrong-Object / Wrong-Place Substitutes (`33` Artifacts)

Every artifact below violates **Criterion 1 / Criterion 2** (depicting a building, machine, uniform, or object that did not exist in year `Y`, or depicting a completely different facility/country):

| Card | Line | What Is Shown | Why It Fails Criterion 1 / 2 | Recommended Replacement |
|---|---:|---|---|---|
| [1825.html](1825.html) `A1` | 51 | `"Spirēni"` smoke bathhouse (Nīca) | Built in **1862** (37 years after 1825) | Pre-1825 Kurzeme/Vidzeme bathhouse or Brotze drawing |
| [1837.html](1837.html) `A1` | 51 | `"Vecķērves"` dwelling in Open-Air Museum | Built in the **1840s** (explicitly rejected in `1817.html` for post-dating 1817–1839!) | Pre-1837 Ķemeri/Kurzeme peasant building or 1836–1837 map |
| [1838.html](1838.html) `A1` | 51 | `"Ķirzaciņa"` sulfur-spring rotunda in Ķemeri | Built ~**1929** (architect Frīdrihs Skujiņš), 91 years after the 1838 wooden bathhouse; undated in `cardData` | 19th-century engraving/lithograph of Ķemeri bathhouse |
| [1840.html](1840.html) `A2` | 66 | Neo-Gothic Great Guild (*Lielā ģilde*) | Built **1854–1859** after the medieval guildhall was demolished in 1853 | Pre-1853 Brotze/lithograph view of old Great Guild or 1840 Riga print |
| [1842.html](1842.html) `A2` | 66 | Cimze Seminary building in **Valka** | Seminary operated in **Valmiera** until 1849; as confirmed by `atteli/1864-2.jpg` col. 2 L23, the Lugaži/Valka building was completed in **1853** | 1842 Valmiera parish school engraving or Jānis Cimze / *Dziesmu rota* score |
| [1845.html](1845.html) `A2` | 66 | Natural History Museum at Kr. Barona iela 4 | Built decades later as Rīgas Politehnikums; in 1845 *Naturforscher-Verein* met at the Dome School | 1845 *Correspondenzblatt des Naturforscher-Vereins zu Riga* title page |
| [1847.html](1847.html) `A2` | 66 | Neo-Gothic Small Guild (*Mazā ģilde*) | Built **1864–1866** (architect J. D. Felsko), 17–19 years after 1847; hidden from `cardData` | Pre-1864 Riga artisan guild document or 1847 Riga print |
| [1866.html](1866.html) `A1` | 118 | Old St. Gertrude's Church (`cardData` only) | Completed/consecrated in **1869**, contradicts HTML text on rural self-government | Cropped 1866 *Baltische Monatsschrift* or *Mājas Viesis* scan in `atteli/` |
| [1875.html](1875.html) `A1` | 51 | Reconstructed Ainaži Naval School building | Shows **1960s** museum building rather than the 1864–1875 wooden schoolhouse | 1870s archival photo of old Ainaži Naval School or 1875 ship/diploma |
| [1900.html](1900.html) `A3` | 83 | Jaunmoku Palace | Completed in **1901**; modern photo date omitted in `cardData` | Authentic 1900 Riga industrial/bank share certificate or 1900 manor photo |
| [1901.html](1901.html) `A1` | 51 | Riga **horse-drawn tram** (*konka*) | Used to illustrate the July 23, 1901 launch of Riga's **first electric tram** | 1901 Riga electric tram photo on Alexander Boulevard |
| [1902.html](1902.html) `A3` | 83 | Elizabetes iela 10b Art Nouveau facade | Completed in **1903**; modern photo date omitted in `cardData` | Building completed in 1902 (e.g., Vecpilsētas/Audēju or 1902 mortgage bond) |
| [1908.html](1908.html) `A1` | 51 | **1912** Russo-Balt D 24/40 fire truck | First Russo-Balt automobile was only assembled in **May/June 1909**; no Russo-Balt car existed in 1908 | 1908 Russo-Balt railway wagon photo or 1908 Riga factory workshop |
| [1909.html](1909.html) `A1` | 51 | Later Russo-Balt C 24-40 variant | Post-1909 production vehicle shown for the first May 1909 prototype | Authentic 1909 Russo-Balt No. 1 photo or 1909 *Rīgas Avīze* report |
| [1920.html](1920.html) `A2` | 66 | Rainis & Aspazija summerhouse in Majori | Purchased by the poets only in **1926** (6 years after their April 1920 return); undated in `cardData` | April 1920 Riga railway station welcome photo of Rainis & Aspazija |
| [1924.html](1924.html) `A1` | 51 | 2011 aerial photo of Open-Air Museum | In Nov 1924 only the founding decree existed; first building moved in **1928**, opened **1932** | 1924 *Valdības Vēstnesis* founding decree or 1924 agrarian-reform homestead |
| [1925.html](1925.html) `A2` | 66 | Latvian Radio building at Doma laukums 8 | Radio moved to Doma laukums 8 **after WWII** (former bank building); 1925 broadcasts ran from Radio iela Post Office | 1925 *Rīgas Radiofons* studio/antenna photo at Main Post Office |
| [1930.html](1930.html) `A2` | 65 | Cinema *Splendid Palace* facade | Caption discusses the March 3, 1930 premiere of *Lāčplēsis*, which took place at **Palladium**, not *Splendid Palace* | 1930 *Lāčplēsis* film poster/still (`filmas.lv`) or *Palladium* 1930 photo |
| [1932.html](1932.html) `A1` | 51 | **1939** VEF LUX MD/39 radio advertisement | 7 years anachronistic (1939 model used for 1932 unemployment crisis) | 1932 *VEF* crystal/early tube set ad from 1932 *Jaunākās Ziņas* |
| [1932.html](1932.html) `A3` | 81 | **1950** DP-camp photo of Kārlis Zariņš | Taken 18 years later in exile (1950) rather than 1932 | 1932 Cabinet / Saeima or Bank of Latvia primary photograph |
| [1933.html](1933.html) `A1` | 51 | 2021 photo of **Jelgava** `"Cukurfabrika"` station | Wrong city and wrong object: shows a modern train halt in **Jelgava** to represent the 1933 **Liepāja** sugar factory opening (hidden in `cardData`) | 1933 *Atpūta* / *Kurzemes Vārds* photo of Liepāja Sugar Factory |
| [1934.html](1934.html) `A1` | 51 | Liepāja Karosta military prison (*virsvakts*) | Wrong facility: the 1934–1935 concentration camp for social democrats operated in former **naval barracks**, not the *virsvakts* | May 1934 martial-law proclamation or verified 1934 camp archival photo |
| [1935.html](1935.html) `A3` | 81 | **1938** Riga Castle group photo | Taken 3 years after 1935 | Authentic 1935 Ulmanis cabinet / *Kredītbanka* founding press photo |
| [1941.html](1941.html) `A3` | 82 | **Feb 1944** photo of Hinrich Lohse | Taken 2.5 years later; date caveat omitted from `cardData` | Summer 1941 *Ostland* proclamation or *Verordnungsblatt* scan |
| [1946.html](1946.html) `A1` | 51 | **Dec 1947 Moscow** bread ration card | Wrong year (Dec 1947, when rationing ended) and wrong city/republic (**Moscow, RSFSR**), hidden from `cardData` | 1946 Latvian SSR ration card or 1946 *Cīņa* price/norm table |
| [1946.html](1946.html) `A2` | 67 | Academy of Sciences Stalinist skyscraper | Built in the **1950s**; in Feb 1946 the Academy met at Brīvības bulv. 36 | 1946 *Cīņa* decree founding LPSR Academy of Sciences or Baltic Univ. Pinneberg photo |
| [1946.html](1946.html) `A3` | 83 | Cropped **1984 USSR postal envelope** of Vilis Lācis | 38-year-later Soviet commemorative illustration (`Vilis_Lācis_(cropped).jpg`), hidden from `cardData` | 1946 *Cīņa* / LNA photo of LPSR Council of Ministers |
| [1950.html](1950.html) `A2` | 67 | 2016 photo of completed Academy of Sciences | Building was only designed in 1950–1951 and completed in **1958–1961**; undated in `cardData` | 1950 *Kolhoznieku nams* architectural drawing or 1950 Song Festival photo |
| [1952.html](1952.html) `A1` | 51 | **2010 train photo in Georgia** (Surami–Khashuri) | Taken 58 years later in **Georgia**, undisclosed in `cardData` | 1951–1952 RVR *Sr* electric train photo on Riga–Ķemeri line from LNB/LNA |
| [1954.html](1954.html) `A3` | 82 | Cropped **1988 USSR postal envelope** of Arvīds Pelše | 34-year-later commemorative envelope (`Arvīds_Pelše_(cropped).jpg`), semantically duplicated in `1958 A3` | 1954 *Cīņa* plenum report or LNA photo |
| [1958.html](1958.html) `A3` | 83 | Cropped **1988 USSR postal envelope** of Arvīds Pelše | 30-year-later commemorative envelope (`Пельше_Арвид_Янович_(конверт)_(cropped).jpg`), same source artwork as `1954 A3` | 1958 *Cīņa* / LKP CK archival photo |
| [1985.html](1985.html) `A2` | 66 | **2022** photo of rebuilt *"Sidraba birzs"* Mežaparks stage | Architectural anachronism: Šņitņikovs's 1955 stage (where the July 1985 *"Gaismas pils"* protest occurred) was demolished and replaced in **2018–2021** | Pre-2018 photo of the 1955 Mežaparks stage or 1985 *Dziesmu svētki* program |
| [1987.html](1987.html) `A1` | 51 | Freedom Monument with **post-1991 Latvian NAF honor guard** | Shows independent Latvia's armed forces in modern NATO-era uniforms to illustrate **1987 Soviet-occupied *Helsinki-86* protests** (undisclosed in `cardData`) | 1987 *Helsinki-86* archival photo or 1987 *Cīņa*/*Padomju Jaunatne* attack article |

### 2.4 Photographs, Negatives & Posters Masquerading as Textual Testimonies (`30` Tier-1 Cards + `22` Related Drift Cards)

Per **Criterion 29** and [NOTEIKUMI.md](NOTEIKUMI.md), a `Liecība` must be a **textual, spoken, legal, or quantitative testimony** — never a prose description of a photograph or graphic poster. In the `1961–1979` and `1992–1994` LNB batch, **27 testimonies are pure photograph/negative catalog records** and **3 are visual poster descriptions**:

| Category | Count | Affected Cards (All Tier 1) | Example Defect |
|---|---:|---|---|
| **Pure Photograph / Photo-Negative Descriptions** | **27** | [1865.html](1865.html) `L3`; [1961.html](1961.html) `L1`; [1963.html](1963.html) `L1`; [1964.html](1964.html) `L2, L3`; [1965.html](1965.html) `L1, L3`; [1966.html](1966.html) `L1, L2`; [1967.html](1967.html) `L1`; [1968.html](1968.html) `L2`; [1969.html](1969.html) `L1`; [1971.html](1971.html) `L1, L2`; [1972.html](1972.html) `L1, L2`; [1973.html](1973.html) `L1, L3`; [1974.html](1974.html) `L2, L3`; [1975.html](1975.html) `L3`; [1977.html](1977.html) `L1`; [1978.html](1978.html) `L2, L3`; [1979.html](1979.html) `L2`; [1992.html](1992.html) `L2`; [1993.html](1993.html) `L2` | [1972.html](1972.html) `L1` (L88) describes an Aizpute aerial factory photo (`ANM Fa P.f. 1872`): *"Pa ielu starp namiem brauc viens velosipēdists."* [1865.html](1865.html) `L3` explicitly begins: *"Attēla liecība, nevis citāts: 1865. gada fotogrāfija..."* |
| **Visual Poster / Playbill Descriptions (`plakāts` / `afiša`)** | **3** | [1975.html](1975.html) `L2` (L100); [1979.html](1979.html) `L1` (L88); [1994.html](1994.html) `L2` (L100) | [1979.html](1979.html) `L1`: *"Slaucējām adresētajā plakātā māksliniece Ilga Kalniņa ar dažām līnijām iezīmēja kannu un baltu piena strūklu."* (Visual artifact placed in `L1`). |

**Related Genre-Drift Testimonies (Scored Tier 2–3, Recommended for Textual Upgrade):**
- **6 Soviet Newsreel Catalog Descriptions (`Padomju Latvija`, `LNA_KFFDA_F8`):** [1963.html](1963.html) `L3`, [1966.html](1966.html) `L3`, [1967.html](1967.html) `L2`, [1968.html](1968.html) `L1`, [1969.html](1969.html) `L3`, [1970.html](1970.html) `L3` (summarize silent/narrated camera shots from archive catalog metadata rather than quoting spoken text).
- **9 `filmas.lv` Film-Catalog Synopses Used as Sole Testimony:** [1962.html](1962.html) `L1`, [1963.html](1963.html) `L2`, [1965.html](1965.html) `L2`, [1967.html](1967.html) `L3`, [1969.html](1969.html) `L2`, [1974.html](1974.html) `L1`, [1976.html](1976.html) `L1`, [1976.html](1976.html) `L3`, [1977.html](1977.html) `L2`.
- **2 Audio/CD Catalog Tracklist Summaries:** [1995.html](1995.html) `L2` (CD track count/titles), [1999.html](1999.html) `L2` (RIXC audio stream duration `3h 15m 36s`).
- **5 Certificate / Diploma Visual Descriptions (`apliecība` / `goda raksts`):** [1961.html](1961.html) `L2, L3`, [1962.html](1962.html) `L2`, [1971.html](1971.html) `L3`, [1975.html](1975.html) `L1` (focus heavily on ink color and cover layout, e.g., *"Vārdu veidlapā ierakstīja ar melnu tinti"*).

### 2.5 Content-Free & Cover-Only Non-Testimonies (`7` Cards)

- **Book-Cover-Only Reading (`2` cards):** In [1865.html](1865.html) `L1` (L68) and `L2` (L79), the author only inspected the **front cover / title page** of digitized LNB books instead of reading inside the PDF (*"Vāks rāda, ka..."*, *"vāks nenosauc ceļotājus vai viņu sociālo stāvokli"*).
- **Topic-Label Meta-Descriptions With Zero Concrete Facts (`5` cards):**
  - [1863.html](1863.html) `L1` (L91), `L2` (L102), `L3` (L113): State only that *Latviešu Avīzes* / *Mājas Viesis* / *Rigasche Zeitung* contain "agricultural advice" or "European political news" without extracting a single price, event, name, or quote.
  - [1867.html](1867.html) `L2` (L99): States *"Skenējumā redzamas preču cenu un tirgus ziņas rubļos un kapeikās"* without quoting a single commodity or price!
  - [1867.html](1867.html) `L3` (L111): Merely notes that two governors returned to Riga from trips on August 27–28, with zero policy or elite substance.

### 2.6 Dead `archiv.org.lv` Links (`9` Links in `8` Cards) & Bare Root-Domain Links (`39` Links in `33` Cards)

As already documented in [1824.html](1824.html) (line 112), the legacy Latvian State Archives exhibition domain **`archiv.org.lv` is defunct**. Yet **9 links across 3 years** still depend on it:
- [1956.html](1956.html): `A1` (L51 `https://www.archiv.org.lv`), `L1` (L102 `https://www.archiv.org.lv`)
- [1960.html](1960.html): `L1` (L88 `https://www.archiv.org.lv/vef100/?page_id=123`)
- [1983.html](1983.html): **All 6 cards** — `A1` (L51), `A2` (L67), `A3` (L84), `L1` (L104), `L2` (L120), `L3` (L138) (`https://www.archiv.org.lv/1983/...`)

**All 39 Bare Root-Domain Links Violating Criterion 8 (Across 22 Years / 33 Unique Cards):**

| Year | Affected Cards (Line) | Bare Homepage URLs Cited Instead of Deep Links |
|---|---|---|
| [1822.html](1822.html) | `L1` (L102) | `https://uzvardi.lv/` |
| [1825.html](1825.html) | `A1` (L51) | `https://www.brivdabasmuzejs.lv/` |
| [1834.html](1834.html) | `A1` (L51), `L1` (L102) | `https://raduraksti.arhivi.lv/` (×2) |
| [1835.html](1835.html) | `A1` (L51), `L1` (L102) | `https://uzvardi.lv` (×2) |
| [1882.html](1882.html) | `L2` (L116) | `https://www.rlb.lv` |
| [1886.html](1886.html) | `A2` (L66), `L2` (L116) | `https://periodika.lv/` (×2) |
| [1896.html](1896.html) | `A1` (L51), `L2` (L116) | `https://emuzejs.lnvm.lv` (×2) |
| [1925.html](1925.html) | `L1` (L100), `L2` (L115) | `https://stat.gov.lv`, `https://enciklopedija.lv` |
| [1930.html](1930.html) | `A3` (L81), `L3` (L130) | `https://www.president.lv` (×2), `https://www.saeima.lv` |
| [1952.html](1952.html) | `L1` (L102) | `https://enciklopedija.lv` |
| [1956.html](1956.html) | `A1` (L51), `A2` (L67), `L1` (L102), `L2` (L118) | `https://www.archiv.org.lv` (×2), `https://okupacijasmuzejs.lv` (×2), `https://enciklopedija.lv/` (×3), `https://www.lsm.lv` |
| [1989.html](1989.html) | `L3` (L128) | `https://likumi.lv/` |
| [2020.html](2020.html) | `A2` (L66), `L1` (L99), `L2` (L115), `L3` (L130) | `https://www.tavaklase.lv` (×2), `https://www.stat.gov.lv` (×3), `https://likumi.lv`, `https://www.cvk.lv` |
| [2025.html](2025.html) | `L1` (L99), `L2` (L114) | `https://stat.gov.lv/` (×2) |
| [2026.html](2026.html) | `L2` (L114), `L3` (L130) | `https://stat.gov.lv/`, `https://www.mod.gov.lv/`, `https://dati.cvk.lv/`, `https://www.saeima.lv/` |

### 2.7 Leaked Prompt / Schema Strings (`27` Cards Across `19` Pages) & Untranslated Foreign Prose

- **27 Cards Leaking `citāta lauks atstāts tukšs` or `lauks "quote" atstāts tukšs` inside `.caveat` (Criterion 33):**
  - [1832.html](1832.html) `L3` (L135); [1835.html](1835.html) `L2` (L118), `L3` (L134); [1843.html](1843.html) `L1` (L99); [1844.html](1844.html) `L1` (L99); [1849.html](1849.html) `L1` (L100), `L2` (L115), `L3` (L131); [1880.html](1880.html) `L3` (L131); [1883.html](1883.html) `L1` (L100); [1884.html](1884.html) `L1` (L100); [1893.html](1893.html) `L2` (L115); [1896.html](1896.html) `L1` (L100), `L2` (L116), `L3` (L132); [1902.html](1902.html) `L1` (L102), `L3` (L134); [1906.html](1906.html) `L1` (L102); [1907.html](1907.html) `L1` (L102), `L2` (L118), `L3` (L133); [1915.html](1915.html) `L3` (L134); [1920.html](1920.html) `L2` (L119); [1937.html](1937.html) `L1` (L99); [1940.html](1940.html) `L1` (L99); [1943.html](1943.html) `L3` (L130); [1951.html](1951.html) `L2` (L116).
- **Untranslated Foreign-Language Blocks (Criterion 11):**
  - [1851.html](1851.html) `L2` (L115): Full paragraph inside `<div class="content">` left in raw English without Latvian translation.
  - [1854.html](1854.html) `L3` (L128): `cardData.testimonies[2].excerpt` opens with a raw English sentence (`"Libau was briefly captured on 17 May 1854 without a shot being fired..."`).
  - [1866.html](1866.html) `L1` (L134), `L2` (L139) and [1868.html](1868.html) `L1` (L66): Untranslated German quotes (`"kein Beschluß der Gemeinde ohne Genehmigung des Gutsherrn"`, `"Unser Verein ist gegründet..."`, `"Das ist die dumme Freiheit..."`) appear directly in `cardData.excerpt` without Latvian translation on the timeline preview card (even though the HTML body translates them).

---

## 3. Priority 1 — Sociological, Historiographical & Duplication Audit

### 3.1 Social-Class Slot Drift (Criterion 15)

Across the 3×2 grid, each column represents a structural social stratum (**Slot I:** *Latvietis parastais* — workers, peasants, household material survival; **Slot II:** *Vidusslānis* — professionals, teachers, artisans, urban civic/cultural life; **Slot III:** *1%* — ruling regime, big capital, landlords, systemic power). Key drift patterns identified:

1. **Slot I Upward / Macro-Political Drift (Missing Everyday Material Economy):**
   - **High-politics / protest replacement:** In `1986 L1` (Chernobyl + TV tower), `1987 L1` (*Helsinki-86*), `1988 L1` (Mežaparks rally + Riga Castle flag), `1989 L1` (Baltic Way), `2001 L1` (Riga 800th anniversary), `2003 L1` (EU referendum), and `2007 L1` (Umbrella revolution + Schengen), Slot I abandons household wages, prices, housing, and working conditions in favor of national political milestones. Contrast this with [1990.html](1990.html) `L1` (workplace rationing of refrigerators/washing machines), [1994.html](1994.html) `L1` (`22.50 Ls` minimum wage vs. `22.31 Ls` crisis food basket), and [2009.html](2009.html) `L1` (`100 Ls` *"simtlatnieku"* municipal workfare).
   - **Managerial / specialist subject in Slot I:** [1996.html](1996.html) `A1` features an award-winning chief agronomist (`"Sējējs"` laureate Anna Paja); [1968.html](1968.html) `L1` features a sovkhoz brigade leader awarded a *GAZ* automobile.
2. **Slot II Generic Crowd or Institutional Drift:**
   - Elementary/kindergarten children instead of middle-class professionals/culture: [1965.html](1965.html) `A2` (schoolchildren looking at an airplane at Spilve), [1971.html](1971.html) `L2` (kindergarteners walking to 1st grade), [1977.html](1977.html) `A2` (two kindergarten graduates in Laidi), [1979.html](1979.html) `A2` (children on a carousel).
   - Diplomatic/institutional press notices: [1996.html](1996.html) `L2` (German microfiche donation to LNB), [2001.html](2001.html) `A2` (Riga Zoo entrance gates).
3. **Slot III Downward / Ceremonial Drift (Missing Actual Power or Wealth):**
   - Routine cultural/youth/workplace ceremonies placed in the `1%` slot: [1961.html](1961.html) `L3` (coming-of-age certificate), [1965.html](1965.html) `L3` (Jelgava song festival), [1971.html](1971.html) `L3` (kolkhoz exhibition certificate), [1973.html](1973.html) `A3` (Song Festival program cover), [1974.html](1974.html) `L3` (factory political-education room), [1975.html](1975.html) `L3` (RAF Komsomol report signing), [1976.html](1976.html) `A3` (boxes of chocolates at Moscow exhibition), [1978.html](1978.html) `L3` (kolkhoz chairwoman vacationing in Sochi), [2000.html](2000.html) `L3` (Latvian translation requirement for imported appliance manuals), [2012.html](2012.html) `A3` (BMX Olympic medal greeting), [2013.html](2013.html) `A3` (foreign *Gumball 3000* tourists passing through Riga), [2017.html](2017.html) `A3` (monument unveiling in Rēzekne).

### 3.2 Epistemic, Calendar & Source-Diversity Weaknesses (Criteria 3, 5, 7, 12, 13, 14)

- **43 Years (`20.5%` of timeline) Rely 100% on Wikipedia/Wikimedia (`0` Primary or Academic Links):**
  `1833, 1837, 1838, 1842, 1843, 1847, 1848, 1849, 1881, 1885, 1887, 1888, 1889, 1893, 1897, 1902, 1903, 1904, 1907, 1908, 1909, 1911, 1912, 1915, 1917, 1919, 1924, 1929, 1932, 1936, 1941, 1944, 1955, 1959, 1981, 1985, 1986, 2001, 2003, 2005, 2007, 2008` *(note: `1867` uses `dom.lndb.lv` and is not Wiki-only)*.
- **16 Non-Wiki Single-Domain Monoculture Years (Criterion 13):**
  - **Single-outlet / single-issue concentration:** [2000.html](2000.html) draws all 6 slots exclusively from *Latvijas Vēstnesis*; [1867.html](1867.html) draws 5 of 6 slots from a single issue of *Mājas Viesis* (Nr. 36, Sept 4, 1867); [1970.html](1970.html) draws 4 of 6 slots from a single issue of *Zvaigzne* (Nr. 21, Nov 5, 1970); [1866.html](1866.html) draws 5 of 6 slots from *Baltische Monatsschrift* vol. 13.
  - **Repository monoculture (`dom.lndb.lv` / `periodika.lndb.lv` across all 6 slots):** `1856, 1859, 1860, 1862, 1863, 1870, 1873, 1874, 1876, 1877, 1878, 1879, 1971, 1975, 1980` (strong primary quality in `1856/1870/1876–1879/1980`, though adding one statistical, legal, or museum/oral-history source would diversify genre).
- **Forward-Looking Previews / Unconfirmed Planned Events (Criterion 3):**
  - [2017.html](2017.html) `L2` (L100): Uses a July 17 pre-event announcement (*"bija paredzēti trīs bezmaksas draudzības koncerti"*) rather than confirming post-event attendance.
  - [1991.html](1991.html) `L2` (L100): Cites a pre-tour interview on planned August 26–September 1 Valmiera Theatre guest performances (*"plānoja viesizrādes Rīgā"*).
  - [1996.html](1996.html) `A2` (L60) & [1997.html](1997.html) `A2` (L60): Rely on posters announcing future performances (*"Izrādi bija paredzēts diriģēt..."*, *"bija pieteikta Francijas modernā baleta trupas viesizrāde"*).
- **Julian vs. Gregorian Calendar Consistency (Criterion 5):**
  - Gold-standard 19th-century pages ([1856.html](1856.html), [1878.html](1878.html), [1905.html](1905.html)) consistently state Old Style / New Style dates. By contrast, many `1831–1917` Wikipedia-synthesis pages mix Julian dates (e.g., January 13, 1905; June 18–21, 1910) and Gregorian dates silently across adjacent cards.
- **Honest `conf` Calibration (Criterion 14):**
  - Downgrade all Wikipedia-only cards (`556` cards) and unverified secondary paraphrases from `"verified"` to `"unverified"`, reserving `"verified"` strictly for items checked directly against a contemporary primary document, artifact record, or official statistical table.

### 3.3 Intra-Year (`Ai == Li`, `Li == Lj`) & Cross-Year Repetition (Criteria 34–37)

- **Identical Source URLs Shared Between `Ai` and `Li` (`29` Exact Set Matches + `18` Partial Primary-URL Overlaps):**
  - **Entire year reduced from 6 windows to 3×2 duplicates:** [1862.html](1862.html) (`A1–A3 == L1–L3`), [1871.html](1871.html) (`A1–A3 == L1–L3`), [1872.html](1872.html) (`A1–A3 == L1–L3`), [1873.html](1873.html) (`A1–A3 == L1–L3`), [1874.html](1874.html) (`A1–A3 == L1–L3`), plus full 3×2 topic duplication in [1831.html](1831.html), [1875.html](1875.html), [1934.html](1934.html), [2003.html](2003.html), [2005.html](2005.html), [2007.html](2007.html), [2008.html](2008.html), and [2018.html](2018.html).
  - **2-pair `Ai == Li` overlap years:** `1858` (`A1/L1, A3/L3`), `1863` (`A1/L1, A2/L2`), `1864` (`A2/L2, A3/L3`), `1866` (`A1/L1, A2/L2`), `1867` (`A1/L1, A2/L2`), `1869` (`A1/L1, A2/L2`).
- **Cross-Slot Intra-Year Duplication (`Li == Lj`):**
  - [1868.html](1868.html): Riga Latvian Society statutes occupy `A2`, `L2`, **and** `L3`.
  - [1883.html](1883.html): `L1` and `L3` cite the exact same two URLs (`enciklopedija.lv` + Wikipedia on Manasein's revision).
  - [2007.html](2007.html): `L1` and `L2` cite the exact same single URL (`lv.wikipedia.org/wiki/2007._gads_Latvijā`).
- **Cross-Timeline Landmark, Institution & Biography Over-Repetition (Criterion 36):**

| Recurring Subject / Landmark | Total Cards | Artifact Visuals | Years Using Visuals of Same Subject | Audit Diagnosis |
|---|---:|---:|---|---|
| **Latvian Ethnographic Open-Air Museum** | **20** | **18** | `1819, 1821, 1822, 1823, 1825, 1835, 1837, 1840, 1842, 1843, 1844, 1847, 1849, 1850, 1851, 1880, 1896, 1924` | Overused default fallback for 19th-c. `A1` (`18` wooden homestead photos, `3` anachronistic) |
| **Riga Latvian Society (RLB)** | **28** | **9** | `1868, 1873, 1877, 1881, 1882, 1883, 1909, 1910, 1913` | Dominates late-19th-c. `Slot II` at expense of regional towns |
| **Valdemārs / Barons / Alunāns** | **28** | **11** | `1846, 1848, 1854, 1855, 1857, 1875, 1881, 1923, 1929, 1935, 1956` | Heavy biographical recycling across `1846–1891` |
| **VEF (State Electrotechnical Factory)** | **19** | **8** | `1898, 1932, 1937, 1948, 1950, 1953, 1956, 1957` | Repeatedly stands in for all urban labor (`1932–1960`) |
| **Fēnikss / Vairogs / RVR** | **18** | **6** | `1895, 1911, 1938, 1948, 1950, 1952` | Repeatedly paired with VEF in `Slot I` |
| **Jānis Čakste** | **18** | **5** | `1889, 1895, 1906, 1922, 1925` | Appears in 18 cards from `1889` to `1944` |
| **Provodņik & Russo-Balt** | **27** | **8** | `1888, 1891, 1894, 1908, 1909, 1911, 1912` | Repetitive factory narrative across `1888–1915` |
| **Riga Castle / Freedom Monument** | **20** | **9** | `1841, 1842, 1898, 1935, 1987, 1988, 2001, 2011` | Stock architectural fallback for political milestones |
| **Kalnbērziņš / Berklavs / Pugo / Voss** | **34** | **8** | `1947, 1954, 1958, 1980, 1983, 1984, 1987` | Repetitive nomenklatura summaries across `1944–1959` and `1980–1988` |

- **Mechanical Longitudinal Boilerplate (`2018, 2020–2026`, Criterion 37):**
  Seven of the last nine years (`2018, 2020, 2021, 2022, 2023, 2024, 2025, 2026`) open `L1` and/or `L2` with the same formula (*"minimālā alga pieauga līdz X eiro"*, *"vidējā bruto alga sasniedza Y eiro"*), flattening distinct annual lived experiences into repetitive macro-statistical tables.

### 3.4 Foreign Substitutes, Walls of Text & Weak Metonymy (Criteria 17, 21, 22)

- **Foreign-Country Visual Substitutes:** [1862.html](1862.html) `A1` (Paistu parish in Estonian Livonia), [1946.html](1946.html) `A1` (Moscow ration card), [1949.html](1949.html) `A3` (Vilnius museum exhibit of Lithuanian *Priboi* sector), [1952.html](1952.html) `A1` (train in Georgia), [1956.html](1956.html) `A2` (Budapest flag), [1959.html](1959.html) `A3` (Khrushchev & Ulbricht in Leipzig, East Germany — Leipzig omitted from `cardData`!), plus generic Kremlin portraits in `1955 A3`, `1981 A3`, `1982 A3`, `1984 A3`, `1985 A3`.
- **Unillustrated Wall-of-Text Clippings (`11` Artifacts, Criterion 21):** `1861 A2`, `1862 A1–A3`, `1863 A1–A2`, `1864 A1–A3`, `1868 A1, A3` consist solely of dense gothic newspaper prose paragraphs with zero visual layout, masthead, table, or illustration value.
- **Weak Architectural Metonymy (Criterion 22):** [1928.html](1928.html) `A1` (modern *Laima* facade to discuss rural floods), [1949.html](1949.html) `A2` (2022 Riga Occupation Museum exterior to represent a 1949 newspaper printed in New York), [1982.html](1982.html) `A2` (calls Vācietis's house *"memoriālais muzejs"* a year before his 1983 death), [2001.html](2001.html) `A2` (Zoo gates instead of Tropical House), [2020.html](2020.html) `A2` (2016 LNB exterior for 2020 remote schooling), [2023.html](2023.html) `A1` (2022 tram photo for 2023 inflation), [2025.html](2025.html) `A2` (exterior of LNMM instead of *Straume* awards), [2026.html](2026.html) `A2/A3` (2019 *Lielais dzintars* and 2012 Cabinet exterior).

---

## 4. Priority 2 — Visual, Technical & `linija.html` Preview UX Audit

### 4.1 Local Image Technical Audit (`201` Files in `atteli/`)

- **Zero orphaned files:** `197` files are referenced in `cardData` (all properly encoded as `laika%20linija/atteli/...`) and `4` supplementary crops/full pages (`1861-3-cont.jpg`, `1862-1-heading.jpg`, `1868-1.jpg`, `1868-2.jpg`) are linked in HTML bodies.
- **25 Low-Resolution / Blurred Local Images (`<450 px` wide or `<35 KB`, Criterion 24):**
  - *Critical (`<=350 px` wide — visibly pixelated on timeline cards):* `1861-1.png` (`159×450`, illegible sliver), `1869-2.jpg` (`180×260`, 21 KB), `1869-3.jpg` (`180×283`, 14 KB), `2006-1.jpg` (`200×200`, 12 KB), `1976-2.jpg` (`266×400`, 35 KB), `2000-2.jpg` (`280×188`, 16 KB), `2004-1.png` (`280×182`), `2004-3.png` (`280×210`), `1865-2.png` (`288×450`), `1865-3.jpg` (`299×500`, 19 KB), `2000-1.jpg` (`300×201`, 32 KB), `2004-2.png` (`300×217`), `1865-1.png` (`304×450`), `2009-3.jpg` (`312×200`, 15 KB), `1974-2.jpg` (`336×600`, 32 KB), `1868-3.jpg` (`346×480`, 31 KB), `1998-3.jpg` (`350×239`, 33 KB), `2000-3.jpg` (`350×233`, 47 KB).
  - *Borderline (`360–449 px` or heavy JPEG compression `<35 KB`):* `1969-3.png` (`378×378`), `1970-3.jpg` (`392×600`), `1962-2.jpg` (`445×600`), `1862-1-heading.jpg` (`610×89`, 18 KB), `1991-3.png` (`947×663`, 27 KB), `2019-1.jpg` (`537×365`, 28 KB), `1969-2.jpg` (`698×1024`, 33 KB).
- **9 Bloated Uncompressed Scans (`>800 KB`, Degrading Timeline Scroll Speed):**
  `1868-1.jpg` (**2.44 MB**, `4249×5666`), `1868-5.jpg` (**2.26 MB**, `4249×5666`), `1868-4.jpg` (**2.01 MB**, `3046×4169`), `1868-2.jpg` (**1.84 MB**, `3739×4899`), `1864-3.jpg` (**1.17 MB**, `2954×4016`), `1992-1.png` (**1.07 MB**, uncompressed PNG banknote), `1869-1.jpg` (**924 KB**), `1991-2.jpg` (**897 KB**), `1864-2.jpg` (**807 KB**). Re-encoding to `1200–1400 px` WebP/JPEG cuts total payload by >85%.
- **72 Extreme-Aspect-Ratio Local Scans Hurt by `16:10` `object-fit: cover` (`AR < 0.85` or `AR > 2.80`, Criterion 23):**
  Because `../linija.html` center-crops thumbnails to `16:10` (`AR = 1.60`), tall vertical full-page newspaper scans and posters (`1861-1.png` `AR=0.35`, `1878-2.jpg` `AR=0.49`, `1974-2.jpg` `AR=0.56`, `1856-3.jpg` `AR=0.78`, `1868-4.jpg` `AR=0.73`) lose both their top mastheads and bottom captions, while ultra-wide strips (`1878-1.jpg` `AR=3.12`) clip left/right columns.

### 4.2 External Hotlinking Exposure (`433 / 630` Artifacts = `68.7%`, Criterion 25)

While `416` hotlinked artifacts point to `upload.wikimedia.org`, **17 artifacts hotlink fragile third-party CMS, API, or university endpoints** vulnerable to immediate link rot:
- **10 `openvirtualworlds.org` Omeka files:** `1817 A1`, `1818 A1`, `1823 A1`, `1851 A1`, `1852 A1`, `1853 A1`, `1854 A1`, `1855 A1`, `1857 A1`, `1890 A1`.
- **7 dynamic/API/CMS endpoints:** `1821 A2` (`jvmm.lv/app/uploads/...`), `1857 A2` (`enciklopedija.lv/api/image/thumbnail?name=...`), `1866 A2` (`dspace.ut.ee/.../bitstreams/.../content` — broken non-image bitstream), `1867 A1` & `1867 A2` (`dom.lndb.lv/data/obj/123805.png` duplicate), `1867 A3` (`dom.lndb.lv/image.axd?fileId=42087429&maxHeight=600`), and `2026 A1` (`em.gov.lv/.../copy_of_copy_of_copy_of_copy_of_copy_of_copy_of_copy_of_add_a_heading_10_0.png?itok=UMUuRRSr`).

### 4.3 `cardData` Standalone Honesty & 4-Line Clamp Fit (Criteria 38 & 39)

- **93 Pre-2000 Artifacts (Plus 15 Post-2000 Artifacts) Hide Modern-Photo Dates From `cardData.caption`:**
  Because `../linija.html` displays *only* `cardData` and hides `.caveat`, timeline users see modern photos presented as if contemporary in **93 pre-2000 cards** (`1818 A3`, `1821 A1/A3`, `1824 A2`, `1825 A1`, `1829 A2`, `1830 A3`, `1831 A1`, `1832 A2`, `1833 A2`, `1835 A2/A3`, `1836 A1/A2`, `1837 A2`, `1839 A2`, `1840 A2/A3`, `1842 A2/A3`, `1843 A3`, `1846 A1`, `1847 A2/A3`, `1848 A2`, `1849 A2`, `1850 A2`, `1883 A1`, `1884 A1/A2`, `1887 A2`, `1889 A3`, `1896 A3`, `1900 A1/A3`, `1901 A3`, `1902 A1/A3`, `1905 A1/A2`, `1909 A2/A3`, `1911 A3`, `1912 A1`, `1913 A2`, `1921 A2`, `1923 A2`, `1925 A2`, `1928 A1`, `1929 A2/A3`, `1930 A2`, `1933 A1`, `1934 A1`, `1937 A1–A3`, `1938 A3`, `1947 A2`, `1948 A1/A3`, `1950 A1/A2`, `1951 A1`, `1952 A1/A2`, `1954 A1/A2`, `1955 A1`, `1956 A1/A3`, `1957 A1/A3`, `1958 A1/A2`, `1959 A2`, `1981 A1`, `1983 A1–A3`, `1984 A1/A2`, `1985 A2`, `1986 A1–A3`, `1987 A1–A3`, `1989 A2/A3`) as well as post-2000 cards (`2018 A1/A3`, `2020 A2`, `2021 A1/A3`, `2022 A3`, `2023 A1/A2`, `2024 A1/A2`, `2025 A1–A3`, `2026 A2/A3`). Append `"(2022. g. foto)"` or similar as modeled in [2008.html](2008.html).
- **132 Over-Long Previews (`>220` Characters) Truncated by `-webkit-line-clamp: 4`:**
  Worst offenders: `1824 L3` (`321` chars), `1923 L1` (`312` chars), `1898 L3` (`308` chars), `1821 L1` (`293` chars), `1906 L2` (`291` chars), `1910 L1` (`290` chars), `1889 L3` (`275` chars), `1906 L3` (`274` chars), `1866 L1/L2` (`273` chars). Trim to the **110–175 character** sweet spot.
- **4 Ultra-Short Contextless Previews (`<70` Characters):**
  `1972 A1` (`57` chars: *"Mērsraga Zvejnieku svētkos vīri sacentās virves vilkšanā."*), `1973 A1` (`62` chars), `1961 L1` (`67` chars), `1966 A1` (`69` chars).

### 4.4 Recommended Front-End & [gadi.py](gadi.py) Validator Upgrades

1. **Accessibility in `../linija.html` (line 74):** `linija.html` currently sets `img.alt = '';`, hiding artifact descriptions from screen readers. Populate `img.alt` from an optional `cardData.artifacts[i].alt` field (or fall back to `a.caption`).
2. **Extend [gadi.py](gadi.py) with 7 Automated Quality Gates:**
   - Reject artifact sections missing `<img` in HTML body (`catches 1866 A1–A2, 1867 A1–A2`).
   - Reject duplicate `cardData.artifacts[i].img` URLs across the entire 210-year corpus (`catches 1867 A1==A2`).
   - Reject bare root-domain `href` links where `urlparse(u).path in ("", "/")` and no query/fragment exists (`catches all 39 bare links`).
   - Reject dead domains (`archiv.org.lv`) and non-image bitstreams in `img` (`dspace.ut.ee/.../content`).
   - Reject leaked prompt strings (`citāta lauks atstāts tukšs`, `lauks "quote" atstāts tukšs`).
   - Warn on `cardData` `caption`/`excerpt` lengths `<70` or `>220` characters and broken `alt` strings (`len(alt.strip(" \\")) < 5`).
   - Warn on local images in `atteli/` narrower than `400 px` or heavier than `800 KB`.

---

## 5. Phased Remediation Roadmap

1. **Wave 1 — Hard Disqualifiers (`139` Tier-1 Cards, Highest Impact per Hour):**
   - Fix the Fraktur misreading in [1868.html](1868.html) (`A2`, `L2`: `skattu spehlehm` → *skatu spēles*, `Nr. 0`).
   - Repair missing `<img>` tags, broken DSpace bitstream image URL, duplicate `123805.png`, and HTML/JSON mismatch in [1866.html](1866.html) (`A1–A2`) and [1867.html](1867.html) (`A1–A2`), plus `alt="\"` in [1821.html](1821.html) `A2`.
   - Replace all **9 dead `archiv.org.lv` links** ([1956.html](1956.html), [1960.html](1960.html), [1983.html](1983.html)) and **39 bare root-domain links** (`22` files, led by [1956.html](1956.html), [2020.html](2020.html), [2025.html](2025.html), [2026.html](2026.html)) with exact deep links.
   - Strip all **27 leaked prompt strings** (`citāta lauks atstāts tukšs` / `lauks "quote" atstāts tukšs`) across `19` pages and translate raw English blocks in [1851.html](1851.html) `L2` and [1854.html](1854.html) `L3`.
   - Replace all **33 visual anachronisms** (Section 2.3) and **30 photo/poster non-testimonies** + **7 cover-only/empty testimonies** (Sections 2.4–2.5) with authentic year-`Y` primary visuals and textual testimonies (`dom.lndb.lv`, *Periodika*, `likumi.lv`, LNA).
2. **Wave 2 — Technical Asset Hygiene & Preview Honesty:**
   - Download and archive the **17 fragile non-Wikimedia external hotlinks** into `atteli/`, re-scan the **18 critical `<350 px` thumbnails** (`1861, 1865, 1868–1869, 1974, 1976, 1998, 2000, 2004, 2006, 2009`), and compress the **9 bloated `>800 KB` scans** (`1864, 1868, 1869, 1991, 1992`).
   - Surface non-contemporary photo dates in `cardData.artifacts[i].caption` across all **93 pre-2000** and **15 post-2000** modern-photo cards, and tighten the **132 `>220`-char previews** to `110–175` characters.
3. **Wave 3 — Primary-Source Upgrade of the 43 Wikipedia-Only Years:**
   - Prioritize historical turning points currently resting 100% on Wikipedia (`1904, 1907–1909, 1915, 1917, 1919, 1932, 1936, 1941, 1944, 1955, 1959, 1981, 1985–1986, 2001, 2003, 2005, 2007–2008`), replacing secondary summaries and `Ai == Li` duplicates with digitized contemporary press, archival documents, and regional household data.

---

## 6. Complete 210-Year Audit Scorecard (`1817–2026`)

*Legend:* Scores follow the 1–5 Card Quality Scale (`5` = Exemplary, `4` = Strong, `3` = Acceptable, `2` = Weak, `1` = Defective / Hard Disqualifier). **Batch:** `LNB/Archival` = Local archival primary batch; `Scholarly` = Early scholarly/primary hybrid; `Scan Exp.` = 1861–1874 newspaper-scan batch; `Wiki/Synth.` = Wikipedia/secondary synthesis batch.

| Year | Batch | A1 | A2 | A3 | L1 | L2 | L3 | Mean | Key Audit Flags / Notes |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| [1817.html](1817.html) | Scholarly | 2 | 3 | 3 | 3 | 3 | 3 | **2.83** | A1:hotlink (Omeka), A3:2-imgs-in-HTML |
| [1818.html](1818.html) | Scholarly | 2 | 3 | 3 | 3 | 3 | 3 | **2.83** | A1:hotlink (Omeka), A3:hidden-photo-date, L1:272c |
| [1819.html](1819.html) | Scholarly | 3 | 3 | 3 | 3 | 3 | 3 | **3.00** | A2:2-imgs-in-HTML, A2~L2 topic overlap |
| [1820.html](1820.html) | Scholarly | 3 | 4 | 5 | 5 | 2 | 3 | **3.67** | Strong LVVA corvée quote in L1; L2==A2 |
| [1821.html](1821.html) | Scholarly | 3 | 1 | 3 | 3 | 2 | 3 | **2.50** | A2:broken `alt="\"` + hotlink, L2==A2, L1:293c |
| [1822.html](1822.html) | Scholarly | 4 | 4 | 3 | 1 | 3 | 2 | **2.83** | L1:bare-URL (`uzvardi.lv/`), Wiki-L3 |
| [1823.html](1823.html) | Scholarly | 2 | 3 | 3 | 3 | 2 | 2 | **2.50** | A1:hotlink (Omeka), Wiki-L2/L3 |
| [1824.html](1824.html) | Scholarly | 3 | 4 | 3 | 3 | 2 | 3 | **3.00** | Exemplary `unverified` calibration on L3 (321c); L2==A2 |
| [1825.html](1825.html) | Scholarly | 1 | 3 | 3 | 3 | 2 | 2 | **2.33** | A1:anachronism (1862 bathhouse) + bare-URL, Wiki-L2/L3 |
| [1826.html](1826.html) | Scholarly | 3 | 3 | 3 | 3 | 2 | 2 | **2.67** | L2==A2, Wiki-L3 |
| [1827.html](1827.html) | Scholarly | 3 | 4 | 3 | 3 | 2 | 2 | **2.83** | L2==A2, Wiki-L3 |
| [1828.html](1828.html) | Scholarly | 3 | 3 | 3 | 2 | 3 | 3 | **2.83** | Wiki-L1, A3~L3 topic overlap |
| [1829.html](1829.html) | Scholarly | 3 | 3 | 3 | 3 | 3 | 2 | **2.83** | A2:hidden-photo-date, Wiki-L3 |
| [1830.html](1830.html) | Scholarly | 3 | 3 | 3 | 3 | 3 | 2 | **2.83** | A3:hidden-photo-date, Wiki-L3 |
| [1831.html](1831.html) | Wiki/Synth. | 3 | 4 | 4 | 2 | 2 | 2 | **2.83** | L1==A1, L2==A2, L3==A3 |
| [1832.html](1832.html) | Wiki/Synth. | 4 | 3 | 3 | 2 | 2 | 1 | **2.50** | L1==A1, Wiki-L2, L3:prompt-leak |
| [1833.html](1833.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1834.html](1834.html) | Wiki/Synth. | 1 | 3 | 3 | 1 | 2 | 2 | **2.00** | A1:bare-URL, L1:bare-URL (`raduraksti`), Wiki-L2/L3 |
| [1835.html](1835.html) | Wiki/Synth. | 1 | 3 | 3 | 1 | 1 | 1 | **1.67** | A1/L1:bare-URL (`uzvardi.lv`), L2/L3:prompt-leak |
| [1836.html](1836.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 3 | 2 | **2.67** | L1==A1, Wiki-L3, A1/A2:hidden-photo-date |
| [1837.html](1837.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (1840s Vecķērves), 100% Wiki |
| [1838.html](1838.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (~1929 Ķirzaciņa), L2==A2, 100% Wiki |
| [1839.html](1839.html) | Wiki/Synth. | 4 | 3 | 4 | 3 | 3 | 3 | **3.33** | A2:hidden-photo-date |
| [1840.html](1840.html) | Wiki/Synth. | 3 | 1 | 3 | 2 | 2 | 3 | **2.33** | A2:anachronism (1854–59 Great Guild), Wiki-L1/L2 |
| [1841.html](1841.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | L1==A1, Wiki-L2/L3 |
| [1842.html](1842.html) | Wiki/Synth. | 3 | 1 | 3 | 3 | 2 | 2 | **2.33** | A2:anachronism (1853 Valka seminary), 100% Wiki |
| [1843.html](1843.html) | Wiki/Synth. | 3 | 3 | 3 | 1 | 2 | 2 | **2.33** | L1:prompt-leak, 100% Wiki |
| [1844.html](1844.html) | Wiki/Synth. | 3 | 3 | 4 | 1 | 3 | 2 | **2.67** | L1:prompt-leak, L3==A3, A3:264c |
| [1845.html](1845.html) | Wiki/Synth. | 3 | 1 | 3 | 2 | 2 | 3 | **2.33** | A2:anachronism (later museum building), Wiki-L1, L2==A2 |
| [1846.html](1846.html) | Wiki/Synth. | 3 | 3 | 4 | 2 | 2 | 3 | **2.83** | A1:hidden-photo-date, Wiki-L1/L2 |
| [1847.html](1847.html) | Wiki/Synth. | 3 | 1 | 3 | 2 | 2 | 2 | **2.17** | A2:anachronism (1864–66 Small Guild), 100% Wiki |
| [1848.html](1848.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, A2~L2 topic overlap |
| [1849.html](1849.html) | Wiki/Synth. | 3 | 3 | 3 | 1 | 1 | 1 | **2.00** | L1/L2/L3:prompt-leak, 100% Wiki |
| [1850.html](1850.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | L1==A1, L2==A2, Wiki-L3 |
| [1851.html](1851.html) | Scholarly | 2 | 3 | 3 | 3 | 1 | 3 | **2.50** | A1:hotlink (Omeka), L2:untranslated-EN paragraph |
| [1852.html](1852.html) | Scholarly | 2 | 5 | 3 | 2 | 3 | 2 | **2.83** | A1:hotlink (Omeka), Wiki-L1/L3 |
| [1853.html](1853.html) | Scholarly | 2 | 3 | 3 | 2 | 3 | 3 | **2.67** | A1:hotlink (Omeka), Wiki-L1 |
| [1854.html](1854.html) | Scholarly | 2 | 3 | 3 | 3 | 3 | 1 | **2.50** | A1:hotlink (Omeka), L3:untranslated-EN preview |
| [1855.html](1855.html) | Scholarly | 2 | 3 | 3 | 3 | 3 | 2 | **2.67** | A1:hotlink (Omeka), A2~L2 overlap, Wiki-L3 |
| [1856.html](1856.html) | LNB/Archival | 5 | 4 | 5 | 5 | 4 | 5 | **4.67** | Strong primary set; 1-domain (`dom.lndb.lv`), A2 portrait AR |
| [1857.html](1857.html) | Scholarly | 2 | 2 | 3 | 5 | 3 | 3 | **3.00** | A1:hotlink (Omeka), A2:API-thumbnail hotlink |
| [1858.html](1858.html) | LNB/Archival | 3 | 4 | 3 | 2 | 5 | 2 | **3.17** | A1==L1, A3==L3 shared PDF sources |
| [1859.html](1859.html) | LNB/Archival | 5 | 5 | 3 | 4 | 5 | 2 | **4.00** | A3==L3 shared PDF, 1-domain (`dom.lndb.lv`) |
| [1860.html](1860.html) | LNB/Archival | 5 | 4 | 5 | 5 | 4 | 4 | **4.50** | Strong primary set; 1-domain (`dom.lndb.lv`) |
| [1861.html](1861.html) | Scan Exp. | 2 | 2 | 5 | 4 | 2 | 3 | **3.00** | A1:159×450 illegible sliver, A2:text-crop, L2==A2 |
| [1862.html](1862.html) | Scan Exp. | 2 | 2 | 2 | 2 | 2 | 2 | **2.00** | A1–A3:text-crops (A1 Estonian Paistu), A1–A3==L1–L3 |
| [1863.html](1863.html) | Scan Exp. | 2 | 2 | 3 | 1 | 1 | 1 | **1.67** | A1/A2:text-crops, L1–L3:content-free meta-descriptions |
| [1864.html](1864.html) | Scan Exp. | 2 | 2 | 2 | 4 | 2 | 2 | **2.33** | A1–A3:text-crops (`1864-3` 1.17 MB), L2==A2, L3==A3 |
| [1865.html](1865.html) | Scan Exp. | 2 | 2 | 2 | 1 | 1 | 1 | **1.50** | A1–A3:low-res, L1/L2:book-cover-only, L3:photo-as-L |
| [1866.html](1866.html) | Scan Exp. | 1 | 1 | 3 | 2 | 2 | 3 | **2.00** | A1/A2:no `<img>` in HTML, A1:HTML/JSON mismatch, A2:bitstream URL |
| [1867.html](1867.html) | Scan Exp. | 1 | 1 | 2 | 2 | 1 | 1 | **1.33** | A1/A2:no `<img>` + dup `123805.png`, L2/L3:content-free, 3rd `<h2>` |
| [1868.html](1868.html) | Scan Exp. | 2 | 1 | 2 | 2 | 1 | 4 | **2.00** | A2/L2:Fraktur misreading (`skattu spehlehm`→chess), 2.4 MB scans |
| [1869.html](1869.html) | Scan Exp. | 3 | 2 | 2 | 2 | 2 | 2 | **2.17** | A2/A3:180px thumbnails, A1/A2==L1/L2 |
| [1870.html](1870.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 5 | **4.83** | Exemplary primary set; 1-domain (`dom.lndb.lv`) |
| [1871.html](1871.html) | Scan Exp. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | A1==L1, A2==L2, A3==L3 (3×2 source duplication) |
| [1872.html](1872.html) | Scan Exp. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | A1==L1, A2==L2, A3==L3 (3×2 source duplication) |
| [1873.html](1873.html) | Scan Exp. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | A1==L1, A2==L2, A3==L3, 1-domain |
| [1874.html](1874.html) | Scan Exp. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | A1==L1, A2==L2, A3==L3, 1-domain |
| [1875.html](1875.html) | Scholarly | 1 | 3 | 3 | 2 | 3 | 2 | **2.33** | A1:anachronism (1960s Ainaži building), A1–A3~L1–L3 overlap |
| [1876.html](1876.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 4 | **4.67** | Strong primary set; 1-domain (`dom.lndb.lv`) |
| [1877.html](1877.html) | LNB/Archival | 4 | 5 | 5 | 5 | 4 | 4 | **4.50** | Strong primary set; 1-domain (`dom.lndb.lv`) |
| [1878.html](1878.html) | LNB/Archival | 4 | 4 | 5 | 5 | 5 | 5 | **4.67** | Benchmark 19th-c. rigor & purchasing power; A1/A2 extreme AR |
| [1879.html](1879.html) | LNB/Archival | 4 | 4 | 5 | 5 | 4 | 5 | **4.50** | Strong primary set; 1-domain (`dom.lndb.lv`) |
| [1880.html](1880.html) | Wiki/Synth. | 3 | 4 | 3 | 2 | 2 | 1 | **2.50** | L1==A1, L2==A2, L3:prompt-leak |
| [1881.html](1881.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1882.html](1882.html) | Wiki/Synth. | 3 | 3 | 4 | 3 | 1 | 2 | **2.67** | L2:bare-URL (`rlb.lv`), L3==A3 |
| [1883.html](1883.html) | Wiki/Synth. | 3 | 4 | 4 | 1 | 2 | 2 | **2.67** | L1:prompt-leak, L1==L3 (Manasein), L2==A2 |
| [1884.html](1884.html) | Wiki/Synth. | 3 | 3 | 4 | 1 | 3 | 2 | **2.67** | L1:prompt-leak, L3==A3, A1/A2:hidden-photo-date |
| [1885.html](1885.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1886.html](1886.html) | Wiki/Synth. | 4 | 1 | 3 | 2 | 1 | 2 | **2.17** | A2/L2:bare-URL (`periodika.lv/`), L1==A1, Wiki-L3 |
| [1887.html](1887.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1888.html](1888.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1889.html](1889.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, L3:275c |
| [1890.html](1890.html) | Scholarly | 2 | 4 | 3 | 2 | 3 | 3 | **2.83** | A1:hotlink (Omeka), A2:`unverified`, Wiki-L1 |
| [1891.html](1891.html) | Wiki/Synth. | 3 | 3 | 4 | 2 | 2 | 2 | **2.67** | Wiki-L1/L2, L3==A3 |
| [1892.html](1892.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 3 | **2.67** | Wiki-L1/L2 |
| [1893.html](1893.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 1 | 2 | **2.33** | L2:prompt-leak, 100% Wiki |
| [1894.html](1894.html) | Wiki/Synth. | 3 | 4 | 3 | 2 | 2 | 2 | **2.67** | L1==A1 (1909 photo for 1894), L2==A2, Wiki-L3 |
| [1895.html](1895.html) | Wiki/Synth. | 4 | 3 | 3 | 2 | 2 | 2 | **2.67** | Wiki-L1–L3 |
| [1896.html](1896.html) | Wiki/Synth. | 1 | 3 | 3 | 1 | 1 | 1 | **1.67** | A1/L2:bare-URL (`emuzejs.lnvm.lv`), L1–L3:prompt-leak |
| [1897.html](1897.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1898.html](1898.html) | Wiki/Synth. | 4 | 3 | 4 | 2 | 3 | 2 | **3.00** | L1==A1, L3==A3 (`308c`) |
| [1899.html](1899.html) | Wiki/Synth. | 3 | 3 | 3 | 4 | 2 | 4 | **3.17** | Wiki-L2 |
| [1900.html](1900.html) | Wiki/Synth. | 3 | 4 | 1 | 2 | 2 | 2 | **2.33** | A3:anachronism (1901 Jaunmoku Palace), L1==A1, L2==A2 |
| [1901.html](1901.html) | Wiki/Synth. | 1 | 3 | 2 | 2 | 2 | 3 | **2.17** | A1:anachronism (horse tram for electric tram), A3:modern statue |
| [1902.html](1902.html) | Wiki/Synth. | 3 | 3 | 1 | 1 | 2 | 1 | **1.83** | A3:anachronism (1903 facade), L1/L3:prompt-leak, 100% Wiki |
| [1903.html](1903.html) | Wiki/Synth. | 4 | 3 | 3 | 2 | 2 | 2 | **2.67** | 100% Wiki |
| [1904.html](1904.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1905.html](1905.html) | Wiki/Synth. | 2 | 3 | 4 | 2 | 3 | 2 | **2.67** | A1:Soviet monument for 1905, L1==A1, L3==A3 |
| [1906.html](1906.html) | Wiki/Synth. | 3 | 4 | 3 | 1 | 2 | 2 | **2.50** | L1:prompt-leak, L2==A2 (`291c`), Wiki-L3 |
| [1907.html](1907.html) | Wiki/Synth. | 3 | 3 | 4 | 1 | 1 | 1 | **2.17** | L1–L3:prompt-leak, 100% Wiki |
| [1908.html](1908.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (1912 Russo-Balt fire truck), 100% Wiki |
| [1909.html](1909.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (later Russo-Balt variant), 100% Wiki |
| [1910.html](1910.html) | Wiki/Synth. | 4 | 4 | 3 | 2 | 2 | 2 | **2.83** | L1==A1 (`290c`), L2==A2, Wiki-L3 |
| [1911.html](1911.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1912.html](1912.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1913.html](1913.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | Wiki-L1/L3, L2==A2 |
| [1914.html](1914.html) | Wiki/Synth. | 3 | 3 | 3 | 3 | 3 | 3 | **3.00** | Secondary synthesis (`enciklopedija.lv`), hotlinked visuals |
| [1915.html](1915.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 1 | **2.33** | L3:prompt-leak, 100% Wiki |
| [1916.html](1916.html) | Wiki/Synth. | 3 | 4 | 3 | 2 | 2 | 2 | **2.67** | Wiki-L1/L3, L2==A2 |
| [1917.html](1917.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1918.html](1918.html) | Wiki/Synth. | 4 | 3 | 3 | 2 | 5 | 5 | **3.67** | Strong primary quotes in L2/L3; L1==A1 |
| [1919.html](1919.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | A2==L2, 100% Wiki |
| [1920.html](1920.html) | Wiki/Synth. | 3 | 1 | 4 | 3 | 1 | 2 | **2.33** | A2:anachronism (1926 Majori house), L2:prompt-leak, L3==A3 |
| [1921.html](1921.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | Wiki-L1/L3, L2==A2 |
| [1922.html](1922.html) | Wiki/Synth. | 3 | 4 | 4 | 2 | 2 | 4 | **3.17** | Wiki-L1, L2==A2, A3~L3 overlap |
| [1923.html](1923.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 3 | **2.67** | Wiki-L1 (`312c`), L2==A2 |
| [1924.html](1924.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (2011 Open-Air Museum aerial), 100% Wiki |
| [1925.html](1925.html) | Wiki/Synth. | 3 | 1 | 3 | 1 | 1 | 2 | **1.83** | A2:anachronism (post-WWII Radio House), L1/L2:bare-URL |
| [1926.html](1926.html) | Wiki/Synth. | 3 | 3 | 3 | 3 | 3 | 3 | **3.00** | Secondary synthesis (`enciklopedija.lv`), hotlinked visuals |
| [1927.html](1927.html) | Wiki/Synth. | 3 | 3 | 4 | 2 | 3 | 2 | **2.83** | Wiki-L1, L3==A3 |
| [1928.html](1928.html) | Wiki/Synth. | 2 | 4 | 3 | 2 | 2 | 2 | **2.50** | A1:weak metonymy (Laima for rural floods), Wiki-L1, L2/L3==A2/A3 |
| [1929.html](1929.html) | Wiki/Synth. | 3 | 2 | 3 | 2 | 2 | 2 | **2.33** | A2:later grave monument, A1==L1, 100% Wiki |
| [1930.html](1930.html) | Wiki/Synth. | 4 | 1 | 1 | 3 | 2 | 1 | **2.00** | A2:wrong cinema (*Splendid Palace* vs *Palladium*), A3/L3:bare-URL |
| [1931.html](1931.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 3 | 2 | **2.67** | Wiki-L1/L3 |
| [1932.html](1932.html) | Wiki/Synth. | 1 | 3 | 1 | 2 | 2 | 2 | **1.83** | A1:1939 radio ad, A3:1950 DP-camp photo, 100% Wiki |
| [1933.html](1933.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 3 | **2.33** | A1:anachronism (Jelgava station for Liepāja factory), L1==A1 |
| [1934.html](1934.html) | Wiki/Synth. | 1 | 4 | 4 | 2 | 2 | 2 | **2.50** | A1:wrong Karosta facility, L1–L3==A1–A3 |
| [1935.html](1935.html) | Wiki/Synth. | 4 | 3 | 1 | 2 | 2 | 2 | **2.33** | A3:1938 Riga Castle photo, A1==L1, Wiki-L2/L3 |
| [1936.html](1936.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1937.html](1937.html) | Wiki/Synth. | 3 | 3 | 3 | 1 | 2 | 2 | **2.33** | L1:prompt-leak, Wiki-L2, L3==A3 |
| [1938.html](1938.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 3 | **2.67** | Wiki-L1, A2==L2 |
| [1939.html](1939.html) | Wiki/Synth. | 3 | 4 | 4 | 2 | 2 | 2 | **2.83** | Wiki-L1, L2==A2, L3==A3 |
| [1940.html](1940.html) | Wiki/Synth. | 3 | 4 | 4 | 1 | 2 | 2 | **2.67** | L1:prompt-leak, L2==A2, L3==A3 |
| [1941.html](1941.html) | Wiki/Synth. | 3 | 3 | 1 | 2 | 2 | 2 | **2.17** | A3:Feb 1944 Lohse photo undisclosed, 100% Wiki |
| [1942.html](1942.html) | Wiki/Synth. | 3 | 3 | 4 | 2 | 2 | 2 | **2.67** | Wiki-L1/L2, L3==A3 |
| [1943.html](1943.html) | Wiki/Synth. | 3 | 3 | 4 | 2 | 2 | 1 | **2.50** | Wiki-L1/L2, L3:prompt-leak |
| [1944.html](1944.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki |
| [1945.html](1945.html) | Wiki/Synth. | 3 | 4 | 3 | 3 | 2 | 3 | **3.00** | L2==A2 |
| [1946.html](1946.html) | Wiki/Synth. | 1 | 1 | 1 | 2 | 2 | 2 | **1.50** | A1:1947 Moscow card, A2:1950s skyscraper, A3:1984 envelope |
| [1947.html](1947.html) | Wiki/Synth. | 4 | 3 | 3 | 2 | 2 | 4 | **3.00** | L1==A1, L2==A2 |
| [1948.html](1948.html) | Wiki/Synth. | 3 | 3 | 3 | 3 | 3 | 3 | **3.00** | Secondary synthesis, A1/A3:hidden-photo-date |
| [1949.html](1949.html) | Wiki/Synth. | 4 | 2 | 2 | 2 | 2 | 2 | **2.33** | A2:2022 museum exterior, A3:Vilnius exhibit, L1/L3==A1/A3 |
| [1950.html](1950.html) | Wiki/Synth. | 3 | 1 | 3 | 2 | 4 | 2 | **2.50** | A2:anachronism (completed late-1950s skyscraper), Wiki-L1/L3 |
| [1951.html](1951.html) | Wiki/Synth. | 3 | 3 | 4 | 3 | 1 | 2 | **2.67** | L2:prompt-leak, L3==A3 |
| [1952.html](1952.html) | Wiki/Synth. | 1 | 3 | 3 | 1 | 2 | 2 | **2.00** | A1:2010 train in Georgia, L1:bare-URL (`enciklopedija.lv`) |
| [1953.html](1953.html) | Wiki/Synth. | 3 | 4 | 3 | 2 | 2 | 2 | **2.67** | Wiki-L1/L3, L2==A2 |
| [1954.html](1954.html) | Wiki/Synth. | 3 | 3 | 1 | 2 | 2 | 2 | **2.17** | A3:1988 Pelše postal envelope crop, Wiki-L1, L2/L3==A2/A3 |
| [1955.html](1955.html) | Wiki/Synth. | 3 | 3 | 2 | 2 | 2 | 2 | **2.33** | A3:1959 Kremlin portrait, 100% Wiki |
| [1956.html](1956.html) | Wiki/Synth. | 1 | 1 | 3 | 1 | 1 | 2 | **1.50** | A1/L1:dead `archiv.org.lv`, 7 bare URLs, A2:Budapest photo |
| [1957.html](1957.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | Wiki-L1/L2, L3==A3 |
| [1958.html](1958.html) | Wiki/Synth. | 3 | 3 | 1 | 2 | 2 | 2 | **2.17** | A3:1988 Pelše envelope (dup of `1954 A3`), Wiki-L1/L3 |
| [1959.html](1959.html) | Wiki/Synth. | 3 | 3 | 2 | 2 | 2 | 2 | **2.33** | A3:Leipzig photo undisclosed in `cardData`, 100% Wiki |
| [1960.html](1960.html) | LNB/Archival | 5 | 5 | 5 | 1 | 3 | 3 | **3.67** | Strong local artifacts; L1:dead `archiv.org.lv` URL |
| [1961.html](1961.html) | LNB/Archival | 5 | 5 | 5 | 1 | 3 | 3 | **3.67** | L1:photo-as-L (67c), L2/L3:certificate visual descriptions |
| [1962.html](1962.html) | LNB/Archival | 5 | 5 | 5 | 2 | 3 | 4 | **4.00** | L1:`filmas.lv` synopsis, L2:certificate visual description |
| [1963.html](1963.html) | LNB/Archival | 5 | 4 | 5 | 1 | 2 | 2 | **3.17** | L1:photo-as-L, L2:film synopsis, L3:newsreel catalog |
| [1964.html](1964.html) | LNB/Archival | 5 | 5 | 5 | 4 | 1 | 1 | **3.50** | L2/L3:photo-as-L |
| [1965.html](1965.html) | LNB/Archival | 5 | 2 | 5 | 1 | 2 | 1 | **2.67** | A2:class-drift, L1/L3:photo-as-L, L2:film synopsis |
| [1966.html](1966.html) | LNB/Archival | 4 | 5 | 5 | 1 | 1 | 2 | **3.00** | A1:69c, L1/L2:photo-as-L, L3:newsreel catalog |
| [1967.html](1967.html) | LNB/Archival | 5 | 5 | 5 | 1 | 2 | 2 | **3.33** | L1:photo-as-L, L2:newsreel catalog, L3:film synopsis |
| [1968.html](1968.html) | LNB/Archival | 5 | 4 | 3 | 2 | 1 | 2 | **2.83** | A3==L3, L1:newsreel catalog, L2:photo-as-L |
| [1969.html](1969.html) | LNB/Archival | 5 | 4 | 5 | 1 | 2 | 2 | **3.17** | L1:photo-as-L, L2:film synopsis, L3:newsreel catalog |
| [1970.html](1970.html) | LNB/Archival | 5 | 5 | 4 | 4 | 4 | 2 | **4.00** | 4/6 cards from *Zvaigzne* Nr. 21; L3:newsreel catalog |
| [1971.html](1971.html) | LNB/Archival | 5 | 4 | 4 | 1 | 1 | 3 | **3.00** | L1/L2:photo-as-L, L3:certificate visual, 1-domain |
| [1972.html](1972.html) | LNB/Archival | 4 | 5 | 4 | 1 | 1 | 5 | **3.33** | A1:57c, L1/L2:photo-as-L; L3 strong 17-communists letter |
| [1973.html](1973.html) | LNB/Archival | 4 | 5 | 4 | 1 | 5 | 1 | **3.33** | A1:62c, L1/L3:photo-as-L; L2 strong Ķelne diary voice |
| [1974.html](1974.html) | LNB/Archival | 5 | 2 | 5 | 2 | 1 | 1 | **2.67** | A2:336×600 low-res, L1:film synopsis, L2/L3:photo-as-L |
| [1975.html](1975.html) | LNB/Archival | 4 | 5 | 5 | 3 | 1 | 1 | **3.17** | L1:certificate visual, L2:poster-as-L, L3:photo-as-L |
| [1976.html](1976.html) | LNB/Archival | 5 | 2 | 5 | 2 | 4 | 2 | **3.33** | A2:266×400 low-res, L1/L3:`filmas.lv` synopses |
| [1977.html](1977.html) | LNB/Archival | 4 | 5 | 4 | 1 | 2 | 4 | **3.33** | L1:photo-as-L, L2:`filmas.lv` synopsis |
| [1978.html](1978.html) | LNB/Archival | 5 | 5 | 5 | 4 | 1 | 1 | **3.50** | L2/L3:photo-as-L |
| [1979.html](1979.html) | LNB/Archival | 5 | 5 | 5 | 1 | 1 | 5 | **3.67** | L1:poster-as-L, L2:photo-as-L; L3 strong Baltic Charter |
| [1980.html](1980.html) | LNB/Archival | 5 | 5 | 5 | 4 | 4 | 4 | **4.50** | Clean archival press set & propaganda framing; 1-domain |
| [1981.html](1981.html) | Wiki/Synth. | 3 | 2 | 2 | 2 | 2 | 2 | **2.17** | A2:1988 photo, A3:1974 Brezhnev photo, 100% Wiki |
| [1982.html](1982.html) | Wiki/Synth. | 3 | 2 | 2 | 2 | 2 | 2 | **2.17** | A2:post-1983 museum label, A3:1974 Andropov, Wiki-L1/L3 |
| [1983.html](1983.html) | Wiki/Synth. | 1 | 1 | 1 | 1 | 1 | 1 | **1.00** | All 6 cards cite dead domain `archiv.org.lv/1983/` |
| [1984.html](1984.html) | Wiki/Synth. | 3 | 3 | 2 | 2 | 2 | 2 | **2.33** | A3:Chernenko Kremlin portrait, Wiki-L1/L2, L3==A3 |
| [1985.html](1985.html) | Wiki/Synth. | 3 | 1 | 2 | 2 | 2 | 2 | **2.00** | A2:anachronism (2022 rebuilt Mežaparks stage), 100% Wiki |
| [1986.html](1986.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, A1–A3:hidden-photo-date |
| [1987.html](1987.html) | Wiki/Synth. | 1 | 3 | 3 | 2 | 2 | 2 | **2.17** | A1:anachronism (post-1991 NAF honor guard), L1==A1 |
| [1988.html](1988.html) | Wiki/Synth. | 3 | 2 | 3 | 2 | 3 | 2 | **2.50** | A2:2009 museum facade, Wiki-L1/L3 |
| [1989.html](1989.html) | Wiki/Synth. | 3 | 2 | 2 | 2 | 2 | 1 | **2.00** | A2:2009 photo, A3:2015 photo, L3:bare-URL (`likumi.lv/`) |
| [1990.html](1990.html) | LNB/Archival | 5 | 5 | 5 | 4 | 3 | 4 | **4.33** | Strong primary set; L2 pre-event festival announcement |
| [1991.html](1991.html) | LNB/Archival | 5 | 4 | 5 | 4 | 3 | 5 | **4.33** | Strong primary set; `1991-2` 897 KB, L2 planned tour |
| [1992.html](1992.html) | LNB/Archival | 4 | 4 | 5 | 5 | 1 | 4 | **3.83** | `1992-1.png` 1.07 MB; L2:LETA photo-as-L |
| [1993.html](1993.html) | LNB/Archival | 4 | 5 | 5 | 5 | 1 | 4 | **4.00** | L2:photo-as-L |
| [1994.html](1994.html) | LNB/Archival | 5 | 5 | 5 | 5 | 1 | 4 | **4.17** | Exemplary L1 purchasing power; L2:playbill-as-L |
| [1995.html](1995.html) | LNB/Archival | 5 | 5 | 5 | 5 | 2 | 4 | **4.33** | L2:CD tracklist catalog entry |
| [1996.html](1996.html) | LNB/Archival | 2 | 4 | 5 | 4 | 2 | 4 | **3.50** | A1:chief agronomist class-drift, L2:embassy gift drift |
| [1997.html](1997.html) | LNB/Archival | 5 | 4 | 5 | 5 | 4 | 4 | **4.50** | Clean multi-source primary set |
| [1998.html](1998.html) | LNB/Archival | 5 | 4 | 2 | 5 | 4 | 4 | **4.00** | A3:350×239 low-res thumbnail |
| [1999.html](1999.html) | LNB/Archival | 5 | 4 | 5 | 5 | 2 | 4 | **4.17** | L2:RIXC audio stream metadata |
| [2000.html](2000.html) | LNB/Archival | 2 | 2 | 2 | 4 | 4 | 2 | **2.67** | A1–A3:`<=350px` thumbnails, L3:class-drift, 100% *Vēstnesis* |
| [2001.html](2001.html) | Wiki/Synth. | 3 | 2 | 2 | 2 | 2 | 2 | **2.17** | A2:Zoo gates metonymy, A3:2013 photo, 100% Wiki |
| [2002.html](2002.html) | Wiki/Synth. | 3 | 3 | 2 | 4 | 2 | 2 | **2.67** | A3:2013 Repše photo, A2/A3~L2/L3 overlap; L1 strong CSB |
| [2003.html](2003.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, 3×2 topic duplication |
| [2004.html](2004.html) | LNB/Archival | 2 | 2 | 2 | 5 | 4 | 4 | **3.17** | Exemplary L1 1-lat basket; A1–A3:`280–300px` low-res PNGs |
| [2005.html](2005.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, 3×2 topic duplication |
| [2006.html](2006.html) | LNB/Archival | 2 | 5 | 5 | 5 | 4 | 4 | **4.17** | A1:`200×200` (12 KB) coin thumbnail |
| [2007.html](2007.html) | Wiki/Synth. | 3 | 2 | 3 | 2 | 2 | 2 | **2.33** | A2:2006 hockey photo for Sensation White, L1==L2, 100% Wiki |
| [2008.html](2008.html) | Wiki/Synth. | 3 | 3 | 3 | 2 | 2 | 2 | **2.50** | 100% Wiki, 3×2 topic duplication |
| [2009.html](2009.html) | LNB/Archival | 5 | 5 | 2 | 5 | 4 | 5 | **4.33** | Exemplary *simtlatnieki* & ST ruling; A3:`312×200` (15 KB) |
| [2010.html](2010.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 5 | **4.83** | Clean primary set |
| [2011.html](2011.html) | LNB/Archival | 5 | 5 | 5 | 5 | 5 | 4 | **4.83** | Clean primary set |
| [2012.html](2012.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 4 | **4.67** | Clean primary set (minor A3 BMX class-fit note) |
| [2013.html](2013.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 5 | **4.83** | Clean primary set |
| [2014.html](2014.html) | LNB/Archival | 5 | 5 | 5 | 5 | 5 | 5 | **5.00** | **Project gold standard** across all 40 criteria |
| [2015.html](2015.html) | LNB/Archival | 5 | 5 | 5 | 5 | 5 | 4 | **4.83** | Clean primary set |
| [2016.html](2016.html) | LNB/Archival | 5 | 5 | 5 | 5 | 4 | 4 | **4.67** | Clean primary set |
| [2017.html](2017.html) | LNB/Archival | 5 | 5 | 2 | 5 | 2 | 4 | **3.83** | Exemplary A1/L1/L3; A3:ceremony drift, L2:pre-event notice |
| [2018.html](2018.html) | Wiki/Synth. | 3 | 3 | 2 | 3 | 2 | 5 | **3.00** | A1:2024 photo, A3:2009 photo, 3×2 topic overlap |
| [2019.html](2019.html) | LNB/Archival | 5 | 5 | 5 | 4 | 4 | 4 | **4.50** | Clean multi-source primary set |
| [2020.html](2020.html) | Wiki/Synth. | 3 | 1 | 3 | 1 | 1 | 1 | **1.67** | 7 bare root-domain URLs across A2, L1, L2, L3 |
| [2021.html](2021.html) | Wiki/Synth. | 2 | 3 | 2 | 2 | 4 | 2 | **2.50** | A1:pre-2016 Panoramio photo, A3:2012 Levits photo, L1/L3==A1/A3 |
| [2022.html](2022.html) | Wiki/Synth. | 4 | 3 | 2 | 4 | 2 | 2 | **2.83** | Strong local CSB A1; A3:Saeima facade metonymy, L2/L3==A2/A3 |
| [2023.html](2023.html) | Wiki/Synth. | 2 | 3 | 3 | 2 | 2 | 2 | **2.33** | A1:2022 tram filler, A2:2022 photo, L1/L2==A1/A2, Wiki-L3 |
| [2024.html](2024.html) | Wiki/Synth. | 3 | 3 | 3 | 3 | 2 | 2 | **2.67** | A1:2022 photo, A2:Feb 2025 photo (hidden in `cardData`), L2/L3==A2/A3 |
| [2025.html](2025.html) | Wiki/Synth. | 2 | 2 | 2 | 1 | 1 | 2 | **1.67** | A1–A3:undated stock exteriors, L1/L2:bare `stat.gov.lv/` (`254–258c`) |
| [2026.html](2026.html) | Wiki/Synth. | 2 | 2 | 2 | 3 | 1 | 1 | **1.83** | A1:fragile `?itok=` hotlink, A2/A3:2019/2012 facades, L2/L3:4 bare URLs |
