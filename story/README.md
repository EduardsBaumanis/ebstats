# Story, 1817–1904

One page per year, from [1817](1817.html) to [1904](1904.html), about one invented family at the farm Upmaļi, between Jelgava and Dobele. The text is in Latvian. All pages share [story.css](story.css), [story.js](story.js), [stats.js](stats.js) and [stats-data.js](stats-data.js).

## How a page is built

- Three scenes. Each uses one of the year's backgrounds, `linija bildes/<year>-1.jpg` to `-3.jpg`, and starts from the testimony with the same number in `laika linija/<year>.html`. Under the scene are the name of the picture and a link to the testimony.
- Every scene stops at a decision with two or three options. The option leads to its own short ending, then the page shows what the testimony itself says.
- Scenes follow the order of events in the year, so scene 3 can come before scene 1.
- The people of the scene stand in front of the picture, with their names below.
- "Kas ir kas" lists the people named or shown that year, each with a small portrait. Their age is the year minus the birth year.

## Choices

There are 264 scenes and 551 options, 17 of them only for readers who know the right person. The family's births, deaths, moves and the purchase of the farm are the same whatever the reader picks, so no later year can contradict an earlier choice. What changes is how a scene ends, the statistics, and in some cases a sentence years later.

- The answers stay in the reader's own browser (`localStorage`, key `upmali`). The bottom of each page shows how many choices and conversations are done and has a button that clears them.
- Firefox does not share that storage between pages opened from disk. There the links between years carry the answers instead, which is why those links are long.
- Without JavaScript the page shows every ending under the name of its option.

In the HTML an option is `<button data-o="b">` and its ending is `<div class="out" data-o="b">`. A sentence that depends on an earlier choice has `data-if`, for example `data-if="1819-1=b"`. Several letters mean "any of these" and a leading `!` means "not". If scenes for more years are added, raise `COUNT` in `story.js` by three for each year. Answers saved before that are then dropped.

### Choices that come back

| Picture of the choice | Option | Picture where it returns |
|---|---|---|
| linija bildes/1819-1.jpg | Samaksāt rakstītājam | linija bildes/1889-1.jpg |
| linija bildes/1825-1.jpg | Pārlikt vienu kāju pāri | linija bildes/1831-3.jpg |
| linija bildes/1825-1.jpg | Palikt šaipusē | linija bildes/1831-3.jpg |
| linija bildes/1826-1.jpg | Parādīt Grietai | linija bildes/1848-2.jpg |
| linija bildes/1828-3.jpg | Uzrakstīt kņazam | linija bildes/1866-1.jpg |
| linija bildes/1829-3.jpg | Bēgt uz mežu | linija bildes/1874-3.jpg |
| linija bildes/1833-2.jpg | Uzrakstīt grāmatiņu par kungiem | linija bildes/1890-2.jpg |
| linija bildes/1838-1.jpg | Trešo ābeli Dārtai | linija bildes/1904-2.jpg |
| linija bildes/1838-3.jpg | Pārvelt akmeni divus soļus tālāk | linija bildes/1882-3.jpg |
| linija bildes/1839-2.jpg | Paiet garām | linija bildes/1882-1.jpg |
| linija bildes/1841-2.jpg | Iešūt svārkos savu vārdu | linija bildes/1844-2.jpg |
| linija bildes/1843-1.jpg | Ieskaitīt arī kalpa saimi | linija bildes/1893-1.jpg |
| linija bildes/1843-1.jpg | Dalīt tikai savējiem | linija bildes/1893-1.jpg |
| linija bildes/1846-1.jpg | Vest tūlīt | linija bildes/1848-1.jpg |
| linija bildes/1847-1.jpg | Nest naudu mājās | linija bildes/1873-3.jpg |
| linija bildes/1847-1.jpg | Ielikt vēlreiz, īstajā mēnesī | linija bildes/1873-3.jpg |
| linija bildes/1848-1.jpg | Palaist viņu | linija bildes/1868-1.jpg |
| linija bildes/1848-1.jpg | Lūgt, lai paliek | linija bildes/1868-1.jpg |
| linija bildes/1852-2.jpg | Samaksāt par vienu bildi | linija bildes/1866-2.jpg |
| linija bildes/1853-1.jpg | Neprasīt vārdu | linija bildes/1859-1.jpg |
| linija bildes/1853-1.jpg | Paturēt pie sevis | linija bildes/1859-1.jpg |
| linija bildes/1860-1.jpg | Aizbraukt uz vasaru | linija bildes/1867-1.jpg |
| linija bildes/1860-3.jpg | Uzrakstīt atbildi | linija bildes/1865-3.jpg |
| linija bildes/1881-1.jpg | Skatīties uz veco jumtu | linija bildes/1895-1.jpg |
| linija bildes/1881-1.jpg | Apsolīt grīdu arī kalpu galam | linija bildes/1895-1.jpg |
| linija bildes/1882-3.jpg | Savākt lapiņas no visa pagasta | linija bildes/1883-1.jpg |
| linija bildes/1883-1.jpg | Palūgt kvīti | linija bildes/1889-3.jpg |
| linija bildes/1883-2.jpg | Iemaksāt rubli Friča vārdā | linija bildes/1900-1.jpg |
| linija bildes/1885-2.jpg | Uzdot jautājumu redakcijai | linija bildes/1897-2.jpg |
| linija bildes/1891-1.jpg | Pārdot ozolus | linija bildes/1903-2.jpg |
| linija bildes/1891-1.jpg | Pārdot zirgu | linija bildes/1903-2.jpg |
| linija bildes/1893-3.jpg | Paturēt kapeiku | linija bildes/1904-3.jpg |
| linija bildes/1897-3.jpg | Atzīties, ka jau sācis | linija bildes/1904-1.jpg |
| linija bildes/1897-3.jpg | Aiziet pie otra korektora | linija bildes/1904-1.jpg |
| linija bildes/1902-3.jpg | Atteikties no palīdzības | linija bildes/1904-1.jpg |
| linija bildes/1902-3.jpg | Pieņemt palīdzību | linija bildes/1904-1.jpg |

## Conversations

Twenty-five scenes go on with a conversation after the choice, each about the historic event of its scene. The reader picks what to say, the other person answers, and the reader picks once more. The second pair of lines depends on the first, so each conversation has 4 paths, 100 in all. Every line costs at least 1 Nauda, Ēdiens, Enerģija or Materiāli, like any other choice, and the next scene opens only when the conversation is over.

| Picture | Talks with | Event |
|---|---|---|
| linija bildes/1818-1.jpg | Toms | Peasants of Kurzeme are freed from serfdom |
| linija bildes/1822-2.jpg | Jānis | First issue of “Latviešu Avīzes” |
| linija bildes/1829-3.jpg | Toms | Conscription by lot |
| linija bildes/1831-1.jpg | Dārta | Cholera, and the rumour that the medicine is poison |
| linija bildes/1833-3.jpg | Gatekeeper in Jelgava | Free to leave, but only with a paper from the manor |
| linija bildes/1834-1.jpg | Jurģis | Peasants take surnames |
| linija bildes/1841-1.jpg | Stranger with a cart | Rumours of land in the “warm country” |
| linija bildes/1843-1.jpg | Old woman with a boy | Crop failure and hunger |
| linija bildes/1847-3.jpg | Andrejs | Labour dues become money rent |
| linija bildes/1848-2.jpg | Grieta | Cholera and the hospital beds |
| linija bildes/1854-1.jpg | Didriķis | The British fleet off the Kurzeme coast |
| linija bildes/1861-1.jpg | The baron | Serfdom abolished in Russia |
| linija bildes/1864-1.jpg | Klāvs | Peasants begin to buy their farms |
| linija bildes/1866-1.jpg | The parish meeting | Parishes govern themselves without the lord |
| linija bildes/1868-2.jpg | The joiner | The Riga Latvian Society |
| linija bildes/1873-2.jpg | Bass singer from Vidzeme | First national song festival |
| linija bildes/1874-3.jpg | Ansis | Conscription for every class |
| linija bildes/1877-1.jpg | Andrejs (younger) | Horses taken for the Russo-Turkish war |
| linija bildes/1883-1.jpg | Man from Vidzeme with a towel | Senator Manasein's inspection |
| linija bildes/1887-1.jpg | Assistant teacher | Schools switch to Russian |
| linija bildes/1890-1.jpg | Emigration agent | Emigration to Brazil |
| linija bildes/1894-2.jpg | Emīlija | “Latvju dainas” by Krišjānis Barons |
| linija bildes/1897-1.jpg | Census taker | First general census |
| linija bildes/1899-3.jpg | Fricis | The Riga unrest |
| linija bildes/1904-1.jpg | Jānītis | Mobilisation for the war with Japan |

The events come from the testimonies. What is said is invented, and nobody in the conversations is a real person.

Sixteen paths come back in a later year:

| Picture of the conversation | Lines said | Picture where it returns |
|---|---|---|
| linija bildes/1818-1.jpg | “Likumā rakstīts: pakāpeniski.” → “Saskaitīsim kopā.” | linija bildes/1829-3.jpg |
| linija bildes/1822-2.jpg | “Varbūt arī mēs.” → “Tad uzraksti.” | linija bildes/1873-3.jpg |
| linija bildes/1829-3.jpg | “Man būtu jāiet tavā vietā.” → “Tad raksti mums.” | linija bildes/1831-3.jpg |
| linija bildes/1829-3.jpg | “Kurš izdomāja šīs lozes?” → “Dod šurp to lapiņu.” | linija bildes/1848-3.jpg |
| linija bildes/1831-1.jpg | “Nē. Viņai bija iemesls neticēt.” → “Viņa gribēja redzēt, kas notiks.” | linija bildes/1858-2.jpg |
| linija bildes/1834-1.jpg | “Ņem arī tu Upmali.” → “Varbūt kādreiz būs.” | linija bildes/1867-1.jpg |
| linija bildes/1847-3.jpg | “Atpūties, tēt.” → Apsēsties viņam blakus | linija bildes/1849-1.jpg |
| linija bildes/1848-2.jpg | “Teica, lai sargājam papīrīti.” → “Tieši tā viņš teica.” | linija bildes/1873-3.jpg |
| linija bildes/1861-1.jpg | “Ka tur zemi dos līdzi.” → “Es gribētu redzēt cenu.” | linija bildes/1864-1.jpg |
| linija bildes/1864-1.jpg | “Vispirms jātiek pie naudas.” → “Aizdosi?” | linija bildes/1867-1.jpg |
| linija bildes/1873-2.jpg | “Mājās es mācu bērnus.” → “Mainīsimies ar dziesmām.” | linija bildes/1875-2.jpg |
| linija bildes/1883-1.jpg | “Par to pašu, par ko jums.” → “Dodiet spalvu.” | linija bildes/1883-3.jpg |
| linija bildes/1887-1.jpg | “Milda.” → “Milda. Ar M.” | linija bildes/1894-3.jpg |
| linija bildes/1890-1.jpg | “Parādiet, kur tas ir.” → “Cik prasāt par karti?” | linija bildes/1894-1.jpg |
| linija bildes/1894-2.jpg | “Ir viena, ko dziedu dzemdētājām.” → “Pieraksti arī, kas man to iemācīja.” | linija bildes/1896-2.jpg |
| linija bildes/1899-3.jpg | “Es redzēju, kā viņi tēmē.” → “Viens no viņiem raudāja.” | linija bildes/1904-1.jpg |

In the HTML the first pair of lines is `<div class="choices" data-q="1818-1:">` and the second is `data-q="1818-1:a"` or `data-q="1818-1:b"`. A later sentence can depend on a path: `data-if="1818-1:b=a"` means b first, then a. A saved game holds one letter per scene, `a` to `u`: the choice together with the path of its conversation. Games saved before the conversations were added still open, but go back to the first conversation they have not had, usually the one in 1818. The choices after it have to be made again.

## Statistics

The game is meant to be hard. A bar at the top of every page shows eight values and, under them, what the coming winter will take. It stays in view while reading, and every option shows what it changes before it is picked.

| In the bar | Range | Start | What it does |
|---|---|---|---|
| Nauda, Ēdiens, Enerģija, Materiāli | 0–15 | 3, 8, 8, 5 | Every option costs at least 1 of these four. An option that costs more than there is gets locked. If no option can be paid for, all of them open, take what is left, and also cost 1 Prieks and 1 Ģimene. |
| Prieks (personal happiness) | 1–10 | 5 | At 1 the game is over |
| Ģimene (family happiness) | 1–10 | 6 | At 1 the game is over |
| Paziņas (valuable acquaintances) | | 0 | Each can open one extra option in a later year |
| Likums (trouble with the law) | 0–5 | 0 | At 5 the game is over |

- **Choices are made in order.** Later scenes and years can be read but stay locked. Only the latest choice can be changed, until the next one is made.
- **Winter comes first.** After the third choice of a year the house takes 3 Ēdiens, 1 Enerģija and 1 Materiāli, and from 1848 also 1 Nauda for rent. Only then does the harvest come in. The page never says beforehand how big it will be. Harvests take turns between good, average and thin, and years with a known disaster in the testimonies (1830, 1843, 1844, 1884, 1891 and others) are worse.
- **Shortages.** No Ēdiens: Ģimene −2. No Enerģija: Prieks −2. No Materiāli: Prieks −1 and Ģimene −1. No Nauda: Likums +1.
- **Every year wears people down.** Prieks and Ģimene fall by 1, or by 2 when above 7.
- **Likums goes down** through lawful choices, and by one after five quiet years in a row.
- **After game over** the reader can go back ten years, which drops every choice from that year on, or start again from 1817. Surviving 1904 shows a closing panel.
- **Nothing is stored but the answers.** The values are worked out again from all choices each time a page opens. If the rules change, a saved game is recalculated and can end earlier than before.

How simulated players do (`node lapas/lidzsvars.js` in the recipe folder):

| Player | Survives to 1904 | Usually ends |
|---|---|---|
| Random choices | never | 1829–1840 |
| Always the first option | never | 1828 |
| Picks what looks best right now | never | 1847–1892 |
| Plans each year, with some mistakes | about 1 in 13 | 1892–1901 |
| Plans each year carefully | about 1 in 5 | 1892–1901 |

With the ten-year return, the careful planner usually needs about 4 or 5 attempts and the other about 6 to 12.

[stats-data.js](stats-data.js) holds the numbers and is generated. [stats.js](stats.js) calculates, [story.js](story.js) shows. The source is `lapas/statistika.txt` in the recipe folder: one line per scene, such as `1819-1 a s-1 p+1 l-1 | b n-1 l-1 @rakstitajs`. Conversation lines are in its section `[sarunas]`. `python3 lapas/statistika.py` reports any option or line without a cost.

### Acquaintances

| Who | Met | Can help |
|---|---|---|
| Rakstītājs | linija bildes/1819-1.jpg, Samaksāt rakstītājam | linija bildes/1834-1.jpg, Ļaut, lai ieraksta rakstītājs |
| Aptiekas zellis | linija bildes/1819-2.jpg, Atdot par zālēm dzeramnaudu | linija bildes/1831-1.jpg, Paklausīt aptiekas zellim |
| Piesēdētājs | linija bildes/1820-3.jpg, Pateikt taisnību | linija bildes/1842-1.jpg, Palūgt Vidzemes piesēdētājam |
| Mācītājs no Jelgavas | linija bildes/1827-2.jpg, Izstāstīt mācītājam par ratiem | linija bildes/1828-3.jpg, Iedot vēstuli mācītājam no Jelgavas |
| Ārsts | linija bildes/1831-2.jpg, Piedāvāt ārstu aizvest | linija bildes/1842-2.jpg, Aiziet pie ārsta, ko reiz veda |
| Pasažieris ar sarakstu | linija bildes/1840-2.jpg, Paprasīt, kā tur tiek iekšā | linija bildes/1847-2.jpg, Paprasīt darbu vīram ar sarakstu |
| Zirgu pircējs | linija bildes/1840-3.jpg, Nolaist cenu | linija bildes/1843-1.jpg, Braukt pie lietuvieša pēc graudiem |
| Kurzemniece | linija bildes/1846-2.jpg, Dziedāt pilnā balsī | linija bildes/1857-3.jpg, Lūgt, lai Jūli apciemo kurzemniece |
| Galdnieks | linija bildes/1849-2.jpg, Palūgt skaidas | linija bildes/1852-2.jpg, Palūgt darbu galdniekam |
| Sveša meita | linija bildes/1853-1.jpg, Neprasīt vārdu / Paturēt pie sevis | linija bildes/1859-1.jpg, Pirkt dziju no pelēkacainās meitas |
| Jaunākais kareivis | linija bildes/1854-2.jpg, Rūpēties par jaunāko | linija bildes/1877-1.jpg, Uzrunāt vīru, kas raksta sarakstu |
| Mašīnists | linija bildes/1867-3.jpg, Palūgt vienreiz pasvilpt | linija bildes/1886-1.jpg, Aiziet pie vecā mašīnista |
| Burtlicis | linija bildes/1878-2.jpg, Pateikt sveicienu | linija bildes/1882-1.jpg, Aiznest rakstu burtlicim |
| Jaunais ierēdnis | linija bildes/1883-1.jpg, Palūgt kvīti | linija bildes/1884-3.jpg, Rakstīt ierēdnim, kas deva kvīti |
| Racējs | linija bildes/1888-1.jpg, Izkāpt un parakt līdzi | linija bildes/1894-1.jpg, Aizrakstīt racējam no Siguldas |
| Otrs korektors | linija bildes/1891-2.jpg, Aiziet uz otru redakciju | linija bildes/1897-3.jpg, Aiziet pie otra korektora |
| Latvietis Bostonā | linija bildes/1897-2.jpg, Meklēt pārējos latviešus | no quest yet |
| Puisis no “Feniksa” | linija bildes/1899-1.jpg, Noslēpt puisi | linija bildes/1902-1.jpg, Meklēt puisi no “Feniksa” |
| Salona uzraugs | linija bildes/1900-2.jpg, Aiziet uz tukšo salonu | no quest yet |

An acquaintance is listed as useful until the year of their quest. To add a quest, give the scene an option `c` in `lapas/v/`, and give that option `?name` in `statistika.txt`.

## In the game

The Godot project in `game/` plays the same story on the map: time runs month by month, and every scene and conversation has its own month and place. How that works is described in [game/scripts/story/README.md](../game/scripts/story/README.md). The texts and numbers come from the same source, but the game has its own copy, made by `python3 lapas/spele.py` in the recipe folder. A game saved in the browser and one saved in Godot are separate.

## Characters

The folder `cilveki/` holds 508 separate pictures with a transparent background. A file name is the person, the year from which they look like that, and what is different in this one: `andrejs-1817-ziema-maks.webp` is Andrejs as he looks from 1817, in winter clothes, with a purse. `andrejs2` is the younger Andrejs. Names without a year, such as `barons1`, are people outside the family.

[cilveki/index.html](cilveki/index.html) describes everyone: 43 people of the family and the farm, 78 others with a picture, and 6 who only speak in a conversation. Each has one to three of 30 traits, and choosing a trait shows who has it. The traits describe people and do not change the statistics. Every description is a backstory that ends where the person enters the story, so the page gives away nothing that happens later. The groups follow the story's order.

"Ģimene" in the bar of a story page opens the same page with only the family members who have appeared up to that year, for example `cilveki/index.html?gads=1845`. "Rādīt visus" shows everyone, and the link at the top leads back to the year.

- Everyone looks to the right. The pages mirror those who stand on the right.
- Family members keep the same face for life. Hair turns grey and clothes change with age.
- The clothes were painted for 1817–1849. For later years they are recoloured or combined differently, so they are less exact.
- The recipe is in `linija cilveki/generesana/stasts/`, which is not in git. Its `viss.sh` draws the people and rebuilds all pages, so change texts there, not in the HTML.

## Rules for continuing

- Every scene, and every list of scenes or choices, names its picture, such as `linija bildes/1817-1.jpg`.
- A choice grows out of the testimony of its scene. It may change how the scene ends, not who is alive, where people live or who owns the farm.
- Season, weather and place in the text match the picture.
- Prices, dates and public events come from the testimony. The family, the baron, Līču manor and parish, and all conversations are invented.
- Real people do only what the source says. They get no invented quotes and are not drawn.
- The story stays out of `laika linija/`, which holds real sources only.

## Threads that run through the years

- **The pipe.** Krišs → Toms (1828) → Katrīna → back at Upmaļi by 1896 → Pauls, who has it at sea in 1904.
- **The name.** Krišs lost his when he was traded. The family registers as Upmalis in 1834.
- **The farm.** Labour dues until 1847, money rent from 1848, bought in 1873, last payment due in 1905.
- **The thousand roubles.** Andrejs works out the price of a farm in 1826. The sum is in his pocket when he dies in 1848, and Jānis takes it out in 1873.
- **The cousins.** Aleksandrs, a lawyer, and Fricis, a worker, stand on different sides by 1904.

## Open at the end of 1904

Pauls is on his way to the Pacific. Jēkabs is in Boston. Fricis has come back from the call-up. The last payment for Upmaļi falls in 1905.

## The family

Death years are given only for people who die by 1904. Some of them are not told in the story.

| Name | Born | Died | First seen | Who |
|---|---|---|---|---|
| Krišs | 1753 | 1828 | 1817 | head of the family, traded as a boy for a dog and a pipe bowl |
| Andrejs | 1788 | 1848 | 1817 | son of Krišs, tenant of Upmaļi |
| Grieta | 1792 | 1869 | 1817 | wife of Andrejs |
| Toms | 1807 | 1874 | 1818 | brother of Andrejs, soldier 1829–1856 |
| Mikus | 1796 | 1866 | 1817 | Grieta's brother, the baron's coachman |
| Jānis | 1812 | 1883 | 1820 | son of Andrejs and Grieta, tenant from 1848, parish elder 1866 |
| Līze | 1815 | 1882 | 1820 | daughter of Andrejs and Grieta, maid in Rīga |
| Ansis | 1819 | 1888 | 1819 | son of Andrejs and Grieta, tailor, then schoolteacher |
| Mārtiņš | 1822 | 1824 | 1822 | son of Andrejs and Grieta |
| Dārta | 1826 |  | 1826 | daughter of Andrejs and Grieta, midwife |
| Jurģis | 1797 | 1852 | 1827 | farmhand at Upmaļi |
| Klāvs | 1825 | 1894 | 1827 | son of Jurģis, farmhand |
| Trīne | 1830 | 1889 | 1860 | wife of Klāvs |
| Miķelis | 1858 |  | 1860 | son of Klāvs and Trīne, sailor, then mate |
| Anna | 1816 | 1890 | 1836 | wife of Jānis, from the coast |
| Didriķis | 1818 | 1880 | 1855 | brother of Anna, fisherman |
| Madara | 1820 | 1884 | 1848 | wife of Toms |
| Katrīna | 1848 |  | 1853 | daughter of Toms and Madara, factory worker in Rīga |
| Vilis | 1846 |  | 1876 | husband of Katrīna, factory worker |
| Pēteris | 1808 | 1866 | 1839 | husband of Līze, ferryman on the Daugava |
| Jūle | 1834 | 1895 | 1839 | Pēteris' daughter from his first marriage, maid in St Petersburg |
| Kārlis | 1841 |  | 1843 | son of Līze and Pēteris, joiner in Rīga |
| Dora | 1843 |  | 1865 | wife of Kārlis |
| Emīlija | 1865 |  | 1865 | daughter of Kārlis and Dora, theatre and collecting |
| Aleksandrs | 1869 |  | 1869 | son of Kārlis and Dora, lawyer |
| Kristaps | 1838 | 1903 | 1838 | son of Jānis and Anna, buys Upmaļi in 1873 |
| Marija | 1841 |  | 1841 | daughter of Jānis and Anna, moves to Novgorod in 1865 |
| Juris | 1845 |  | 1855 | son of Jānis and Anna, boiler man in Rīga |
| Ilze | 1843 |  | 1843 | wife of Kristaps, from near Kuldīga |
| Lavīze | 1850 |  | 1871 | wife of Juris |
| Fricis | 1873 |  | 1874 | son of Juris and Lavīze, worker |
| Līna | 1877 |  | 1886 | daughter of Juris and Lavīze, jute mill worker |
| Berta | 1876 |  | 1900 | wife of Fricis |
| Arvīds | 1901 |  | 1901 | son of Fricis and Berta |
| Andrejs (younger) | 1866 |  | 1870 | son of Kristaps and Ilze, runs the farm |
| Jēkabs | 1871 |  | 1871 | son of Kristaps and Ilze, proofreader and student, in Boston from 1897 |
| Marta | 1871 | 1872 | 1871 | twin of Jēkabs |
| Milda | 1876 |  | 1885 | daughter of Kristaps and Ilze, assistant teacher |
| Pauls | 1881 |  | 1881 | son of Kristaps and Ilze, sailor in the navy from 1902 |
| Zelma | 1871 |  | 1894 | wife of the younger Andrejs |
| Jānītis | 1894 |  | 1895 | son of Andrejs and Zelma |
| Alma | 1898 |  | 1898 | daughter of Andrejs and Zelma |
| Jons | 1880 |  | 1904 | Lithuanian farmhand at Upmaļi |
