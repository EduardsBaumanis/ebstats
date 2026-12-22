# D kategorijas liecību labošanas plāns

**Pamats:** pārrēķinātais [liecību audits](liecibu_audits.csv) (2026-12-22), pēc E kategorijas labojumiem. D kategorijā ir **147 liecības 96 gados**. Tās balstās Vikipēdijā vai enciklopēdijā: 134 liecībās ir Vikipēdijas saite, 65 — enciklopedija.lv saite. Parasti tas ir vairāku notikumu kopsavilkums bez tā gada avota, konkrētas lappuses un cilvēka balss. Statuss “verificēts” tām nav pamatots.

**Mērķis un metode:** tieši tāda pati kā [E plānā](E_liecibu_labojumu_plans.md). Katru D liecību aizstāj ar tā paša gada pirmavotu, kas atbilst pozīcijas grupai (I · parastais, II · vidusslānis, III · 1%). Katru faktu pārbauda raksta skenējumā periodika.lv. Avotu krājumi, darba gaita (2. sadaļa), secība un gatavības kritērijs ir tie paši. Mērķis: vismaz B kategorija.

## 1. Papildinājumi E plānam

- **1817–1821:** *Latviešu Avīzes* sāk iznākt tikai 1822. gadā. Šiem gadiem izmanto *Rigasche Zeitung*, *Rigaische Stadtblätter*, *Kurländische Gouvernements-Zeitung* vai likumu tekstus (patenti, ukazi), kas iespiesti tajā gadā.
- **Tēmu saglabāšana:** D liecības bieži jau ir par pareizo tēmu (piem., Dziesmu svētki, deportācijas, tautas skaitīšana). Ja tā gada avots par to atrodams, tēmu patur. Kopsavilkumu par vairākiem notikumiem aizstāj ar vienu notikumu, ko var pārbaudīt.
- **Okupācijas prese (1940–1988)** saņem to pašu brīdinājumu kā E labojumos. Trimdas preses ziņas par notikumiem okupētajā Latvijā izmanto tikai tad, ja vietējās preses avota nav, un to norāda.
- **2002–2021:** pēc 2016. gada laikrakstu skenējumi periodika.lv lielākoties nav skatāmi. Izmanto *Latvijas Vēstnesi* (arī tiešsaistē vestnesis.lv), trimdas preses skenējumus vai žurnālus ar skenējumiem.
- **Pēc labošanas** pārrēķina auditu: `extract.py` → `score.py` → manuālās korekcijas (`ov6.py`) → `build.py`.

## 2. Labojamās liecības

1817 (II), 1819 (II), 1823 (I·II·III), 1826 (I·II), 1828 (I·II), 1829 (III), 1831 (I·II), 1832 (I·II·III), 1834 (I), 1835 (I), 1837 (I·II·III), 1838 (III), 1839 (I), 1840 (III), 1841 (I), 1842 (I·III), 1844 (II·III), 1847 (II), 1849 (I), 1850 (II), 1851 (I), 1852 (I·II), 1853 (I·III), 1854 (I·II), 1857 (III), 1882 (I·II·III), 1883 (II·III), 1884 (II), 1885 (I), 1888 (II), 1889 (III), 1890 (III), 1891 (II·III), 1892 (II), 1893 (II), 1894 (II), 1897 (I·II), 1898 (III), 1899 (I·III), 1900 (I·II), 1901 (II·III), 1902 (II), 1903 (I·II·III), 1905 (I·II·III), 1906 (II), 1909 (I·II), 1910 (II), 1911 (II), 1912 (III), 1913 (II), 1914 (I), 1916 (I·II), 1917 (II), 1918 (I), 1919 (I), 1921 (II·III), 1922 (I·II), 1923 (I), 1924 (II), 1926 (I·III), 1927 (III), 1928 (II), 1930 (II), 1931 (II), 1933 (I·II·III), 1934 (I·II), 1936 (III), 1938 (II), 1939 (II), 1940 (I·II·III), 1941 (I), 1943 (I·II·III), 1944 (I), 1945 (I·II·III), 1947 (III), 1948 (I·II·III), 1949 (I·III), 1951 (I·III), 1953 (I·II·III), 1954 (II), 1956 (II·III), 1958 (II), 1959 (I), 1982 (II), 1983 (I), 1984 (II·III), 1985 (II), 1986 (I), 1988 (I), 1989 (I), 2002 (II·III), 2003 (I·II·III), 2005 (II), 2007 (II), 2008 (III), 2021 (III)

## 3. Atrastās kļūdas ārpus D saraksta


## 4. Progress

| Gadu desmits | D liecības | Izlabotas | Atzīmētas `none`/`unverified` |
|---|---:|---:|---:|
| 1810. g. | 2 | 2 | 0 |
| 1820. g. | 8 | 8 | 0 |
| 1830. g. | 12 | 12 | 0 |
| 1840. g. | 8 | 8 | 0 |
| 1850. g. | 9 | 9 | 0 |
| 1880. g. | 9 | 9 | 0 |
| 1890. g. | 11 | 11 | 0 |
| 1900. g. | 14 | 14 | 0 |
| 1910. g. | 10 | 10 | 0 |
| 1920. g. | 10 | 10 | 0 |
| 1930. g. | 10 | 10 | 0 |
| 1940. g. | 17 | 17 | 0 |
| 1950. g. | 10 | 10 | 0 |
| 1980. g. | 8 | 8 | 0 |
| 2000. g. | 8 | 8 | 0 |
| 2020. g. | 1 | 1 | 0 |
| **Kopā** | **147** | **147** | **0** |

## 5. Rezultāts

Pārvērtēts 2026. gada 22. decembrī (`ov6`). No 147 D līmeņa liecībām tagad 144 ir A un 3 ir B līmenī. Visā kopā (630): A — 414, B — 161, C — 55, D — 0, E — 0; vidējais vērtējums 4,25.

Piezīmes:
- Ja periodika.lv nebija tā paša gada avota par sākotnējo tēmu, liecībai tika pielāgota tēma un virsraksts (piem., 1984. II, 1951. I).
- 2021. III avots ir Finanšu ministrijas relīze LV portālā, jo 2021. gada „Dienas” skenējumi nav publiski pieejami.
- 2003. I privātpersonu vārdi (iesniegumu autori) apzināti nav minēti.
