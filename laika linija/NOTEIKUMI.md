# Laika skalas liecību un artefaktu izpētes noteikumi

Šis fails apraksta procesu, kā izpētīt un dokumentēt reālas, pārbaudītas liecības un artefaktus
katram gadam lapā `linija.html`. Diagrammas un karte atrodas lapā `demokratija.html`.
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

1. Noteikt gadu, ko pēta. Trūkstošie gadi apkopoti [gadu pārskatā](gadi.md).
2. Meklēt reālus avotus katrai no 6 pozīcijām (3 liecības + 3 artefakti) — laikrakstu arhīvi
   (periodika.lv, dom.lndb.lv, digitalabiblioteka.lv), Okupācijas muzejs (okupacijasmuzejs.lv),
   Zudusī Latvija (zudusilatvija.lv), Nacionālais arhīvs (arhivi.lv), mutvārdu vēstures krātuves
   (dzivesstasti.lv, garamantas.lv) u.c. leģitīmi avoti atbilstoši perioda pieejamībai.
3. Pārbaudīt katru saiti/avotu pirms iekļaušanas (ielādējas, saturs sakrīt ar aprakstu).
4. Ja avots nav atrodams vai nav pārbaudāms — godīgi atzīmēt, neaizstāt ar izdomājumu.
5. Izveidot HTML failu `laika linija/<gads>.html` (piem. `laika linija/1875.html`).
   Atpakaļsaitei jāatver šis pats gads laika skalā (piem. `../linija.html?year=1875`).
6. Pēc gada lapas pievienošanas, labošanas, pārdēvēšanas vai dzēšanas no projekta saknes
   palaist `python3 "laika linija/gadi.py"`. Pārbaudīt [gadi.md](gadi.md) un saglabāt
   pārskata izmaiņas kopā ar gada lapu. Darba laikā pārskatu var atjaunot automātiski
   ar `python3 "laika linija/gadi.py" --watch`.

## HTML faila struktūra

Katrs gada fails satur 6 atsevišķas sadaļas — 3 artefaktus un 3 liecības, katru skaidri nodalītu.
Katrā sadaļā secība:

1. **Avots** (vienmēr pirmais, pirms satura) — publikācija/kolekcija, autors (ja zināms), datums,
   saite uz pirmavotu.
2. **Saturs**:
   - Artefaktam — vietējais attēls (`<img>`) un apraksts.
   - Liecībai — teksts (īss, 1–4 teikumu izvilkums vai apraksts, latviešu valodā; ja oriģināls
     cittautu valodā, tulkots un tas atzīmēts).
3. **Piezīme par ticamību** — "verificēts" / "atrasts, bet nepārbaudīts" / "avots nav atrasts".

Artefakti un liecības failā jātur **vizuāli un strukturāli nodalīti** (nevis sajaukti vienā
plūsmā) — piemēram, divas sadaļas "Artefakti" un "Liecības", katra ar saviem 3 apakšblokiem.

Noformējums: tūlīt pēc lapas `<style>` bloka jābūt `<link rel="stylesheet" href="gads.css">`.
[gads.css](gads.css) attēlo artefaktus kā plakātus un liecības kā avīžu izgriezumus. Tas sadaļas
atšķir pēc secības: `h2.section` „Artefakti”, 3 × `.item`, `h2.section` „Liecības”, 3 × `.item`,
visi kā blakus elementi vienā vecākelementā. Šo secību nedrīkst mainīt.

## Attēlu glabāšana

**Katrs jauns attēls jāsaglabā mapē `laika linija/atteli/`. Ikreiz, kad attēlu labo vai
aizstāj, šajā mapē jāatjaunina arī pats attēla fails.** Tas attiecas gan uz pamatattēliem,
gan uz papildu attēliem. Ja mainās faila nosaukums vai paplašinājums, atjaunini visus
ceļus uz to gada lapā un `cardData` blokā.

Avota sadaļā saglabā saiti uz oriģinālu vai tā kataloga ierakstu, autoru un pieejamo
licences informāciju.

- Pamatattēla faila nosaukumu veido no gada un artefakta numura, piemēram, `1817-3.jpg`.
  Papildu attēlam pievieno atšķirīgu sufiksu, piemēram, `1817-3-extra.jpg`.
  Paplašinājumam jāatbilst faktiskajam faila formātam.
- Gada lapā lieto `<img src="atteli/1817-3.jpg" alt="…">`. Kartītes lauks `img`
  norāda uz to pašu pamatattēlu no `linija.html` atrašanās vietas, piemēram,
  `laika%20linija/atteli/1817-3.jpg`.
- Attēlu ceļus un failu esamību var pārbaudīt no projekta saknes ar
  `python3 "laika linija/parbaudit_attelus.py"`.

## Obligāts `cardData` JSON bloks

Katram gada failam tieši pirms `</body>` jāsatur šāds bloks (skat. `1817.html` kā paraugu):

```html
<script type="application/json" id="cardData">
{
  "year": <gads>,
  "artifacts": [
    {"img":"laika%20linija/atteli/<gads>-1.jpg","caption":"<īss 1-2 teikumu apraksts>","conf":"verified|unverified|none"},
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

`linija.html` izvēlētā gada failu ielādē tieši, nolasa tā `cardData` bloku un attēlo kartītes.
Jaunu gadu pievienojot, nav jāmaina `linija.html` — pietiek izveidot gada HTML failu ar derīgu
`cardData` bloku.

Laika skala jāatver caur HTTP/HTTPS (piemēram, vietējo tīmekļa serveri), jo pārlūkprogrammas
drošības ierobežojumi liedz `fetch()` ielādēt blakus failus, ja lapa atvērta ar `file://`.
Ja attiecīgā gada fails vēl nav izveidots, laika skalā redzami vietturi.
