# Laika skalas liecību un artefaktu izpētes noteikumi

Šis fails apraksta procesu, kā izpētīt un dokumentēt reālas, pārbaudītas liecības un artefaktus
katram gadam `demokratija.html` laika skalā ("Laika skala" sadaļa, "Artefakti un liecības" bloks).
Pagaidu "Artefakts Nr.1/2/3" un "Liecība Nr.1/2/3" pogas ar fiktīvām (`#`) saitēm pakāpeniski
jāaizstāj ar reāliem, izpētītiem gadiem — **vienu gadu vienlaicīgi**.

## Pamatprincips

- **Viens gads vienlaicīgi.** Neizpētīt vairākus gadus paralēli — katrs gads ir atsevišķs, pabeigts
  uzdevums, pirms sākt nākamo.
- **Tikai reāli, pārbaudāmi avoti.** Nekad neizdomāt citātus, notikumus vai attēlus. Ja konkrētam
  gadam ticams, pārbaudāms pirmavots nav atrodams, tas godīgi jāatzīmē kā "avots nav atrasts" —
  tāpat kā tas darīts esošajā gadu desmitu izpētē (sk. git vēsturi / commit par DECADES masīvu).
- **Avots vienmēr augšā.** Katrā satura blokā (katram artefaktam un katrai liecībai) avota norāde
  (publikācija, autors, datums, saite) jānovieto faila/bloka augšpusē, pirms paša satura (attēla
  vai teksta).

## Trīs sociālās grupas katram gadam

Katram gadam jāizpēta 3 liecības (teksts) un 3 artefakti (attēls), kas atbilst trim sabiedrības
slāņiem:

| # | Liecība (teksts) | Artefakts (attēls) |
|---|---|---|
| 1 | **"Latvietis parastais"** — vidēji zemu atalgots, strādnieku/zemnieku šķiras cilvēks. Fokuss: ikdienas dzīve un ekonomika (cenas, alga, darbs, sadzīve). | Saistīts ar sabiedrības zemāko (strādnieku/zemnieku) slāni. |
| 2 | **"Latvietis vidusslānis"** — vidusšķiras cilvēks. Fokuss: kultūra un ikdienas dzīve vidusšķirā. | Saistīts ar sabiedrības vidusslāni. |
| 3 | **"Latvietis 1%"** — sabiedrības virsotne. Fokuss: politika un tā laika greznība. **Bez bagāto/varas glorifikācijas** — apraksts jābūt faktiskam un neitrālam, ne apbrīnojošam. | Saistīts ar tā laika varenākajiem/ietekmīgākajiem cilvēkiem. |

## Izpētes process (katram gadam)

1. Noteikt gadu, ko pēta.
2. Meklēt reālus avotus katrai no 6 pozīcijām (3 liecības + 3 artefakti) — laikrakstu arhīvi
   (periodika.lv, dom.lndb.lv, digitalabiblioteka.lv), Okupācijas muzejs (okupacijasmuzejs.lv),
   Zudusī Latvija (zudusilatvija.lv), Nacionālais arhīvs (arhivi.lv), mutvārdu vēstures krātuves
   (dzivesstasti.lv, garamantas.lv) u.c. leģitīmi avoti atbilstoši perioda pieejamībai.
3. Pārbaudīt katru saiti/avotu pirms iekļaušanas (ielādējas, saturs sakrīt ar aprakstu).
4. Ja avots nav atrodams vai nav pārbaudāms — godīgi atzīmēt, neaizstāt ar izdomājumu.
5. Izveidot HTML failu `laika linija/<gads>.html` (piem. `laika linija/1875.html`).

## HTML faila struktūra

Katrs gada fails satur 6 atsevišķas sadaļas — 3 artefaktus un 3 liecības, katru skaidri nodalītu.
Katrā sadaļā secība:

1. **Avots** (vienmēr pirmais, pirms satura) — publikācija/kolekcija, autors (ja zināms), datums,
   saite uz pirmavotu.
2. **Saturs**:
   - Artefaktam — attēls (`<img>` vai saite uz attēlu, ja tiešs iegults attēls nav iespējams).
   - Liecībai — teksts (īss, 1–4 teikumu izvilkums vai apraksts, latviešu valodā; ja oriģināls
     cittautu valodā, tulkots un tas atzīmēts).
3. **Piezīme par ticamību** — "verificēts" / "atrasts, bet nepārbaudīts" / "avots nav atrasts".

Artefakti un liecības failā jātur **vizuāli un strukturāli nodalīti** (nevis sajaukti vienā
plūsmā) — piemēram, divas sadaļas "Artefakti" un "Liecības", katra ar saviem 3 apakšblokiem.

## Obligāts `cardData` JSON bloks (lai darbotos galvenās lapas kartītes)

`demokratija.html` laika skalā katram gadam rāda 6 kartītes (3 artefakti + 3 liecības), kas
attēlu/tekstu ielādē tieši no `laika linija/<gads>.html`, izmantojot `fetch()`. Lai tas strādātu,
**katra gada failā tieši pirms `</body>` jābūt šādam blokam** (skat. `1817.html` kā paraugu):

```html
<script type="application/json" id="cardData">
{
  "year": <gads>,
  "artifacts": [
    {"img":"<attēla URL>","caption":"<īss 1-2 teikumu apraksts>","conf":"verified|unverified|none"},
    {"img":"...","caption":"...","conf":"..."},
    {"img":"...","caption":"...","conf":"..."}
  ],
  "testimonies": [
    {"excerpt":"<īss citāts vai 1-2 teikumu apraksts>","conf":"verified|unverified|none"},
    {"excerpt":"...","conf":"..."},
    {"excerpt":"...","conf":"..."}
  ]
}
</script>
```

- Masīvu secība vienmēr atbilst Nr.1/Nr.2/Nr.3 (parastais / vidusslānis / 1%).
- Ja kādai pozīcijai avots nav atrasts, to tomēr iekļaut masīvā ar `"conf":"none"` un īsu
  paskaidrojumu `caption`/`excerpt` laukā (nevis izlaist no masīva — citādi kartīšu skaits
  nesakritīs).
- `caption`/`excerpt` jābūt īsam (derīgs kartītes priekšskatījumam, ne pilns raksts) — pilns
  izklāsts paliek pašā HTML lapas saturā.

## Nākamais solis pēc faila izveides

Kad `laika linija/<gads>.html` ir izveidots, pārbaudīts un satur `cardData` bloku, galvenās lapas
kartītes to atradīs automātiski — **nekas papildus `demokratija.html` nav jāmaina**. Ja fails
neeksistē vai neielādējas, attiecīgā gada kartītes paliek kā pagaidu/neizpētīts stāvoklis.
