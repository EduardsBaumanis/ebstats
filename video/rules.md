# Video Background Scenery Generation Rules (`1800–Today`)

Goal: generate a visually unified set of **16:9 widescreen** background sceneries (`1800–2026`) for a Latvian history game video using **Nano Banana 3** (Antigravity's built-in `image-generator` subagent). Every image must sit quietly behind overlaid game typography without visual chaos, while showing subtle, historically grounded artistic evolution across the timeline.

**Every timeline image must be inspired by its own testimony (*liecība*) in [`../laika linija/`](../laika%20linija/NOTEIKUMI.md).** The testimony decides *what* is shown; the style, layout, and era rules below decide *how* it is shown. See Section 0.

> **Scope boundary:** AI-generated images belong **only** in `video/` (style anchors) and [`../linija bildes/`](../linija%20bildes/) (timeline testimony sceneries). Never place generated or AI-edited images into [`../ainavas/`](../ainavas/rules.md), [`../cilvēki/`](../cilvēki/rules.md), or [`../laika linija/atteli/`](../laika%20linija/criteria.md), which require verified archival artworks and photographs.

If the user has not specified the target year/period or text polarity (dark text on daylight mist vs. white text on twilight slate), ask before generating a large batch. Do not ask for the setting (`pilseta` vs. `daba`): take it from the testimony.

---

## 0. Testimony First (Mandatory)

`linija bildes/<year>-<n>.jpg` illustrates `Liecība Nr.<n>` in `laika linija/<year>.html`, and [`../linija.html`](../linija.html) shows it directly above that testimony's excerpt. Before writing any prompt:

1. **Read the full testimony**, including its source line and closing note, in the `Liecības` part of the year page. The `cardData` excerpt alone is too short. Do not use `Artefakts Nr.<n>`, which is a separate item with the same number.
2. **Skip it if there is no testimony:** if the year page is missing or the testimony has `"conf":"none"`, do not generate an image.
3. **Extract the scene facts:** place, season or date, the livelihood or event described, and physical things it names (field, hay, manor, church, workshop, harbor, road).
4. **Choose one main motif** that comes from those facts and can be shown as a quiet landscape or townscape. Write down the phrase it comes from; it goes into the prompt (Section 4).
5. **Check the motif against Section 3** for the exact year. The motif lists there are an era check and a source of supporting detail, never a replacement for the testimony.

**Turning a testimony into a scene:**
- **Place:** use the place where the testimony happens, not where the newspaper was printed. If it names a town, do not substitute Riga or a generic skyline. If no place is given, use a typical setting for that region and social group without implying a specific landmark.
- **Season:** use the season of what is described. Use the document's date only when the content does not imply another season.
- **People and events:** show the place or the traces they leave (sleigh tracks, a mown meadow, a decorated church seen from outside), not the people or the action. The no-people and no-text rules in Section 1 still apply.
- **Laws, statistics, and abstract topics:** show the place or work they affected, not a symbol, document, or emblem.
- **Violence, deportation, and war:** show the quiet place, without gore or spectacle.
- **`Liecība Nr.3` (the 1%):** stay factual and neutral; do not glorify wealth or power.
- **No invented facts:** do not add a named building, event, or disaster that the testimony does not support. Generic supporting scenery is fine.

**Examples from existing images:**

| Image | What the testimony says | Resulting scene |
| :--- | :--- | :--- |
| [`1820-1.jpg`](../linija%20bildes/1820-1.jpg) | Each farmer must mow the manor's meadow and deliver the hay | Summer river meadow with haystacks and drying racks (the document is dated March, but the work described is haymaking) |
| [`1825-1.jpg`](../linija%20bildes/1825-1.jpg) | Freed peasants may not leave their parish for three years; notice dated 5 December | Snowy road passing weathered boundary posts |
| [`1827-1.jpg`](../linija%20bildes/1827-1.jpg) | Farmhands dispute who owns the crop on their wage fields, which must be left sown with rye | Fenced strip of green rye beside bare farmland |

**Relevance test:** if the image would fit almost any other testimony from the same period equally well, the motif is too generic. Choose a more specific one.

---

## 1. Unchanging Visual Constants (*Atmospheric Baltic Tonalism*)

Based on an analysis of all 311 historical artworks across 46 periods in [`../ainavas/`](../ainavas/stats.md), these constants **never change** from 1800 to today so that cuts across centuries feel like one cohesive world:

1. **Aspect Ratio & Camera:**
   - Strict **16:9 horizontal widescreen** (`1344 × 756` native or `1920 × 1080`, exact `1.777` aspect ratio).
   - Panoramic medium-distant viewpoint, eye-level or gently elevated. Never use extreme wide-angle distortion, dutch tilts, or macro close-ups.
2. **Text-Safe Low-Chaos Composition (Mandatory):**
   - **Low horizon:** Place the main horizon line at **`28%–36%` from the bottom edge**.
   - **55%–65% open negative space:** Keep the entire upper-center sky (`x: 15%–85%`, `y: 10%–52%`) and the lower foreground plane (calm water, snow, meadow, sand, or rain-dampened road) as smooth, uninterrupted tonal gradients.
   - **Side-weighted anchors (`16:10` card-preview safe):** Push taller trees, spires, or buildings to the low horizon band or outer thirds (*repoussoir* framing) so no sharp vertical elements cut behind central text, while keeping key motifs inside `x: 6%–94%` so they remain visible in [`../linija.html`](../linija.html)'s `16:10` (`object-fit: cover`) testimony thumbnails.
   - **Low micro-contrast in text zone:** Measured sky luminance standard deviation must stay **`std ≤ 0.065`**.
3. **Medium & Surface Treatment:**
   - Finely blended **matte gouache and thinned oil wash on fine linen/paper**, softened by northern Baltic atmospheric mist or overcast diffusion.
   - **Zero harsh textures:** No chunky palette-knife impasto, no specular glare, no copperplate/woodcut cross-hatching lines (which shimmer under video compression), and no sharp black ink outlines.
4. **Shared Baltic Color Palette (`Mean Saturation: 0.16–0.26`):**
   - Harmonized with [`../shared.css`](../shared.css) and the tonal core of `../ainavas/`:
   - **Daylight Sky & Mist:** Parchment ivory `#E6E1D6`, pale Nordic blue-gray `#C8D5DF`, mist pearl `#CED6DC`, Baltic pewter `#8B97A2`.
   - **Twilight Sky & Shadow:** Deep Baltic dusk slate `#23303E` to `#3E5164`, shadowed winter blue-gray `#586B7D`.
   - **Water & Ice:** Glassy silver-slate `#B9C4CE`, calm Baltic teal-slate `#6E8B9B`, deep river slate `#546879`.
   - **Land, Flora & Timber:** Pale dune sand `#E2DACB`, warm ochre `#A9875A` / `#C2A87D`, raw umber `#6E5A47`, muted pine/moss sage `#4B5E54` / `#5F6F5E` / `#839C83`.
   - **Architecture Accents (sparingly):** Muted brick/tile terracotta `#9A5E4E`, charcoal-slate roof `#495057`, subtle distant window amber `#B8894F` (twilight mode only, max 3–5 faint pinpoints).
5. **Hard Exclusions (Automatic Rejection):**
   - **No text of any kind:** No signs, banners, numbers, inscriptions, artist signatures, or watermarks.
   - **No framing artifacts:** No picture frames, paper borders, museum mats, or stretched-canvas bevel edges.
   - **No people or crowd chaos:** Prefer uninhabited landscapes/townscapes; at most 1–2 tiny, motionless, distant silhouettes (e.g., a far river barge) with no faces or action.
   - **No high-frequency clutter:** No bare twig webs across the sky, no dense lit window grids, no neon, no dramatic storm lightning, and no oversaturated sunsets.

---

## 2. Luminance & Text-Polarity Modes

Choose one consistent luminance mode per video sequence (or use Mode L as baseline and reserve Mode D for night/war/occupation chapters):

| Mode | Target Text Color | Sky Relative Luminance | Required WCAG Contrast | Style Anchor Files in `video/` |
| :--- | :--- | :---: | :---: | :--- |
| **Mode L — Daylight Mist / Overcast** *(Default)* | Dark ink (`#1a1a1a`) | `0.48 – 0.78` (`std ≤ 0.065`) | **`≥ 8.5:1`** (WCAG AAA, no box needed) | [`option-1-1820s-riga-vedute.jpg`](option-1-1820s-riga-vedute.jpg) (`13.6:1`)<br>[`option-2-1905-baltic-thaw-mist.jpg`](option-2-1905-baltic-thaw-mist.jpg) (`10.5:1`)<br>[`option-3-1930s-tonal-town.jpg`](option-3-1930s-tonal-town.jpg) (`9.1:1`)<br>[`option-5-2020s-baltic-coast.jpg`](option-5-2020s-baltic-coast.jpg) (`12.4:1`) |
| **Mode D — Baltic Twilight / Dusk** | White / off-white (`#ffffff` / `#efefef`) | `0.06 – 0.14` (`std ≤ 0.035`) | **`≥ 7.5:1`** (WCAG AAA, no box needed) | [`option-4-1970s-twilight-city.jpg`](option-4-1970s-twilight-city.jpg) (`8.2:1`) |

---

## 3. Controlled Timeline Evolution (`1800–Today`) & Anti-Anachronism Rules

The motif lists below show what is plausible for each era; the testimony (Section 0) decides which motif is used.

Keep camera distance, horizon height, negative space, and palette saturation constant while dialing in **subtle era-specific shifts** in surface feel and historical environment:

### Stage I: `1800–1850` — Classical & Biedermeier Tinted Vedute
- **Subtle style dial:** Warm parchment-ivory sky wash (`#E6E1D6` → `#C9D2D9`), slightly crisper architectural silhouette contours softened by morning river haze, lower saturation (`~0.14–0.18`).
- **Visual references:** [`option-1-1820s-riga-vedute.jpg`](option-1-1820s-riga-vedute.jpg), [`../ainavas/1810-1814/daba-1.jpg`](../ainavas/1810-1814/daba-1.jpg), [`../ainavas/1820-1824/pilseta-1.jpg`](../ainavas/1820-1824/pilseta-1.jpg).
- **Authentic Latvian motifs:** Old Riga church spires and Riga Castle across an open Daugava (wooden river barges/*strūgas* or seasonal wooden raft bridge only), Classical manor estates and ponds, medieval castle ruins on river bluffs (Koknese, Turaida, Cēsis, Kandava), sandy roads, windmills, thatched/shingle farmsteads.
- **Forbidden anachronisms:** Iron/railway bridges (Riga Railway Bridge opened 1872), industrial smokestacks, utility/telegraph poles, multi-story late-19th-century brick apartment blocks, paved asphalt.

### Stage II: `1850–1914` — Romantic Realism to Misty Baltic Impressionism (*Noskaņu ainava*)
- **Subtle style dial:** Softer, feathery mist-diffused transitions inspired by Vilhelms Purvītis; slightly warmer earth and amber-ochre water reflections (`#A9875A`) paired with cool slate-blue (`#546879`); saturation `~0.18–0.24`.
- **Visual references:** [`option-2-1905-baltic-thaw-mist.jpg`](option-2-1905-baltic-thaw-mist.jpg), [`../ainavas/1905-1909/pilseta-1.jpg`](../ainavas/1905-1909/pilseta-1.jpg), [`../ainavas/1905-1909/daba-1.jpg`](../ainavas/1905-1909/daba-1.jpg), [`../ainavas/1885-1889/daba-1.jpg`](../ainavas/1885-1889/daba-1.jpg).
- **Authentic Latvian motifs:** Spring thaw (*atkusnis*) streams, birch and spruce groves in fog, rural wooden homesteads, Riga canal parks and boulevards (after 1857 rampart demolition), iron railway truss bridge (`1872+`), late-19th-century red-brick factories and steamships (`1880s+`), historicist and Art Nouveau rooflines (`1900–1914`).
- **Forbidden anachronisms:** Concrete Soviet panel blocks, Freedom Monument (`1935`), Central Market Zeppelin hangars (`1930`), modern road markings, radio/TV towers.

### Stage III: `1915–1944` — Interwar Latvian Tonal Realism (*Jaunreālisms*)
- **Subtle style dial:** Velvety matte oil tonalism on linen (Konrāds Ubāns, Eduards Kalniņš, Leo Svemps spirit); calmly built, simplified plaster and gable-roof architectural volumes; dove- and pewter-gray skies balanced with warm ochre and muted terracotta; saturation `~0.20–0.25`. (Use cooler overcast/twilight tones for `1915–1919` and `1940–1944` wartime years.)
- **Visual references:** [`option-3-1930s-tonal-town.jpg`](option-3-1930s-tonal-town.jpg), [`../ainavas/1935-1939/daba-1.jpg`](../ainavas/1935-1939/daba-1.jpg), [`../ainavas/1935-1939/pilseta-1.jpg`](../ainavas/1935-1939/pilseta-1.jpg), [`../ainavas/1925-1929/pilseta-1.jpg`](../ainavas/1925-1929/pilseta-1.jpg).
- **Authentic Latvian motifs:** Latvian provincial towns (Kuldīga, Tukums, Cēsis, Talsi) with limewash/timber houses and damp cobblestone streets, independent-era farmsteads and grain fields, Riga Central Market pavilions (`1930+`), Freedom Monument distant silhouette (`1935+`), 1930s functionalist school/civic buildings, timber harbor ships.
- **Forbidden anachronisms:** Post-WWII prefabricated panel estates, Vanšu cable-stayed bridge (`1981`), Zaķusala TV Tower (`1986`), modern plastic/glass facades.

### Stage IV: `1945–1990` — Softened Graphic Tonalism (*Skarbais stils* Veiled in Baltic Haze)
- **Subtle style dial:** Slightly more geometric, planar architectural silhouettes (*Skarbais stils* structural clarity) tamed by soft winter/overcast mist so window grids blur into quiet tonal blocks; cooler slate, pewter, and charcoal-umber balance; saturation `~0.18–0.24`.
- **Visual references:** [`option-4-1970s-twilight-city.jpg`](option-4-1970s-twilight-city.jpg), [`../ainavas/1960-1964/pilseta-2.jpg`](../ainavas/1960-1964/pilseta-2.jpg).
- **Authentic Latvian motifs:** Mid-century 5- and 9-story panel housing districts (`1960s+`: Āgenskalna priedes, Ķengarags, Purvciems), port cranes and railway arch bridges, Daugava hydroelectric reservoirs (Pļaviņas `1965+`, Riga HES `1974+`), wide meliorated collective-farm plains, Vanšu Bridge (`1981+`), Riga TV Tower (`1986+`).
- **Forbidden anachronisms:** Contemporary glass skyscrapers (Swedbank `2004`, Zunda Towers), National Library *Gaismas pils* (`2014`), modern wind farms, LED signage.

### Stage V: `1991–Today` — Contemporary *Jaunā Vienkāršība* (Poetic Northern Minimalism)
- **Subtle style dial:** Airier northern light (`mean value ~0.60–0.72` in Mode L), clean photographic spatial framing distilled into broad, meditative matte color fields with reduced surface detail; saturation `~0.18–0.25`.
- **Visual references:** [`option-5-2020s-baltic-coast.jpg`](option-5-2020s-baltic-coast.jpg), [`../ainavas/2010-2014/daba-1.jpg`](../ainavas/2010-2014/daba-1.jpg), [`../ainavas/2020-2024/daba-1.jpg`](../ainavas/2020-2024/daba-1.jpg).
- **Authentic Latvian motifs:** Baltic Sea dunes and coastal pine forests (Jūrmala, Kurzeme), restored wooden and Old Riga architecture alongside contemporary Daugava left-bank skyline (*Gaismas pils* `2014+`), quiet regional towns, misty river bends and meadows.

---

## 4. Master Prompt Template (for `image-generator` / Nano Banana 3)

When invoking Antigravity's `image-generator` subagent, always pass **one style-anchor image from `video/option-*.jpg`** plus **one historical reference from `../ainavas/<period>/`** alongside this structured brief. Fill in the testimony fields first; do not generate if they are empty:

```markdown
Generate a 16:9 widescreen background illustration for a Latvian history game video, designed specifically to sit quietly behind overlaid text.

Return the exact saved file path.

### Visual References & Master Style ("Atmospheric Baltic Tonalism")
Inspect `<PATH_TO_VIDEO_STYLE_ANCHOR>` (for composition, edge softness, and text-safe calm) and `<PATH_TO_AINAVAS_ERA_REFERENCE>` (for historical period atmosphere).
- **Aspect ratio:** 16:9 horizontal widescreen.
- **Medium & surface:** Finely blended matte gouache and thinned oil wash on fine linen, soft northern Baltic atmospheric mist/haze, gentle diffused edges, NO chunky impasto, NO cross-hatching, NO sharp black outlines.
- **Text-safe low-chaos layout (CRITICAL):** Place the horizon low (~30–35% from the bottom). At least 60% of the frame—especially the entire upper-center sky and the smooth lower foreground plane—must consist of tranquil, low-contrast tonal gradients (`std <= 0.065`) with zero visual clutter behind overlaid typography. Keep taller trees or spires subtle and pushed toward the outer thirds or softened by mist.
- **Strict exclusions:** NO text, NO letters, NO shop signs, NO signatures, NO watermarks, NO picture frames or canvas bevel borders, NO crowds or prominent human figures, NO historical anachronisms past `<YEAR_OR_PERIOD>`.

### Scene Brief — `<YEAR_OR_PERIOD>` (`<pilseta | daba>`, `<Mode L Daylight | Mode D Twilight>`)
- **Testimony source:** `laika linija/<YEAR>.html`, `Liecība Nr.<N>`
- **What it describes:** `<1–2 sentence factual English summary: who, where, when, what>`
- **Main motif and the phrase it comes from:** `<motif>` — `<short phrase from the testimony>` (context only; never render these words in the image)
- **Scene:** `<2–3 sentences placing the main motif in a specific Latvian landscape or townscape: testimony's place and season, foreground plane, low horizon, atmospheric weather>`
- **Era stylistic nuance:** `<Stage I / II / III / IV / V surface & architectural nuance from Section 3>`
- **Color palette:** `<4–5 exact HEX codes selected from Section 1 & Mode L/D, keeping overall saturation ~18–24%>`
```

---

## 5. Post-Processing, Edge Trim & Verification Workflow

Nano Banana 3 painterly generations occasionally include a faint `1–3 px` stretched-canvas shadow along the outer perimeter. After every generation:

1. **Visually inspect the output** with `read_file`, next to the full testimony text, to verify:
   - the main motif is recognizable, and the place and season match the testimony (Section 0);
   - zero pseudo-text, signatures, or watermarks;
   - zero anachronistic buildings, bridges, vehicles, or utility poles for the target year;
   - calm, uncluttered central/upper text region matching the `video/option-*.jpg` baseline.
2. **Run the edge-bleed trim and WCAG contrast check** before saving into `video/` (crops `16 px` horizontally and `9 px` vertically to preserve exact `16:9`, saves at quality `95` without chroma subsampling, and verifies text-zone smoothness and contrast):

```bash
python3 -c '
import sys
from PIL import Image

src, dst, mode = sys.argv[1], sys.argv[2], sys.argv[3]  # mode: "L" or "D"
im = Image.open(src).convert("RGB")
w, h = im.size
assert abs((w / h) - (16 / 9)) < 0.03, f"Expected 16:9 image, got {w}x{h}"

cropped = im.crop((16, 9, w - 16, h - 9)).resize((w, h), Image.Resampling.LANCZOS)
cropped.save(dst, quality=95, subsampling=0)

def rel_lum(r, g, b):
    def ch(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)

zone = cropped.crop((int(w * 0.15), int(h * 0.10), int(w * 0.85), int(h * 0.52))).resize((64, 36))
lums = [rel_lum(r, g, b) for r, g, b in zone.getdata()]
mean_l = sum(lums) / len(lums)
std_l = (sum((x - mean_l) ** 2 for x in lums) / len(lums)) ** 0.5
target_l = rel_lum(26, 26, 26) if mode == "L" else rel_lum(255, 255, 255)
ratio = (max(mean_l, target_l) + 0.05) / (min(mean_l, target_l) + 0.05)

print(f"Saved {dst} ({w}x{h}) | sky_lum={mean_l:.2f} | std={std_l:.3f} | contrast={ratio:.1f}:1")
assert std_l <= 0.075, f"Sky zone too busy for text (std={std_l:.3f})"
min_ratio = 8.5 if mode == "L" else 7.5
assert ratio >= min_ratio, f"Insufficient text contrast ({ratio:.1f}:1 < {min_ratio}:1)"
' <RAW_GENERATED_PATH> "linija bildes/<YEAR>-<LIECIBA_NR>.jpg" <L_OR_D>
```

---

## 6. File Naming & Storage

```text
ebstats/
  linija.html
  linija bildes/
    <year>-<lieciba-nr>.jpg            # e.g. 1817-1.jpg, 1817-2.jpg, 1817-3.jpg
  video/
    rules.md
    option-1-1820s-riga-vedute.jpg     # Stage I style anchor (Mode L)
    option-2-1905-baltic-thaw-mist.jpg # Stage II style anchor (Mode L)
    option-3-1930s-tonal-town.jpg      # Stage III style anchor (Mode L)
    option-4-1970s-twilight-city.jpg   # Stage IV style anchor (Mode D)
    option-5-2020s-baltic-coast.jpg    # Stage V style anchor (Mode L)
```

- Keep the five `option-*.jpg` files intact in `video/` as permanent visual anchors for future generations.
- Save timeline testimony backgrounds inside root-level `linija bildes/` named `<year>-<lieciba-nr>.jpg` (for example, `1817-1.jpg`, `1817-2.jpg`, `1817-3.jpg`, matching `Liecība Nr.1`, `Liecība Nr.2`, and `Liecība Nr.3` of `laika linija/<year>.html` and loaded automatically by [`../linija.html`](../linija.html)).
- Do not overwrite or delete existing images without explicit user approval.

---

## 7. Final Checklist

- [ ] Full text of the matching `Liecība Nr.<n>` was read, and the main motif traces to a specific phrase in it.
- [ ] Place and season fit the testimony, nothing unsupported was added, and the image passes the relevance test (Section 0).
- [ ] Exact `16:9` aspect ratio (`1344 × 756` or `1920 × 1080`), outer perimeter cropped free of any canvas-edge border.
- [ ] Low horizon (`28%–36%` from bottom) with `55%–65%` smooth, low-noise negative space (`sky std ≤ 0.065`, hard ceiling `0.075`).
- [ ] Passes WCAG AAA contrast check (`≥ 8.5:1` for Mode L dark ink `#1a1a1a`, or `≥ 7.5:1` for Mode D white `#ffffff`).
- [ ] Matches *Atmospheric Baltic Tonalism* palette and the subtle era dial (Stages I–V) without impasto glare, hatching, or sharp outlines.
- [ ] Zero historical anachronisms for the depicted Latvian year/period.
- [ ] Zero text, signage, watermarks, signatures, frames, or prominent people.
