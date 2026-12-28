# Latvian scenery comparison

OpenAI built-in image generator, one generation per prompt, daylight Mode L. The generator did not report a model version. Only text was supplied. No repository images were inspected or used as references.

The original outputs measured 1672 × 941. Each image was trimmed by 16 pixels on each side and 9 at top and bottom, resized to 1920 × 1080 with Lanczos, and saved as a quality 95 JPEG with no chroma subsampling. Colours and compositions were left as generated for comparison.

## Measurements

These measurements follow section 6 of [the video rules](rules.md) on the exported JPEGs before placement in the repository. Contrast uses the average luminance of the sky zone and #1a1a1a text. All six pass the sky luminance, smoothness and contrast thresholds. Saturation is below the section 3 targets in every scene. The horizon sits lower than requested in several views, especially the Rīga and Jelgava streets.

| Scene | Sky luminance | Sky standard deviation | Contrast | Mean saturation | Era target |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blintene 1820 | 0.624 | 0.020 | 11.17∶1 | 0.115 | 0.14–0.18 |
| Rīga 1820 | 0.622 | 0.013 | 11.14∶1 | 0.053 | 0.14–0.18 |
| Orchard 1895 | 0.584 | 0.023 | 10.50∶1 | 0.098 | 0.18–0.24 |
| Jelgava 1895 | 0.581 | 0.050 | 10.45∶1 | 0.124 | 0.18–0.24 |
| Zemgale 1939 | 0.513 | 0.017 | 9.34∶1 | 0.087 | 0.20–0.25 |
| Liepāja 1939 | 0.528 | 0.012 | 9.59∶1 | 0.063 | 0.20–0.25 |

## Exact prompts

Use each block separately with no image inputs.

### [openai-country-1820-blintene.jpg](openai-country-1820-blintene.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1820 · daba · Mode L daylight. Testimony source laika linija/1820.html, Liecība Nr.1.
The Blintene crown estate labour register of March 1820 required each farmer to cut a measured share of the manor hay meadows annually and bring in the hay. Motif from “Iekš Muižas pļavām … vienu siena riesi … ikgadus jānopļauj”. Summer haymaking in rural Kurzeme, Latvia. From a gently raised grassy verge look across a long freshly mown strip sweeping into a humid low meadow. A few small hand-built, soft conical haycocks around slender wooden stakes on the left third and a simple timber hay-drying rack distinguish the cut area from the remaining tall sage grass. A hazy distant line of alder groves and a low thatched roof. Broad muted straw and sage foreground, no individual grass detail. No cylindrical bales, machines, poles, roads or monuments. Palette #C9D2D9 #E6E1D6 #C2A87D #839C83 #6E5A47.
Stage I. Classical Biedermeier tinted veduta. Parchment ivory to pale blue-grey mist, modestly crisp silhouettes softened by distance, gentle colour, mean saturation 0.14–0.18. Nothing later than 1820. No smokestacks, iron bridges, electric poles or asphalt.
```

### [openai-city-1820-riga.jpg](openai-city-1820-riga.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1820 · pilseta · Mode L daylight. Testimony source laika linija/1820.html, Liecība Nr.3.
On 6 January 1820 the Vidzeme peasant emancipation proclamation took place in St James's Church, Rīga. Motif from “Kroņa baznīcu … izrotāja ar egļu zariem”. A hushed winter exterior of St James's Church (Svētā Jēkaba baznīca), Old Rīga, Latvia. Oblique street-level view from a little distance across quiet snow-covered cobbles, faint sleigh ruts dissolving. Place its distinctive warm red brick Gothic church, square west tower and ONE slender, long, pointed copper-green needle spire at x 87%, set back, well inside the right edge. Restrained dark evergreen boughs around the small church portal. A receding low line of old pale limewashed gabled houses, steep snow-dusted tiled roofs to left. No river, bridge, castle, onion domes, other towers or modern streetscape. Palette #C9D2D9 #E6E1D6 #9A5E4E #4B5E54 #8B97A2.
Stage I. Classical Biedermeier tinted veduta. Parchment ivory to pale blue-grey mist, modestly crisp silhouettes softened by distance, gentle colour, mean saturation 0.14–0.18. Nothing later than 1820. No smokestacks, iron bridges, electric poles or asphalt.
```

### [openai-country-1895-orchard.jpg](openai-country-1895-orchard.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1895 · daba · Mode L daylight. Testimony source laika linija/1895.html, Liecība Nr.1.
In May 1895 a Latvian farmers' journal complained of itinerant farm labour and claimed young herders were taught to steal apples. Motif from “kā jāzog āboli”. A rural Latvian farm orchard on the last days of May, seen from across a soft green grazing pasture at eye level. Irregular low old apple trees with a scattering of last ivory blossoms under fresh leaves, grouped on the right, a short weathered split-rail fence with an ajar wooden gate, a slight grassy path leading through it. Low log homestead with a broad shingle roof half-hidden beyond. Pearl-grey veil over layered distant tree belts. No ripe fruit, mountains, church, vehicles, utility poles or modern equipment. Palette #C8D5DF #E6E1D6 #839C83 #4B5E54 #A9875A.
Stage II. Romantic realism giving way to Latvian misty Baltic Impressionism, noskaņu ainava. Feathery diffused transitions, warm ochre against cool slate and full painterly colour, mean saturation 0.18–0.24. Nothing later than 1895.
```

### [openai-city-1895-jelgava.jpg](openai-city-1895-jelgava.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1895 · pilseta · Mode L daylight. Testimony source laika linija/1895.html, Liecība Nr.2.
On June 15, 1895, 120 choirs walked from the Jelgava Latvian Society garden along Ezera and Katoļu streets to the song festival hall. Motif from “gājiens devās pa Ezera un Katoļu ielu”. Paint the long procession route in Jelgava (Mitau), Latvia, in a lull, completely empty. Glance diagonally from the leafy edge of the garden down a broad straight pale sandy street tapering into summer haze. Flat Zemgale plain. Anchor the left third with a distinctive row of modest one- and two-storey plaster and horizontal timber townhouses with warm red clay tile hipped roofs, a few soft June lindens. Smaller houses and garden fences dissolve along the low skyline to the right. Quiet smooth warm road in front. No flags, people, hills, water, castles, towers, Riga skyline, asphalt, modern lighting or markings. Palette #C8D5DF #E2DACB #9A5E4E #5F6F5E #A9875A.
Stage II. Romantic realism giving way to Latvian misty Baltic Impressionism, noskaņu ainava. Feathery diffused transitions, warm ochre against cool slate and full painterly colour, mean saturation 0.18–0.24. Nothing later than 1895.
```

### [openai-country-1939-zemgale.jpg](openai-country-1939-zemgale.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1939 · daba · Mode L daylight. Testimony source laika linija/1939.html, Liecība Nr.1.
In August 1939 a newspaper described a new power line across the farmland of Zemgale connecting Jelgava with Rīga and the Ķegums power station. Motif from “melnus masīvus stabus, kas diženi paceļas virs laukiem un pļavām”. Late August on the broad flat Zemgale plain, Latvia. A short sequence of sturdy dark 1930s transmission poles with simple crossarms, foreshortened into the left distance across stubble fields and meadow strips. Tallest pole at x 12%, others receding rapidly towards x 31% with just a hint of fine slack cable, entirely confined to left side. Low dark trees in hazy distance. Broad still horizontal bands of harvest ochre, russet soil and olive, viewed from a gentle elevation. No modern pylons, wind turbines, asphalt or machinery. Palette #CED6DC #8B97A2 #A9875A #5F6F5E #6E5A47.
Stage III. Interwar Latvian tonal realism, Jaunreālisms. Velvety matte oil on linen, simplified volumes, restrained solid colour with body, dove and pewter overcast balanced by warm ochres, mean saturation 0.20–0.25. Nothing later than 1939.
```

### [openai-city-1939-liepaja.jpg](openai-city-1939-liepaja.jpg)

```text
Generate a single full-bleed 16:9 horizontal widescreen background painting (1920 × 1080) for a Latvian history game video, designed to sit quietly behind dark text added later. One landscape only. Use case: illustration-story. Atmospheric Baltic Tonalism, daylight mist Mode L. Finely blended matte gouache and thinned oil washes on fine linen, supple painted shapes, soft northern Baltic atmospheric diffusion. A beautiful restrained interplay of cool air and warm earth. No chunky impasto, harsh textures, paper edges, engraving, cross-hatching, hard black outlines or photographic glare.
Panoramic medium-distant view with natural perspective. Set the horizon at 68 percent down the canvas (32 percent from bottom). Give the luminous, very quiet overcast sky two thirds of the canvas. Reserve 60 percent open negative space overall. Entire central sky (x 15–85%, y 10–52%) must be an uninterrupted softly graded wash, no objects, no visible sun, no distinct clouds or busy marks. Sky mean relative luminance 0.62, std under 0.065, contrast at least 8.5 to 1 with dark ink. Keep foreground very smooth with thin soft transitions. Concentrate descriptive detail in the narrow low horizon band. Side-weighted focal motifs fully inside x 6–94%. No lettering, numbers, signage, text, banners, captions, signatures, watermarks, borders, figures, crowds, vehicles or modern intrusions. The testimony and palette are context only, never paint words or codes.

1939 · pilseta · Mode L daylight. Testimony source laika linija/1939.html, Liecība Nr.3.
On 12 October 1939 a public address discussed the agreement allowing naval bases at Liepāja and Ventspils. Motif from “flotes bazēm Liepājā un Ventspilī”. Show Liepāja, Latvia, the quiet urban naval harbour at Karosta in October. Horizontal view obliquely along a slender harbour basin from quay level, still blue slate water in foreground. The distinctive flat windswept Baltic port with a group of long low red-brick naval workshops with charcoal pitched roofs on the right third, a small period dock crane in profile, short wharf and dark mooring posts. Receding low coastal houses, autumn trees and pale sandy breakwater dissolve left into mist. Neutral and still, no spectacle, ships in action, crowds, flags, weapons, modern container equipment, postwar blocks, hills, castles, church spires or Riga landmarks. Palette #CED6DC #6E8B9B #495057 #9A5E4E #C2A87D.
Stage III. Interwar Latvian tonal realism, Jaunreālisms. Velvety matte oil on linen, simplified volumes, restrained solid colour with body, dove and pewter overcast balanced by warm ochres, mean saturation 0.20–0.25. Nothing later than 1939.
```

