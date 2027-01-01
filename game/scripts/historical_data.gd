class_name HistoricalData
extends RefCounted

## Vector-calibrated historical geography, eras, palettes, cities, and starter infrastructure
## aligned to res://assets/maps/1898.jpg & res://assets/maps/west_russland_vectors.json
## (E. Debes' Neuer Handatlas No. 33 — West-Russland, Nov. 1898, 1:2,750,000).

const WORLD_SCALE: float = 4.0
const MAP_SIZE: Vector2 = Vector2(4272.0, 6144.0)
const MAP_INNER_RECT: Rect2 = Rect2(484.14, 869.15, 3342.90, 4416.09)
const LATVIA_CENTER: Vector2 = Vector2(2052.0, 2236.0)
const MIN_YEAR: int = 1800
const MAX_YEAR: int = 2026

const COLOR_SCHEMES: Array = [
	{"id": 0, "name": "1898 Archival Lithograph", "short": "Archival"},
	{"id": 1, "name": "Imperial Sepia", "short": "Sepia"},
	{"id": 2, "name": "Wartime Tactical", "short": "Tactical"},
	{"id": 3, "name": "Soviet Mid-Century", "short": "Soviet"},
	{"id": 4, "name": "Modern Cartographic", "short": "Modern"},
	{"id": 5, "name": "Night Blueprint", "short": "Blueprint"},
]

## Complete vector cartography color palettes for each scheme (smoothly lerped over time!).
static func get_vector_palette(scheme_id: int) -> Dictionary:
	match clampi(scheme_id, 0, 5):
		0: # 1898 Archival Lithograph (Debes Handatlas)
			return {
				"backdrop": Color(0.11, 0.10, 0.09, 1.0),
				"paper": Color(0.91, 0.87, 0.78, 1.0),
				"sea": Color(0.75, 0.85, 0.87, 1.0),
				"coast_glow": Color(0.60, 0.76, 0.80, 0.55),
				"land": Color(0.95, 0.92, 0.84, 1.0),
				"coast_ink": Color(0.38, 0.34, 0.28, 0.92),
				"river": Color(0.28, 0.52, 0.67, 0.88),
				"lake": Color(0.72, 0.84, 0.87, 0.96),
				"lake_ink": Color(0.30, 0.50, 0.63, 0.90),
				"graticule": Color(0.45, 0.40, 0.33, 0.26),
				"frame_ink": Color(0.22, 0.19, 0.15, 0.95),
				"text": Color(0.12, 0.10, 0.08, 0.96),
				"text_halo": Color(0.97, 0.94, 0.86, 0.88),
				"sea_label": Color(0.24, 0.41, 0.48, 0.72),
				"is_dark": false,
			}
		1: # Imperial Sepia (Antique Copperplate)
			return {
				"backdrop": Color(0.12, 0.09, 0.07, 1.0),
				"paper": Color(0.89, 0.82, 0.69, 1.0),
				"sea": Color(0.78, 0.74, 0.62, 1.0),
				"coast_glow": Color(0.63, 0.57, 0.44, 0.52),
				"land": Color(0.94, 0.88, 0.75, 1.0),
				"coast_ink": Color(0.34, 0.23, 0.13, 0.94),
				"river": Color(0.40, 0.45, 0.40, 0.86),
				"lake": Color(0.75, 0.72, 0.60, 0.96),
				"lake_ink": Color(0.38, 0.32, 0.22, 0.88),
				"graticule": Color(0.42, 0.31, 0.19, 0.28),
				"frame_ink": Color(0.24, 0.16, 0.09, 0.96),
				"text": Color(0.18, 0.11, 0.06, 0.96),
				"text_halo": Color(0.95, 0.89, 0.76, 0.88),
				"sea_label": Color(0.35, 0.29, 0.20, 0.70),
				"is_dark": false,
			}
		2: # Wartime Tactical (Desaturated Olive & Slate)
			return {
				"backdrop": Color(0.08, 0.09, 0.09, 1.0),
				"paper": Color(0.78, 0.80, 0.74, 1.0),
				"sea": Color(0.61, 0.68, 0.70, 1.0),
				"coast_glow": Color(0.46, 0.54, 0.57, 0.58),
				"land": Color(0.84, 0.85, 0.79, 1.0),
				"coast_ink": Color(0.20, 0.23, 0.21, 0.94),
				"river": Color(0.26, 0.42, 0.50, 0.90),
				"lake": Color(0.58, 0.66, 0.69, 0.96),
				"lake_ink": Color(0.24, 0.36, 0.42, 0.90),
				"graticule": Color(0.25, 0.28, 0.25, 0.28),
				"frame_ink": Color(0.16, 0.18, 0.16, 0.96),
				"text": Color(0.10, 0.12, 0.10, 0.96),
				"text_halo": Color(0.88, 0.89, 0.84, 0.86),
				"sea_label": Color(0.22, 0.30, 0.34, 0.75),
				"is_dark": false,
			}
		3: # Soviet Mid-Century Print
			return {
				"backdrop": Color(0.09, 0.10, 0.11, 1.0),
				"paper": Color(0.87, 0.89, 0.88, 1.0),
				"sea": Color(0.68, 0.82, 0.89, 1.0),
				"coast_glow": Color(0.50, 0.70, 0.81, 0.55),
				"land": Color(0.93, 0.94, 0.91, 1.0),
				"coast_ink": Color(0.28, 0.34, 0.38, 0.92),
				"river": Color(0.18, 0.48, 0.70, 0.90),
				"lake": Color(0.65, 0.81, 0.89, 0.96),
				"lake_ink": Color(0.20, 0.46, 0.66, 0.90),
				"graticule": Color(0.32, 0.38, 0.42, 0.25),
				"frame_ink": Color(0.18, 0.21, 0.24, 0.95),
				"text": Color(0.10, 0.12, 0.15, 0.96),
				"text_halo": Color(0.95, 0.96, 0.94, 0.88),
				"sea_label": Color(0.18, 0.38, 0.52, 0.74),
				"is_dark": false,
			}
		4: # Modern Cartographic (Crisp Daylight)
			return {
				"backdrop": Color(0.09, 0.11, 0.14, 1.0),
				"paper": Color(0.94, 0.95, 0.96, 1.0),
				"sea": Color(0.68, 0.84, 0.93, 1.0),
				"coast_glow": Color(0.49, 0.74, 0.88, 0.55),
				"land": Color(0.97, 0.96, 0.94, 1.0),
				"coast_ink": Color(0.30, 0.42, 0.50, 0.90),
				"river": Color(0.16, 0.54, 0.80, 0.92),
				"lake": Color(0.64, 0.83, 0.93, 0.96),
				"lake_ink": Color(0.18, 0.50, 0.74, 0.90),
				"graticule": Color(0.35, 0.44, 0.52, 0.22),
				"frame_ink": Color(0.16, 0.22, 0.28, 0.94),
				"text": Color(0.09, 0.12, 0.16, 0.96),
				"text_halo": Color(0.99, 0.99, 0.98, 0.90),
				"sea_label": Color(0.14, 0.40, 0.58, 0.72),
				"is_dark": false,
			}
		_: # 5: Night Blueprint
			return {
				"backdrop": Color(0.03, 0.05, 0.09, 1.0),
				"paper": Color(0.05, 0.09, 0.16, 1.0),
				"sea": Color(0.04, 0.08, 0.14, 1.0),
				"coast_glow": Color(0.12, 0.42, 0.62, 0.42),
				"land": Color(0.08, 0.16, 0.26, 1.0),
				"coast_ink": Color(0.42, 0.82, 0.98, 0.92),
				"river": Color(0.24, 0.66, 0.88, 0.85),
				"lake": Color(0.04, 0.11, 0.20, 0.96),
				"lake_ink": Color(0.34, 0.76, 0.95, 0.88),
				"graticule": Color(0.35, 0.68, 0.90, 0.22),
				"frame_ink": Color(0.48, 0.84, 0.98, 0.90),
				"text": Color(0.92, 0.97, 1.0, 0.98),
				"text_halo": Color(0.03, 0.07, 0.13, 0.92),
				"sea_label": Color(0.42, 0.74, 0.92, 0.68),
				"is_dark": true,
			}

static func lerp_palette(a: Dictionary, b: Dictionary, t: float) -> Dictionary:
	var out: Dictionary = {}
	for k in a.keys():
		if k == "is_dark":
			out[k] = bool(b[k]) if t >= 0.5 else bool(a[k])
		else:
			out[k] = Color(a[k]).lerp(Color(b[k]), t)
	return out

const INFRA_TYPES: Dictionary = {
	"rail": {
		"name": "Railway",
		"cost_per_100px": 45,
		"income_bonus": 18,
		"color": Color(0.16, 0.17, 0.21, 0.98),
		"accent": Color(0.96, 0.88, 0.66, 0.96),
		"width": 3.0,
	},
	"road": {
		"name": "Highway / Road",
		"cost_per_100px": 25,
		"income_bonus": 10,
		"color": Color(0.86, 0.41, 0.15, 0.96),
		"accent": Color(0.99, 0.91, 0.74, 0.95),
		"width": 2.8,
	},
	"power": {
		"name": "Power / Telegraph Grid",
		"cost_per_100px": 32,
		"income_bonus": 14,
		"color": Color(0.97, 0.76, 0.14, 0.96),
		"accent": Color(1.0, 0.97, 0.72, 1.0),
		"width": 2.0,
	},
	"sea": {
		"name": "Sea / Canal Route",
		"cost_per_100px": 20,
		"income_bonus": 12,
		"color": Color(0.10, 0.56, 0.86, 0.94),
		"accent": Color(0.80, 0.96, 1.0, 0.98),
		"width": 2.3,
	},
}

const HUB_TYPES: Dictionary = {
	"station": {"name": "Rail Depot", "cost": 60, "income": 15, "color": Color(0.92, 0.74, 0.24), "glyph": "R"},
	"power_plant": {"name": "Power Plant / HES", "cost": 95, "income": 28, "color": Color(0.98, 0.82, 0.18), "glyph": "E"},
	"factory": {"name": "Industrial Works", "cost": 80, "income": 24, "color": Color(0.86, 0.36, 0.22), "glyph": "F"},
	"port": {"name": "Sea Port", "cost": 75, "income": 22, "color": Color(0.20, 0.64, 0.92), "glyph": "P"},
	"fortress": {"name": "Fortress / Airfield", "cost": 85, "income": 12, "color": Color(0.45, 0.55, 0.36), "glyph": "X"},
}

const FACTION_PALETTE: Dictionary = {
	"russian_empire": {"name": "Russian Empire", "color": Color(0.36, 0.60, 0.42, 0.34)},
	"german_empire": {"name": "German Empire / Ober Ost", "color": Color(0.34, 0.42, 0.54, 0.40)},
	"latvia": {"name": "Republic of Latvia", "color": Color(0.68, 0.16, 0.23, 0.42)},
	"estonia": {"name": "Republic of Estonia", "color": Color(0.19, 0.48, 0.78, 0.36)},
	"lithuania": {"name": "Republic of Lithuania", "color": Color(0.80, 0.64, 0.18, 0.36)},
	"poland": {"name": "Poland", "color": Color(0.84, 0.37, 0.44, 0.34)},
	"ussr": {"name": "Soviet Union (USSR)", "color": Color(0.78, 0.20, 0.18, 0.36)},
	"reich": {"name": "Reichskommissariat Ostland", "color": Color(0.25, 0.28, 0.34, 0.46)},
	"belarus": {"name": "Belarus", "color": Color(0.27, 0.60, 0.42, 0.34)},
	"ukraine": {"name": "Ukraine", "color": Color(0.24, 0.56, 0.80, 0.34)},
	"russia_modern": {"name": "Russian Federation", "color": Color(0.44, 0.56, 0.48, 0.34)},
	"nordic": {"name": "Sweden / Finland", "color": Color(0.56, 0.64, 0.54, 0.22)},
	"neutral": {"name": "Custom / Free Territory", "color": Color(0.64, 0.48, 0.78, 0.38)},
}

const REGION_META: Dictionary = {
	"kurzeme": {"name": "Kurzeme & Zemgale (Kurland)", "latvia": true},
	"vidzeme": {"name": "Vidzeme (Süd-Livland)", "latvia": true},
	"latgale": {"name": "Latgale (Vitebsk / Inflanty)", "latvia": true},
	"igaunija": {"name": "Estonia (Estland & Nord-Livland)", "latvia": false},
	"lietuva": {"name": "Lithuania (Kowno & Wilna)", "latvia": false},
	"austrumprusija": {"name": "East Prussia / Kaliningrad", "latvia": false},
	"polija": {"name": "Poland (Congress Poland)", "latvia": false},
	"baltkrievija": {"name": "Belarus (Minsk, Grodno, Mogilew)", "latvia": false},
	"krievija": {"name": "North-Western Russia (Pskow, Smolensk, St. Petersburg)", "latvia": false},
	"ukraina": {"name": "Ukraine (Wolynien & Kiew)", "latvia": false},
	"zviedrija": {"name": "Sweden (Gotland & Baltic Coast)", "latvia": false},
	"somija": {"name": "Finland (Grand Duchy / Republic)", "latvia": false},
}

static func get_eras() -> Array[Dictionary]:
	return [
		{
			"id": "imperial",
			"name": "Russian Empire",
			"start": 1800,
			"end": 1914,
			"scheme": 0,
			"summary": "Latvia is divided across Courland, Livonia, and Vitebsk Governorates. Postal roads, highways, and Baltic railways gradually reshape the landscape.",
			"regions": {
				"kurzeme": "russian_empire", "vidzeme": "russian_empire", "latgale": "russian_empire",
				"igaunija": "russian_empire", "lietuva": "russian_empire", "austrumprusija": "german_empire",
				"polija": "russian_empire", "baltkrievija": "russian_empire", "krievija": "russian_empire",
				"ukraina": "russian_empire", "zviedrija": "nordic", "somija": "russian_empire",
			},
		},
		{
			"id": "ww1",
			"name": "WWI & Ober Ost",
			"start": 1915,
			"end": 1918,
			"scheme": 2,
			"summary": "The Eastern Front cuts across the Daugava River: German Ober Ost occupies Courland, Lithuania, and Poland while Riga becomes a frontline city.",
			"regions": {
				"kurzeme": "german_empire", "vidzeme": "russian_empire", "latgale": "russian_empire",
				"igaunija": "russian_empire", "lietuva": "german_empire", "austrumprusija": "german_empire",
				"polija": "german_empire", "baltkrievija": "russian_empire", "krievija": "russian_empire",
				"ukraina": "russian_empire", "zviedrija": "nordic", "somija": "nordic",
			},
		},
		{
			"id": "first_republic",
			"name": "First Republic of Latvia",
			"start": 1919,
			"end": 1939,
			"scheme": 1,
			"summary": "Kurzeme, Vidzeme, and Latgale unite into the independent Republic of Latvia (1918). New national railways, bridges, and Ķegums HES transform the country.",
			"regions": {
				"kurzeme": "latvia", "vidzeme": "latvia", "latgale": "latvia",
				"igaunija": "estonia", "lietuva": "lithuania", "austrumprusija": "german_empire",
				"polija": "poland", "baltkrievija": "ussr", "krievija": "ussr",
				"ukraina": "ussr", "zviedrija": "nordic", "somija": "nordic",
			},
		},
		{
			"id": "soviet_1940",
			"name": "First Soviet Occupation",
			"start": 1940,
			"end": 1940,
			"scheme": 2,
			"summary": "Following the Molotov-Ribbentrop Pact, the Baltic States and eastern Poland are annexed into the USSR.",
			"regions": {
				"kurzeme": "ussr", "vidzeme": "ussr", "latgale": "ussr",
				"igaunija": "ussr", "lietuva": "ussr", "austrumprusija": "reich",
				"polija": "reich", "baltkrievija": "ussr", "krievija": "ussr",
				"ukraina": "ussr", "zviedrija": "nordic", "somija": "nordic",
			},
		},
		{
			"id": "ww2",
			"name": "WWII / Ostland",
			"start": 1941,
			"end": 1944,
			"scheme": 2,
			"summary": "German forces occupy the Baltics as Reichskommissariat Ostland; heavy battles erupt along the Daugava and in the Courland Pocket (1944–1945).",
			"regions": {
				"kurzeme": "reich", "vidzeme": "reich", "latgale": "reich",
				"igaunija": "reich", "lietuva": "reich", "austrumprusija": "reich",
				"polija": "reich", "baltkrievija": "reich", "krievija": "ussr",
				"ukraina": "reich", "zviedrija": "nordic", "somija": "nordic",
			},
		},
		{
			"id": "lpsr",
			"name": "Latvian SSR / Cold War",
			"start": 1945,
			"end": 1990,
			"scheme": 3,
			"summary": "Post-war reconstruction, Daugava hydroelectric cascade (Pļaviņas & Rīga HES), large-scale industrialization, and paved highway corridors.",
			"regions": {
				"kurzeme": "ussr", "vidzeme": "ussr", "latgale": "ussr",
				"igaunija": "ussr", "lietuva": "ussr", "austrumprusija": "ussr",
				"polija": "poland", "baltkrievija": "ussr", "krievija": "ussr",
				"ukraina": "ussr", "zviedrija": "nordic", "somija": "nordic",
			},
		},
		{
			"id": "modern",
			"name": "Restored Republic & EU Era",
			"start": 1991,
			"end": 2026,
			"scheme": 4,
			"summary": "Independent Latvia, Estonia, and Lithuania rejoin Europe (EU & NATO 2004), developing Baltic Sea ports, modern highways, and the Rail Baltica corridor.",
			"regions": {
				"kurzeme": "latvia", "vidzeme": "latvia", "latgale": "latvia",
				"igaunija": "estonia", "lietuva": "lithuania", "austrumprusija": "russia_modern",
				"polija": "poland", "baltkrievija": "belarus", "krievija": "russia_modern",
				"ukraina": "ukraine", "zviedrija": "nordic", "somija": "nordic",
			},
		},
	]

static func get_era_for_year(year: int) -> Dictionary:
	var eras: Array[Dictionary] = get_eras()
	for era in eras:
		if year >= int(era["start"]) and year <= int(era["end"]):
			return era
	return eras[eras.size() - 1]

static func get_city_name(city: Dictionary, year: int) -> String:
	var names: Dictionary = city["names"]
	var best_year: int = -9999
	var best_name: String = String(city["id"])
	var first_year: int = 9999
	for y in names.keys():
		var yi: int = int(y)
		if yi < first_year: # before the first known name the city keeps that one
			first_year = yi
			if best_year == -9999:
				best_name = String(names[y])
		if yi <= year and yi >= best_year:
			best_year = yi
			best_name = String(names[y])
	return best_name

static func get_historical_events() -> Dictionary:
	return {
		1898: "1898 — Debes 'West-Russland' atlas published; Riga reaches ~282,000 residents.",
		1901: "1901 — Moscow–Windau (Ventspils) railway corridor opens Baltic ice-free trade.",
		1914: "1914 — Outbreak of WWI; St. Petersburg renamed Petrograd.",
		1915: "1915 — Frontline stabilizes along the Daugava River; Courland under Ober Ost.",
		1918: "1918 — Proclamation of the Republic of Latvia (18 November 1918).",
		1920: "1920 — Riga Peace Treaty secures Latvia's unified borders across Kurzeme, Vidzeme, and Latgale.",
		1939: "1939 — Ķegums Hydroelectric Power Plant (HES) begins powering Latvia.",
		1941: "1941 — WWII Eastern Front crosses the Baltics; Reichskommissariat Ostland established.",
		1945: "1945 — End of WWII; post-war Soviet reconstruction begins.",
		1965: "1965 — Pļaviņas Hydroelectric Station (HES) completed on the Daugava.",
		1991: "1991 — Restoration of Latvia's full independence; Baltic economies pivot westward.",
		2004: "2004 — Latvia, Estonia, and Lithuania join the European Union and NATO.",
		2020: "2020s — Rail Baltica high-speed north-south rail corridor under construction.",
	}

## Build authentic historical infrastructure snapped cleanly to the vector city coordinates!
static func build_historical_infrastructure(city_by_id: Dictionary) -> Dictionary:
	var cpos := func(cid: String, fallback: Vector2) -> Vector2:
		if city_by_id.has(cid):
			var c: Dictionary = city_by_id[cid]
			return Vector2(c["pos"])
		return fallback

	var lines: Array[Dictionary] = [
		{
			"id": "hist_rail_riga_daugavpils",
			"type": "rail",
			"name": "Rīga–Daugavpils Line (1861)",
			"built_year": 1898,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("riga", Vector2(472, 542)),
				cpos.call("ogre", Vector2(495, 553)),
				cpos.call("jekabpils", Vector2(556, 577)),
				cpos.call("daugavpils", Vector2(589, 632)),
			]),
			"historical": true,
		},
		{
			"id": "hist_rail_riga_valka_tartu",
			"type": "rail",
			"name": "Rīga–Pskov / Tartu Line (1889)",
			"built_year": 1898,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("riga", Vector2(472, 542)),
				cpos.call("sigulda", Vector2(506, 524)),
				cpos.call("cesis", Vector2(527, 509)),
				cpos.call("valmiera", Vector2(534, 490)),
				cpos.call("valka", Vector2(562, 469)),
				cpos.call("tartu", Vector2(595, 416)),
			]),
			"historical": true,
		},
		{
			"id": "hist_rail_spb_warsaw",
			"type": "rail",
			"name": "St. Petersburg–Warsaw Mainline (1862)",
			"built_year": 1898,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("spb", Vector2(763, 270)),
				cpos.call("pskov", Vector2(674, 455)),
				cpos.call("rezekne", Vector2(628, 573)),
				cpos.call("daugavpils", Vector2(589, 632)),
				cpos.call("vilnius", Vector2(526, 742)),
				cpos.call("warsaw", Vector2(303, 974)),
			]),
			"historical": true,
		},
		{
			"id": "hist_rail_libau_romny",
			"type": "rail",
			"name": "Libau–Romny Railway (1871)",
			"built_year": 1898,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("liepaja", Vector2(331, 581)),
				cpos.call("siauliai", Vector2(436, 632)),
				cpos.call("vilnius", Vector2(526, 742)),
				cpos.call("minsk", Vector2(645, 819)),
			]),
			"historical": true,
		},
		{
			"id": "hist_rail_ventspils_moscow",
			"type": "rail",
			"name": "Ventspils–Tukums–Rīga–Rēzekne (1901–1904)",
			"built_year": 1901,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("ventspils", Vector2(360, 508)),
				cpos.call("tukums", Vector2(428, 540)),
				cpos.call("jelgava", Vector2(453, 568)),
				cpos.call("jekabpils", Vector2(556, 577)),
				cpos.call("rezekne", Vector2(628, 573)),
			]),
			"historical": true,
		},
		{
			"id": "hist_sea_baltic",
			"type": "sea",
			"name": "Baltic Sea Shipping Corridor",
			"built_year": 1898,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("riga", Vector2(1888, 2168)),
				Vector2(1808, 1980),
				Vector2(1620, 1832),
				Vector2(1368, 1952),
				cpos.call("liepaja", Vector2(1324, 2324)),
				Vector2(1152, 2712),
				cpos.call("gdansk", Vector2(844, 3044)),
			]),
			"historical": true,
		},
		{
			"id": "hist_power_kegums",
			"type": "power",
			"name": "Ķegums–Rīga–Jelgava Grid (1939)",
			"built_year": 1939,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("jelgava", Vector2(453, 568)),
				cpos.call("riga", Vector2(472, 542)),
				cpos.call("ogre", Vector2(495, 553)),
				cpos.call("cesis", Vector2(527, 509)),
			]),
			"historical": true,
		},
		{
			"id": "hist_road_via_baltica",
			"type": "road",
			"name": "Via Baltica Highway (1995)",
			"built_year": 1995,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("tallinn", Vector2(502, 336)),
				cpos.call("parnu", Vector2(492, 422)),
				cpos.call("ainazi", Vector2(485, 462)),
				cpos.call("riga", Vector2(472, 542)),
				cpos.call("bauska", Vector2(475, 588)),
				cpos.call("kaunas", Vector2(458, 722)),
				cpos.call("warsaw", Vector2(303, 974)),
			]),
			"historical": true,
		},
		{
			"id": "hist_rail_baltica",
			"type": "rail",
			"name": "Rail Baltica Corridor (2022+)",
			"built_year": 2022,
			"removed_year": 9999,
			"points": PackedVector2Array([
				cpos.call("tallinn", Vector2(502, 336)),
				cpos.call("parnu", Vector2(492, 422)),
				cpos.call("riga", Vector2(472, 542)),
				cpos.call("bauska", Vector2(475, 588)),
				cpos.call("kaunas", Vector2(458, 722)),
			]),
			"historical": true,
		},
	]
	var riga_p: Vector2 = cpos.call("riga", Vector2(1888, 2168))
	var liep_p: Vector2 = cpos.call("liepaja", Vector2(1324, 2324))
	var ogre_p: Vector2 = cpos.call("ogre", Vector2(1980, 2212))
	var jek_p: Vector2 = cpos.call("jekabpils", Vector2(2224, 2308))
	var hubs: Array[Dictionary] = [
		{"id": "hist_port_riga", "type": "port", "name": "Port of Rīga", "pos": riga_p + Vector2(-20, -20), "built_year": 1898, "removed_year": 9999, "historical": true},
		{"id": "hist_port_liepaja", "type": "port", "name": "Port of Liepāja", "pos": liep_p + Vector2(-20, 0), "built_year": 1898, "removed_year": 9999, "historical": true},
		{"id": "hist_hes_kegums", "type": "power_plant", "name": "Ķegums HES (1939)", "pos": ogre_p.lerp(jek_p, 0.22), "built_year": 1939, "removed_year": 9999, "historical": true},
		{"id": "hist_hes_plavinas", "type": "power_plant", "name": "Pļaviņas HES (1965)", "pos": ogre_p.lerp(jek_p, 0.68), "built_year": 1965, "removed_year": 9999, "historical": true},
	]
	return {"lines": lines, "hubs": hubs}
