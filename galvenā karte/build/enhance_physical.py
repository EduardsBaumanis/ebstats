#!/usr/bin/env python3
"""
Upgrades galvenā karte/build/physical.svg.inc from physical.svg.inc.orig to match
the rich copperplate visual density of the 1898 Ernst Debes West-Russland plate:
  - Authentic antique paper tone + copperplate hachure-textured hillshade relief
  - Engraved Pripjet/Pinsk, Biebrza, Lubān, Nemunas & Ilmen marsh hatching
  - Fine concentric copperplate coastal water-lining (Meeresschraffen)
  - Baltic Sea bathymetry contours & depth soundings (in meters)
  - ~55 additional Baltic/Polish/Belarusian/Ukrainian/Russian tributaries & canals
  - Crisp italic hydrographic, island, marsh & Carpathian mountain labels
Preserves <path id="land" .../> verbatim for 100% compatibility with check.cjs
and game/tools/bake_geo_regions.py.
"""
import base64
import io
import math
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

BUILD_DIR = Path("/home/eduards/ebstats/galvenā karte/build")
ORIG_INC = BUILD_DIR / "physical.svg.inc.orig"
OUT_INC = BUILD_DIR / "physical.svg.inc"

# Exact 30-point quadratic regression from projection.cjs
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
    x = sum(t * c for t, c in zip(b, _CX))
    y = sum(t * c for t, c in zip(b, _CY))
    return (round(x, 1), round(y, 1))


def path_lonlat(pts: list[tuple[float, float]]) -> str:
    coords = [project(lon, lat) for lon, lat in pts]
    return "M" + " ".join(f"{x},{y}" for x, y in coords)


def enhance_relief_png(orig_b64: str) -> str:
    """Enhance the 1460x1950 relief PNG with copperplate hachures, stronger uplands,
    and authentic engraved Pripjet/Baltic/Biebrza marsh hatching."""
    raw = base64.b64decode(orig_b64)
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    w, h = im.size

    # Extract original alpha channel (relief strength)
    alpha = im.getchannel("A")
    # Also compute gentle blurred version for broad upland shadowing + crisp edge for hachures
    a_blur = alpha.filter(ImageFilter.GaussianBlur(radius=1.2))
    a_px = alpha.load()
    ab_px = a_blur.load()

    # Build enhanced sepia-brown copperplate hachure image
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()

    for y in range(h):
        # Copperplate hachure phase varies subtly by y and diagonal
        for x in range(w):
            v = a_px[x, y]
            vb = ab_px[x, y]
            if v == 0 and vb < 2:
                continue
            # Boost upland & mountain relief so Baltic/Belarusian/Podolian/Prussian hills read like Debes
            boosted = min(195, int(pow(max(v, vb) / 132.0, 0.72) * 188.0))
            if boosted < 4:
                continue
            # Fine directional copperplate hachure modulation on slopes
            hach = 1.0
            if boosted >= 22:
                # Fine alternating diagonal engraved hachure strokes (~3px period)
                diag = (x * 2 + y * 3) % 7
                cross = (x * 3 - y * 2) % 9
                if diag in (0, 1):
                    hach = 1.24
                elif diag == 3:
                    hach = 0.76
                if boosted > 85 and cross == 0:
                    hach *= 1.18
            final_a = min(215, max(0, int(boosted * hach)))
            # Rich warm copper-chestnut / burnt-sienna on Carpathians & uplands (zero muddy grey-green!)
            if boosted > 90:
                opx[x, y] = (112, 58, 24, final_a)
            else:
                opx[x, y] = (138, 82, 38, final_a)

    # Paint authentic engraved horizontal swamp/marsh hatching (Debes Sümpfe!)
    marsh_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    mdraw = ImageDraw.Draw(marsh_layer)

    # Major marsh regions in (lon, lat) polygons — especially the huge Pripjet / Pinsk Marshes!
    marsh_zones = [
        # Huge Pripjet / Pinsk / Rokytno Marshes (Polesia)
        [(24.4, 52.2), (25.5, 52.6), (27.2, 52.8), (28.8, 52.7), (29.8, 52.2),
         (30.2, 51.6), (29.2, 51.2), (27.6, 51.1), (26.2, 51.2), (24.9, 51.5), (24.2, 51.9)],
        # Berezina / Bobruisk northern marshes
        [(27.5, 53.3), (28.6, 53.4), (29.2, 52.9), (28.2, 52.7), (27.3, 52.9)],
        # Biebrza / Narew marshes (NE Poland)
        [(22.3, 53.6), (23.3, 53.6), (23.2, 53.2), (22.2, 53.2)],
        # Lubān & Eastern Latvia marshes
        [(26.5, 56.95), (27.15, 56.95), (27.15, 56.65), (26.55, 56.65)],
        # Ķemeri / Babīte / Engure coastal marshes
        [(23.3, 57.1), (23.85, 57.05), (23.8, 56.85), (23.25, 56.9)],
        # Nemunas delta & Šilutė marshes
        [(21.25, 55.45), (21.75, 55.4), (21.65, 55.1), (21.2, 55.15)],
        # Peipus / Narva / Emajõgi marshes
        [(27.2, 59.3), (27.9, 59.25), (27.7, 58.95), (27.1, 59.0)],
        # Ilmen / Lovat / Volkhov marshes
        [(30.5, 58.7), (31.8, 58.6), (31.7, 57.8), (30.6, 57.9)],
    ]

    mask_m = Image.new("L", (w, h), 0)
    mask_draw = ImageDraw.Draw(mask_m)
    for poly_ll in marsh_zones:
        poly_px = [project(lon, lat) for lon, lat in poly_ll]
        mask_draw.polygon(poly_px, fill=255)
    mask_m = mask_m.filter(ImageFilter.GaussianBlur(radius=6.0))
    m_px = mask_m.load()

    # Draw delicate alternating horizontal marsh hatch dashes masked by marsh_zones
    ml_px = marsh_layer.load()
    for y in range(0, h, 3):
        offset = (y // 3 * 5) % 13
        for x in range(w):
            mv = m_px[x, y]
            if mv < 38:
                continue
            phase = (x + offset) % 13
            if phase < 6:
                a_m = min(120, int(mv * 0.44))
                ml_px[x, y] = (74, 96, 108, a_m)
            elif phase == 8 and (y % 6 == 0):
                # Subtle marsh reed dot in warm sepia-slate
                ml_px[x, y] = (92, 82, 62, min(95, int(mv * 0.36)))

    out = Image.alpha_composite(out, marsh_layer)

    # Quantize nicely (32 colors, fast & compact ~300-450KB)
    q = out.quantize(colors=32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    buf = io.BytesIO()
    q.save(buf, format="PNG", optimize=True)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def build_extra_hydrography() -> str:
    """Additional 19th-century rivers, tributaries and navigable canals missing from NE 10m."""
    tributaries = [
        # Latvia & Baltics
        [(22.0, 56.85), (22.4, 56.98), (22.75, 57.03), (23.02, 57.03), (22.8, 57.1), (22.4, 57.06), (21.95, 57.12)],  # Abava
        [(24.18, 56.40), (24.15, 56.55), (23.95, 56.63), (23.72, 56.65), (23.70, 56.80), (23.85, 56.94), (24.02, 57.00)],  # Lielupe
        [(25.55, 57.10), (25.85, 57.18), (26.25, 57.32), (26.40, 57.52), (26.05, 57.62), (25.60, 57.56), (25.32, 57.42), (25.18, 57.28), (24.85, 57.16), (24.48, 57.10), (24.26, 57.16)],  # Gauja
        [(25.12, 57.76), (24.85, 57.86), (24.55, 57.83), (24.35, 57.75)],  # Salaca
        [(25.70, 57.02), (25.32, 56.88), (24.95, 56.83), (24.60, 56.81)],  # Ogre
        [(26.95, 57.45), (26.78, 57.18), (26.68, 56.92), (26.60, 56.72), (26.22, 56.64), (25.85, 56.61)],  # Pededze + Aiviekste
        [(27.25, 56.25), (26.85, 56.28), (26.48, 56.34), (26.18, 56.36)],  # Dubna
        [(25.35, 56.02), (25.05, 56.25), (24.68, 56.40), (24.18, 56.40)],  # Mēmele
        [(23.30, 56.18), (23.72, 56.22), (24.08, 56.34), (24.18, 56.40)],  # Mūsa
        [(21.75, 56.18), (21.55, 56.32), (21.25, 56.42), (21.08, 56.46)],  # Bārta
        [(22.15, 57.58), (21.95, 57.62), (21.65, 57.64)],  # Irbe
        [(25.65, 58.95), (25.35, 58.78), (24.95, 58.52), (24.50, 58.39)],  # Pärnu
        [(26.15, 58.38), (26.55, 58.38), (26.95, 58.42), (27.25, 58.44)],  # Emajõgi
        [(24.30, 58.88), (24.05, 58.76), (23.75, 58.74)],  # Kasari
        # Lithuania & East Prussia
        [(22.18, 55.82), (21.78, 55.88), (21.45, 55.70), (21.38, 55.45), (21.28, 55.34)],  # Minija
        [(23.12, 55.72), (23.30, 55.45), (23.48, 55.15), (23.45, 55.06)],  # Dubysa
        [(24.55, 55.75), (24.35, 55.68), (24.02, 55.35), (23.85, 55.05), (23.78, 54.93)],  # Nevėžis
        [(25.82, 55.62), (25.38, 55.52), (24.95, 55.32), (24.68, 55.18), (24.32, 55.08)],  # Šventoji
        [(26.85, 54.68), (26.25, 54.64), (25.55, 54.76), (25.28, 54.69), (24.75, 54.82), (24.28, 55.02), (23.88, 54.90)],  # Wilija / Neris
        [(25.55, 54.35), (25.05, 54.32), (24.55, 54.22), (24.18, 54.16)],  # Merkys
        [(20.42, 53.72), (20.48, 53.98), (20.68, 54.24), (20.98, 54.48), (21.22, 54.62)],  # Alle (Łyna)
        [(22.15, 54.40), (21.82, 54.62), (21.42, 54.64), (20.98, 54.66), (20.45, 54.71)],  # Pregel
        [(22.35, 54.85), (22.05, 54.78), (21.82, 54.64)],  # Inster
        [(19.95, 53.85), (19.92, 54.12), (19.82, 54.38)],  # Passarge
        # Poland & Galicia
        [(23.75, 52.88), (23.15, 53.05), (22.65, 53.20), (22.08, 53.18), (21.58, 53.08), (21.08, 52.72), (20.72, 52.44)],  # Narew
        [(23.60, 53.68), (22.92, 53.45), (22.42, 53.22)],  # Biebrza
        [(22.68, 50.65), (23.08, 50.98), (22.88, 51.32), (22.38, 51.55), (21.82, 51.56)],  # Wieprz
        [(19.72, 50.72), (19.95, 51.18), (20.25, 51.55), (20.88, 51.78), (21.28, 51.86)],  # Pilica
        [(19.45, 52.08), (19.95, 52.12), (20.28, 52.32)],  # Bzura
        [(22.52, 49.28), (22.32, 49.68), (22.78, 49.79), (22.68, 50.12), (22.15, 50.45), (21.85, 50.72)],  # San
        [(20.22, 49.45), (20.70, 49.62), (20.85, 49.98), (20.72, 50.24)],  # Dunajec
        [(21.48, 49.55), (21.42, 49.95), (21.38, 50.42)],  # Wisłoka
        [(24.65, 48.85), (25.10, 48.62), (25.92, 48.30), (26.65, 48.20)],  # Pruth
        # Belarus & Ukraine
        [(25.95, 52.95), (25.55, 53.10), (25.25, 53.16), (24.80, 53.35), (24.60, 53.45)],  # Ščara
        [(27.56, 53.90), (28.15, 53.55), (28.65, 53.32), (28.98, 53.26)],  # Svisloch
        [(27.72, 53.58), (28.25, 53.05), (28.65, 52.55), (28.88, 52.12)],  # Ptich
        [(27.55, 53.02), (27.45, 52.62), (27.52, 52.18)],  # Sluch (North)
        [(27.45, 51.15), (27.82, 51.55), (28.48, 52.10)],  # Ubort
        [(28.20, 50.92), (28.78, 51.02), (29.55, 51.20), (30.25, 51.25)],  # Uzh
        [(28.05, 50.15), (28.65, 50.25), (29.25, 50.52), (29.95, 50.82), (30.40, 51.05)],  # Teterev
        [(29.15, 49.62), (29.85, 49.75), (30.45, 49.68), (31.25, 49.55), (31.78, 49.68)],  # Ros
        [(25.65, 49.95), (26.25, 50.32), (26.62, 50.82), (26.68, 51.55), (27.05, 52.12)],  # Horyn
        [(25.10, 50.18), (25.32, 50.74), (25.68, 51.22), (26.05, 51.82), (26.35, 52.14)],  # Styr
        [(26.95, 49.75), (27.42, 50.32), (27.25, 50.85), (26.75, 51.45)],  # Sluch (South)
        [(31.55, 54.42), (31.38, 53.75), (31.18, 53.20), (30.98, 52.42), (30.82, 51.95)],  # Sosh
        [(29.75, 54.22), (29.85, 53.68), (30.05, 53.08)],  # Drut
        [(32.15, 51.42), (31.65, 51.48), (31.28, 51.48), (30.88, 51.18), (30.65, 50.55)],  # Desna
        [(28.45, 49.23), (28.95, 48.82), (29.65, 48.55)],  # Southern Bug
        # Western Russia
        [(28.85, 56.32), (28.72, 56.85), (28.42, 57.35), (28.33, 57.82), (28.18, 57.92)],  # Velikaya
        [(29.55, 57.68), (30.18, 57.95), (30.85, 58.18)],  # Shelon
        [(30.72, 56.45), (31.15, 57.15), (31.35, 57.85), (31.42, 58.20)],  # Lovat
        [(31.28, 58.52), (31.68, 59.05), (32.02, 59.52), (32.32, 60.12)],  # Volkhov
        [(29.85, 58.72), (29.25, 59.02), (28.62, 59.36), (28.32, 59.68)],  # Luga
        [(28.85, 58.55), (28.45, 58.92), (28.15, 59.22)],  # Plyussa
    ]

    canals = [
        # Dniepr-Bug-Kanal (Royal Canal, completed 1784 / rebuilt 1848)
        ("Dniepr-Bug-Kanal", [(24.35, 52.20), (24.85, 52.14), (25.55, 52.11), (26.10, 52.12)]),
        # Oginski-Kanal (1783)
        ("Oginski-Kanal", [(25.85, 52.35), (25.62, 52.62), (25.48, 52.95)]),
        # Augustow-Kanal (1839)
        ("Augustow-Kanal", [(22.98, 53.84), (23.38, 53.88), (23.78, 53.88)]),
        # Beresina-Kanal (1805)
        ("Beresina-Kanal", [(28.32, 54.68), (28.55, 54.88), (28.68, 55.12)]),
        # Windauscher Kanal (1831)
        ("Windauscher Kanal", [(22.92, 55.82), (23.15, 55.72)]),
    ]

    lines = [f'<path d="{path_lonlat(r)}"/>' for r in tributaries]
    canal_svg = []
    for cname, pts in canals:
        canal_svg.append(f'<path d="{path_lonlat(pts)}" stroke="#2c5970" stroke-width=".68" stroke-dasharray="2.4 1.1"/>')
    return (
        '<g stroke="#385b6d" stroke-width=".44" opacity=".82" fill="none" stroke-linejoin="round">'
        + "".join(lines)
        + "</g>"
        + '<g fill="none" stroke-linejoin="round">'
        + "".join(canal_svg)
        + "</g>"
    )


def build_bathymetry_and_soundings() -> str:
    """Fine Baltic Sea bathymetry contour lines & meter depth soundings like Debes 1898."""
    # Delicate dotted depth contour curves in Ostsee & Gulf of Finland
    contours = [
        # Gotland basin 100m contour loop
        [(19.4, 58.6), (20.1, 58.1), (20.4, 57.2), (20.2, 56.2), (19.6, 55.6), (18.9, 55.9), (19.0, 57.0), (19.2, 58.0)],
        # Coastal 20m shelf along Courland & Prussia
        [(20.8, 55.4), (20.6, 56.2), (20.9, 57.0), (21.3, 57.55), (22.1, 57.9)],
        [(19.1, 54.7), (19.9, 55.0), (20.5, 55.3)],
        # Rigaer Bucht 20m/40m shelf
        [(22.7, 57.7), (23.1, 57.3), (23.7, 57.15), (24.1, 57.45), (24.1, 58.0), (23.5, 58.1)],
        # Finnischer Meerbusen central trough
        [(22.8, 59.4), (24.2, 59.65), (25.8, 59.8), (27.4, 59.9), (28.6, 60.0)],
    ]
    c_paths = "".join(
        f'<path d="{path_lonlat(c)}" stroke="#6c8fa0" stroke-width=".38" stroke-dasharray="1.6 1.8" opacity=".52" fill="none"/>'
        for c in contours
    )

    # Authentic depth soundings (meters) in Ostsee, Rigaer Bucht, Danziger Bucht, Finnischer Meerbusen
    soundings = [
        (19.6, 59.1, "174"), (20.4, 58.5, "130"), (20.0, 57.4, "240"), (19.7, 56.4, "150"),
        (19.2, 55.5, "105"), (19.8, 55.1, "86"), (18.9, 54.7, "65"), (19.4, 54.9, "92"),
        (20.5, 56.0, "50"), (20.8, 56.8, "42"), (21.1, 57.4, "35"), (21.6, 57.8, "28"),
        (22.1, 58.2, "32"), (21.4, 58.7, "82"), (22.3, 59.2, "74"), (23.4, 59.5, "68"),
        (24.8, 59.8, "62"), (26.2, 59.9, "54"), (27.5, 60.0, "40"), (28.8, 60.0, "26"),
        (23.1, 57.7, "38"), (23.6, 57.5, "46"), (23.8, 57.2, "20"), (23.9, 57.8, "30"),
        (22.9, 58.0, "24"), (20.9, 57.9, "61"), (18.5, 56.2, "117"), (18.6, 57.0, "101"),
        (20.2, 55.6, "72"), (19.1, 55.2, "112"), (21.0, 58.4, "53"), (20.1, 59.5, "120"),
    ]
    s_txt = []
    for lon, lat, val in soundings:
        x, y = project(lon, lat)
        if 345 < x < 1440 or y > 945 or y < 125:
            s_txt.append(f'<text x="{x}" y="{y}">{val}</text>')
    return (
        c_paths
        + '<g font-size="5.6" fill="#446575" font-style="italic" opacity=".78" text-anchor="middle">'
        + "".join(s_txt)
        + "</g>"
    )


def build_physical_labels() -> str:
    """Engraved water, island, marsh and mountain names matching the 1898 Debes sheet."""
    def lbl(lon, lat, text, angle=0, size=7.5, spacing=0.5, fill="#305366", italic=True, weight="normal"):
        x, y = project(lon, lat)
        rot = f' transform="rotate({angle} {x} {y})"' if angle else ""
        sp = f' letter-spacing="{spacing}"' if spacing else ""
        it = ' font-style="italic"' if italic else ""
        wt = f' font-weight="{weight}"' if weight != "normal" else ""
        return f'<text x="{x}" y="{y}"{rot} font-size="{size}"{sp}{it}{wt} fill="{fill}">{text}</text>'

    items = [
        # Bays, gulfs, straits, haffs
        lbl(19.35, 54.62, "Danziger", 0, 8.8, 1.8),
        lbl(19.45, 54.45, "Bucht", 0, 8.8, 1.8),
        lbl(20.92, 55.20, "Kurisches Haff", -72, 6.4, 0.8),
        lbl(19.65, 54.40, "Frisches Haff", -36, 6.2, 0.6),
        lbl(23.38, 58.65, "Moon-Sund", -78, 6.0, 0.6),
        lbl(20.78, 55.28, "Kurische Nehrung", -74, 5.4, 0.4, "#4b3e30"),
        lbl(19.55, 54.46, "Frische Nehrung", -36, 5.4, 0.4, "#4b3e30"),
        lbl(21.40, 58.02, "Michaels-Banke", -12, 5.2, 0.3, "#496963"),
        # Islands
        lbl(18.55, 57.52, "G O T L A N D", -68, 9.5, 2.6, "#453a2e", False),
        lbl(19.25, 58.38, "Gotska Sandö", 0, 6.0, 0.2, "#453a2e"),
        lbl(19.15, 57.92, "Fårö", 0, 5.8, 0.2, "#453a2e"),
        lbl(22.52, 58.42, "Ö S E L", 0, 8.5, 3.0, "#453a2e", False),
        lbl(22.62, 58.92, "D A G Ö", 0, 7.6, 2.4, "#453a2e", False),
        lbl(23.22, 58.60, "Moon", 0, 5.8, 0.2, "#453a2e"),
        lbl(23.20, 59.02, "Worms", 0, 5.5, 0.2, "#453a2e"),
        lbl(20.15, 60.20, "Åland-Inseln", 0, 6.5, 0.5, "#453a2e"),
        # Lakes
        lbl(27.92, 57.98, "Pskowskoje-", 0, 5.8, 0.3),
        lbl(27.96, 57.88, "See", 0, 5.8, 0.3),
        lbl(31.45, 60.75, "L A D O G A - S E E", -18, 9.2, 2.2),
        lbl(31.32, 58.28, "Ilmen-See", 0, 6.6, 0.5),
        lbl(26.05, 58.26, "Wirz-Järw", 0, 5.6, 0.3),
        lbl(26.86, 56.78, "Luban-See", 0, 5.5, 0.2),
        lbl(22.18, 57.18, "Usmaiten-S.", 0, 5.2, 0.2),
        lbl(23.08, 57.24, "Angern-S.", 0, 5.2, 0.2),
        lbl(25.22, 57.74, "Burtnekscher S.", 0, 5.2, 0.2),
        # Major rivers
        lbl(25.05, 56.66, "Düna", 22, 6.8, 0.8),
        lbl(27.80, 55.66, "Düna", -22, 6.6, 0.8),
        lbl(29.22, 55.44, "Düna", 12, 6.6, 0.8),
        lbl(23.75, 56.74, "Aa", -75, 5.8, 0.4),
        lbl(25.18, 57.24, "Livl. Aa", -35, 5.6, 0.4),
        lbl(21.92, 56.76, "Windau", -78, 5.8, 0.4),
        lbl(22.45, 55.08, "Memel (Njemen)", -8, 6.4, 0.6),
        lbl(24.75, 53.52, "Njemen", -16, 6.4, 0.6),
        lbl(24.85, 54.82, "Wilija", -14, 5.8, 0.4),
        lbl(21.38, 51.68, "Weichsel", -60, 7.0, 0.8),
        lbl(19.38, 52.66, "Weichsel", 24, 7.0, 0.8),
        lbl(23.68, 51.45, "Bug", -82, 6.4, 0.6),
        lbl(22.40, 53.18, "Narew", -15, 6.0, 0.5),
        lbl(21.15, 54.64, "Pregel", -5, 5.8, 0.4),
        lbl(30.42, 53.45, "Dnjepr", -84, 7.2, 0.9),
        lbl(30.65, 51.25, "Dnjepr", -80, 7.2, 0.9),
        lbl(31.20, 49.90, "Dnjepr", 38, 7.2, 0.9),
        lbl(27.85, 52.14, "Pripjet", 2, 6.8, 0.8),
        lbl(28.90, 53.75, "Beresina", -75, 6.2, 0.6),
        lbl(31.22, 53.10, "Sosh", -78, 6.0, 0.5),
        lbl(31.18, 51.28, "Desna", -52, 6.2, 0.6),
        lbl(25.25, 48.92, "Dnjestr", 26, 6.8, 0.8),
        lbl(27.15, 48.55, "Dnjestr", 16, 6.8, 0.8),
        lbl(28.55, 57.20, "Welikaja", -78, 6.0, 0.5),
        lbl(31.78, 59.25, "Wolchow", -66, 6.2, 0.6),
        lbl(29.05, 59.15, "Luga", 38, 5.8, 0.4),
        lbl(26.52, 50.88, "Horyn", -82, 5.8, 0.4),
        lbl(25.60, 51.15, "Styr", -76, 5.8, 0.4),
        lbl(22.42, 50.32, "San", 48, 5.8, 0.4),
        lbl(18.60, 51.70, "Warta", -85, 6.0, 0.5),
        lbl(20.42, 51.62, "Pilica", -24, 5.6, 0.4),
        # Canal labels
        lbl(25.10, 52.10, "Dniepr-Bug-Kanal", 2, 5.2, 0.2, "#355558"),
        lbl(25.72, 52.66, "Oginski-K.", -75, 5.1, 0.2, "#355558"),
        # Iconic Polesia / Pripjet Marshes label (just like orig1898_east.jpg!)
        lbl(27.35, 51.92, "P r i p j e t - S ü m p f e", -3, 9.2, 2.2, "#4c5d63", True),
        lbl(26.85, 51.45, "S  ü  m  p  f  e", 2, 8.2, 2.8, "#4c5d63", True),
        # Carpathian & Tatra mountain labels at bottom of sheet
        lbl(21.45, 49.45, "W e s t - B e s k i d e n", 14, 8.8, 2.4, "#5c3419", False, "bold"),
        lbl(20.08, 49.18, "Hohe Tatra", 8, 7.2, 1.0, "#5c3419", True),
        lbl(23.55, 48.92, "W a l d - K a r p a t h e n", 24, 9.4, 2.8, "#5c3419", False, "bold"),
        lbl(20.85, 50.88, "Poln. Mittelgebirge", 10, 6.2, 0.7, "#633c1f", True),
    ]
    return '<g text-anchor="middle" opacity=".88">' + "\n".join(items) + "</g>"


def main():
    orig = ORIG_INC.read_text(encoding="utf-8")

    # Extract original vector elements verbatim
    land_m = re.search(r'<path id="land" d="[^"]+"/>', orig)
    rivers_eu_m = re.search(r'<path stroke-width="\.45" d="([^"]+)"/>', orig)
    rivers_main_m = re.search(r'<path stroke-width="1" d="([^"]+)"/>', orig)
    lakes_m = re.search(r'<path fill="#9ab9ae" stroke-width="\.6" d="([^"]+)"/>', orig)
    grid_m = re.search(r'<path fill="none" stroke="#645b4c" stroke-width="\.45" opacity="\.55" d="([^"]+)"/>', orig)
    img_m = re.search(r'data:image/png;base64,([^"]+)', orig)

    assert all([land_m, rivers_eu_m, rivers_main_m, lakes_m, grid_m, img_m]), "Failed to parse physical.svg.inc.orig!"

    print("Enhancing 1460x1950 copperplate relief & marsh hatching PNG...")
    new_relief_b64 = enhance_relief_png(img_m.group(1))
    print(f"Enhanced relief base64 size: {len(new_relief_b64):,} chars")

    extra_hydro = build_extra_hydrography()
    bathy = build_bathymetry_and_soundings()
    phys_labels = build_physical_labels()

    # Reconstruct upgraded physical.svg.inc: authentic pale powder-blue Ostsee, luminous warm ivory paper,
    # rich copper-chestnut relief hachures, cerulean-slate lakes & crisp slate-blue rivers!
    new_inc = f"""<defs>
{land_m.group(0)}
<pattern id="waves" width="6" height="1.9" patternUnits="userSpaceOnUse"><path d="M0 .95H6" stroke="#7c9eab" stroke-width=".25" opacity=".38"/></pattern>
<pattern id="papergrain" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".4" fill="#7c5b36" opacity=".055"/><circle cx="9" cy="8" r=".35" fill="#593f22" opacity=".045"/><path d="M0 6H12" stroke="#967750" stroke-width=".2" opacity=".035"/></pattern>
</defs>
<rect width="1460" height="1950" fill="#d5e1e4"/>
<rect width="1460" height="1950" fill="url(#waves)"/>
{bathy}
<g fill="none" stroke="#85a4b0">
<use href="#land" stroke-width="26" opacity=".12"/>
<use href="#land" stroke-width="16" opacity=".18"/>
<use href="#land" stroke-width="9.5" opacity=".24"/>
<use href="#land" stroke-width="4.8" opacity=".32"/>
<use href="#land" stroke-width="2.0" opacity=".42"/>
</g>
<use href="#land" fill="#f7efe0" stroke="#362a1e" stroke-width=".85"/>
<use href="#land" fill="url(#papergrain)"/>
<image href="data:image/png;base64,{new_relief_b64}" width="1460" height="1950"/>
<g stroke="#315263" fill="none" stroke-linejoin="round">
<path stroke-width=".48" d="{rivers_eu_m.group(1)}"/>
<path stroke-width=".95" d="{rivers_main_m.group(1)}"/>
<path fill="#9abcc7" stroke="#345668" stroke-width=".58" d="{lakes_m.group(1)}"/>
</g>
{extra_hydro}
{phys_labels}
<path fill="none" stroke="#615648" stroke-width=".42" opacity=".48" d="{grid_m.group(1)}"/>"""

    OUT_INC.write_text(new_inc, encoding="utf-8")
    print(f"Wrote upgraded physical.svg.inc ({len(new_inc):,} bytes)")


if __name__ == "__main__":
    main()
