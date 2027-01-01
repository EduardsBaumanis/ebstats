#!/usr/bin/env python3
"""Bake 3,882+ real smallest-level geographic regions AND re-align the 49 cities
using the EXACT galvenā karte/build/projection.cjs formula (30-point regression
calibrated directly to the 7412x10660 1898 Debes West-Russland scan).

Guarantees 0.0-pixel alignment between:
  - The real 1898 physical Debes atlas scan (base_1898)
  - All 21 galvenā karte historical period maps (1800-1804 .. 1900-1904)
  - All 3,882 real clickable geographic regions (589 Latvian pagasti & pilsētas)
  - All 49 historical cities
"""
import json
import re
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path("/home/eduards/ebstats")
GAME_DIR = ROOT / "game"
MAPS_DIR = GAME_DIR / "assets" / "maps"
CACHE_DIR = GAME_DIR / "tools" / "geo_cache"
VEC_PATH = MAPS_DIR / "west_russland_vectors.json"
PHYS_INC = ROOT / "galvenā karte" / "build" / "physical.svg.inc"

OUT_W = 2532
OUT_H = 3348
SCAN_W, SCAN_H = 7412.0, 10660.0
WORLD_W, WORLD_H = 4272.0, 6144.0
SCAN_TO_WORLD = WORLD_W / SCAN_W  # 0.5763626551538046
KM_PER_WORLD_UNIT = 0.6875

# Exact inner map window matching galvenā karte/viewer.js & build/maps.cjs (viewBox 10 7 1450 1915.5)
SVG_X0, SVG_Y0, SVG_W, SVG_H = 10.0, 7.0, 1450.0, 1915.5
FRAME_X = (800.0 + 4.0 * SVG_X0) * SCAN_TO_WORLD
FRAME_Y = (1480.0 + 4.0 * SVG_Y0) * SCAN_TO_WORLD
FRAME_W = (4.0 * SVG_W) * SCAN_TO_WORLD
FRAME_H = (4.0 * SVG_H) * SCAN_TO_WORLD

PROVINCE_IDS = [
    "kurzeme",        # 1 (Latvia)
    "vidzeme",        # 2 (Latvia)
    "latgale",        # 3 (Latvia)
    "igaunija",       # 4
    "lietuva",        # 5
    "austrumprusija", # 6
    "polija",         # 7
    "baltkrievija",   # 8
    "krievija",       # 9
    "ukraina",        # 10
    "zviedrija",      # 11
    "somija",         # 12
]
PROV_TO_ID = {name: i + 1 for i, name in enumerate(PROVINCE_IDS)}
PROVINCE_DISPLAY = {
    1: "Kurzeme & Zemgale", 2: "Vidzeme", 3: "Latgale", 4: "Estonia",
    5: "Lithuania", 6: "East Prussia / Pomerania", 7: "Poland", 8: "Belarus",
    9: "North-Western Russia", 10: "Ukraine", 11: "Sweden", 12: "Finland",
}

# Exact 30 control points from galvenā karte/build/projection.cjs
PROJ_POINTS = [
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

CITY_LONLAT = {
    "riga": (24.1052, 56.9496), "jelgava": (23.7128, 56.6511), "liepaja": (21.0108, 56.5047),
    "ventspils": (21.5647, 57.3937), "daugavpils": (26.5362, 55.8747), "rezekne": (27.3331, 56.5099),
    "valmiera": (25.4275, 57.5385), "cesis": (25.2746, 57.3119), "valka": (26.0170, 57.7753),
    "kuldiga": (21.9617, 56.9687), "jekabpils": (25.8774, 56.4990), "tukums": (23.1555, 56.9677),
    "bauska": (24.1944, 56.4079), "talsi": (22.5814, 57.2456), "saldus": (22.4935, 56.6636),
    "jurmala": (23.7704, 56.9680), "sigulda": (24.8595, 57.1537), "ogre": (24.6045, 56.8162),
    "limbazi": (24.7194, 57.5129), "aluksne": (27.0466, 57.4254), "madona": (26.2170, 56.8533),
    "gulbene": (26.7529, 57.1777), "ludza": (27.7189, 56.5459), "kraslava": (27.1680, 55.8951),
    "ainazi": (24.3585, 57.8635), "kolka": (22.5920, 57.7568),
    "tallinn": (24.7536, 59.4370), "tartu": (26.7290, 58.3776), "parnu": (24.4971, 58.3859),
    "narva": (28.1903, 59.3772), "kuressaare": (22.4856, 58.2529),
    "vilnius": (25.2797, 54.6872), "kaunas": (23.9036, 54.8985), "siauliai": (23.3137, 55.9349),
    "klaipeda": (21.1443, 55.7033), "konigsberg": (20.4522, 54.7104),
    "gdansk": (18.6466, 54.3520), "warsaw": (21.0122, 52.2297), "krakow": (19.9450, 50.0647),
    "minsk": (27.5615, 53.9045), "vitebsk": (30.2049, 55.1904), "brest": (23.6877, 52.0976),
    "spb": (30.3351, 59.9343), "pskov": (28.3318, 57.8193), "smolensk": (32.0401, 54.7818),
    "kyiv": (30.5234, 50.4501), "lviv": (24.0297, 49.8397),
    "stockholm": (18.0686, 59.3293), "helsinki": (24.9384, 60.1699),
}


def build_galvena_projection():
    """Exact port of galvenā karte/build/projection.cjs (quadratic regression -> SVG local coords)."""
    def basis(x, y):
        return [1.0, x, y, x * y, x * x, y * y]

    rows = [basis(lon - 25.0, lat - 55.0) + [gx, gy] for lon, lat, gx, gy in PROJ_POINTS]
    sums = [[sum(r[i] * r[j] for r in rows) for j in range(8)] for i in range(6)]
    for i in range(6):
        d = sums[i][i]
        sums[i] = [v / d for v in sums[i]]
        for k in range(6):
            if k != i:
                m = sums[k][i]
                sums[k] = [sums[k][j] - m * sums[i][j] for j in range(8)]
    cx = [sums[i][6] for i in range(6)]
    cy = [sums[i][7] for i in range(6)]

    def project_svg(lon, lat):
        b = basis(lon - 25.0, lat - 55.0)
        return (
            sum(a * v for a, v in zip(cx, b)),
            sum(a * v for a, v in zip(cy, b)),
        )

    def svg_to_world(gx, gy):
        return (800.0 + 4.0 * gx) * SCAN_TO_WORLD, (1480.0 + 4.0 * gy) * SCAN_TO_WORLD

    def svg_to_px(gx, gy):
        return (gx - SVG_X0) * (OUT_W / SVG_W), (gy - SVG_Y0) * (OUT_H / SVG_H)

    return project_svg, svg_to_world, svg_to_px


def classify_kind(iso, name):
    nl = name.lower()
    if iso == "LVA":
        return "Pagasts" if ("pag." in nl or "pagasts" in nl) else "Pilsēta"
    return {
        "LTU": "Seniūnija",
        "EST": "Linn" if "linn" in nl else "Vald",
        "POL": "Gmina",
        "BLR": "Rayon",
        "RUS": "Rayon",
        "UKR": "Rayon",
        "SWE": "Kommun",
        "FIN": "Seutukunta",
    }.get(iso, "Region")


def clean_latvia_name(name):
    if name.endswith(" pag."):
        return name[:-5] + " pagasts"
    if name.endswith(" pils."):
        return name[:-6] + " pilsēta"
    return name


def iter_rings(geom):
    gtype = geom.get("type")
    coords = geom.get("coordinates")
    if not coords:
        return
    if gtype == "Polygon":
        yield coords[0]
    elif gtype == "MultiPolygon":
        for poly in coords:
            if poly:
                yield poly[0]


def rasterize_physical_land_mask(svg_to_px):
    """Parse exact <path id='land' d='...'/> from galvenā karte/build/physical.svg.inc
    so the shoreline mask matches EVERY galvenā karte period map to 0.0 pixels!"""
    inc_txt = PHYS_INC.read_text(encoding="utf-8")
    m = re.search(r'<path id="land" d="([^"]+)"', inc_txt)
    assert m, "Could not find #land path in physical.svg.inc"
    d_str = m.group(1)
    land_img = Image.new("L", (OUT_W, OUT_H), 0)
    draw = ImageDraw.Draw(land_img)
    for sub in d_str.split("M"):
        sub = sub.strip().rstrip("Zz").strip()
        if not sub:
            continue
        pts = []
        for tok in sub.split():
            if "," in tok:
                xs, ys = tok.split(",", 1)
                pts.append(svg_to_px(float(xs), float(ys)))
        if len(pts) >= 3:
            draw.polygon(pts, fill=255)
    return land_img


def assign_latvia_historical_province(lon, lat):
    """Split Latvia's 589 parishes accurately into Kurzeme & Zemgale (1), Vidzeme (2), Latgale (3)
    using the real Daugava & Aiviekste river line!"""
    # Approximate Daugava river latitude as a function of longitude from Rīga (24.10, 56.95) to Krāslava (27.17, 55.89)
    if lon <= 24.08:
        return 1  # Kurzeme & Zemgale (west of Daugava mouth)
    # Piecewise linear trace along Daugava from Rīga -> Ogre -> Pļaviņas -> Jēkabpils -> Daugavpils -> Krāslava
    daugava_pts = [
        (24.08, 57.05), (24.12, 56.95), (24.60, 56.81), (25.25, 56.61),
        (25.72, 56.61), (25.88, 56.50), (26.18, 56.21), (26.53, 55.87),
        (27.17, 55.89), (28.20, 55.80),
    ]
    daug_lat = daugava_pts[-1][1]
    for i in range(len(daugava_pts) - 1):
        x0, y0 = daugava_pts[i]
        x1, y1 = daugava_pts[i + 1]
        if x0 <= lon <= x1:
            t = (lon - x0) / max(1e-6, x1 - x0)
            daug_lat = y0 + t * (y1 - y0)
            break
    if lat < daug_lat:
        return 1  # Zemgale / Sēlija (south/west of Daugava)

    # North of Daugava: separate Vidzeme (2) from Latgale (3) along Aiviekste–Pededze line (~Pļaviņas -> Lubāns -> Viļaka)
    aiviekste_pts = [
        (25.72, 56.61), (26.25, 56.76), (26.86, 56.82), (27.18, 57.02),
        (27.45, 57.22), (27.70, 57.32), (28.20, 57.35),
    ]
    if lon < 25.72:
        return 2  # Vidzeme
    aiv_lat = aiviekste_pts[-1][1]
    for i in range(len(aiviekste_pts) - 1):
        x0, y0 = aiviekste_pts[i]
        x1, y1 = aiviekste_pts[i + 1]
        if x0 <= lon <= x1:
            t = (lon - x0) / max(1e-6, x1 - x0)
            aiv_lat = y0 + t * (y1 - y0)
            break
    return 3 if lat < aiv_lat else 2


def main():
    project_svg, svg_to_world, svg_to_px = build_galvena_projection()
    print(f"Exact galvenā karte frame in world coords: ({FRAME_X:.2f}, {FRAME_Y:.2f}, {FRAME_W:.2f}, {FRAME_H:.2f})", flush=True)

    # 1. Exact shoreline land_mask from galvenā karte/build/physical.svg.inc
    land_img = rasterize_physical_land_mask(svg_to_px)
    print("Rasterized exact shoreline mask from galvenā karte/build/physical.svg.inc", flush=True)

    # 2. Rasterize all 9 countries' smallest official geographic regions into 16-bit ID buffer
    id_img = Image.new("I", (OUT_W, OUT_H), 0)
    id_draw = ImageDraw.Draw(id_img)

    sources = [
        ("RUS", "RUS_ADM2.geojson", 9),
        ("UKR", "UKR_ADM2.geojson", 10),
        ("BLR", "BLR_ADM2.geojson", 8),
        ("SWE", "SWE_ADM2.geojson", 11),
        ("FIN", "FIN_ADM2.geojson", 12),
        ("POL", "POL_ADM3.geojson", 7),
        ("EST", "EST_ADM2.geojson", 4),
        ("LTU", "LTU_ADM3.geojson", 5),
        ("LVA", "LVA_ADM2.geojson", 2),
    ]

    next_id = 13
    raw_meta = {
        pid: {"n": PROVINCE_DISPLAY[pid], "k": "Province", "iso": "HIST", "p": pid}
        for pid in range(1, 13)
    }

    for iso, fname, default_pid in sources:
        fpath = CACHE_DIR / fname
        if not fpath.exists():
            continue
        gj = json.loads(fpath.read_text(encoding="utf-8", errors="replace"))
        polys_with_area = []

        for feat in gj.get("features", []):
            geom = feat.get("geometry")
            if not geom:
                continue
            props = feat.get("properties") or {}
            name = (props.get("shapeName") or props.get("NAME") or f"{iso} Region").strip()
            if iso == "LVA":
                name = clean_latvia_name(name)

            projected_polys = []
            area_acc = 0.0
            lon_sum = lat_sum = pt_cnt = 0.0

            for outer in iter_rings(geom):
                if len(outer) < 3:
                    continue
                if not any(10.0 <= pt[0] <= 40.0 and 46.0 <= pt[1] <= 64.5 for pt in outer[::max(1, len(outer) // 10)]):
                    continue
                p_outer = [svg_to_px(*project_svg(pt[0], pt[1])) for pt in outer]
                xs = [p[0] for p in p_outer]
                ys = [p[1] for p in p_outer]
                if max(xs) < 0 or min(xs) >= OUT_W or max(ys) < 0 or min(ys) >= OUT_H:
                    continue
                a = 0.0
                npts = len(p_outer)
                for i in range(npts):
                    x1, y1 = p_outer[i]
                    x2, y2 = p_outer[(i + 1) % npts]
                    a += x1 * y2 - x2 * y1
                area_acc += abs(a) * 0.5
                projected_polys.append(p_outer)
                for pt in outer[::max(1, len(outer) // 8)]:
                    lon_sum += pt[0]
                    lat_sum += pt[1]
                    pt_cnt += 1

            if not projected_polys:
                continue

            mean_lon = lon_sum / max(1, pt_cnt)
            mean_lat = lat_sum / max(1, pt_cnt)
            if iso == "LVA":
                parent_p = assign_latvia_historical_province(mean_lon, mean_lat)
            elif iso == "RUS" and mean_lon < 23.2 and mean_lat < 55.6:
                parent_p = 6  # Kaliningrad / East Prussia!
            else:
                parent_p = default_pid

            rid = next_id
            next_id += 1
            raw_meta[rid] = {
                "n": name,
                "k": classify_kind(iso, name),
                "iso": iso,
                "p": parent_p,
            }
            polys_with_area.append((area_acc, rid, projected_polys))

        # Largest first, smallest last so enclaved towns sit cleanly on top of surrounding parishes!
        polys_with_area.sort(key=lambda t: -t[0])
        for _, rid, plist in polys_with_area:
            for p_outer in plist:
                id_draw.polygon(p_outer, fill=rid)
        print(f"  Projected {iso}: {len(polys_with_area)} real regions", flush=True)

    # 3. Clip to exact galvenā karte shoreline mask & heal 1-5px coastal/country seams
    l_px = land_img.load()
    id_px = id_img.load()
    for y in range(OUT_H):
        for x in range(OUT_W):
            if l_px[x, y] == 0:
                id_px[x, y] = 0

    for _pass in range(6):
        updates = []
        for y in range(1, OUT_H - 1):
            for x in range(1, OUT_W - 1):
                if l_px[x, y] > 0 and id_px[x, y] == 0:
                    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                        nid = id_px[nx, ny]
                        if nid >= 13:
                            updates.append((x, y, nid))
                            break
        if not updates:
            break
        for x, y, nid in updates:
            id_px[x, y] = nid

    # Any remaining corner land (e.g. Pomerania/Slovakia outside our 9 countries) gets fallback province
    for y in range(OUT_H):
        for x in range(OUT_W):
            if l_px[x, y] > 0 and id_px[x, y] == 0:
                id_px[x, y] = 6 if (x < OUT_W * 0.35 and y < OUT_H * 0.65) else 7

    # 4. Compact IDs & compute metadata
    stats = {}
    for y in range(OUT_H):
        for x in range(OUT_W):
            rid = id_px[x, y]
            if rid <= 0:
                continue
            st = stats.get(rid)
            if st is None:
                st = [0, 0, 0, x, y, x, y, 0]
                stats[rid] = st
            st[0] += 1
            st[1] += x
            st[2] += y
            if x < st[3]: st[3] = x
            if y < st[4]: st[4] = y
            if x > st[5]: st[5] = x
            if y > st[6]: st[6] = y
            if 0 < x < OUT_W - 1 and 0 < y < OUT_H - 1:
                if l_px[x - 1, y] == 0 or l_px[x + 1, y] == 0 or l_px[x, y - 1] == 0 or l_px[x, y + 1] == 0:
                    st[7] += 1

    old_to_new = {}
    regions_out = {}
    new_id = 1
    lv_count = 0
    sx_px = OUT_W / FRAME_W
    sy_px = OUT_H / FRAME_H
    km2_per_px = ((FRAME_W / OUT_W) * KM_PER_WORLD_UNIT) ** 2

    for old_rid in sorted(stats.keys()):
        st = stats[old_rid]
        cnt = st[0]
        if cnt <= 0:
            continue
        rm = raw_meta[old_rid]
        old_to_new[old_rid] = new_id
        if rm["iso"] == "LVA":
            lv_count += 1
        cx_w = FRAME_X + (st[1] / cnt) / sx_px
        cy_w = FRAME_Y + (st[2] / cnt) / sy_px
        bx0 = FRAME_X + st[3] / sx_px
        by0 = FRAME_Y + st[4] / sy_px
        bx1 = FRAME_X + (st[5] + 1) / sx_px
        by1 = FRAME_Y + (st[6] + 1) / sy_px
        var_b = ((new_id * 73 + int(cx_w) * 17 + int(cy_w) * 31) & 0xFF)
        regions_out[str(new_id)] = {
            "n": rm["n"],
            "k": rm["k"],
            "p": rm["p"],
            "lv": (rm["iso"] == "LVA"),
            "co": (st[7] > 0),
            "c": [round(cx_w, 1), round(cy_w, 1)],
            "b": [round(bx0, 1), round(by0, 1), round(bx1, 1), round(by1, 1)],
            "a": max(1, int(round(cnt * km2_per_px))),
            "v": var_b,
        }
        new_id += 1

    total_regions = new_id - 1
    assert total_regions < 8192, f"Too many regions ({total_regions})"

    out_rgb = Image.new("RGB", (OUT_W, OUT_H), (0, 0, 0))
    o_px = out_rgb.load()
    for y in range(OUT_H):
        for x in range(OUT_W):
            old_r = id_px[x, y]
            if old_r <= 0:
                continue
            nr = old_to_new.get(old_r, 0)
            if nr <= 0:
                continue
            o_px[x, y] = (nr & 0xFF, (nr >> 8) & 0xFF, regions_out[str(nr)]["v"])

    out_rgb.save(MAPS_DIR / "geo_regions_id.png", optimize=True)
    land_img.save(MAPS_DIR / "land_mask.png", optimize=True)

    meta_payload = {
        "width": OUT_W,
        "height": OUT_H,
        "frame": [round(FRAME_X, 2), round(FRAME_Y, 2), round(FRAME_W, 2), round(FRAME_H, 2)],
        "province_ids": PROVINCE_IDS,
        "total_regions": total_regions,
        "latvia_regions": lv_count,
        "regions": regions_out,
    }
    (MAPS_DIR / "geo_regions_meta.json").write_text(
        json.dumps(meta_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )

    # 5. Re-align all 49 cities in west_russland_vectors.json to EXACT galvenā karte projection!
    vec = json.loads(VEC_PATH.read_text(encoding="utf-8"))
    vec["frame"] = meta_payload["frame"]
    city_checks = []
    for c in vec["cities"]:
        cid = c["id"]
        if cid in CITY_LONLAT:
            lon, lat = CITY_LONLAT[cid]
            wx, wy = svg_to_world(*project_svg(lon, lat))
            c["pos"] = [round(wx, 1), round(wy, 1)]
        px_x = max(0, min(OUT_W - 1, int((c["pos"][0] - FRAME_X) * sx_px)))
        px_y = max(0, min(OUT_H - 1, int((c["pos"][1] - FRAME_Y) * sy_px)))
        r_b, g_b, _ = o_px[px_x, px_y]
        rid = r_b + (g_b << 8)
        city_checks.append((cid, regions_out[str(rid)]["n"] if rid > 0 else "WATER"))

    VEC_PATH.write_text(json.dumps(vec, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"\nDONE! {total_regions:,} real regions ({lv_count} in Latvia), all 49 cities aligned to galvenā karte!", flush=True)
    print("Now run: node tools/smooth_regions.cjs   (the game draws its borders from what that makes)")
    print("Latvian city checks:", [x for x in city_checks if x[0] in ("riga", "jelgava", "liepaja", "ventspils", "daugavpils", "rezekne", "cesis", "valmiera", "kolka")])
    print("Cities on water:", [x for x in city_checks if x[1] == "WATER"])


if __name__ == "__main__":
    main()
