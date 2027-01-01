class_name RegionGridLayer
extends Node2D

## GPU-accelerated real geographic regions layer (3,882 official micro-regions:
## 589 Latvian pagasti & pilsētas, 533 Lithuanian seniūnijos, 2,113 Polish gminy,
## 78 Estonian municipalities, plus Belarusian/Russian/Ukrainian/Swedish/Finnish districts).
##
## Renders all 3,882 organic regions in ONE GPU draw call via region_grid.gdshader,
## with O(1) CPU click hit-testing directly from geo_regions_smooth.png (2532x3348).
## That image and land_edge.png hold distances to the borders and the coast, so that the shader
## can draw smooth lines; tools/smooth_regions.cjs makes both.

const STATE_TEX_W: int = 256
const STATE_TEX_H: int = 32 # 8,192 region slots

const PROVINCE_IDS: Array[String] = [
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

const FACTION_KEYS: Array[String] = [
	"russian_empire", # 1
	"german_empire",  # 2
	"latvia",         # 3
	"estonia",        # 4
	"lithuania",      # 5
	"poland",         # 6
	"ussr",           # 7
	"reich",          # 8
	"belarus",        # 9
	"ukraine",        # 10
	"russia_modern",  # 11
	"nordic",         # 12
	"neutral",        # 13
]

var frame_rect: Rect2 = HistoricalData.MAP_INNER_RECT
var tex_w: int = 2532
var tex_h: int = 3348
var total_regions: int = 0
var latvia_regions: int = 0
var regions_meta: Dictionary = {} # int(region_num) -> Dictionary {id, name, short_name, kind, ...}
var _spatial_buckets: Dictionary = {} # Vector2i(bx, by) -> Array[int] sorted by priority
const BUCKET_SIZE: float = 250.0

var _id_img: Image
var _id_tex: ImageTexture
var _mask_tex: ImageTexture
var _mask_img: Image
var _state_img: Image
var _state_tex: ImageTexture
var _palette_img: Image
var _palette_tex: ImageTexture
var _quad_sprite: Sprite2D
var _shader_mat: ShaderMaterial

var _faction_to_idx: Dictionary = {}
var _loaded: bool = false

func _ready() -> void:
	for i in range(FACTION_KEYS.size()):
		_faction_to_idx[FACTION_KEYS[i]] = i + 1
	_load_geo_assets()

func _load_raw_image(res_path: String) -> Image:
	var img: Image = Image.new()
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	if FileAccess.file_exists(abs_path) and img.load(abs_path) == OK: # not there in an exported game
		return img
	if ResourceLoader.exists(res_path):
		var tex: Texture2D = load(res_path) as Texture2D
		if tex != null:
			var timg: Image = tex.get_image()
			if timg != null:
				if timg.is_compressed():
					timg.decompress()
				return timg
	return null

func _load_geo_assets() -> void:
	var meta_path: String = "res://assets/maps/geo_regions_meta.json"
	var mf: FileAccess = FileAccess.open(meta_path, FileAccess.READ)
	if mf == null:
		push_error("RegionGridLayer: failed to open " + meta_path)
		return
	var parsed: Variant = JSON.parse_string(mf.get_as_text())
	mf.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("RegionGridLayer: invalid geo_regions_meta.json")
		return

	var md: Dictionary = parsed
	tex_w = int(md.get("width", 2532))
	tex_h = int(md.get("height", 3348))
	total_regions = int(md.get("total_regions", 0))
	latvia_regions = int(md.get("latvia_regions", 0))
	var fr: Array = md.get("frame", [456.0, 840.0, 3376.0, 4464.0])
	frame_rect = Rect2(float(fr[0]), float(fr[1]), float(fr[2]), float(fr[3]))

	# Populate regions_meta (keyed by int ID) and build 256x32 GPU state texture (R=province, G=override, B=tone)
	_state_img = Image.create(STATE_TEX_W, STATE_TEX_H, false, Image.FORMAT_RGB8)
	_state_img.fill(Color(0.0, 0.0, 0.0, 1.0))

	regions_meta.clear()
	_spatial_buckets.clear()
	var raw_regs: Dictionary = md.get("regions", {})
	for k in raw_regs.keys():
		var rid: int = int(k)
		var rd: Dictionary = raw_regs[k]
		var carr: Array = rd.get("c", [1980.0, 2200.0])
		var barr: Array = rd.get("b", [1970.0, 2190.0, 1990.0, 2210.0])
		var p_idx: int = clampi(int(rd.get("p", 9)), 1, 12)
		var full_name: String = String(rd.get("n", "Region %d" % rid))
		var short_name: String = _make_short_name(full_name)
		var center_v: Vector2 = Vector2(float(carr[0]), float(carr[1]))
		var entry: Dictionary = {
			"id": rid,
			"name": full_name,
			"short_name": short_name,
			"kind": String(rd.get("k", "Region")),
			"prov_idx": p_idx,
			"province_id": PROVINCE_IDS[p_idx - 1],
			"latvia": bool(rd.get("lv", false)),
			"coastal": bool(rd.get("co", false)),
			"center": center_v,
			"bbox": Rect2(float(barr[0]), float(barr[1]), maxf(2.0, float(barr[2]) - float(barr[0])), maxf(2.0, float(barr[3]) - float(barr[1]))),
			"area_km2": int(rd.get("a", 10)),
			"tone": float(rd.get("v", 128)) / 255.0,
		}
		regions_meta[rid] = entry
		var bkey: Vector2i = Vector2i(int(floor(center_v.x / BUCKET_SIZE)), int(floor(center_v.y / BUCKET_SIZE)))
		if not _spatial_buckets.has(bkey):
			_spatial_buckets[bkey] = []
		var bucket: Array = _spatial_buckets[bkey]
		bucket.append(rid)
		if rid > 0 and rid < STATE_TEX_W * STATE_TEX_H:
			_state_img.set_pixel(rid & 255, rid >> 8, Color(float(p_idx) / 255.0, 0.0, entry["tone"], 1.0))

	# Sort each spatial bucket by visual label priority (towns & larger Latvian parishes first)
	for bkey in _spatial_buckets.keys():
		var bucket: Array = _spatial_buckets[bkey]
		bucket.sort_custom(func(a: int, b: int) -> bool:
			var ra: Dictionary = regions_meta[a]
			var rb: Dictionary = regions_meta[b]
			var sa: float = float(int(ra["area_km2"])) * (1.8 if bool(ra["latvia"]) else 1.0) + (240.0 if String(ra["kind"]) == "Pilsēta" else 0.0)
			var sb: float = float(int(rb["area_km2"])) * (1.8 if bool(rb["latvia"]) else 1.0) + (240.0 if String(rb["kind"]) == "Pilsēta" else 0.0)
			return sa > sb
		)
	_state_tex = ImageTexture.create_from_image(_state_img)

	_id_img = _load_raw_image("res://assets/maps/geo_regions_smooth.png")
	if _id_img == null:
		push_error("RegionGridLayer: failed to load res://assets/maps/geo_regions_smooth.png")
		return
	if _id_img.get_format() != Image.FORMAT_RGBA8:
		_id_img.convert(Image.FORMAT_RGBA8)
	tex_w = _id_img.get_width()
	tex_h = _id_img.get_height()
	_id_tex = ImageTexture.create_from_image(_id_img)

	var mask_img: Image = _load_raw_image("res://assets/maps/land_edge.png")
	if mask_img == null:
		push_error("RegionGridLayer: failed to load res://assets/maps/land_edge.png")
		return
	_mask_tex = ImageTexture.create_from_image(mask_img)
	_mask_img = mask_img

	# 16x2 RGBA8 GPU palette lookup: row 0 = province era colors, row 1 = custom override faction colors
	_palette_img = Image.create(16, 2, false, Image.FORMAT_RGBA8)
	_palette_img.fill(Color(0.5, 0.5, 0.5, 0.35))
	for i in range(FACTION_KEYS.size()):
		var fk: String = FACTION_KEYS[i]
		var finfo: Dictionary = HistoricalData.FACTION_PALETTE[fk]
		_palette_img.set_pixel(i + 1, 1, Color(finfo["color"]))
	_palette_tex = ImageTexture.create_from_image(_palette_img)

	var white_img: Image = Image.create(2, 2, false, Image.FORMAT_RGBA8)
	white_img.fill(Color.WHITE)
	var white_tex: ImageTexture = ImageTexture.create_from_image(white_img)

	_quad_sprite = Sprite2D.new()
	_quad_sprite.name = "GeoRegionsQuad"
	_quad_sprite.centered = false
	_quad_sprite.position = frame_rect.position
	_quad_sprite.scale = Vector2(frame_rect.size.x / 2.0, frame_rect.size.y / 2.0)
	_quad_sprite.texture = white_tex

	var shader: Shader = load("res://shaders/region_grid.gdshader") as Shader
	if shader != null:
		_shader_mat = ShaderMaterial.new()
		_shader_mat.shader = shader
		_shader_mat.set_shader_parameter("region_id_tex", _id_tex)
		_shader_mat.set_shader_parameter("land_mask_tex", _mask_tex)
		_shader_mat.set_shader_parameter("region_state_tex", _state_tex)
		_shader_mat.set_shader_parameter("palette_tex", _palette_tex)
		_shader_mat.set_shader_parameter("tex_size", Vector2(float(tex_w), float(tex_h)))
		_quad_sprite.material = _shader_mat

	add_child(_quad_sprite)
	_loaded = true

func is_loaded() -> bool:
	return _loaded

# ---------------------------------------------------------------------------
# O(1) Real Geographic Region Lookup & Queries
# ---------------------------------------------------------------------------

func hit_test_geo_region(world_pos: Vector2) -> int:
	if not _loaded or not frame_rect.has_point(world_pos) or is_sea(world_pos): # regions reach a little into the sea
		return 0
	var px: int = clampi(int(floor((world_pos.x - frame_rect.position.x) * float(tex_w) / frame_rect.size.x)), 0, tex_w - 1)
	var py: int = clampi(int(floor((world_pos.y - frame_rect.position.y) * float(tex_h) / frame_rect.size.y)), 0, tex_h - 1)
	var col: Color = _id_img.get_pixel(px, py)
	var rid: int = col.r8 + ((col.g8 & 15) << 8) # the rest is the neighbour and the distance
	return rid if regions_meta.has(rid) else 0

## Open sea inside the map frame (lakes count as land here).
func is_sea(world_pos: Vector2) -> bool:
	if _mask_img == null or not frame_rect.has_point(world_pos):
		return false
	var px: int = clampi(int((world_pos.x - frame_rect.position.x) * float(_mask_img.get_width()) / frame_rect.size.x), 0, _mask_img.get_width() - 1)
	var py: int = clampi(int((world_pos.y - frame_rect.position.y) * float(_mask_img.get_height()) / frame_rect.size.y), 0, _mask_img.get_height() - 1)
	return _mask_img.get_pixel(px, py).r < 0.5

func get_region_info(rid: int) -> Dictionary:
	if regions_meta.has(rid):
		return regions_meta[rid]
	return {}

func get_region_province_id(rid: int) -> String:
	if regions_meta.has(rid):
		var rd: Dictionary = regions_meta[rid]
		return String(rd["province_id"])
	return ""

func get_region_center(rid: int) -> Vector2:
	if regions_meta.has(rid):
		var rd: Dictionary = regions_meta[rid]
		return Vector2(rd["center"])
	return HistoricalData.LATVIA_CENTER

func get_region_bbox(rid: int) -> Rect2:
	if regions_meta.has(rid):
		var rd: Dictionary = regions_meta[rid]
		return Rect2(rd["bbox"])
	return Rect2()

func _make_short_name(full_name: String) -> String:
	var s: String = full_name.strip_edges()
	if s.ends_with(" pagasts"):
		return s.substr(0, s.length() - 8)
	if s.ends_with(" pilsēta"):
		return s.substr(0, s.length() - 8)
	if s.ends_with(" seniūnija"):
		return s.substr(0, s.length() - 10)
	if s.begins_with("gmina "):
		return s.substr(6)
	if s.ends_with(" vald"):
		return s.substr(0, s.length() - 5)
	if s.ends_with(" linn"):
		return s.substr(0, s.length() - 5)
	if s.ends_with(" District"):
		return s.substr(0, s.length() - 9)
	if s.ends_with(" Rayon"):
		return s.substr(0, s.length() - 6)
	return s

## Fast spatial lookup returning territory IDs whose centroids lie inside visible 250x250 buckets.
func get_regions_in_rect(view_rect: Rect2) -> Array[int]:
	var out: Array[int] = []
	if not _loaded:
		return out
	var bx0: int = int(floor(view_rect.position.x / BUCKET_SIZE))
	var by0: int = int(floor(view_rect.position.y / BUCKET_SIZE))
	var bx1: int = int(floor(view_rect.end.x / BUCKET_SIZE))
	var by1: int = int(floor(view_rect.end.y / BUCKET_SIZE))
	for by in range(by0, by1 + 1):
		for bx in range(bx0, bx1 + 1):
			var key: Vector2i = Vector2i(bx, by)
			if _spatial_buckets.has(key):
				var bucket: Array = _spatial_buckets[key]
				for rid in bucket:
					out.append(int(rid))
	return out

## Find all real regions whose centroids lie within world_radius of world_pos (for Cluster brush!)
func find_regions_in_radius(world_pos: Vector2, world_radius: float) -> Array[int]:
	var out: Array[int] = []
	var center_rid: int = hit_test_geo_region(world_pos)
	if center_rid > 0:
		out.append(center_rid)
	var r2: float = world_radius * world_radius
	for rid in regions_meta.keys():
		var rid_i: int = int(rid)
		if rid_i == center_rid:
			continue
		var rd: Dictionary = regions_meta[rid_i]
		var c: Vector2 = Vector2(rd["center"])
		if c.distance_squared_to(world_pos) <= r2:
			out.append(rid_i)
	return out

# ---------------------------------------------------------------------------
# Ultra-Fast GPU Palette & Per-Region Override Texture Updates
# ---------------------------------------------------------------------------

func sync_province_palette(region_display_colors: Dictionary) -> void:
	if not _loaded:
		return
	for i in range(PROVINCE_IDS.size()):
		var pid_s: String = PROVINCE_IDS[i]
		var col: Color = region_display_colors.get(pid_s, Color(0.5, 0.5, 0.5, 0.35))
		_palette_img.set_pixel(i + 1, 0, col)
	_palette_tex.update(_palette_img)

func rebuild_override_texture(geo_overrides: Dictionary, year: int) -> void:
	if not _loaded:
		return
	# Reset G channel (override faction) to 0 for all regions, preserving R channel (parent province)
	for rid in regions_meta.keys():
		var rid_i: int = int(rid)
		if rid_i <= 0 or rid_i >= STATE_TEX_W * STATE_TEX_H:
			continue
		var rd: Dictionary = regions_meta[rid_i]
		var p_idx: int = int(rd["prov_idx"])
		var fidx: int = 0
		if geo_overrides.has(rid_i):
			var arr: Array = geo_overrides[rid_i]
			var best_y: int = -9999
			var fac: String = ""
			for entry in arr:
				var ey: int = int(entry["year"])
				if ey <= year and ey >= best_y:
					best_y = ey
					fac = String(entry["faction"])
			if fac != "":
				fidx = int(_faction_to_idx.get(fac, 13))
		_state_img.set_pixel(rid_i & 255, rid_i >> 8, Color(float(p_idx) / 255.0, float(fidx) / 255.0, rd["tone"], 1.0))
	_state_tex.update(_state_img)

func set_region_override_pixel(rid: int, faction_key: String) -> void:
	if not _loaded or not regions_meta.has(rid) or rid <= 0 or rid >= STATE_TEX_W * STATE_TEX_H:
		return
	var rd: Dictionary = regions_meta[rid]
	var p_idx: int = int(rd["prov_idx"])
	var fidx: int = int(_faction_to_idx.get(faction_key, 0)) if faction_key != "" else 0
	_state_img.set_pixel(rid & 255, rid >> 8, Color(float(p_idx) / 255.0, float(fidx) / 255.0, rd["tone"], 1.0))
	_state_tex.update(_state_img)

static func select_color(is_dark: bool) -> Color:
	return Color(1.0, 0.82, 0.30) if is_dark else Color(0.76, 0.42, 0.08)

func sync_shader_uniforms(
	show_regions: bool,
	show_net: bool,
	overlay_opacity: float,
	net_opacity: float,
	cam_zoom: float,
	time_sec: float,
	hover_region_num: int,
	selected_region_num: int,
	is_dark: bool
) -> void:
	if not _loaded or _shader_mat == null:
		return
	_shader_mat.set_shader_parameter("show_regions", show_regions)
	_shader_mat.set_shader_parameter("show_net", show_net)
	_shader_mat.set_shader_parameter("overlay_opacity", overlay_opacity)
	_shader_mat.set_shader_parameter("net_opacity", net_opacity)
	_shader_mat.set_shader_parameter("cam_zoom", cam_zoom)
	_shader_mat.set_shader_parameter("time_sec", time_sec)
	_shader_mat.set_shader_parameter("hover_region_num", hover_region_num)
	_shader_mat.set_shader_parameter("selected_region_num", selected_region_num)
	_shader_mat.set_shader_parameter("net_color", Color(0.55, 0.78, 0.92) if is_dark else Color(0.30, 0.21, 0.13))
	_shader_mat.set_shader_parameter("select_color", select_color(is_dark))
