# C kategorijas liecību labošanas plāns

**Pamats:** pārrēķinātais [liecību audits](liecibu_audits.csv) (2026-12-22), pēc E un D kategorijas labojumiem. C kategorijā ir **55 liecības 43 gados**. Lielākā daļa balstās pētījumos, muzeju vai arhīvu tīmekļa lapās, Vikipēdijā vai enciklopēdijā. Bieži tās ir garš vairāku notikumu kopsavilkums ar vēlāku autoru citātiem, nevis tā gada avots.

**Mērķis un metode:** tieši tāda pati kā [E plānā](E_liecibu_labojumu_plans.md) un [D plānā](D_liecibu_labojumu_plans.md). Katru C liecību aizstāj ar tā paša gada pirmavotu, kas atbilst pozīcijas grupai (I · parastais, II · vidusslānis, III · 1%). Katru citātu un faktu pārbauda raksta skenējumā periodika.lv. Mērķis: vismaz B kategorija.

## 1. Papildinājumi D plānam

- **1818–1821:** *Latviešu Avīzes* vēl neiznāk. Izmanto *Rigasche Zeitung*, *Rigaische Stadtblätter*, *Rigische Anzeigen* vai *Kurländische Gouvernements-Zeitung*; vācu teksts tiek tulkots, oriģināls norādīts avotā.
- **Tēmu saglabāšana:** ja tā gada avots par sākotnējo tēmu (piem., zemnieku brīvlaišana, 1960. g. Eiropas kauss, Spīdola) atrodams, tēmu patur. Kopsavilkumu par vairākiem notikumiem aizstāj ar vienu pārbaudāmu notikumu.
- **Okupācijas prese (1940–1988)** saņem to pašu brīdinājumu kā iepriekš. Trimdas preses ziņas lieto, ja vietējās preses avota nav, un to norāda.
- **2018, 2025:** laikrakstu skenējumi nav pieejami; izmanto *Latvijas Vēstnesi* vai valsts iestāžu tālaika publikācijas (relīzes, statistikas ziņojumus) ar tiešu saiti.
- **Pēc labošanas** pārrēķina auditu: `extract.py` → `score.py` → manuālās korekcijas (`ov7.py`) → `build.py`.

## 2. Labojamās liecības

1818 (I), 1819 (I·III), 1820 (III), 1821 (II), 1824 (I·III), 1825 (I), 1827 (I), 1828 (III), 1829 (I), 1830 (I·II), 1845 (II), 1851 (II·III), 1855 (II), 1865 (III), 1875 (II), 1886 (I·II), 1890 (II), 1898 (I·II), 1914 (III), 1915 (II), 1918 (III), 1920 (I·III), 1922 (III), 1923 (II·III), 1925 (I), 1926 (II), 1930 (I·III), 1934 (III), 1935 (I), 1939 (III), 1942 (III), 1944 (II), 1946 (I), 1947 (I), 1950 (II), 1955 (I), 1960 (I·II·III), 1983 (III), 1986 (II·III), 1987 (I), 1989 (III), 2018 (III), 2025 (I)

## 3. Atrastās kļūdas ārpus C saraksta

- **1890. II** (C sarakstā, bet satura kļūda): sākotnējā liecība apgalvoja, ka etnogrāfiskā izstāde notika 1890. gadā. Tā gada avots (*Dienas Lapa*, 10.07.1890) rāda, ka izstāde tobrīd tikai tika ierosināta. Liecība izlabota.
- **1923. II:** A. Berga raksts (*Latvis*, 4.09.1923) sauc likumu par pieņemtu, lai gan tam pietrūka kvoruma. Tas norādīts piezīmē.
- **1930. I:** P. Starca raksta tabulā ir iespiedkļūda (291,6 un 129,6). Tā norādīta piezīmē.

## 4. Progress

| Gadu desmits | C liecības | Izlabotas | Atzīmētas `none`/`unverified` |
|---|---:|---:|---:|
| 1810. g. | 3 | 3 | 0 |
| 1820. g. | 8 | 8 | 0 |
| 1830. g. | 2 | 2 | 0 |
| 1840. g. | 1 | 1 | 0 |
| 1850. g. | 3 | 3 | 0 |
| 1860. g. | 1 | 1 | 0 |
| 1870. g. | 1 | 1 | 0 |
| 1880. g. | 2 | 2 | 0 |
| 1890. g. | 3 | 3 | 0 |
| 1910. g. | 3 | 3 | 0 |
| 1920. g. | 7 | 7 | 0 |
| 1930. g. | 5 | 5 | 0 |
| 1940. g. | 4 | 4 | 0 |
| 1950. g. | 2 | 2 | 0 |
| 1960. g. | 3 | 3 | 0 |
| 1980. g. | 5 | 5 | 0 |
| 2010. g. | 1 | 1 | 0 |
| 2020. g. | 1 | 1 | 0 |
| **Kopā** | **55** | **55** | **0** |

## 5. Rezultāts

Pārvērtēts 2026. gada 22. decembrī (`ov7`). No 55 C līmeņa liecībām tagad 54 ir A un 1 ir B līmenī (2025. I, 3,7). Vidējais vērtējums šīm liecībām pieauga no 2,93 līdz 4,64. Visā kopā (630): A — 468, B — 162, C — 0, D — 0, E — 0; vidējais vērtējums 4,40.

Piezīmes:
- Ja periodika.lv nebija tā paša gada avota par sākotnējo tēmu, liecībai tika pielāgota tēma vai skatpunkts. Tas attiecas uz 1827. I, 1855. II, 1865. III, 1886. I, 1898. I, 1925. I (tikai cukurfabrika), 1935. I (Brīvības pieminekļa atklāšana radio, nevis tautas skaitīšana), 1944. II (bēgļu evakuācija, nevis LCP memorands), 1946. I (labības nodevas, nevis kolhoza dibināšana), 1960. III (1960. g. janvāra plēnums), 1983. III (Vosa referāts par ideoloģisko darbu, nevis 1983. g. prāvas) un 2018. III (jaunievēlētas deputātes intervija).
- 1986. III ir padomju ziņa par Jūrmalas tikšanos; piezīmē norādīts, ko tā noklusē. 1987. I ir trimdas preses (*Laiks*) ziņa par 14. jūnija notikumiem.
- 2025. I avots ir *LV portāls* (KEM un AST informācija, 7.02.2025), jo 2025. gada laikrakstu skenējumi periodika.lv nav publiski pieejami. Tāpēc vērtējums ir B, nevis A.
