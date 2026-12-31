#!/usr/bin/env python3
"""
Generates galvenā karte/build/debes_gazetteer.json containing:
  1. ~285 curated 19th-century Debes-spelling secondary towns across Prussia,
     Poland, Galicia, Lithuania, Estonia, Finland, Sweden, Belarus, Ukraine,
     and Western Russia (with exact projection.cjs coordinates & tiers 3-4).
  2. ~520 well-spaced village/borough settlements (tier 5) sampled from the
     local official GeoJSON caches outside Latvia so every part of the sheet
     has authentic 1898 Debes cartographic density without label clutter.
"""
import json
import math
from pathlib import Path

BUILD_DIR = Path("/home/eduards/ebstats/galvenā karte/build")
GEO_CACHE = Path("/home/eduards/ebstats/game/tools/geo_cache")
OUT_JSON = BUILD_DIR / "debes_gazetteer.json"

CONTROL_POINTS = [
    (24.105, 56.95, 655, 600), (23.713, 56.65, 618, 645), (21.011, 56.505, 375, 657),
    (21.565, 57.394, 431, 518), (26.536, 55.875, 868, 769), (27.333, 56.51, 940, 666),
    (26.017, 57.775, 816, 465), (22.592, 57.757, 522, 464), (25.275, 57.312, 754, 540),
    (24.754, 59.437, 708, 197), (26.73, 58.378, 878, 372), (24.497, 58.386, 692, 367),
    (25.28, 54.687, 763, 963), (23.904, 54.899, 631, 926), (21.144, 55.703, 378, 786),
    (20.45, 54.71, 313, 948), (18.647, 54.352, 130, 994), (21.012, 52.23, 340, 1347),
    (19.945, 50.065, 213, 1697), (27.562, 53.904, 980, 1086), (30.205, 55.19, 1210, 864),
    (30.335, 59.934, 1160, 104), (28.33, 57.82, 1019, 455), (32.04, 54.782, 1398, 912),
    (30.523, 50.45, 1301, 1630), (24.03, 49.84, 629, 1747), (18.069, 59.329, 157, 191),
    (24.938, 60.17, 725, 83), (23.69, 52.1, 603, 1380), (23.31, 55.93, 580, 759),
]


def _fit_quad(rows):
    sums = [[sum(r[i] * r[j] for r in rows) for j in range(8)] for i in range(6)]
    for i in range(6):
        d = sums[i][i]
        for j in range(8):
            sums[i][j] /= d
        for k in range(6):
            if k == i:
                continue
            m = sums[k][i]
            for j in range(8):
                sums[k][j] -= m * sums[i][j]
    return [sums[i][6] for i in range(6)], [sums[i][7] for i in range(6)]


_CX, _CY = _fit_quad([
    [1.0, lon - 25.0, lat - 55.0, (lon - 25.0) * (lat - 55.0),
     (lon - 25.0) ** 2, (lat - 55.0) ** 2, x, y]
    for lon, lat, x, y in CONTROL_POINTS
])


def project(lon: float, lat: float) -> tuple[float, float]:
    dx = lon - 25.0
    dy = lat - 55.0
    b = (1.0, dx, dy, dx * dy, dx * dx, dy * dy)
    return (round(sum(t * c for t, c in zip(b, _CX)), 1), round(sum(t * c for t, c in zip(b, _CY)), 1))


# Curated 19th-century Debes-style secondary towns: (lon, lat, tier, name)
# Tiers: 3 = important town (10-25k), 4 = town (5-10k), 5 = small town/borough (<5k)
CURATED_TOWNS = [
    # East & West Prussia, Pomerania, Posen, Silesia
    (21.81, 54.64, 3, "Insterburg"), (22.20, 54.59, 4, "Gumbinnen"),
    (22.58, 54.63, 4, "Stallupönen"), (22.49, 54.77, 5, "Pillkallen"),
    (22.30, 54.31, 4, "Goldap"), (22.02, 54.41, 5, "Darkehmen"),
    (21.38, 54.08, 4, "Rastenburg"), (22.36, 53.83, 4, "Lyck"),
    (21.81, 53.63, 4, "Johannisburg"), (20.99, 53.56, 4, "Ortelsburg"),
    (20.43, 53.36, 4, "Neidenburg"), (20.18, 53.24, 5, "Soldau"),
    (19.96, 53.70, 4, "Osterode"), (20.48, 53.78, 3, "Allenstein"),
    (20.58, 54.13, 4, "Heilsberg"), (20.81, 54.25, 4, "Bartenstein"),
    (19.83, 54.38, 4, "Braunsberg"), (20.64, 54.38, 5, "Pr. Eylau"),
    (21.02, 54.44, 5, "Friedland"), (21.23, 54.61, 5, "Wehlau"),
    (19.89, 54.64, 4, "Pillau"), (20.49, 54.96, 5, "Cranz"),
    (20.01, 54.73, 5, "Fischhausen"), (21.07, 54.65, 5, "Tapiau"),
    (21.25, 54.04, 5, "Lötzen"), (22.50, 54.04, 5, "Oletzko"),
    (20.12, 53.95, 5, "Mohrungen"), (20.38, 54.10, 5, "Wormditt"),
    (20.95, 53.96, 5, "Bischofsburg"), (19.63, 53.59, 5, "Dt. Eylau"),
    (18.79, 54.09, 4, "Dirschau"), (18.52, 53.97, 4, "Pr. Stargard"),
    (17.56, 53.70, 4, "Konitz"), (18.44, 53.41, 4, "Schwetz"),
    (18.42, 53.35, 4, "Kulm"), (19.40, 53.26, 4, "Strasburg"),
    (18.00, 53.12, 3, "Bromberg"), (18.26, 52.79, 4, "Inowrazlaw"),
    (17.60, 52.53, 4, "Gnesen"), (17.03, 54.46, 4, "Stolp"),
    (17.75, 54.54, 4, "Lauenburg"), (17.49, 54.17, 5, "Bütow"),
    (18.41, 54.72, 5, "Putzig"), (18.56, 54.44, 5, "Zoppot"),
    (18.92, 50.35, 3, "Beuthen"), (18.67, 50.29, 3, "Gleiwitz"),
    (18.22, 50.09, 4, "Ratibor"), (17.92, 50.67, 4, "Oppeln"),
    (18.63, 49.75, 4, "Teschen"), (19.04, 49.82, 4, "Bielitz"),
    (18.96, 50.00, 5, "Pless"), (18.30, 50.69, 5, "Gr. Strehlitz"),
    (19.00, 53.73, 5, "Marienwerder"), (19.30, 53.44, 5, "Neumark"),
    # Congress Poland (Weichsel-Gouvernements)
    (19.07, 52.66, 4, "Wlozlawsk"), (19.36, 52.23, 4, "Kutno"),
    (19.95, 52.11, 4, "Lowitsch"), (20.15, 51.96, 4, "Skjernewizy"),
    (20.24, 52.23, 5, "Sochatschew"), (20.38, 52.62, 5, "Plonsk"),
    (20.61, 52.88, 4, "Zjechanow"), (20.38, 53.11, 4, "Mlawa"),
    (20.88, 53.02, 5, "Prasnysz"), (21.57, 53.08, 4, "Ostrolenka"),
    (21.09, 52.70, 4, "Pultusk"), (21.90, 52.80, 5, "Ostrow"),
    (22.02, 52.69, 5, "Malkinia"), (22.25, 52.41, 5, "Sokolow"),
    (22.02, 52.40, 5, "Wengrow"), (22.38, 51.93, 4, "Lukow"),
    (23.12, 52.03, 4, "Biala"), (22.62, 51.78, 5, "Radzyn"),
    (23.55, 51.55, 4, "Wlodawa"), (23.47, 51.14, 4, "Cholm"),
    (23.17, 50.99, 5, "Krasnostaw"), (23.89, 50.80, 4, "Hrubieszow"),
    (23.42, 50.45, 5, "Tomaschow"), (21.75, 50.68, 4, "Sandomir"),
    (21.42, 50.80, 5, "Opatow"), (21.39, 50.93, 5, "Ostrowjez"),
    (20.41, 51.19, 4, "Konsk"), (20.28, 51.38, 5, "Opotschno"),
    (20.01, 51.53, 4, "Tomaschow"), (19.35, 51.66, 4, "Pabjanize"),
    (19.41, 51.85, 4, "Zgierz"), (19.20, 52.06, 5, "Lentschiza"),
    (18.64, 52.20, 5, "Kolo"), (18.25, 52.22, 4, "Konin"),
    (18.50, 52.02, 5, "Turek"), (18.73, 51.60, 4, "Sjerads"),
    (18.57, 51.22, 5, "Wjelun"), (19.12, 50.81, 3, "Tschenstochow"),
    (19.13, 50.33, 4, "Bendsin"), (19.56, 50.28, 5, "Olkusz"),
    (20.03, 50.36, 5, "Mjechow"), (20.53, 50.52, 5, "Pintschow"),
    (21.84, 51.56, 4, "Iwangorod"), (20.68, 52.44, 4, "Nowogeorgijewsk"),
    (21.22, 51.98, 5, "Gura-Kalwarja"), (20.87, 51.86, 5, "Grojzy"),
    (20.25, 51.76, 5, "Rawa"), (19.44, 51.07, 4, "Radomsk"),
    (22.98, 53.84, 4, "Augustow"), (23.35, 54.11, 5, "Sejny"),
    (23.35, 54.56, 4, "Mariampol"), (23.23, 54.41, 5, "Kalwarija"),
    (22.87, 54.78, 5, "Wladislawow"), (22.82, 54.63, 5, "Wirballen"),
    (22.45, 53.65, 5, "Grajewo"), (22.77, 53.21, 5, "Tykotschin"),
    (23.19, 52.77, 4, "Bjelsk"), (22.86, 52.43, 5, "Sjemjatitschi"),
    (21.97, 51.42, 5, "Nowo-Alexandrija"), (22.61, 51.46, 5, "Lubartow"),
    (22.79, 51.98, 5, "Mesherjetschje"), (21.62, 52.19, 5, "Nowominsk"),
    (21.74, 51.89, 5, "Garwolin"), (21.17, 52.89, 5, "Makow"),
    (19.93, 52.89, 5, "Rypin"), (19.67, 52.86, 5, "Sjerpez"),
    (19.18, 52.84, 5, "Lipno"), (18.92, 52.53, 5, "Radjejew"),
    (18.61, 51.90, 5, "Unjejew"), (18.94, 51.60, 5, "Sdunska-Wolja"),
    (20.68, 51.07, 5, "Schidlowjez"), (21.16, 50.56, 5, "Staschow"),
    (22.72, 50.54, 5, "Bilgorai"), (23.02, 50.70, 5, "Schtschebreschin"),
    # Galicia & Carpathians (Austria-Hungary)
    (19.23, 50.04, 5, "Oswiecim"), (19.49, 49.88, 5, "Wadowice"),
    (20.43, 49.97, 4, "Bochnia"), (20.06, 49.99, 5, "Wieliczka"),
    (20.70, 49.62, 4, "Neu-Sandec"), (21.16, 49.66, 5, "Gorlice"),
    (21.47, 49.75, 4, "Jaslo"), (21.77, 49.69, 5, "Krosno"),
    (22.21, 49.56, 4, "Sanok"), (21.41, 50.05, 5, "Dembica"),
    (21.43, 50.29, 5, "Mielec"), (21.77, 50.24, 5, "Kolbuszowa"),
    (22.42, 50.26, 5, "Lezajsk"), (22.23, 50.07, 5, "Lancut"),
    (23.20, 49.52, 4, "Sambor"), (23.50, 49.35, 4, "Drohobycz"),
    (23.85, 49.26, 4, "Stryj"), (24.37, 49.02, 4, "Kalusz"),
    (24.00, 48.97, 5, "Dolina"), (25.04, 48.53, 3, "Kolomea"),
    (25.57, 48.45, 5, "Sniatyn"), (25.94, 48.29, 3, "Czernowitz"),
    (25.80, 49.02, 4, "Czortkow"), (25.39, 49.06, 4, "Buczacz"),
    (24.94, 49.45, 4, "Brzezany"), (24.90, 49.81, 4, "Zloczow"),
    (25.78, 49.66, 5, "Zbaraz"), (24.35, 50.10, 5, "Kamionka"),
    (24.28, 50.48, 4, "Sokal"), (23.62, 50.23, 4, "Rawa-Ruska"),
    (23.65, 49.78, 4, "Grodek"), (23.39, 49.94, 5, "Jaworow"),
    (23.97, 50.06, 4, "Zolkiew"), (23.12, 50.16, 5, "Lubaczow"),
    (23.13, 50.25, 5, "Cieszanow"), (21.65, 49.00, 4, "Bartfeld"),
    (20.69, 49.03, 4, "Leutschau"), (20.43, 49.13, 5, "Käsmark"),
    (21.24, 49.00, 4, "Eperies"), (22.30, 48.62, 4, "Ungvar"),
    (22.72, 48.44, 4, "Munkacs"), (24.64, 49.27, 5, "Halicz"),
    (24.75, 49.13, 5, "Tysmienica"), (25.72, 49.30, 5, "Trembowla"),
    # Lithuania (Kowno & Wilna)
    (23.12, 55.38, 4, "Rossijeny"), (23.97, 55.29, 4, "Keidany"),
    (22.29, 55.25, 4, "Tauroggen"), (22.77, 55.08, 4, "Jurborg"),
    (23.25, 56.36, 5, "Schagory"), (24.76, 56.20, 4, "Birshi"),
    (24.40, 56.06, 5, "Poswol"), (24.98, 55.84, 5, "Kupischki"),
    (25.60, 55.50, 4, "Utjany"), (25.84, 55.75, 5, "Dusjaty"),
    (26.63, 55.40, 5, "Widzy"), (26.39, 54.85, 5, "Swir"),
    (26.40, 54.48, 4, "Smorgon"), (25.94, 54.42, 4, "Oschmjany"),
    (24.93, 54.64, 4, "Troki"), (24.57, 54.21, 5, "Orany"),
    (24.18, 54.16, 5, "Merecz"), (23.95, 54.64, 5, "Preny"),
    (21.07, 55.92, 5, "Polangen"), (21.24, 55.89, 5, "Krotingen"),
    (21.57, 56.06, 5, "Salanty"), (21.84, 55.91, 5, "Plungjany"),
    (22.37, 55.74, 5, "Worni"), (22.93, 55.63, 5, "Kelmy"),
    (22.69, 55.60, 5, "Kroshe"), (23.76, 55.76, 5, "Schadow"),
    (23.62, 56.24, 5, "Janischki"), (23.97, 56.08, 5, "Linkowo"),
    (24.78, 55.98, 5, "Wobolniki"), (25.10, 55.53, 5, "Onikschty"),
    (23.58, 55.04, 5, "Wilki"), (23.05, 54.96, 5, "Schaki"),
    (24.45, 54.86, 5, "Koschedary"), (23.98, 55.78, 5, "Smilgi"),
    (22.68, 56.32, 5, "Wegeri"), (22.10, 56.27, 5, "Laishew"),
    (21.53, 56.27, 5, "Schkudy"), (22.34, 56.31, 5, "Mosheiki"),
    # Estonia, Finland & Sweden
    (24.06, 59.35, 4, "Baltischport"), (25.56, 58.89, 4, "Weissenstein"),
    (25.96, 59.26, 4, "Taps"), (26.53, 59.50, 5, "Kunda"),
    (27.42, 59.36, 4, "Jewe"), (25.97, 58.65, 5, "Oberpahlen"),
    (25.56, 58.10, 5, "Karkus"), (25.44, 58.16, 5, "Hallist"),
    (24.81, 58.48, 5, "Torgel"), (27.46, 58.10, 5, "Rappin"),
    (23.82, 58.69, 5, "Leal"), (24.79, 59.00, 5, "Rappel"),
    (26.40, 58.95, 5, "St. Marien"), (27.18, 58.98, 5, "Mustwee"),
    (28.75, 60.71, 3, "Wiborg"), (27.20, 60.57, 4, "Fredrikshamn"),
    (26.94, 60.47, 4, "Kotka"), (26.22, 60.46, 5, "Lovisa"),
    (25.66, 60.39, 4, "Borgå"), (23.44, 59.97, 5, "Ekenäs"),
    (22.97, 59.82, 4, "Hangö"), (23.76, 61.50, 3, "Tammerfors"),
    (24.46, 61.00, 4, "Tavastehus"), (21.41, 60.80, 4, "Nystad"),
    (21.79, 61.48, 3, "Björneborg"), (21.51, 61.13, 4, "Raumo"),
    (19.93, 60.10, 5, "Mariehamn"), (28.19, 61.06, 4, "Willmanstrand"),
    (30.11, 61.04, 4, "Kexholm"), (25.66, 60.98, 5, "Lahti"),
    (16.19, 58.59, 3, "Norrköping"), (17.01, 58.75, 4, "Nyköping"),
    (17.63, 59.20, 4, "Södertälje"), (17.08, 59.64, 5, "Enköping"),
    (16.51, 59.37, 4, "Eskilstuna"), (18.29, 57.64, 3, "Visby"),
    (18.80, 57.71, 5, "Slite"), (18.20, 57.39, 5, "Klintehamn"),
    (18.70, 59.76, 5, "Norrtälje"), (17.64, 59.86, 4, "Sala"),
    # Belarus (Grodno, Minsk, Mogilew, Witebsk, Wilna-East)
    (23.51, 53.41, 4, "Sokolka"), (24.46, 53.16, 4, "Wolkowysk"),
    (24.46, 52.56, 4, "Prushany"), (24.98, 52.53, 5, "Kartuskaja-Beresa"),
    (24.79, 52.20, 5, "Antopol"), (25.15, 52.19, 5, "Drogitschin"),
    (26.80, 52.25, 4, "Luninez"), (27.22, 52.05, 5, "Dawid-Gorodok"),
    (27.74, 52.07, 5, "Turow"), (28.49, 52.13, 4, "Petrikow"),
    (30.39, 52.36, 4, "Rjetschiza"), (30.80, 51.94, 5, "Lojew"),
    (30.27, 51.78, 5, "Bragin"), (29.96, 51.89, 5, "Choiniki"),
    (29.32, 52.13, 5, "Kalinkowitschi"), (29.42, 52.80, 5, "Paritschi"),
    (28.69, 52.90, 5, "Glusk"), (26.02, 53.13, 4, "Baranowitschi"),
    (26.68, 53.22, 4, "Neswish"), (26.63, 53.06, 5, "Klezk"),
    (27.09, 53.15, 5, "Kopyl"), (27.13, 53.68, 5, "Kojdanow"),
    (26.85, 54.31, 4, "Molodetschno"), (26.91, 54.49, 4, "Wilejka"),
    (27.77, 54.89, 5, "Dokschizy"), (27.69, 55.14, 5, "Glubokoje"),
    (26.84, 55.11, 5, "Postawy"), (28.22, 55.57, 4, "Disna"),
    (27.45, 55.79, 4, "Druja"), (27.03, 55.64, 5, "Braslaw"),
    (28.70, 54.88, 4, "Lepel"), (29.16, 54.85, 5, "Tschaschniki"),
    (29.71, 54.81, 4, "Senno"), (29.46, 55.04, 5, "Bjeshenkowitschi"),
    (29.98, 55.46, 4, "Gorodok"), (31.20, 55.61, 4, "Welish"),
    (30.73, 55.41, 5, "Surash"), (30.29, 54.21, 4, "Schklow"),
    (30.29, 54.32, 5, "Kopys"), (30.99, 54.29, 4, "Gorki"),
    (31.72, 54.02, 4, "Mstislawl"), (30.97, 53.81, 4, "Tschausy"),
    (31.38, 53.57, 4, "Tscherikow"), (31.71, 53.71, 4, "Kritschew"),
    (31.96, 53.61, 4, "Klimowitschi"), (31.00, 53.44, 5, "Propoisk"),
    (30.25, 53.52, 4, "Stary-Bychow"), (30.05, 53.09, 4, "Rogatschow"),
    (30.04, 52.89, 4, "Shlobin"), (31.32, 52.41, 5, "Dobrush"),
    (31.18, 52.56, 5, "Wjetka"), (30.92, 52.92, 5, "Tschetschersk"),
    (25.15, 52.76, 5, "Kossowo"), (26.85, 51.89, 5, "Stolin"),
    (24.09, 53.04, 5, "Swislotsch"), (24.54, 53.41, 5, "Mosty"),
    (25.41, 53.46, 5, "Djatlowo"), (26.47, 53.45, 5, "Mir"),
    (26.74, 53.48, 5, "Stolbzy"), (28.41, 53.71, 4, "Igumen"),
    (27.85, 54.20, 5, "Logoisk"), (28.45, 53.30, 5, "Ossipowitschi"),
    (27.20, 52.52, 5, "Starobin"), (28.00, 52.77, 5, "Ljuban"),
    # Ukraine (Wolhynien, Podolien, Kiew, Tschernigow, Poltawa)
    (24.32, 50.85, 4, "Wladimir-Wolynsk"), (24.03, 51.22, 5, "Ljuboml"),
    (24.52, 51.66, 5, "Ratno"), (24.96, 51.62, 5, "Kamen-Kaschirsk"),
    (26.60, 51.34, 4, "Sarny"), (26.75, 51.00, 5, "Beresno"),
    (26.52, 50.33, 4, "Ostrog"), (26.82, 50.12, 4, "Saslaw"),
    (27.07, 50.18, 4, "Schepetowka"), (27.51, 50.12, 5, "Polonnoje"),
    (28.10, 50.05, 5, "Tschudnow"), (28.65, 50.95, 4, "Korosten"),
    (28.81, 51.32, 4, "Owrutsch"), (29.23, 50.49, 4, "Radomysl"),
    (29.81, 50.46, 5, "Makarow"), (30.22, 51.27, 4, "Tschernobyl"),
    (29.90, 50.93, 5, "Iwankow"), (30.88, 50.95, 4, "Oster"),
    (31.12, 50.91, 4, "Koselez"), (31.89, 51.05, 3, "Njesin"),
    (32.39, 50.59, 4, "Priluki"), (32.43, 51.25, 5, "Borsna"),
    (32.89, 51.34, 5, "Baturin"), (32.78, 52.58, 4, "Starodub"),
    (32.85, 53.06, 4, "Mglin"), (31.94, 52.53, 4, "Nowosybkow"),
    (32.24, 52.75, 4, "Klintsy"), (32.39, 53.02, 5, "Surash"),
    (31.45, 50.07, 4, "Perejaslaw"), (30.95, 50.35, 5, "Borispol"),
    (30.32, 50.18, 4, "Wasilkow"), (29.92, 50.06, 4, "Fastow"),
    (30.11, 49.80, 3, "Bjelaja-Zerkow"), (29.66, 49.73, 4, "Skwira"),
    (30.50, 49.56, 4, "Taraschtscha"), (30.88, 49.55, 4, "Boguslaw"),
    (31.46, 49.75, 4, "Kanew"), (30.97, 49.07, 4, "Swenigorodka"),
    (30.22, 48.75, 3, "Uman"), (29.38, 48.81, 4, "Gaisin"),
    (28.94, 48.82, 4, "Bratslaw"), (28.84, 48.98, 5, "Nemirow"),
    (28.85, 48.67, 4, "Tultschin"), (27.80, 48.45, 3, "Mohilew-Podolsk"),
    (28.11, 49.04, 4, "Shmerinka"), (27.68, 49.08, 4, "Bar"),
    (27.63, 49.39, 4, "Letitschew"), (27.95, 49.56, 4, "Chmjelnik"),
    (28.08, 49.33, 5, "Litin"), (28.83, 49.72, 4, "Kasatin"),
    (29.06, 49.22, 5, "Lipowez"), (29.27, 49.49, 5, "Pogrebischtsche"),
    (29.36, 49.87, 5, "Pawolotsch"), (27.27, 48.84, 5, "Nowaja-Uschiza"),
    (26.86, 48.89, 5, "Dunajewzy"), (26.25, 49.25, 5, "Satanow"),
    (26.18, 49.54, 5, "Wolotschisk"), (31.48, 51.90, 5, "Gorodnja"),
    (31.28, 51.50, 5, "Mena"), (32.15, 51.52, 5, "Sossniza"),
    (29.40, 50.15, 5, "Korostyschew"), (28.32, 50.62, 5, "Tschernjachow"),
    (27.78, 50.64, 5, "Baranowka"), (26.25, 50.62, 5, "Klewan"),
    (25.30, 50.44, 5, "Demidowka"), (25.10, 50.12, 5, "Radsiwilow"),
    # Western Russia (Pskow, St. Petersburg, Nowgorod, Smolensk, Witebsk-North)
    (31.43, 54.56, 4, "Krasny"), (33.30, 54.91, 4, "Dorogobush"),
    (32.40, 55.19, 4, "Duchowschtschina"), (32.94, 55.84, 4, "Bely"),
    (31.52, 55.27, 4, "Poretsche"), (32.86, 53.95, 4, "Roslawl"),
    (28.48, 56.28, 4, "Sebesh"), (28.89, 56.33, 5, "Idriza"),
    (29.37, 56.34, 5, "Pustoshka"), (29.33, 57.03, 4, "Noworshew"),
    (29.55, 57.77, 4, "Porchow"), (29.97, 57.83, 5, "Dno"),
    (30.31, 58.12, 5, "Solzy"), (31.36, 57.99, 3, "Staraja-Russa"),
    (31.18, 57.15, 4, "Cholm"), (32.46, 57.64, 4, "Demjansk"),
    (31.68, 59.12, 4, "Tschudowo"), (30.88, 59.54, 5, "Tosno"),
    (28.61, 59.37, 4, "Jamburg"), (30.08, 59.73, 5, "Krasnoje-Selo"),
    (29.90, 59.88, 4, "Peterhof"), (30.40, 59.72, 4, "Zarskoje-Selo"),
    (29.77, 59.92, 5, "Oranienbaum"), (30.60, 59.75, 5, "Kolpino"),
    (27.85, 57.71, 5, "Isborsk"), (28.02, 57.54, 5, "Palkino"),
    (28.92, 58.38, 5, "Strugi-Belaja"), (29.26, 59.16, 5, "Wolossowo"),
    (31.50, 59.95, 5, "Nowaja-Ladoga"), (32.30, 59.92, 5, "Wolchow"),
    (32.02, 56.15, 5, "Uswjaty"), (30.90, 56.60, 5, "Loknja"),
]


def polygon_centroid(geom):
    gtype = geom.get("type")
    coords = geom.get("coordinates", [])
    best_ring = None
    best_n = 0
    if gtype == "Polygon" and coords:
        best_ring = coords[0]
    elif gtype == "MultiPolygon":
        for poly in coords:
            if poly and len(poly[0]) > best_n:
                best_n = len(poly[0])
                best_ring = poly[0]
    if not best_ring:
        return None
    xs = [p[0] for p in best_ring]
    ys = [p[1] for p in best_ring]
    return (sum(xs) / len(xs), sum(ys) / len(ys))


def clean_village_name(name: str) -> str:
    s = name.strip()
    if s.endswith(" miesto") or s.endswith(" miestas") or s.startswith("Miasto "):
        return ""
    for suf in (" pagasts", " pilsēta", " seniūnija", " vald", " District", " Rayon", " rayon", " Raion", " raion", " municipality", " kommun", " stad", " linn"):
        if s.endswith(suf):
            s = s[: -len(suf)]
    for pre in ("gmina ", "Gmina ", "miasto "):
        if s.startswith(pre):
            s = s[len(pre):]
    # Keep short crisp single/hyphenated names, skip very long admin strings
    if len(s) < 3 or len(s) > 14 or "/" in s or "(" in s or any(ch.isdigit() for ch in s):
        return ""
    return s


def in_cartouche_or_margin(x: float, y: float) -> bool:
    if x < 24 or x > 1445 or y < 22 or y > 1905:
        return True
    # Top-left ZEICHENERKLÄRUNG box (compact authentic 1898 proportions)
    if x < 286 and 128 < y < 862:
        return True
    # Bottom-left Maßstab scale box (compact authentic 1898 proportions)
    if x < 476 and y > 1778:
        return True
    return False


def main():
    out_curated = []
    occupied_pts = []

    for lon, lat, tier, name in CURATED_TOWNS:
        x, y = project(lon, lat)
        if in_cartouche_or_margin(x, y):
            continue
        out_curated.append([x, y, tier, name])
        occupied_pts.append((x, y))

    # Sample well-spaced countryside settlements (tier 5) from official GeoJSONs outside Latvia
    # (Latvia already has rich period-specific historical towns in periods.cjs!)
    geo_sources = [
        ("POL_ADM3.geojson", 30.0),
        ("LTU_ADM3.geojson", 28.0),
        ("BLR_ADM2.geojson", 34.0),
        ("UKR_ADM2.geojson", 34.0),
        ("RUS_ADM2.geojson", 38.0),
        ("EST_ADM2.geojson", 28.0),
        ("FIN_ADM2.geojson", 34.0),
        ("SWE_ADM2.geojson", 36.0),
    ]

    villages = []
    for fname, min_dist in geo_sources:
        fpath = GEO_CACHE / fname
        if not fpath.exists():
            continue
        data = json.loads(fpath.read_text(encoding="utf-8"))
        for feat in data.get("features", []):
            props = feat.get("properties", {})
            raw_name = props.get("shapeName") or props.get("name") or props.get("NAME") or ""
            cname = clean_village_name(str(raw_name))
            if not cname:
                continue
            c = polygon_centroid(feat.get("geometry", {}))
            if not c:
                continue
            lon, lat = c
            if not (16.5 <= lon <= 33.5 and 48.2 <= lat <= 61.2):
                continue
            x, y = project(lon, lat)
            if in_cartouche_or_margin(x, y):
                continue
            # Keep outside Latvia box (Latvia uses its own historical gazetteer from periods.cjs)
            if 365 <= x <= 1020 and 420 <= y <= 785:
                continue
            # Enforce clean spatial separation so labels look finely engraved, not messy
            too_close = False
            md2 = min_dist * min_dist
            for ox, oy in occupied_pts:
                if (x - ox) ** 2 + (y - oy) ** 2 < md2:
                    too_close = True
                    break
            if too_close:
                continue
            occupied_pts.append((x, y))
            villages.append([x, y, 5, cname])

    payload = {
        "curated": out_curated,
        "villages": villages,
    }
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {OUT_JSON.name}: {len(out_curated)} curated towns + {len(villages)} spaced countryside settlements = {len(out_curated)+len(villages)} total!")


if __name__ == "__main__":
    main()
