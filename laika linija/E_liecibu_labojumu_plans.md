# E kategorijas liecību labošanas plāns

**Pamats:** [liecību audits](liecibu_audits.csv) (2026-12-22). E kategorijā ir **188 liecības 103 gados**. Gandrīz visas balstās tikai Vikipēdijā vai enciklopēdiskā kopsavilkumā. Tām nav tā gada avota, konkrētas vietas atsaucē un cilvēka balss. Statuss “verificēts” tām nav pamatots (sk. [kritēriju](criteria.md) sadaļu “Kad statuss verificēts nav pamatots”).

**Mērķis:** katru E liecību aizstāt ar tā paša gada pirmavotu, kas atbilst pozīcijas grupai (I · parastais, II · vidusslānis, III · 1%). Ja derīgs avots nav atrodams, pozīciju godīgi atzīmē ar `conf: none` ([noteikumi](NOTEIKUMI.md)). Izdomāt neko nedrīkst.

## 1. Avotu krājumi pa periodiem

Visi zemāk minētie izdevumi ir pārbaudīti LNB pilnteksta meklē (periodika.lv) un pieejami attālināti ar skenējumiem.

| Periods | Galvenie izdevumi | Piezīmes |
|---|---|---|
| 1822–1855 | *Latviešu Avīzes*, *Tas Latviešu Ļaužu Draugs* (1832–1846), *Vidzemes Latviešu Avīzes*, *Rigasche Zeitung*, *Zuschauer*, *Rigasche Stadtblätter*, *Inland* | Latviešu teksti vecajā drukā — meklē vecajā rakstībā (*Rihga*, *rudsi*, *naudas*, *mahja*). Rīgas cenu ziņas (“Ziņņa, cik naudas … maksaja”), tiesu sludinājumi, vietējās ziņas. |
| 1875–1917 | *Baltijas Vēstnesis*, *Mājas Viesis*, *Dienas Lapa*, *Balss*, *Rigasche Zeitung*, *Zeitung für Stadt und Land*, *Düna Zeitung*, *Jaunākās Ziņas* (1911–), *Dzimtenes Vēstnesis* | Cenas, algas, streiki, biedrību dzīve, domes un landtāga lēmumi. |
| 1918–1940 | *Valdības Vēstnesis*, *Jaunākās Ziņas*, *Brīvā Zeme*, *Rīts*, *Sociāldemokrāts*, *Zemkopis*, *Daugavas Vēstnesis* | Oficiālie paziņojumi, cenas un algas, Saeimas stenogrammu ziņas. |
| 1941–1959 | *Tēvija* (1941–1945), *Cīņa*, *Padomju Jaunatne*, *Literatūra un Māksla*; trimdā *Latvija*, *Laiks* | Okupācijas varu prese ir propagandas avots — kartītē to nosauc (G03). |
| 1980–1989 | *Cīņa*, *Padomju Jaunatne*, *Literatūra un Māksla*, *Atmoda* (1988–) | Tas pats propagandas brīdinājums līdz 1988. gadam. |
| 2001–2023 | *Latvijas Vēstnesis*, CSP un CVK dati, LSM, *Diena* | Tā gada publikācija ar datumu un numuru. |

## 2. Darba gaita vienai liecībai

1. **Pārbaudi pašreizējo stāvokli.** Pirms labošanas izlasi gada lapas aktuālo versiju — citi rīki šajā repozitorijā strādā paralēli. Ja liecība jau aizstāta ar pirmavotu, to nelabo.
2. **Saglabā pozīcijas uzdevumu.** I grupai — darbs, cenas, alga, iztrūkums. II grupai — izglītība, kultūra, biedrības, profesija. III grupai — konkrēts varas lēmums vai privilēģija, bez apbrīnas. Tēmu var paturēt, ja tai atrodams tā gada avots. Ja nav, izvēlas citu tā paša gada notikumu.
3. **Meklē** LNB pilnteksta meklē ar gada filtru, vajadzības gadījumā arī ar izdevuma filtru un vecās rakstības vārdiem.
4. **Nolasi skenējumu.** Katru kartītē minēto faktu, skaitli un vārdu pārbauda pašā raksta skenējumā, ne tikai OCR fragmentā. Vārdus, kurus skenējumā nevar droši izlasīt, neizmanto.
5. **Pieraksti atsauci:** izdevums, numurs, datums, drukātā lappuse, raksta virsraksts, autors vai “autors nav norādīts”, saite uz rakstu LNB skatītājā.
6. **Uzraksti tekstu** 1–4 teikumos mūsdienu latviešu valodā. Nošķir avota teikto no pārstāsta (“pēc avīzes ziņām”, “raksta autors apgalvo”). Cittautu avotu tulkojumu atzīmē. Saglabā mērvienības un valūtu.
7. **Atjaunini lapu:** virsrakstu, avotu, saturu un ticamības atzīmi, kā arī `cardData` `excerpt`. Noņem piezīmes par to, ka pirmavots nav atrasts. Lapas iezīmēšanas veidu (`section` vai `div`) saglabā.
8. **Pārbaudi:** `cardData` JSON nolasās, liecības ir trīs, atpakaļsaite nemainīta. Meklē repozitorijā, vai tas pats raksts vai notikums nav jau izmantots citā gadā (K01–K07).
9. **Ja avots nav atrasts:** atstāj iepriekšējo tekstu tikai tad, ja tas nav nepatiess, un maini statusu uz `unverified` ar paskaidrojumu. Ja arī tas nav iespējams, lieto `none`.

## 3. Secība

- Strādā **vienu gadu vienlaicīgi**, hronoloģiski no 1822. gada. Katrā gadā izlabo visas E pozīcijas, pirms sāc nākamo.
- Labojumus veic ar mērķtiecīgām teksta aizvietošanām tikai liecību sadaļās, lai neaizskartu paralēli labotos artefaktus.
- Pēc katra gadu desmita pārrēķina auditu un atjaunina progresa tabulu šajā failā.

## 4. Gatavības kritērijs

Liecība vairs nav E, ja tai ir tā gada avots ar konkrētu vietu (K1 ≥ 4, K2 ≥ 4, K3 ≥ 4) un teksts satur pārbaudāmu detaļu vai balsi. Mērķis: vismaz B kategorija.

## 5. Atrastās kļūdas ārpus E saraksta

- **1862 · liecība I:** liecībā rakstīts, ka *Mājas Viesis* “ziņo par ugunsgrēku Paisteles draudzē”. Raksta skenējumā (Nr. 15, 1862. gada 9. aprīlis, 116. lpp.) “uguns” ir pārnestā nozīmē. Raksts stāsta par reliģisku atmodu — “tas uggunes, ko Kristus no debbesim atnessis, Paisteles draudses sirdi degg”. **Izlabots (2026. g. dec.):** liecība un 1. artefakts pārrakstīti pēc skenējuma (116.–119. lpp.). Saimnieka vārds ir “Jahnis Warres”, ne “Wartes”. Stāsta varoņi ir igauņu zemnieki, kurus laikraksts rāda latviešiem kā paraugu; to norāda piezīme.

## 6. Progress

| Gadu desmits | E liecības | Izlabotas | Atzīmētas `none`/`unverified` |
|---|---:|---:|---:|
| 1820. g. | 6 | 6 | 0 |
| 1830. g. | 15 | 15 | 0 |
| 1840. g. | 21 | 21 | 0 |
| 1850. g. | 4 | 4 | 0 |
| 1870. g. | 2 | 2 | 0 |
| 1880. g. | 19 | 19 | 0 |
| 1890. g. | 15 | 15 | 0 |
| 1900. g. | 15 | 15 | 0 |
| 1910. g. | 16 | 16 | 0 |
| 1920. g. | 12 | 12 | 0 |
| 1930. g. | 14 | 14 | 0 |
| 1940. g. | 9 | 9 | 0 |
| 1950. g. | 18 | 18 | 0 |
| 1980. g. | 12 | 12 | 0 |
| 2000. g. | 8 | 8 | 0 |
| 2010. g. | 1 | 1 | 0 |
| 2020. g. | 1 | 1 | 0 |
| **Kopā** | **188** | **188** | **0** |
