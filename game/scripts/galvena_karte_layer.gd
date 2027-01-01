class_name GalvenaKarteLayer
extends Node2D

## Renders the real high-resolution 1898 Debes physical atlas sheet (3706x5330
## stitched 2x2 tiles) with the active galvenā karte reconstructed period map
## (1800-1804 .. 1900-1904) composited cleanly inside the exact 4-corner inner
## map frame — matching galvenā karte/index.html seamlessly.
## The period map is one shared picture of sea, paper and hills with everything else
## drawn over it as shapes (map_vectors.gd), sharp at any zoom.

const SCAN_W: float = 7412.0
const SCAN_H: float = 10660.0
const L3_W: float = 3706.0
const L3_H: float = 5330.0
const WORLD_W: float = 4272.0
const WORLD_H: float = 6144.0
const SCAN_TO_WORLD: float = WORLD_W / SCAN_W

# Exact SVG inner window (viewBox 10 7 1450 1915.5 at 800 + 4x, 1480 + 4y)
const FRAME_X: float = 840.0 * SCAN_TO_WORLD
const FRAME_Y: float = 1508.0 * SCAN_TO_WORLD
const FRAME_W: float = 5800.0 * SCAN_TO_WORLD
const FRAME_H: float = 7662.0 * SCAN_TO_WORLD

# Exact 4 inner border corners measured on the level-4 1898 master scan tiles
const INNER_QUAD_SCAN: Array = [
	Vector2(842.0, 1518.0),
	Vector2(6638.0, 1510.0),
	Vector2(6621.0, 9160.0),
	Vector2(858.0, 9168.0),
]

var groups: Array[Dictionary] = []
var show_original_1898: bool = false
var current_period_folder: String = ""
var map_material: ShaderMaterial

var _base_sprites: Array[Sprite2D] = []
var _period_poly: Polygon2D
var _period_cache: Dictionary = {} # folder -> ImageTexture
var _vectors: Node2D # roads, towns and the rest; null when its files are missing

func _ready() -> void:
	_setup_material()
	_load_base_1898_tiles()
	_load_groups_manifest()
	_setup_period_polygon()
	_setup_vectors()

func _setup_material() -> void:
	var shader: Shader = load("res://shaders/map_color_scheme.gdshader") as Shader
	if shader != null:
		map_material = ShaderMaterial.new()
		map_material.shader = shader
		map_material.set_shader_parameter("scheme_a", 0)
		map_material.set_shader_parameter("scheme_b", 0)
		map_material.set_shader_parameter("blend_t", 1.0)
		map_material.set_shader_parameter("parchment_age", 0.0)
		map_material.set_shader_parameter("vignette_strength", 0.0)

func _load_texture_direct(res_path: String, mipmaps: bool = false) -> Texture2D:
	var img: Image = Image.new()
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	if FileAccess.file_exists(abs_path) and img.load(abs_path) == OK: # not there in an exported game
		if mipmaps:
			img.generate_mipmaps()
		return ImageTexture.create_from_image(img)
	if ResourceLoader.exists(res_path):
		return load(res_path) as Texture2D
	return null

func _load_base_1898_tiles() -> void:
	var hw: float = L3_W * 0.5
	var hh: float = L3_H * 0.5
	var sx: float = WORLD_W / L3_W
	var sy: float = WORLD_H / L3_H
	var tile_defs: Array = [
		["0_0", Vector2(0.0, 0.0)],
		["1_0", Vector2(hw * sx, 0.0)],
		["0_1", Vector2(0.0, hh * sy)],
		["1_1", Vector2(hw * sx, hh * sy)],
	]
	var loaded_any: bool = false
	for td in tile_defs:
		var tag: String = String(td[0])
		var pos: Vector2 = Vector2(td[1])
		var tex: Texture2D = _load_texture_direct("res://assets/maps/base_1898/base_%s.jpg" % tag)
		if tex == null:
			continue
		loaded_any = true
		var sp: Sprite2D = Sprite2D.new()
		sp.name = "Base1898_" + tag
		sp.centered = false
		sp.position = pos
		sp.scale = Vector2(sx, sy)
		sp.texture = tex
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		sp.material = map_material
		add_child(sp)
		_base_sprites.append(sp)

	# Fallback to 1898.jpg if 2x2 tiles are missing
	if not loaded_any:
		var fb_tex: Texture2D = _load_texture_direct("res://assets/maps/1898.jpg")
		if fb_tex != null:
			var sp: Sprite2D = Sprite2D.new()
			sp.centered = false
			sp.scale = Vector2(WORLD_W / float(fb_tex.get_width()), WORLD_H / float(fb_tex.get_height()))
			sp.texture = fb_tex
			sp.material = map_material
			add_child(sp)
			_base_sprites.append(sp)

func _load_groups_manifest() -> void:
	groups.clear()
	var path: String = "res://assets/maps/periods/groups.json"
	var f: FileAccess = FileAccess.open(path, FileAccess.READ)
	if f == null:
		return
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) == TYPE_ARRAY:
		var arr: Array = parsed
		for item in arr:
			if typeof(item) == TYPE_DICTIONARY:
				groups.append(item)

func _setup_period_polygon() -> void:
	_period_poly = Polygon2D.new()
	_period_poly.name = "PeriodMapInnerFrame"
	_period_poly.z_index = 2
	_period_poly.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	_period_poly.material = map_material

	var pts: PackedVector2Array = PackedVector2Array()
	for p in INNER_QUAD_SCAN:
		var v: Vector2 = Vector2(p) * SCAN_TO_WORLD
		pts.append(v)
	_period_poly.polygon = pts
	_period_poly.visible = false
	add_child(_period_poly)

func _setup_vectors() -> void:
	var tex: Texture2D = _load_texture_direct("res://assets/maps/base_map.webp", true)
	var node: Node2D = preload("res://scripts/map_vectors.gd").new()
	var font: Font = preload("res://scripts/game_font.gd").create()
	if tex == null or not node.setup(Rect2(FRAME_X, FRAME_Y, FRAME_W, FRAME_H), _period_poly.polygon, font):
		node.free()
		return
	_vectors = node
	_vectors.z_index = 2
	_vectors.visible = false
	add_child(_vectors)
	_period_poly.texture = tex
	_apply_period_uvs(tex)

func _apply_period_uvs(tex: Texture2D) -> void:
	if tex == null or _period_poly == null:
		return
	var tw: float = float(tex.get_width())
	var th: float = float(tex.get_height())
	var uvs: PackedVector2Array = PackedVector2Array()
	for p in INNER_QUAD_SCAN:
		var v: Vector2 = Vector2(p) * SCAN_TO_WORLD
		var u_norm: float = (v.x - FRAME_X) / FRAME_W
		var v_norm: float = (v.y - FRAME_Y) / FRAME_H
		uvs.append(Vector2(u_norm * tw, v_norm * th))
	_period_poly.uv = uvs

func folder_for_year(year: int) -> String:
	if year < 1800:
		return "1800-1804"
	if year > 1904:
		return "" # Post-1904 uses the real 1898 Debes physical map unless overridden
	var start_y: int = (year / 5) * 5
	return "%d-%d" % [start_y, start_y + 4]

func set_year(year: int) -> void:
	var folder: String = folder_for_year(year)
	if _vectors != null:
		_vectors.set_year(year)
	set_period_folder("" if show_original_1898 else folder)

func set_period_folder(folder: String) -> void:
	if _period_poly == null:
		return
	if folder == "" or show_original_1898:
		current_period_folder = ""
		_period_poly.visible = false
		if _vectors != null:
			_vectors.visible = false
		return
	if folder == current_period_folder and _period_poly.visible:
		return

	if _vectors != null and _vectors.has_period(folder):
		current_period_folder = folder
		_vectors.show_period(folder)
		_vectors.visible = true
		_period_poly.visible = true
		return

	var tex: Texture2D = null
	if _period_cache.has(folder):
		tex = _period_cache[folder] as Texture2D
	else:
		tex = _load_texture_direct("res://assets/maps/periods/%s.webp" % folder)
		if tex != null:
			_period_cache[folder] = tex
			# Keep cache modest (~8 period textures max)
			if _period_cache.size() > 8:
				var oldest: String = String(_period_cache.keys()[0])
				if oldest != folder:
					_period_cache.erase(oldest)

	if tex != null:
		current_period_folder = folder
		_period_poly.texture = tex
		_apply_period_uvs(tex)
		_period_poly.visible = true
	else:
		current_period_folder = ""
		_period_poly.visible = false

func set_show_original_1898(orig: bool, year: int) -> void:
	show_original_1898 = orig
	set_year(year)

## Lightning along the telegraph wires to a place on the map, for as long as the map has any.
func send_telegram(to: Vector2) -> void:
	if _vectors != null:
		_vectors.send_telegram(to)

func set_scheme_params(scheme_a: int, scheme_b: int, blend_t: float) -> void:
	if _vectors != null:
		_vectors.set_scheme_params(scheme_a, scheme_b, blend_t)
	if map_material != null:
		map_material.set_shader_parameter("scheme_a", scheme_a)
		map_material.set_shader_parameter("scheme_b", scheme_b)
		map_material.set_shader_parameter("blend_t", blend_t)
