class_name MapWorld
extends Node2D

## High-performance vector atlas & infrastructure engine backed by a 63-cell
## loose 500x500 spatial grid (VectorMapCanvas + MapGridChunk).
##
## Performance architecture:
##   - Map chunks are drawn ONCE in GPU VRAM and frustum-culled against Camera2D.
##   - Color schemes & era region colors update via GPU .modulate (0 redraws, 0 earcut!).
##   - Static infrastructure (rails, twin tracks, sleepers, roads, power pylons, hubs)
##     is cached in InfraStaticLayer and ONLY redraws when edited, year changes, or
##     crossing discrete zoom bands.
##   - MapWorld._draw() ONLY draws lightweight moving pips, visible cities, and active tool preview!

signal selection_changed(info: Dictionary)
signal economy_changed(stats: Dictionary)
signal status_message(msg: String)
signal history_changed()
signal palette_changed(pal: Dictionary)

enum ToolMode {
	INSPECT,
	PAINT_REGION,
	DRAW_RAIL,
	DRAW_ROAD,
	DRAW_POWER,
	DRAW_SEA,
	PLACE_HUB,
	ERASE,
}

# Inner cached static infrastructure canvas (NEVER redraws every frame!)
class InfraStaticLayer extends Node2D:
	var owner_world: MapWorld
	func _draw() -> void:
		if owner_world != null:
			owner_world._draw_static_infrastructure(self)

# 4x world scale: 1:2,750,000 => ~0.6875 km per world unit
const KM_PER_UNIT: float = 0.6875
const SNAP_RADIUS_SCREEN: float = 16.0
const ERASE_RADIUS_SCREEN: float = 14.0

var galvena_layer: GalvenaKarteLayer
var vector_canvas: VectorMapCanvas
var infra_static_layer: InfraStaticLayer

var current_year: int = 1895
var show_original_1898: bool = false
var tool_mode: ToolMode = ToolMode.INSPECT
var active_faction_paint: String = "latvia"
var active_hub_type: String = "station"
var sandbox_mode: bool = false
var show_regions: bool = true
var show_region_net: bool = true
var show_territory_names: bool = true
var show_cities: bool = true
var show_historical_infra: bool = false
var show_graticule: bool = false
var show_grid_overlay: bool = false
var smooth_curves: bool = true
var overlay_opacity: float = 0.16
var net_opacity: float = 0.36
var lithograph_opacity: float = 1.0
var auto_era_scheme: bool = true
var paint_brush_size: int = 1 # 1=single real region, 2=small cluster, 3=large cluster, 0=whole province

var cam_zoom: float = 0.52
var view_rect: Rect2 = Rect2(0.0, 0.0, 4272.0, 6144.0)

# Color scheme transition state
var _scheme_a: int = 0
var _scheme_b: int = 0
var _scheme_blend: float = 1.0
var _manual_scheme: int = 0
var _anim_time: float = 0.0
var _current_palette: Dictionary = {}
var _chunk_styles_dirty: bool = true
var _infra_dirty: bool = true
var _last_zoom_band: int = -1
var _last_river_lod: int = -1

# Loaded vector cities & eras
var cities: Array[Dictionary] = []
var city_by_id: Dictionary = {}
var region_ids: Array[String] = []
var eras: Array[Dictionary] = []

# Dynamic timeline & player state
var region_overrides: Dictionary = {}
var geo_overrides: Dictionary = {} # int(geo_region_id) -> Array[{year, faction}]
var region_display_colors: Dictionary = {}
var infra_lines: Array[Dictionary] = []
var infra_hubs: Array[Dictionary] = []
var treasury: int = 650

# Drawing / hover / selection state
var draft_points: PackedVector2Array = PackedVector2Array()
var hover_world_pos: Vector2 = Vector2.ZERO
var hover_snap_city: Dictionary = {}
var hover_region_id: String = ""
var hover_city_id: String = ""
var hover_geo_id: int = 0
var hover_label_geo_id: int = 0
var hover_erase_target: Dictionary = {}
var selected_city_id: String = ""
var selected_region_id: String = ""
var selected_geo_id: int = 0
var _visible_label_hits: Array[Dictionary] = [] # [{rid: int, world_rect: Rect2}]
var _painting_stroke: bool = false
var _stroke_pushed_undo: bool = false
var _last_painted_geo_id: int = 0

# Undo / Redo snapshots
var _undo_stack: Array[Dictionary] = []
var _redo_stack: Array[Dictionary] = []
var _next_uid: int = 1
var _default_font: Font

func _ready() -> void:
	_default_font = ThemeDB.fallback_font
	eras = HistoricalData.get_eras()
	_current_palette = HistoricalData.get_vector_palette(0)

	_setup_galvena_karte_layer()
	_setup_vector_canvas()
	_setup_infra_static_layer()
	_load_vector_data()
	_reset_to_historical_defaults()
	_init_region_colors()
	if galvena_layer != null:
		galvena_layer.set_show_original_1898(show_original_1898, current_year)
	_update_window_title()
	_sync_chunks(true)
	_recompute_stats()
	palette_changed.emit(_current_palette)

func _setup_galvena_karte_layer() -> void:
	galvena_layer = GalvenaKarteLayer.new()
	galvena_layer.name = "GalvenaKarteLayer"
	galvena_layer.z_index = -20
	add_child(galvena_layer)

func _update_window_title() -> void:
	var period_txt: String = "1898 Oriģināls"
	if galvena_layer != null and not show_original_1898 and galvena_layer.current_period_folder != "":
		period_txt = galvena_layer.current_period_folder
	DisplayServer.window_set_title("Galvenā Karte — %d (%s)" % [current_year, period_txt])

func _setup_vector_canvas() -> void:
	vector_canvas = VectorMapCanvas.new()
	vector_canvas.name = "VectorMapCanvas"
	vector_canvas.z_index = -15
	add_child(vector_canvas)

func _setup_infra_static_layer() -> void:
	infra_static_layer = InfraStaticLayer.new()
	infra_static_layer.name = "InfraStaticLayer"
	infra_static_layer.owner_world = self
	infra_static_layer.z_index = -2
	add_child(infra_static_layer)

func _load_vector_data() -> void:
	var path: String = "res://assets/maps/west_russland_vectors.json"
	var f: FileAccess = FileAccess.open(path, FileAccess.READ)
	if f == null:
		push_error("Failed to open vector atlas JSON: " + path)
		return
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("Invalid vector atlas JSON.")
		return
	var data: Dictionary = parsed
	vector_canvas.load_vector_bundle(data)

	region_ids.clear()
	for rid in HistoricalData.REGION_META.keys():
		region_ids.append(String(rid))

	cities.clear()
	city_by_id.clear()
	var raw_cities: Array = data.get("cities", [])
	for raw_c in raw_cities:
		var cdict: Dictionary = raw_c
		var pos_arr: Array = cdict.get("pos", [1888.0, 2168.0])
		var raw_names: Dictionary = cdict.get("names", {})
		var parsed_names: Dictionary = {}
		for yk in raw_names.keys():
			parsed_names[int(yk)] = String(raw_names[yk])
		var city: Dictionary = {
			"id": String(cdict.get("id", "")),
			"pos": Vector2(float(pos_arr[0]), float(pos_arr[1])),
			"tier": int(cdict.get("tier", 1)),
			"latvia": bool(cdict.get("latvia", false)),
			"region": String(cdict.get("region", "vidzeme")),
			"pop_1898": int(cdict.get("pop_1898", 5)),
			"names": parsed_names,
		}
		cities.append(city)
		city_by_id[String(city["id"])] = city

func _reset_to_historical_defaults() -> void:
	var hist: Dictionary = HistoricalData.build_historical_infrastructure(city_by_id)
	infra_lines.clear()
	for l in hist["lines"]:
		var copy_l: Dictionary = l.duplicate(true)
		_refresh_line_cache(copy_l)
		infra_lines.append(copy_l)
	infra_hubs.clear()
	for h in hist["hubs"]:
		infra_hubs.append(h.duplicate(true))
	region_overrides.clear()
	geo_overrides.clear()
	draft_points = PackedVector2Array()
	treasury = 650
	if vector_canvas != null and vector_canvas.region_grid != null:
		vector_canvas.region_grid.rebuild_override_texture(geo_overrides, current_year)
	_infra_dirty = true

func _init_region_colors() -> void:
	for rid in region_ids:
		region_display_colors[rid] = get_region_target_color(rid, current_year)

## Called every frame from Main with camera zoom & visible world rect.
func update_viewport(z: float, vrect: Rect2) -> void:
	cam_zoom = maxf(0.10, z)
	view_rect = vrect
	vector_canvas.update_culling(vrect)

	# Discrete zoom bands for static infra pen-width refresh (avoids redrawing every frame!)
	var band: int = 0
	if cam_zoom >= 3.2: band = 4
	elif cam_zoom >= 1.6: band = 3
	elif cam_zoom >= 0.85: band = 2
	elif cam_zoom >= 0.42: band = 1
	if band != _last_zoom_band:
		_last_zoom_band = band
		_infra_dirty = true

	# River & minor graticule LOD visibility threshold check (cheap GPU .visible toggle!)
	var rlod: int = 0
	if cam_zoom >= 0.95: rlod = 2
	elif cam_zoom >= 0.42: rlod = 1
	if rlod != _last_river_lod:
		_last_river_lod = rlod
		_chunk_styles_dirty = true

func get_chunk_stats() -> Vector2i:
	return Vector2i(vector_canvas.visible_chunk_count, vector_canvas.chunks.size())

func _process(delta: float) -> void:
	_anim_time += delta
	var pal_changed: bool = false

	# Smooth color-scheme crossfade (pure GPU modulate — zero earcut!)
	if _scheme_blend < 1.0:
		_scheme_blend = minf(1.0, _scheme_blend + delta * 2.4)
		var pa: Dictionary = HistoricalData.get_vector_palette(_scheme_a)
		var pb: Dictionary = HistoricalData.get_vector_palette(_scheme_b)
		_current_palette = HistoricalData.lerp_palette(pa, pb, _scheme_blend)
		if galvena_layer != null:
			galvena_layer.set_scheme_params(_scheme_a, _scheme_b, _scheme_blend)
		pal_changed = true
		_chunk_styles_dirty = true
		_infra_dirty = true

	# Smooth region color morphing (pure GPU modulate!)
	var t: float = 1.0 - exp(-7.5 * delta)
	var reg_moved: bool = false
	for rid in region_ids:
		var target_col: Color = get_region_target_color(rid, current_year)
		var cur_col: Color = region_display_colors.get(rid, target_col)
		if not cur_col.is_equal_approx(target_col):
			var next_col: Color = cur_col.lerp(target_col, t)
			if absf(next_col.r - target_col.r) < 0.002 and absf(next_col.g - target_col.g) < 0.002 and absf(next_col.b - target_col.b) < 0.002 and absf(next_col.a - target_col.a) < 0.002:
				next_col = target_col
			region_display_colors[rid] = next_col
			reg_moved = true
	if reg_moved:
		_chunk_styles_dirty = true

	if pal_changed:
		palette_changed.emit(_current_palette)
		vector_canvas.palette = _current_palette
		vector_canvas.mark_frame_dirty()

	if _chunk_styles_dirty:
		_sync_chunks(false)
		_chunk_styles_dirty = false

	# Keep GPU real-regions shader uniforms live every frame (1 draw call, zero CPU geometry)
	vector_canvas.hover_geo_id = hover_geo_id if (tool_mode == ToolMode.INSPECT or tool_mode == ToolMode.PAINT_REGION) else 0
	vector_canvas.selected_geo_id = selected_geo_id
	vector_canvas.cam_zoom = cam_zoom
	vector_canvas.sync_region_shader(_anim_time)

	if _infra_dirty:
		infra_static_layer.queue_redraw()
		_infra_dirty = false

	# Lightweight dynamic overlay (only moving pips, visible cities & live draft preview!)
	queue_redraw()

func _sync_chunks(force_all: bool) -> void:
	vector_canvas.palette = _current_palette
	vector_canvas.region_display_colors = region_display_colors
	vector_canvas.show_regions = show_regions
	vector_canvas.show_region_net = show_region_net
	vector_canvas.show_graticule = show_graticule
	vector_canvas.show_grid_overlay = show_grid_overlay
	vector_canvas.overlay_opacity = overlay_opacity
	vector_canvas.net_opacity = net_opacity
	vector_canvas.lithograph_opacity = lithograph_opacity
	vector_canvas.hover_region_id = hover_region_id if (tool_mode == ToolMode.PAINT_REGION or tool_mode == ToolMode.INSPECT) else ""
	vector_canvas.selected_region_id = selected_region_id
	vector_canvas.hover_geo_id = hover_geo_id if (tool_mode == ToolMode.INSPECT or tool_mode == ToolMode.PAINT_REGION) else 0
	vector_canvas.selected_geo_id = selected_geo_id
	vector_canvas.cam_zoom = cam_zoom
	vector_canvas.sync_chunk_styles(force_all)
	vector_canvas.sync_region_shader(_anim_time)

# ---------------------------------------------------------------------------
# Public API for Main HUD & Simulation
# ---------------------------------------------------------------------------

func set_year(new_year: int) -> void:
	var clamped: int = clampi(new_year, HistoricalData.MIN_YEAR, HistoricalData.MAX_YEAR)
	if clamped == current_year:
		return
	current_year = clamped
	if auto_era_scheme:
		var era: Dictionary = HistoricalData.get_era_for_year(current_year)
		transition_to_scheme(int(era["scheme"]))
	if galvena_layer != null:
		galvena_layer.set_year(current_year)
	_update_window_title()
	if vector_canvas != null and vector_canvas.region_grid != null:
		vector_canvas.region_grid.rebuild_override_texture(geo_overrides, current_year)
	_chunk_styles_dirty = true
	_infra_dirty = true
	_recompute_stats()
	_emit_current_selection()

func advance_simulation_year() -> void:
	var stats: Dictionary = compute_stats()
	if not sandbox_mode:
		treasury += int(stats["annual_income"])
	set_year(current_year + 1)

func set_manual_scheme(scheme_id: int) -> void:
	_manual_scheme = clampi(scheme_id, 0, HistoricalData.COLOR_SCHEMES.size() - 1)
	transition_to_scheme(_manual_scheme)

func set_auto_era_scheme(enabled: bool) -> void:
	auto_era_scheme = enabled
	if enabled:
		var era: Dictionary = HistoricalData.get_era_for_year(current_year)
		transition_to_scheme(int(era["scheme"]))
	else:
		transition_to_scheme(_manual_scheme)

func transition_to_scheme(target_scheme: int) -> void:
	if target_scheme == _scheme_b and _scheme_blend >= 0.99:
		return
	_scheme_a = _scheme_b
	_scheme_b = target_scheme
	_scheme_blend = 0.0
	if galvena_layer != null:
		galvena_layer.set_scheme_params(_scheme_a, _scheme_b, 0.0)
	_chunk_styles_dirty = true

func set_show_original_1898(orig: bool) -> void:
	show_original_1898 = orig
	if galvena_layer != null:
		galvena_layer.set_show_original_1898(show_original_1898, current_year)
	_update_window_title()

func toggle_original_1898() -> void:
	set_show_original_1898(not show_original_1898)

func set_overlay_opacity(val: float) -> void:
	overlay_opacity = clampf(val, 0.0, 1.0)
	_chunk_styles_dirty = true

func set_lithograph_opacity(val: float) -> void:
	lithograph_opacity = clampf(val, 0.0, 1.0)
	_chunk_styles_dirty = true
	vector_canvas.lithograph_opacity = lithograph_opacity
	vector_canvas.mark_frame_dirty()

func set_show_regions(on: bool) -> void:
	show_regions = on
	_chunk_styles_dirty = true

func set_show_region_net(on: bool) -> void:
	show_region_net = on
	_chunk_styles_dirty = true

func set_net_opacity(val: float) -> void:
	net_opacity = clampf(val, 0.0, 1.0)
	_chunk_styles_dirty = true

func set_paint_brush_size(sz: int) -> void:
	paint_brush_size = sz

func set_show_graticule(on: bool) -> void:
	show_graticule = on
	_chunk_styles_dirty = true

func set_show_grid_overlay(on: bool) -> void:
	show_grid_overlay = on
	vector_canvas.show_grid_overlay = on
	vector_canvas.mark_frame_dirty()

func set_show_historical_infra(on: bool) -> void:
	show_historical_infra = on
	_infra_dirty = true
	_recompute_stats()

func set_smooth_curves(on: bool) -> void:
	smooth_curves = on
	for l in infra_lines:
		_refresh_line_cache(l)
	_infra_dirty = true

func set_tool_mode(mode: ToolMode) -> void:
	if draft_points.size() >= 2:
		commit_draft_line()
	else:
		draft_points = PackedVector2Array()
	tool_mode = mode
	hover_erase_target = {}
	_chunk_styles_dirty = true
	_infra_dirty = true

func cancel_draft() -> void:
	if draft_points.size() > 0:
		draft_points = PackedVector2Array()
		status_message.emit("Cancelled line drawing.")

func is_drawing_tool() -> bool:
	return tool_mode in [ToolMode.DRAW_RAIL, ToolMode.DRAW_ROAD, ToolMode.DRAW_POWER, ToolMode.DRAW_SEA]

func get_active_infra_key() -> String:
	match tool_mode:
		ToolMode.DRAW_RAIL: return "rail"
		ToolMode.DRAW_ROAD: return "road"
		ToolMode.DRAW_POWER: return "power"
		ToolMode.DRAW_SEA: return "sea"
		_: return "rail"

func _world_snap_radius() -> float:
	return clampf(SNAP_RADIUS_SCREEN / cam_zoom, 10.0, 68.0)

func _world_erase_radius() -> float:
	return clampf(ERASE_RADIUS_SCREEN / cam_zoom, 8.0, 56.0)

func _infra_pen_scale() -> float:
	# Clean scale for 4x world: refined at close zoom, legible when zoomed out!
	return 4.0 / pow(maxf(0.15, cam_zoom * 4.0), 0.72)

# ---------------------------------------------------------------------------
# Mouse & Keyboard Interaction
# ---------------------------------------------------------------------------

func handle_world_motion(world_pos: Vector2) -> void:
	hover_world_pos = world_pos
	hover_snap_city = _find_nearest_city(world_pos, _world_snap_radius())
	hover_city_id = String(hover_snap_city["id"]) if not hover_snap_city.is_empty() else ""

	# Check clickable territory names first, then O(1) polygon pixel lookup!
	hover_label_geo_id = _hit_test_territory_label(world_pos)
	hover_geo_id = hover_label_geo_id if hover_label_geo_id > 0 else vector_canvas.hit_test_geo_region(world_pos)
	var prev_reg: String = hover_region_id
	if hover_geo_id > 0 and vector_canvas != null and vector_canvas.region_grid != null:
		hover_region_id = vector_canvas.region_grid.get_region_province_id(hover_geo_id)
	else:
		hover_region_id = vector_canvas.hit_test_region(world_pos)
	if hover_region_id != prev_reg and (tool_mode == ToolMode.PAINT_REGION or tool_mode == ToolMode.INSPECT):
		_chunk_styles_dirty = true

	# Tactile pointing-hand cursor over clickable territory names or cities in Inspect mode
	if tool_mode == ToolMode.INSPECT and (hover_label_geo_id > 0 or hover_city_id != ""):
		Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND)
	else:
		Input.set_default_cursor_shape(Input.CURSOR_ARROW)

	if _painting_stroke and tool_mode == ToolMode.PAINT_REGION and paint_brush_size > 0:
		if hover_geo_id > 0 and hover_geo_id != _last_painted_geo_id:
			_paint_region_at(world_pos, true)

	if tool_mode == ToolMode.ERASE:
		var prev_et: Dictionary = hover_erase_target
		hover_erase_target = _find_erase_target(world_pos)
		if hover_erase_target != prev_et:
			_infra_dirty = true
	else:
		hover_erase_target = {}

func _hit_test_territory_label(world_pos: Vector2) -> int:
	if not show_territory_names or _visible_label_hits.is_empty():
		return 0
	# Iterate reverse so topmost (selected/hovered) labels win first
	for i in range(_visible_label_hits.size() - 1, -1, -1):
		var item: Dictionary = _visible_label_hits[i]
		var wr: Rect2 = Rect2(item["world_rect"])
		if wr.has_point(world_pos):
			return int(item["rid"])
	return 0

func begin_paint_stroke(world_pos: Vector2) -> void:
	_painting_stroke = true
	_stroke_pushed_undo = false
	_last_painted_geo_id = 0
	_paint_region_at(world_pos, true)

func end_paint_stroke() -> void:
	if _painting_stroke and _stroke_pushed_undo:
		history_changed.emit()
	_painting_stroke = false
	_stroke_pushed_undo = false
	_last_painted_geo_id = 0

func handle_world_click(world_pos: Vector2, button: int, double_click: bool = false, shift_held: bool = false) -> void:
	hover_world_pos = world_pos
	if not HistoricalData.MAP_INNER_RECT.grow(60.0).has_point(world_pos):
		return

	if button == MOUSE_BUTTON_RIGHT:
		if is_drawing_tool() and draft_points.size() >= 2:
			commit_draft_line()
		elif draft_points.size() > 0:
			cancel_draft()
		return

	if button != MOUSE_BUTTON_LEFT:
		return

	match tool_mode:
		ToolMode.INSPECT:
			_inspect_at(world_pos, shift_held)
		ToolMode.PAINT_REGION:
			_paint_region_at(world_pos, false)
		ToolMode.DRAW_RAIL, ToolMode.DRAW_ROAD, ToolMode.DRAW_POWER, ToolMode.DRAW_SEA:
			var pt: Vector2 = _snap_point(world_pos)
			var min_step: float = clampf(14.0 / cam_zoom, 2.0, 16.0)
			if draft_points.size() > 0 and draft_points[draft_points.size() - 1].distance_to(pt) < min_step:
				if draft_points.size() >= 2:
					commit_draft_line()
				return
			draft_points.append(pt)
			if double_click and draft_points.size() >= 2:
				commit_draft_line()
			else:
				var infra_cfg: Dictionary = HistoricalData.INFRA_TYPES[get_active_infra_key()]
				status_message.emit("Drawing %s (%d pts) — Right-click or Enter to finish, Esc to cancel" % [String(infra_cfg["name"]), draft_points.size()])
		ToolMode.PLACE_HUB:
			_place_hub_at(world_pos)
		ToolMode.ERASE:
			_erase_at(world_pos)

func commit_draft_line() -> void:
	if draft_points.size() < 2:
		draft_points = PackedVector2Array()
		return

	var key: String = get_active_infra_key()
	var cfg: Dictionary = HistoricalData.INFRA_TYPES[key]
	var smooth: PackedVector2Array = _build_display_curve(draft_points)
	var length_units: float = _polyline_length(smooth)
	var cost: int = maxi(15, int(round((length_units / 400.0) * float(cfg["cost_per_100px"]))))

	if not sandbox_mode and treasury < cost:
		status_message.emit("Not enough treasury! Need %d ¤ (have %d ¤). Enable Sandbox or advance years." % [cost, treasury])
		draft_points = PackedVector2Array()
		return

	_push_undo()
	if not sandbox_mode:
		treasury -= cost

	var snap_r: float = maxf(36.0, _world_snap_radius())
	var start_city: Dictionary = _find_nearest_city(draft_points[0], snap_r)
	var end_city: Dictionary = _find_nearest_city(draft_points[draft_points.size() - 1], snap_r)
	var line_name: String = String(cfg["name"])
	if not start_city.is_empty() and not end_city.is_empty() and String(start_city["id"]) != String(end_city["id"]):
		line_name = "%s–%s %s" % [
			HistoricalData.get_city_name(start_city, current_year),
			HistoricalData.get_city_name(end_city, current_year),
			String(cfg["name"]),
		]

	var new_line: Dictionary = {
		"id": "usr_line_%d" % _next_uid,
		"type": key,
		"name": line_name,
		"built_year": current_year,
		"removed_year": 9999,
		"points": draft_points.duplicate(),
		"historical": false,
	}
	_refresh_line_cache(new_line)
	infra_lines.append(new_line)
	_next_uid += 1
	draft_points = PackedVector2Array()
	_infra_dirty = true
	_recompute_stats()
	var km: int = int(round(length_units * KM_PER_UNIT))
	status_message.emit("Built %s (%d km) in %d for %d ¤." % [line_name, km, current_year, 0 if sandbox_mode else cost])
	history_changed.emit()

func _inspect_at(world_pos: Vector2, shift_held: bool = false) -> void:
	# 1. Check direct click on a clickable territory name first!
	var clicked_label_geo: int = _hit_test_territory_label(world_pos)
	# Tighter city-dot radius so clicking a nearby parish name selects that parish cleanly
	var city_pick_r: float = clampf(9.5 / cam_zoom, 4.0, 26.0)
	var c: Dictionary = _find_nearest_city(world_pos, city_pick_r) if clicked_label_geo <= 0 else {}
	var clicked_geo: int = clicked_label_geo if clicked_label_geo > 0 else vector_canvas.hit_test_geo_region(world_pos)

	if not c.is_empty():
		selected_city_id = String(c["id"])
		var city_geo: int = vector_canvas.hit_test_geo_region(Vector2(c["pos"]))
		if not shift_held or selected_geo_id <= 0:
			selected_geo_id = city_geo
		selected_region_id = String(c["region"])
	elif clicked_geo > 0:
		selected_geo_id = clicked_geo
		selected_region_id = vector_canvas.region_grid.get_region_province_id(clicked_geo)
		if not shift_held:
			# If a city sits directly inside this exact real geographic region, select it too; else select only the region!
			var inside_cid: String = ""
			for city_item in cities:
				var c_geo: int = vector_canvas.hit_test_geo_region(Vector2(city_item["pos"]))
				if c_geo == clicked_geo:
					inside_cid = String(city_item["id"])
					break
			selected_city_id = inside_cid
	else:
		selected_city_id = ""
		selected_geo_id = 0
		selected_region_id = ""

	_chunk_styles_dirty = true
	_emit_current_selection()

func select_city_by_id(cid: String, also_select_geo: bool = true) -> void:
	if not city_by_id.has(cid):
		return
	var c: Dictionary = city_by_id[cid]
	selected_city_id = cid
	selected_region_id = String(c["region"])
	if also_select_geo and vector_canvas != null:
		selected_geo_id = vector_canvas.hit_test_geo_region(Vector2(c["pos"]))
	_chunk_styles_dirty = true
	_emit_current_selection()

func clear_selection() -> void:
	selected_city_id = ""
	selected_geo_id = 0
	selected_region_id = ""
	_chunk_styles_dirty = true
	_emit_current_selection()

func paint_selected_geo_region() -> void:
	if selected_geo_id <= 0 or vector_canvas == null or vector_canvas.region_grid == null:
		return
	var center: Vector2 = vector_canvas.region_grid.get_region_center(selected_geo_id)
	var prev_brush: int = paint_brush_size
	paint_brush_size = 1
	_paint_region_at(center, false)
	paint_brush_size = prev_brush

func _emit_current_selection() -> void:
	var has_city: bool = (selected_city_id != "" and city_by_id.has(selected_city_id))
	var has_geo: bool = (selected_geo_id > 0 and vector_canvas != null and vector_canvas.region_grid != null and not vector_canvas.region_grid.get_region_info(selected_geo_id).is_empty())

	var info: Dictionary = {"kind": "none"}
	if has_city and has_geo:
		info["kind"] = "both"
	elif has_city:
		info["kind"] = "city"
	elif has_geo:
		info["kind"] = "geo"

	if has_city:
		var c: Dictionary = city_by_id[selected_city_id]
		var reg_id: String = String(c["region"])
		var c_geo: int = vector_canvas.hit_test_geo_region(Vector2(c["pos"]))
		var fac: String = get_geo_faction(c_geo, current_year) if c_geo > 0 else get_region_faction(reg_id, current_year)
		var conns: int = _count_city_connections(Vector2(c["pos"]))
		var pop: int = _estimate_city_pop(c, current_year, conns)
		var fac_info: Dictionary = HistoricalData.FACTION_PALETTE.get(fac, HistoricalData.FACTION_PALETTE["neutral"])
		info["city"] = {
			"id": selected_city_id,
			"name": HistoricalData.get_city_name(c, current_year),
			"province": _get_region_name(reg_id),
			"sovereignty": String(fac_info["name"]),
			"population_k": pop,
			"connections": conns,
			"latvia": bool(c["latvia"]),
			"pos": Vector2(c["pos"]),
		}

	if has_geo:
		var rg: RegionGridLayer = vector_canvas.region_grid
		var rmeta: Dictionary = rg.get_region_info(selected_geo_id)
		var prov_id: String = String(rmeta["province_id"])
		var fac_g: String = get_geo_faction(selected_geo_id, current_year)
		var fac_ginfo: Dictionary = HistoricalData.FACTION_PALETTE.get(fac_g, HistoricalData.FACTION_PALETTE["neutral"])
		var center: Vector2 = Vector2(rmeta["center"])
		var nearest: Dictionary = _find_nearest_city_any(center)
		var near_id: String = String(nearest["id"]) if not nearest.is_empty() else ""
		var near_name: String = HistoricalData.get_city_name(nearest, current_year) if not nearest.is_empty() else "—"
		var near_km: int = int(round(center.distance_to(Vector2(nearest["pos"])) * KM_PER_UNIT)) if not nearest.is_empty() else 0
		info["geo"] = {
			"id": selected_geo_id,
			"name": String(rmeta["name"]),
			"kind": String(rmeta["kind"]),
			"province_id": prov_id,
			"province_name": _get_region_name(prov_id),
			"latvia": bool(rmeta["latvia"]),
			"coastal": bool(rmeta["coastal"]),
			"sovereignty": String(fac_ginfo["name"]),
			"faction_id": fac_g,
			"is_overridden": geo_overrides.has(selected_geo_id),
			"nearest_city_id": near_id,
			"nearest_city_name": near_name,
			"nearest_city_km": near_km,
			"area_km2": int(rmeta["area_km2"]),
			"center": center,
			"bbox": Rect2(rmeta["bbox"]),
		}
	selection_changed.emit(info)

func _paint_region_at(world_pos: Vector2, is_stroke: bool = false) -> void:
	var label_geo: int = _hit_test_territory_label(world_pos) if not is_stroke else 0
	var geo_id: int = label_geo if label_geo > 0 else vector_canvas.hit_test_geo_region(world_pos)
	if geo_id <= 0:
		if not is_stroke:
			status_message.emit("Click inside any real geographic region to paint its political control from %d onward." % current_year)
		return

	var rg: RegionGridLayer = vector_canvas.region_grid
	var fac_info: Dictionary = HistoricalData.FACTION_PALETTE[active_faction_paint]

	# Mode 0: Paint entire historical province
	if paint_brush_size == 0:
		var rid: String = rg.get_region_province_id(geo_id)
		if rid == "":
			return
		if not is_stroke or not _stroke_pushed_undo:
			_push_undo()
			_stroke_pushed_undo = true
		if not region_overrides.has(rid):
			region_overrides[rid] = []
		var arr: Array = region_overrides[rid]
		var updated: bool = false
		for i in range(arr.size()):
			var entry: Dictionary = arr[i]
			if int(entry["year"]) == current_year:
				entry["faction"] = active_faction_paint
				updated = true
				break
		if not updated:
			arr.append({"year": current_year, "faction": active_faction_paint})
			arr.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a["year"]) < int(b["year"]))
		selected_geo_id = geo_id
		selected_region_id = rid
		_chunk_styles_dirty = true
		_emit_current_selection()
		status_message.emit("Painted province %s as %s from %d onward." % [_get_region_name(rid), String(fac_info["name"]), current_year])
		if not is_stroke:
			history_changed.emit()
		return

	# Mode 1 = Single real region, Mode 2 = Small Cluster (r=38), Mode 3 = Large Cluster (r=82)
	_last_painted_geo_id = geo_id
	var targets: Array[int] = []
	if paint_brush_size == 1:
		targets.append(geo_id)
	else:
		var radius_w: float = 38.0 if paint_brush_size == 2 else 82.0
		targets = rg.find_regions_in_radius(world_pos, radius_w)

	var painted_count: int = 0
	for tid in targets:
		if not is_stroke or not _stroke_pushed_undo:
			_push_undo()
			_stroke_pushed_undo = true
		if not geo_overrides.has(tid):
			geo_overrides[tid] = []
		var carr: Array = geo_overrides[tid]
		var found: bool = false
		for i in range(carr.size()):
			var centry: Dictionary = carr[i]
			if int(centry["year"]) == current_year:
				centry["faction"] = active_faction_paint
				found = true
				break
		if not found:
			carr.append({"year": current_year, "faction": active_faction_paint})
			carr.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a["year"]) < int(b["year"]))
		rg.set_region_override_pixel(tid, active_faction_paint)
		painted_count += 1

	if painted_count > 0:
		selected_geo_id = geo_id
		selected_region_id = rg.get_region_province_id(geo_id)
		_emit_current_selection()
		var rinfo: Dictionary = rg.get_region_info(geo_id)
		var rname: String = String(rinfo.get("name", "Region"))
		if painted_count == 1:
			status_message.emit("Painted %s as %s from %d onward." % [rname, String(fac_info["name"]), current_year])
		else:
			status_message.emit("Painted %d regions around %s as %s from %d onward." % [painted_count, rname, String(fac_info["name"]), current_year])
		if not is_stroke:
			history_changed.emit()

func _place_hub_at(world_pos: Vector2) -> void:
	var cfg: Dictionary = HistoricalData.HUB_TYPES[active_hub_type]
	var cost: int = int(cfg["cost"])
	if not sandbox_mode and treasury < cost:
		status_message.emit("Not enough treasury for %s! Need %d ¤ (have %d ¤)." % [String(cfg["name"]), cost, treasury])
		return
	_push_undo()
	if not sandbox_mode:
		treasury -= cost
	var pt: Vector2 = _snap_point(world_pos)
	var near_city: Dictionary = _find_nearest_city(pt, maxf(36.0, _world_snap_radius()))
	var hub_name: String = String(cfg["name"])
	if not near_city.is_empty():
		hub_name = "%s %s" % [HistoricalData.get_city_name(near_city, current_year), String(cfg["name"])]
	infra_hubs.append({
		"id": "usr_hub_%d" % _next_uid,
		"type": active_hub_type,
		"name": hub_name,
		"pos": pt,
		"built_year": current_year,
		"removed_year": 9999,
		"historical": false,
	})
	_next_uid += 1
	_infra_dirty = true
	_recompute_stats()
	status_message.emit("Built %s in %d (%d ¤)." % [hub_name, current_year, 0 if sandbox_mode else cost])
	history_changed.emit()

func _erase_at(world_pos: Vector2) -> void:
	var target: Dictionary = _find_erase_target(world_pos)
	if target.is_empty():
		status_message.emit("No active infrastructure near cursor to remove.")
		return
	_push_undo()
	var kind: String = String(target["kind"])
	var idx: int = int(target["index"])
	if kind == "hub":
		var h: Dictionary = infra_hubs[idx]
		if int(h["built_year"]) == current_year and not bool(h.get("historical", false)):
			infra_hubs.remove_at(idx)
		else:
			h["removed_year"] = current_year
		status_message.emit("Decommissioned %s from %d onward." % [String(h["name"]), current_year])
	elif kind == "line":
		var l: Dictionary = infra_lines[idx]
		if int(l["built_year"]) == current_year and not bool(l.get("historical", false)):
			infra_lines.remove_at(idx)
		else:
			l["removed_year"] = current_year
		status_message.emit("Decommissioned %s from %d onward." % [String(l["name"]), current_year])
	hover_erase_target = {}
	_infra_dirty = true
	_recompute_stats()
	history_changed.emit()

# ---------------------------------------------------------------------------
# Undo / Redo / Save / Load / Reset
# ---------------------------------------------------------------------------

func _make_snapshot() -> Dictionary:
	return {
		"treasury": treasury,
		"next_uid": _next_uid,
		"region_overrides": region_overrides.duplicate(true),
		"geo_overrides": _serialize_geo_overrides(geo_overrides),
		"infra_lines": _serialize_lines(infra_lines),
		"infra_hubs": _serialize_hubs(infra_hubs),
	}

func _restore_snapshot(snap: Dictionary) -> void:
	treasury = int(snap.get("treasury", 650))
	_next_uid = int(snap.get("next_uid", 1))
	var ro: Dictionary = snap.get("region_overrides", {})
	region_overrides = ro.duplicate(true)
	var go_raw: Variant = snap.get("geo_overrides", {})
	geo_overrides = _deserialize_geo_overrides(go_raw)
	infra_lines = _deserialize_lines(snap.get("infra_lines", []))
	infra_hubs = _deserialize_hubs(snap.get("infra_hubs", []))
	draft_points = PackedVector2Array()
	if vector_canvas != null and vector_canvas.region_grid != null:
		vector_canvas.region_grid.rebuild_override_texture(geo_overrides, current_year)
	_chunk_styles_dirty = true
	_infra_dirty = true
	_recompute_stats()
	_emit_current_selection()

func _serialize_geo_overrides(src: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for k in src.keys():
		var rid_i: int = int(k)
		var arr: Array = src[k]
		out[str(rid_i)] = arr.duplicate(true)
	return out

func _deserialize_geo_overrides(raw: Variant) -> Dictionary:
	var out: Dictionary = {}
	if typeof(raw) != TYPE_DICTIONARY:
		return out
	var d: Dictionary = raw
	for ks in d.keys():
		var rid_i: int = int(String(ks))
		if rid_i > 0:
			var arr: Array = d[ks]
			out[rid_i] = arr.duplicate(true)
	return out

func _push_undo() -> void:
	_undo_stack.append(_make_snapshot())
	if _undo_stack.size() > 40:
		_undo_stack.pop_front()
	_redo_stack.clear()

func can_undo() -> bool:
	return not _undo_stack.is_empty()

func can_redo() -> bool:
	return not _redo_stack.is_empty()

func undo() -> void:
	if _undo_stack.is_empty():
		return
	_redo_stack.append(_make_snapshot())
	_restore_snapshot(_undo_stack.pop_back())
	status_message.emit("Undid last action.")
	history_changed.emit()

func redo() -> void:
	if _redo_stack.is_empty():
		return
	_undo_stack.append(_make_snapshot())
	_restore_snapshot(_redo_stack.pop_back())
	status_message.emit("Redid action.")
	history_changed.emit()

func reset_scenario() -> void:
	_push_undo()
	_reset_to_historical_defaults()
	if galvena_layer != null:
		galvena_layer.set_show_original_1898(show_original_1898, current_year)
	_update_window_title()
	_chunk_styles_dirty = true
	_infra_dirty = true
	_recompute_stats()
	_emit_current_selection()
	status_message.emit("Reset map to authentic 1800–2026 historical timeline.")
	history_changed.emit()

func save_to_disk(path: String = "user://ebstats_map_save.json") -> bool:
	var payload: Dictionary = _make_snapshot()
	payload["world_scale"] = HistoricalData.WORLD_SCALE
	payload["current_year"] = current_year
	payload["auto_era_scheme"] = auto_era_scheme
	payload["manual_scheme"] = _manual_scheme
	payload["overlay_opacity"] = overlay_opacity
	payload["show_region_net"] = show_region_net
	payload["net_opacity"] = net_opacity
	payload["lithograph_opacity"] = lithograph_opacity
	payload["sandbox_mode"] = sandbox_mode
	payload["smooth_curves"] = smooth_curves
	var f: FileAccess = FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		status_message.emit("Failed to open save file.")
		return false
	f.store_string(JSON.stringify(payload, "  "))
	f.close()
	status_message.emit("Saved timeline & infrastructure to %s" % path)
	return true

func load_from_disk(path: String = "user://ebstats_map_save.json") -> Dictionary:
	if not FileAccess.file_exists(path):
		status_message.emit("No saved map found yet (%s)." % path)
		return {}
	var f: FileAccess = FileAccess.open(path, FileAccess.READ)
	if f == null:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		status_message.emit("Save file was corrupted.")
		return {}
	var data: Dictionary = parsed
	var saved_scale: float = float(data.get("world_scale", 1.0))
	var scale_fix: float = HistoricalData.WORLD_SCALE / maxf(0.1, saved_scale)
	_push_undo()
	_restore_snapshot(data)
	if not is_equal_approx(scale_fix, 1.0):
		for l in infra_lines:
			var pts: PackedVector2Array = l["points"]
			for i in range(pts.size()):
				pts[i] *= scale_fix
			l["points"] = pts
			_refresh_line_cache(l)
		for h in infra_hubs:
			h["pos"] = Vector2(h["pos"]) * scale_fix
	if data.has("current_year"):
		current_year = clampi(int(data["current_year"]), HistoricalData.MIN_YEAR, HistoricalData.MAX_YEAR)
	if data.has("overlay_opacity"):
		overlay_opacity = float(data["overlay_opacity"])
	if data.has("show_region_net"):
		show_region_net = bool(data["show_region_net"])
	if data.has("net_opacity"):
		net_opacity = float(data["net_opacity"])
	if data.has("lithograph_opacity"):
		set_lithograph_opacity(float(data["lithograph_opacity"]))
	if data.has("sandbox_mode"):
		sandbox_mode = bool(data["sandbox_mode"])
	if data.has("smooth_curves"):
		set_smooth_curves(bool(data["smooth_curves"]))
	if data.has("manual_scheme"):
		_manual_scheme = int(data["manual_scheme"])
	if data.has("auto_era_scheme"):
		set_auto_era_scheme(bool(data["auto_era_scheme"]))
	if galvena_layer != null:
		galvena_layer.set_show_original_1898(show_original_1898, current_year)
	_update_window_title()
	_chunk_styles_dirty = true
	_infra_dirty = true
	_recompute_stats()
	status_message.emit("Loaded saved map state (Year %d)." % current_year)
	history_changed.emit()
	return data

func _serialize_lines(arr: Array[Dictionary]) -> Array:
	var out: Array = []
	for l in arr:
		var pts: Array = []
		var raw_pts: PackedVector2Array = l["points"]
		for p in raw_pts:
			pts.append([p.x, p.y])
		out.append({
			"id": String(l["id"]),
			"type": String(l["type"]),
			"name": String(l["name"]),
			"built_year": int(l["built_year"]),
			"removed_year": int(l["removed_year"]),
			"historical": bool(l.get("historical", false)),
			"points": pts,
		})
	return out

func _deserialize_lines(arr: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for raw in arr:
		var rdict: Dictionary = raw
		var pva: PackedVector2Array = PackedVector2Array()
		var raw_pts: Array = rdict.get("points", [])
		for pair in raw_pts:
			pva.append(Vector2(float(pair[0]), float(pair[1])))
		var line_d: Dictionary = {
			"id": String(rdict.get("id", "line")),
			"type": String(rdict.get("type", "rail")),
			"name": String(rdict.get("name", "Line")),
			"built_year": int(rdict.get("built_year", 1898)),
			"removed_year": int(rdict.get("removed_year", 9999)),
			"historical": bool(rdict.get("historical", false)),
			"points": pva,
		}
		_refresh_line_cache(line_d)
		out.append(line_d)
	return out

func _serialize_hubs(arr: Array[Dictionary]) -> Array:
	var out: Array = []
	for h in arr:
		var p: Vector2 = Vector2(h["pos"])
		out.append({
			"id": String(h["id"]),
			"type": String(h["type"]),
			"name": String(h["name"]),
			"built_year": int(h["built_year"]),
			"removed_year": int(h["removed_year"]),
			"historical": bool(h.get("historical", false)),
			"pos": [p.x, p.y],
		})
	return out

func _deserialize_hubs(arr: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for raw in arr:
		var rdict: Dictionary = raw
		var pair: Array = rdict.get("pos", [1888.0, 2168.0])
		out.append({
			"id": String(rdict.get("id", "hub")),
			"type": String(rdict.get("type", "station")),
			"name": String(rdict.get("name", "Hub")),
			"built_year": int(rdict.get("built_year", 1898)),
			"removed_year": int(rdict.get("removed_year", 9999)),
			"historical": bool(rdict.get("historical", false)),
			"pos": Vector2(float(pair[0]), float(pair[1])),
		})
	return out

# ---------------------------------------------------------------------------
# Region Sovereignty, Economy & Simulation Calculations
# ---------------------------------------------------------------------------

func get_region_faction(region_id: String, year: int) -> String:
	var era: Dictionary = HistoricalData.get_era_for_year(year)
	var era_regs: Dictionary = era["regions"]
	var base_fac: String = String(era_regs.get(region_id, "neutral"))
	if region_overrides.has(region_id):
		var best_year: int = -9999
		var arr: Array = region_overrides[region_id]
		for entry in arr:
			var ey: int = int(entry["year"])
			if ey <= year and ey >= best_year:
				best_year = ey
				base_fac = String(entry["faction"])
	return base_fac

func get_geo_faction(geo_id: int, year: int) -> String:
	if geo_overrides.has(geo_id):
		var best_year: int = -9999
		var found_fac: String = ""
		var arr: Array = geo_overrides[geo_id]
		for entry in arr:
			var ey: int = int(entry["year"])
			if ey <= year and ey >= best_year:
				best_year = ey
				found_fac = String(entry["faction"])
		if found_fac != "":
			return found_fac
	if vector_canvas != null and vector_canvas.region_grid != null:
		var pid: String = vector_canvas.region_grid.get_region_province_id(geo_id)
		if pid != "":
			return get_region_faction(pid, year)
	return "neutral"

func get_region_target_color(region_id: String, year: int) -> Color:
	var fac: String = get_region_faction(region_id, year)
	var info: Dictionary = HistoricalData.FACTION_PALETTE.get(fac, HistoricalData.FACTION_PALETTE["neutral"])
	return Color(info["color"])

func _is_item_active(item: Dictionary) -> bool:
	if bool(item.get("historical", false)) and not show_historical_infra:
		return false
	return int(item["built_year"]) <= current_year and current_year < int(item["removed_year"])

func compute_stats() -> Dictionary:
	var active_lines: int = 0
	var active_hubs: int = 0
	var total_km: float = 0.0
	var annual_income: int = 35
	var dev_index: int = 12

	for l in infra_lines:
		if not _is_item_active(l):
			continue
		active_lines += 1
		var px: float = float(l.get("smooth_len", 0.0))
		total_km += px * KM_PER_UNIT
		var cfg: Dictionary = HistoricalData.INFRA_TYPES[String(l["type"])]
		var bonus: int = int(cfg["income_bonus"])
		var pts: PackedVector2Array = l["points"]
		var c1: Dictionary = _find_nearest_city(pts[0], 56.0)
		var c2: Dictionary = _find_nearest_city(pts[pts.size() - 1], 56.0)
		if not c1.is_empty() and not c2.is_empty() and String(c1["id"]) != String(c2["id"]):
			bonus = int(round(bonus * 1.6))
			dev_index += 5
		annual_income += bonus
		dev_index += 3

	for h in infra_hubs:
		if not _is_item_active(h):
			continue
		active_hubs += 1
		var hcfg: Dictionary = HistoricalData.HUB_TYPES[String(h["type"])]
		annual_income += int(hcfg["income"])
		dev_index += 6

	return {
		"year": current_year,
		"treasury": treasury,
		"annual_income": annual_income,
		"active_lines": active_lines,
		"active_hubs": active_hubs,
		"total_km": int(round(total_km)),
		"development": mini(100, dev_index),
	}

func _recompute_stats() -> void:
	economy_changed.emit(compute_stats())

func _count_city_connections(city_pos: Vector2) -> int:
	var cnt: int = 0
	for l in infra_lines:
		if not _is_item_active(l):
			continue
		var pts: PackedVector2Array = l["points"]
		for p in pts:
			if p.distance_to(city_pos) <= 48.0:
				cnt += 1
				break
	for h in infra_hubs:
		if _is_item_active(h) and Vector2(h["pos"]).distance_to(city_pos) <= 56.0:
			cnt += 1
	return cnt

func _estimate_city_pop(city: Dictionary, year: int, connections: int) -> int:
	var base: float = float(city["pop_1898"])
	var years_elapsed: float = float(year - 1898)
	var era_mult: float = 1.0 + years_elapsed * 0.009
	if year >= 1915 and year <= 1922:
		era_mult *= 0.72
	elif year >= 1941 and year <= 1948:
		era_mult *= 0.78
	var infra_mult: float = 1.0 + float(connections) * 0.11
	return maxi(1, int(round(base * era_mult * infra_mult)))

# ---------------------------------------------------------------------------
# Centripetal Catmull-Rom Splines & Bounding-Box Caching
# ---------------------------------------------------------------------------

func _refresh_line_cache(line_d: Dictionary) -> void:
	var raw: PackedVector2Array = line_d["points"]
	var smooth: PackedVector2Array = _build_display_curve(raw)
	line_d["smooth_pts"] = smooth
	line_d["smooth_len"] = _polyline_length(smooth)
	line_d["bbox"] = _polyline_bbox(smooth)

func _build_display_curve(pts: PackedVector2Array) -> PackedVector2Array:
	if not smooth_curves or pts.size() < 3:
		return pts
	return _catmull_rom_centripetal(pts, 8)

func _catmull_rom_centripetal(pts: PackedVector2Array, subdivisions: int) -> PackedVector2Array:
	var n: int = pts.size()
	if n < 3:
		return pts
	var out: PackedVector2Array = PackedVector2Array()
	for i in range(n - 1):
		var p0: Vector2 = pts[maxi(0, i - 1)]
		var p1: Vector2 = pts[i]
		var p2: Vector2 = pts[i + 1]
		var p3: Vector2 = pts[mini(n - 1, i + 2)]
		if i == 0:
			p0 = p1 + (p1 - p2)
		if i == n - 2:
			p3 = p2 + (p2 - p1)

		var t0: float = 0.0
		var t1: float = t0 + pow(maxf(0.01, p0.distance_to(p1)), 0.5)
		var t2: float = t1 + pow(maxf(0.01, p1.distance_to(p2)), 0.5)
		var t3: float = t2 + pow(maxf(0.01, p2.distance_to(p3)), 0.5)

		for s in range(subdivisions):
			var t: float = lerpf(t1, t2, float(s) / float(subdivisions))
			var a1: Vector2 = p0 * ((t1 - t) / (t1 - t0)) + p1 * ((t - t0) / (t1 - t0))
			var a2: Vector2 = p1 * ((t2 - t) / (t2 - t1)) + p2 * ((t - t1) / (t2 - t1))
			var a3: Vector2 = p2 * ((t3 - t) / (t3 - t2)) + p3 * ((t - t2) / (t3 - t2))
			var b1: Vector2 = a1 * ((t2 - t) / (t2 - t0)) + a2 * ((t - t0) / (t2 - t0))
			var b2: Vector2 = a2 * ((t3 - t) / (t3 - t1)) + a3 * ((t - t1) / (t3 - t1))
			var c: Vector2 = b1 * ((t2 - t) / (t2 - t1)) + b2 * ((t - t1) / (t2 - t1))
			out.append(c)
	out.append(pts[n - 1])
	return out

func _polyline_bbox(pts: PackedVector2Array) -> Rect2:
	if pts.is_empty():
		return Rect2()
	var mn: Vector2 = pts[0]
	var mx: Vector2 = pts[0]
	for p in pts:
		mn.x = minf(mn.x, p.x)
		mn.y = minf(mn.y, p.y)
		mx.x = maxf(mx.x, p.x)
		mx.y = maxf(mx.y, p.y)
	return Rect2(mn, mx - mn).grow(32.0)

func _snap_point(world_pos: Vector2) -> Vector2:
	var c: Dictionary = _find_nearest_city(world_pos, _world_snap_radius())
	if not c.is_empty():
		return Vector2(c["pos"])
	return world_pos

func _find_nearest_city(world_pos: Vector2, radius: float) -> Dictionary:
	var best: Dictionary = {}
	var best_d: float = radius
	for c in cities:
		var tier: int = int(c["tier"])
		if tier == 0 and cam_zoom < 0.55:
			continue
		var d: float = world_pos.distance_to(Vector2(c["pos"]))
		if d < best_d:
			best_d = d
			best = c
	return best

func _find_nearest_city_any(world_pos: Vector2) -> Dictionary:
	var best: Dictionary = {}
	var best_d: float = 1e9
	for c in cities:
		var d: float = world_pos.distance_to(Vector2(c["pos"]))
		if d < best_d:
			best_d = d
			best = c
	return best

func _get_region_name(rid: String) -> String:
	if HistoricalData.REGION_META.has(rid):
		var meta: Dictionary = HistoricalData.REGION_META[rid]
		return String(meta["name"])
	return rid

func _find_erase_target(world_pos: Vector2) -> Dictionary:
	var best_d: float = _world_erase_radius()
	var best: Dictionary = {}
	for i in range(infra_hubs.size()):
		var h: Dictionary = infra_hubs[i]
		if not _is_item_active(h):
			continue
		var d: float = world_pos.distance_to(Vector2(h["pos"]))
		if d < best_d:
			best_d = d
			best = {"kind": "hub", "index": i}
	for i in range(infra_lines.size()):
		var l: Dictionary = infra_lines[i]
		if not _is_item_active(l):
			continue
		var bb: Rect2 = l.get("bbox", Rect2())
		if not bb.grow(best_d).has_point(world_pos):
			continue
		var pts: PackedVector2Array = l.get("smooth_pts", l["points"])
		for s in range(pts.size() - 1):
			var closest: Vector2 = Geometry2D.get_closest_point_to_segment(world_pos, pts[s], pts[s + 1])
			var d: float = world_pos.distance_to(closest)
			if d < best_d:
				best_d = d
				best = {"kind": "line", "index": i}
	return best

func _polyline_length(pts: PackedVector2Array) -> float:
	var total: float = 0.0
	for i in range(pts.size() - 1):
		total += pts[i].distance_to(pts[i + 1])
	return total

# ---------------------------------------------------------------------------
# STATIC Cached Infrastructure Drawing (called ONLY when _infra_dirty == true!)
# ---------------------------------------------------------------------------

func _draw_static_infrastructure(ci: CanvasItem) -> void:
	var px_scale: float = _infra_pen_scale()
	var z_eff: float = cam_zoom * 4.0

	for i in range(infra_lines.size()):
		var l: Dictionary = infra_lines[i]
		if not _is_item_active(l):
			continue
		var is_erase_hl: bool = (not hover_erase_target.is_empty() and String(hover_erase_target["kind"]) == "line" and int(hover_erase_target["index"]) == i)
		var smooth_pts: PackedVector2Array = l.get("smooth_pts", l["points"])
		_draw_styled_infra_static(ci, smooth_pts, String(l["type"]), is_erase_hl, px_scale, z_eff)

	for i in range(infra_hubs.size()):
		var h: Dictionary = infra_hubs[i]
		if not _is_item_active(h):
			continue
		var is_erase_hl: bool = (not hover_erase_target.is_empty() and String(hover_erase_target["kind"]) == "hub" and int(hover_erase_target["index"]) == i)
		var cfg: Dictionary = HistoricalData.HUB_TYPES[String(h["type"])]
		var pos: Vector2 = Vector2(h["pos"])
		var bg: Color = Color(0.95, 0.18, 0.18) if is_erase_hl else Color(cfg["color"])
		var sz: float = 5.4 * px_scale
		var rect: Rect2 = Rect2(pos - Vector2(sz, sz), Vector2(sz * 2.0, sz * 2.0))
		ci.draw_rect(rect.grow(1.4 * px_scale), Color(0.06, 0.06, 0.09, 0.90), true)
		ci.draw_rect(rect, bg, true)

func _draw_styled_infra_static(ci: CanvasItem, pts: PackedVector2Array, infra_type: String, highlight_red: bool, px_scale: float, z_eff: float) -> void:
	if pts.size() < 2:
		return
	var cfg: Dictionary = HistoricalData.INFRA_TYPES[infra_type]
	var base_col: Color = Color(1.0, 0.18, 0.18, 0.98) if highlight_red else Color(cfg["color"])
	var accent_col: Color = Color(1.0, 0.76, 0.76, 1.0) if highlight_red else Color(cfg["accent"])
	var is_dark: bool = bool(_current_palette.get("is_dark", false))
	var w: float = float(cfg["width"]) * px_scale

	if infra_type == "rail":
		var shadow_pts: PackedVector2Array = _offset_polyline_fixed(pts, Vector2(0.9, 1.1) * px_scale)
		ci.draw_polyline(shadow_pts, Color(0.04, 0.04, 0.06, 0.26), w * 1.45, true)
		var bed_col: Color = Color(0.86, 0.94, 1.0, 0.22) if is_dark else Color(0.10, 0.10, 0.12, 0.85)
		ci.draw_polyline(pts, bed_col, w * 1.35, true)
		var sleeper_col: Color = Color(0.65, 0.90, 1.0, 0.90) if is_dark else accent_col
		_draw_perpendicular_ticks_ci(ci, pts, 5.6 * px_scale, 2.3 * px_scale, sleeper_col, 0.9 * px_scale)
		var rail_col: Color = Color(0.95, 0.92, 0.72, 0.96) if is_dark else base_col
		if z_eff >= 1.5:
			var left_rail: PackedVector2Array = _offset_polyline_normal(pts, 0.72 * px_scale)
			var right_rail: PackedVector2Array = _offset_polyline_normal(pts, -0.72 * px_scale)
			ci.draw_polyline(left_rail, rail_col, 0.65 * px_scale, true)
			ci.draw_polyline(right_rail, rail_col, 0.65 * px_scale, true)
		else:
			ci.draw_polyline(pts, rail_col, w * 0.72, true)
	elif infra_type == "road":
		var shadow_pts: PackedVector2Array = _offset_polyline_fixed(pts, Vector2(0.8, 1.0) * px_scale)
		ci.draw_polyline(shadow_pts, Color(0.06, 0.04, 0.03, 0.24), w * 1.4, true)
		var casing: Color = Color(0.32, 0.14, 0.05, 0.92) if not is_dark else Color(0.95, 0.56, 0.22, 0.45)
		ci.draw_polyline(pts, casing, w * 1.38, true)
		ci.draw_polyline(pts, base_col, w * 0.88, true)
		if z_eff >= 2.0:
			_draw_dashed_polyline_ci(ci, pts, 4.8 * px_scale, 4.0 * px_scale, accent_col, 0.55 * px_scale)
		else:
			ci.draw_polyline(pts, accent_col, 0.45 * px_scale, true)
	elif infra_type == "power":
		ci.draw_polyline(pts, Color(base_col.r, base_col.g, base_col.b, 0.24), w * 2.8, true)
		ci.draw_polyline(pts, Color(base_col.r, base_col.g, base_col.b, 0.48), w * 1.55, true)
		ci.draw_polyline(pts, base_col, w * 0.82, true)
		_draw_perpendicular_ticks_ci(ci, pts, 12.0 * px_scale, 2.8 * px_scale, accent_col, 0.8 * px_scale)
	elif infra_type == "sea":
		ci.draw_polyline(pts, Color(base_col.r, base_col.g, base_col.b, 0.16), w * 2.2, true)
		_draw_dashed_polyline_ci(ci, pts, 7.2 * px_scale, 4.6 * px_scale, base_col, w * 0.85)

# ---------------------------------------------------------------------------
# DYNAMIC Lightweight Per-Frame Overlay (only moving pips, visible cities & preview!)
# ---------------------------------------------------------------------------

func _draw() -> void:
	var z: float = maxf(0.10, cam_zoom)
	var px_scale: float = _infra_pen_scale()
	var padded_view: Rect2 = view_rect.grow(120.0)

	if current_year >= 1915 and current_year <= 1918:
		_draw_ww1_frontline(px_scale)

	# 1. Animated pips along visible active infrastructure lines
	for i in range(infra_lines.size()):
		var l: Dictionary = infra_lines[i]
		if not _is_item_active(l):
			continue
		var bb: Rect2 = l.get("bbox", Rect2())
		if not padded_view.intersects(bb):
			continue
		var pts: PackedVector2Array = l.get("smooth_pts", l["points"])
		var total_len: float = float(l.get("smooth_len", 0.0))
		var phase: float = float(i) * 0.37
		var ltype: String = String(l["type"])
		if ltype == "rail":
			_draw_moving_train(pts, total_len, fmod(_anim_time * 0.12 + phase, 1.0), px_scale)
		elif ltype == "power":
			_draw_moving_orb(pts, total_len, fmod(_anim_time * 0.28 + phase, 1.0), Color(1.0, 0.98, 0.76, 0.98), 2.1 * px_scale)
			_draw_moving_orb(pts, total_len, fmod(_anim_time * 0.28 + phase + 0.5, 1.0), Color(1.0, 0.94, 0.55, 0.88), 1.6 * px_scale)
		elif ltype == "sea":
			_draw_moving_chevron(pts, total_len, fmod(_anim_time * 0.08 + phase, 1.0), Color(0.80, 0.96, 1.0, 0.98), Color(0.10, 0.56, 0.86, 0.94), 3.0 * px_scale)

	# 2. Screen-sharp glyphs on visible hubs
	for h in infra_hubs:
		if not _is_item_active(h):
			continue
		var pos: Vector2 = Vector2(h["pos"])
		if not padded_view.has_point(pos):
			continue
		var cfg: Dictionary = HistoricalData.HUB_TYPES[String(h["type"])]
		draw_set_transform(pos, 0.0, Vector2.ONE / z)
		draw_string(_default_font, Vector2(-3.5, 4.0), String(cfg["glyph"]), HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color(0.06, 0.06, 0.08))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# 3. Clickable territory names for all created real geographic regions!
	_visible_label_hits.clear()
	if show_territory_names:
		_draw_territory_labels(z, padded_view)

	# 4. Visible cities (frustum-culled to viewport!)
	if show_cities:
		_draw_cities(px_scale, z, padded_view)

	# 5. Crisp selected region corner reticle (when tiny on screen) & cluster brush preview
	_draw_geo_selection_overlay(z)

	# 6. Active drawing/placement cursor preview
	_draw_tool_previews(px_scale, z)

func _draw_territory_labels(z: float, padded_view: Rect2) -> void:
	if vector_canvas == null or vector_canvas.region_grid == null or not vector_canvas.region_grid.is_loaded():
		return
	var rg: RegionGridLayer = vector_canvas.region_grid
	var is_dark: bool = bool(_current_palette.get("is_dark", false))
	var base_text: Color = Color(_current_palette.get("text", Color(0.10, 0.09, 0.08)))
	var base_halo: Color = Color(_current_palette.get("text_halo", Color(0.98, 0.95, 0.86, 0.90)))

	# Screen-space collision rects (in world-scaled screen units relative to origin) so labels NEVER overlap!
	var placed_rects: Array[Rect2] = []

	# Reserve city dot areas so territory labels avoid stomping directly on major visible city labels
	if show_cities:
		for c in cities:
			var tier: int = int(c["tier"])
			if (tier == 0 and z < 0.55) or (tier == 1 and z < 0.22):
				continue
			var cpos: Vector2 = Vector2(c["pos"])
			if not padded_view.has_point(cpos):
				continue
			var sc: Vector2 = cpos * z
			placed_rects.append(Rect2(sc - Vector2(6.0, 8.0), Vector2(58.0, 16.0)))

	# Candidate territories inside visible spatial buckets (already priority-sorted per bucket!)
	var visible_rids: Array[int] = rg.get_regions_in_rect(padded_view)

	# At zoomed-out views, only attempt territories large enough to matter; as you zoom in, EVERY territory appears!
	var min_area_km2: int = 0
	if z < 0.35:
		min_area_km2 = 1600
	elif z < 0.58:
		min_area_km2 = 420
	elif z < 0.95:
		min_area_km2 = 120
	elif z < 1.45:
		min_area_km2 = 25
	else:
		min_area_km2 = 0 # Show ALL territories (even the tiniest towns & pagasti!)

	# Helper closure to render & register one clickable territory label
	var draw_one_label := func(rid: int, is_selected: bool, is_hovered: bool, force_show: bool) -> void:
		var rm: Dictionary = rg.get_region_info(rid)
		if rm.is_empty():
			return
		var center: Vector2 = Vector2(rm["center"])
		if not padded_view.has_point(center):
			return

		var is_lv: bool = bool(rm["latvia"])
		var area_km2: int = int(rm["area_km2"])
		if not force_show:
			var req_area: int = int(round(float(min_area_km2) * (0.45 if is_lv else 1.0)))
			if area_km2 < req_area and not (is_lv and String(rm["kind"]) == "Pilsēta" and z >= 0.75):
				return

		var use_full: bool = is_selected or is_hovered or z >= 1.75
		var label_txt: String = String(rm["name"]) if use_full else String(rm["short_name"])
		var font_sz: int = 12 if is_selected else (11 if is_hovered else (10 if z >= 1.35 else 9))
		var tsize: Vector2 = _default_font.get_string_size(label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz)
		var pad_x: float = 5.0 if (is_selected or is_hovered) else 3.0
		var pad_y: float = 3.0 if (is_selected or is_hovered) else 2.0
		var box_w: float = tsize.x + pad_x * 2.0
		var box_h: float = float(font_sz) + pad_y * 2.0

		# Check if territory bbox on screen is big enough to fit label cleanly (unless forced by select/hover or close zoom)
		var bbox: Rect2 = Rect2(rm["bbox"])
		var screen_w: float = bbox.size.x * z
		var screen_h: float = bbox.size.y * z
		if not force_show and z < 2.2:
			if screen_w < tsize.x * 0.52 and screen_h < float(font_sz) * 1.15:
				return

		var sc_center: Vector2 = center * z
		var sc_rect: Rect2 = Rect2(sc_center.x - box_w * 0.5, sc_center.y - box_h * 0.5, box_w, box_h)

		if not force_show:
			var test_rect: Rect2 = sc_rect.grow(2.5)
			for pr in placed_rects:
				if pr.intersects(test_rect):
					return
		placed_rects.append(sc_rect)

		# Register exact world-space hitbox so clicking this name selects this exact territory!
		var world_rect: Rect2 = Rect2(
			center.x - (box_w * 0.5) / z,
			center.y - (box_h * 0.5) / z,
			box_w / z,
			box_h / z
		)
		_visible_label_hits.append({"rid": rid, "world_rect": world_rect})

		# Draw screen-sharp cartographic label at territory centroid
		draw_set_transform(center, 0.0, Vector2.ONE / z)
		var local_box: Rect2 = Rect2(-box_w * 0.5, -box_h * 0.5, box_w, box_h)
		var tx: float = -tsize.x * 0.5
		var ty: float = float(font_sz) * 0.34

		if is_selected:
			var pill_bg: Color = Color(0.08, 0.09, 0.12, 0.88) if is_dark else Color(0.14, 0.12, 0.09, 0.86)
			draw_rect(local_box, pill_bg, true)
			draw_rect(local_box, Color(1.0, 0.88, 0.28, 0.96), false, 1.4)
			draw_string(_default_font, Vector2(tx, ty), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, Color(1.0, 0.94, 0.62, 1.0))
		elif is_hovered:
			var h_bg: Color = Color(0.10, 0.14, 0.20, 0.82) if is_dark else Color(0.99, 0.96, 0.86, 0.92)
			var h_fg: Color = Color(1.0, 0.96, 0.78, 1.0) if is_dark else Color(0.12, 0.09, 0.05, 1.0)
			draw_rect(local_box, h_bg, true)
			draw_rect(local_box, Color(0.95, 0.80, 0.36, 0.88), false, 1.0)
			draw_string(_default_font, Vector2(tx, ty), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, h_fg)
			# Subtle underline to cue clickability
			draw_line(Vector2(tx, ty + 2.0), Vector2(tx + tsize.x, ty + 2.0), Color(0.88, 0.68, 0.22, 0.85), 1.0, true)
		else:
			var alpha: float = clampf(0.76 if is_lv else 0.62, 0.0, 0.90)
			var tc: Color = Color(base_text.r, base_text.g, base_text.b, base_text.a * alpha)
			var hc: Color = Color(base_halo.r, base_halo.g, base_halo.b, base_halo.a * (alpha * 0.92))
			draw_string(_default_font, Vector2(tx + 1.0, ty + 1.0), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, hc)
			draw_string(_default_font, Vector2(tx - 1.0, ty), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, hc)
			draw_string(_default_font, Vector2(tx, ty - 1.0), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, hc)
			draw_string(_default_font, Vector2(tx, ty), label_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, tc)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# 1. Draw non-selected, non-hovered visible territory labels first (so hovered/selected draw ON TOP!)
	var max_labels: int = 180
	var drawn_count: int = 0
	for rid in visible_rids:
		if rid == selected_geo_id or rid == hover_geo_id:
			continue
		var before_n: int = _visible_label_hits.size()
		draw_one_label.call(rid, false, false, false)
		if _visible_label_hits.size() > before_n:
			drawn_count += 1
			if drawn_count >= max_labels:
				break

	# 2. Draw hovered & selected territory labels last (always crisp, unobstructed, and highest-priority clickable!)
	if hover_geo_id > 0 and hover_geo_id != selected_geo_id:
		draw_one_label.call(hover_geo_id, false, true, true)
	if selected_geo_id > 0:
		draw_one_label.call(selected_geo_id, true, false, true)

func _draw_geo_selection_overlay(z: float) -> void:
	if vector_canvas == null or vector_canvas.region_grid == null or not vector_canvas.region_grid.is_loaded():
		return
	var rg: RegionGridLayer = vector_canvas.region_grid

	# When zoomed out so a small town/parish is tiny on screen, draw subtle golden corner brackets around its bbox
	if selected_geo_id > 0:
		var bbox: Rect2 = rg.get_region_bbox(selected_geo_id)
		var screen_span: float = maxf(bbox.size.x, bbox.size.y) * z
		if bbox.size.x > 0.0 and screen_span < 28.0:
			var pulse: float = 0.78 + 0.22 * sin(_anim_time * 4.5)
			var pad: float = maxf(7.0 / z, 4.0)
			var outer: Rect2 = bbox.grow(pad)
			var arm: float = maxf(5.5 / z, 3.0)
			var bc: Color = Color(1.0, 0.92, 0.34, 0.92 * pulse)
			var bw: float = maxf(1.8 / z, 1.0)
			draw_line(outer.position, outer.position + Vector2(arm, 0.0), bc, bw, true)
			draw_line(outer.position, outer.position + Vector2(0.0, arm), bc, bw, true)
			draw_line(Vector2(outer.end.x, outer.position.y), Vector2(outer.end.x - arm, outer.position.y), bc, bw, true)
			draw_line(Vector2(outer.end.x, outer.position.y), Vector2(outer.end.x, outer.position.y + arm), bc, bw, true)
			draw_line(Vector2(outer.position.x, outer.end.y), Vector2(outer.position.x + arm, outer.end.y), bc, bw, true)
			draw_line(Vector2(outer.position.x, outer.end.y), Vector2(outer.position.x, outer.end.y - arm), bc, bw, true)
			draw_line(outer.end, outer.end - Vector2(arm, 0.0), bc, bw, true)
			draw_line(outer.end, outer.end - Vector2(0.0, arm), bc, bw, true)

	# Cluster paint brush radius ring when hovering in Paint Region mode
	if tool_mode == ToolMode.PAINT_REGION and hover_geo_id > 0 and paint_brush_size >= 2:
		var radius_w: float = 38.0 if paint_brush_size == 2 else 82.0
		var finfo: Dictionary = HistoricalData.FACTION_PALETTE.get(active_faction_paint, HistoricalData.FACTION_PALETTE["neutral"])
		var fcol: Color = Color(finfo["color"])
		draw_circle(hover_world_pos, radius_w, Color(fcol.r, fcol.g, fcol.b, 0.16))
		draw_arc(hover_world_pos, radius_w, 0.0, TAU, 36, Color(1.0, 0.96, 0.78, 0.90), maxf(1.6 / z, 0.8), true)

func _draw_ww1_frontline(px_scale: float) -> void:
	var raw_front: PackedVector2Array = PackedVector2Array([
		Vector2(1874.0, 2224.0), Vector2(1966.0, 2248.0), Vector2(2082.0, 2292.0),
		Vector2(2192.0, 2354.0), Vector2(2302.0, 2480.0), Vector2(2332.0, 2678.0), Vector2(2280.0, 2940.0),
	])
	var front: PackedVector2Array = _catmull_rom_centripetal(raw_front, 8)
	var pulse: float = 0.70 + 0.28 * sin(_anim_time * 3.5)
	draw_polyline(front, Color(0.95, 0.14, 0.14, pulse * 0.35), 6.5 * px_scale, true)
	draw_polyline(front, Color(0.92, 0.12, 0.12, pulse), 2.4 * px_scale, true)
	_draw_dashed_polyline_ci(self, front, 6.0 * px_scale, 4.5 * px_scale, Color(1.0, 0.88, 0.38, pulse), 1.0 * px_scale)

func _draw_cities(px_scale: float, z: float, padded_view: Rect2) -> void:
	var is_dark: bool = bool(_current_palette.get("is_dark", false))
	var text_col: Color = Color(_current_palette.get("text", Color(0.10, 0.09, 0.08)))
	var halo_col: Color = Color(_current_palette.get("text_halo", Color(0.98, 0.95, 0.86, 0.88)))

	for c in cities:
		var tier: int = int(c["tier"])
		if tier == 0 and z < 0.55:
			continue
		if tier == 1 and z < 0.22:
			continue
		var pos: Vector2 = Vector2(c["pos"])
		if not padded_view.has_point(pos):
			continue

		var cid: String = String(c["id"])
		var is_lv: bool = bool(c["latvia"])
		var is_sel: bool = (cid == selected_city_id)
		var is_hov: bool = (cid == hover_city_id)

		var r: float = (1.9 + float(tier) * 0.95) * px_scale
		if is_sel or is_hov:
			draw_arc(pos, r + 3.6 * px_scale, 0.0, TAU, 24, Color(1.0, 0.90, 0.34, 0.96), 1.6 * px_scale, true)

		var fill: Color = Color(0.84, 0.16, 0.23) if is_lv else Color(0.20, 0.25, 0.32)
		if is_dark:
			fill = Color(1.0, 0.78, 0.28) if is_lv else Color(0.55, 0.88, 1.0)
		var ring_col: Color = Color(0.05, 0.10, 0.18, 0.95) if is_dark else Color(0.99, 0.97, 0.91, 0.96)
		draw_circle(pos + Vector2(0.5, 0.7) * px_scale, r + 1.1 * px_scale, Color(0.0, 0.0, 0.0, 0.22))
		draw_circle(pos, r + 1.05 * px_scale, ring_col)
		draw_circle(pos, r, fill)
		if tier >= 3:
			draw_circle(pos, r * 0.38, ring_col)

		var label: String = HistoricalData.get_city_name(c, current_year)
		var font_size: int = 13 if tier >= 3 else (12 if tier == 2 else (11 if tier == 1 else 10))
		var fade: float = 1.0 if tier > 0 else clampf((z - 0.55) / 0.30, 0.0, 1.0)
		var tc: Color = Color(text_col.r, text_col.g, text_col.b, text_col.a * fade)
		var hc: Color = Color(halo_col.r, halo_col.g, halo_col.b, halo_col.a * fade)
		var label_anchor: Vector2 = pos + Vector2(r + 3.2 * px_scale, 0.0)
		draw_set_transform(label_anchor, 0.0, Vector2.ONE / z)
		draw_string(_default_font, Vector2(1.0, 4.5), label, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size, hc)
		draw_string(_default_font, Vector2(-1.0, 3.5), label, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size, hc)
		draw_string(_default_font, Vector2(0.0, 3.5), label, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size, tc)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_tool_previews(px_scale: float, z: float) -> void:
	if is_drawing_tool():
		var snap_pt: Vector2 = _snap_point(hover_world_pos)
		if not hover_snap_city.is_empty():
			draw_arc(snap_pt, 7.5 * px_scale, 0.0, TAU, 24, Color(0.24, 0.96, 0.56, 0.96), 1.8 * px_scale, true)
		if draft_points.size() > 0:
			var raw_preview: PackedVector2Array = draft_points.duplicate()
			raw_preview.append(snap_pt)
			var smooth_preview: PackedVector2Array = _build_display_curve(raw_preview)
			_draw_styled_infra_static(self, smooth_preview, get_active_infra_key(), false, px_scale, z * 4.0)
			for pt in draft_points:
				draw_circle(pt, 2.8 * px_scale, Color(0.08, 0.08, 0.10, 0.9))
				draw_circle(pt, 1.9 * px_scale, Color(1.0, 0.94, 0.42))
			var len_u: float = _polyline_length(smooth_preview)
			var km: int = int(round(len_u * KM_PER_UNIT))
			var cfg: Dictionary = HistoricalData.INFRA_TYPES[get_active_infra_key()]
			var cost: int = maxi(15, int(round((len_u / 400.0) * float(cfg["cost_per_100px"]))))
			var badge: String = "%d km • %s" % [km, "FREE" if sandbox_mode else ("%d ¤" % cost)]
			draw_set_transform(snap_pt, 0.0, Vector2.ONE / z)
			draw_rect(Rect2(Vector2(14.0, -28.0), Vector2(124.0, 20.0)), Color(0.07, 0.09, 0.13, 0.90), true)
			draw_rect(Rect2(Vector2(14.0, -28.0), Vector2(124.0, 20.0)), Color(0.86, 0.72, 0.40, 0.75), false, 1.0)
			draw_string(_default_font, Vector2(20.0, -14.0), badge, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(0.99, 0.93, 0.64))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	elif tool_mode == ToolMode.PLACE_HUB and HistoricalData.MAP_INNER_RECT.has_point(hover_world_pos):
		var pt: Vector2 = _snap_point(hover_world_pos)
		var cfg: Dictionary = HistoricalData.HUB_TYPES[active_hub_type]
		draw_arc(pt, 8.0 * px_scale, 0.0, TAU, 24, Color(cfg["color"]), 1.8 * px_scale, true)
		var label: String = "%s (%s)" % [String(cfg["name"]), "FREE" if sandbox_mode else ("%d ¤" % int(cfg["cost"]))]
		draw_set_transform(pt, 0.0, Vector2.ONE / z)
		draw_rect(Rect2(Vector2(14.0, -26.0), Vector2(168.0, 20.0)), Color(0.07, 0.09, 0.13, 0.88), true)
		draw_string(_default_font, Vector2(20.0, -12.0), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1.0, 0.95, 0.72))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

# ---------------------------------------------------------------------------
# Polyline Styling & Animation Helpers
# ---------------------------------------------------------------------------

func _offset_polyline_fixed(pts: PackedVector2Array, offset: Vector2) -> PackedVector2Array:
	var out: PackedVector2Array = PackedVector2Array()
	out.resize(pts.size())
	for i in range(pts.size()):
		out[i] = pts[i] + offset
	return out

func _offset_polyline_normal(pts: PackedVector2Array, dist: float) -> PackedVector2Array:
	var n: int = pts.size()
	var out: PackedVector2Array = PackedVector2Array()
	out.resize(n)
	for i in range(n):
		var tangent: Vector2
		if i == 0:
			tangent = (pts[1] - pts[0]).normalized()
		elif i == n - 1:
			tangent = (pts[n - 1] - pts[n - 2]).normalized()
		else:
			tangent = ((pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()).normalized()
		if tangent == Vector2.ZERO:
			tangent = Vector2.RIGHT
		var normal: Vector2 = Vector2(-tangent.y, tangent.x)
		out[i] = pts[i] + normal * dist
	return out

func _draw_perpendicular_ticks_ci(ci: CanvasItem, pts: PackedVector2Array, spacing: float, half_len: float, col: Color, width: float) -> void:
	var carry: float = 0.0
	for i in range(pts.size() - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var seg_len: float = a.distance_to(b)
		if seg_len < 0.2:
			continue
		var dir: Vector2 = (b - a) / seg_len
		var perp: Vector2 = Vector2(-dir.y, dir.x) * half_len
		var dist: float = spacing - carry
		while dist < seg_len:
			var p: Vector2 = a + dir * dist
			ci.draw_line(p - perp, p + perp, col, width, true)
			dist += spacing
		carry = seg_len - (dist - spacing)

func _draw_dashed_polyline_ci(ci: CanvasItem, pts: PackedVector2Array, dash_len: float, gap_len: float, col: Color, width: float) -> void:
	var period: float = dash_len + gap_len
	var carry: float = 0.0
	for i in range(pts.size() - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var seg_len: float = a.distance_to(b)
		if seg_len < 0.2:
			continue
		var dir: Vector2 = (b - a) / seg_len
		var d: float = 0.0
		while d < seg_len:
			var phase_in_period: float = fmod(carry + d, period)
			if phase_in_period < dash_len:
				var rem_dash: float = dash_len - phase_in_period
				var d_end: float = minf(seg_len, d + rem_dash)
				ci.draw_line(a + dir * d, a + dir * d_end, col, width, true)
				d = d_end
			else:
				d += (period - phase_in_period)
		carry = fmod(carry + seg_len, period)

func _sample_curve_pos_dir(pts: PackedVector2Array, total: float, t_norm: float) -> Dictionary:
	if total < 2.0:
		return {"ok": false}
	var target: float = total * clampf(t_norm, 0.0, 1.0)
	var acc: float = 0.0
	for i in range(pts.size() - 1):
		var seg: float = pts[i].distance_to(pts[i + 1])
		if acc + seg >= target and seg > 0.001:
			var local_t: float = (target - acc) / seg
			return {
				"ok": true,
				"pos": pts[i].lerp(pts[i + 1], local_t),
				"dir": (pts[i + 1] - pts[i]) / seg,
			}
		acc += seg
	return {"ok": false}

func _draw_moving_train(pts: PackedVector2Array, total: float, t_norm: float, px_scale: float) -> void:
	var s: Dictionary = _sample_curve_pos_dir(pts, total, t_norm)
	if not bool(s.get("ok", false)):
		return
	var p: Vector2 = Vector2(s["pos"])
	var dir: Vector2 = Vector2(s["dir"])
	var tail: Vector2 = p - dir * (4.2 * px_scale)
	draw_line(tail, p, Color(1.0, 0.85, 0.36, 0.85), 2.2 * px_scale, true)
	draw_circle(p, 3.2 * px_scale, Color(1.0, 0.84, 0.32, 0.30))
	draw_circle(p, 1.9 * px_scale, Color(0.08, 0.08, 0.10, 0.92))
	draw_circle(p, 1.35 * px_scale, Color(1.0, 0.90, 0.45, 0.98))

func _draw_moving_orb(pts: PackedVector2Array, total: float, t_norm: float, col: Color, radius: float) -> void:
	var s: Dictionary = _sample_curve_pos_dir(pts, total, t_norm)
	if not bool(s.get("ok", false)):
		return
	var p: Vector2 = Vector2(s["pos"])
	draw_circle(p, radius * 2.0, Color(col.r, col.g, col.b, 0.25))
	draw_circle(p, radius, col)

func _draw_moving_chevron(pts: PackedVector2Array, total: float, t_norm: float, fill: Color, stroke: Color, sz: float) -> void:
	var s: Dictionary = _sample_curve_pos_dir(pts, total, t_norm)
	if not bool(s.get("ok", false)):
		return
	var p: Vector2 = Vector2(s["pos"])
	var d: Vector2 = Vector2(s["dir"])
	var n: Vector2 = Vector2(-d.y, d.x)
	var tri: PackedVector2Array = PackedVector2Array([
		p + d * sz * 1.15,
		p - d * sz * 0.8 + n * sz * 0.65,
		p - d * sz * 0.45,
		p - d * sz * 0.8 - n * sz * 0.65,
	])
	draw_colored_polygon(tri, fill)
	var closed: PackedVector2Array = tri.duplicate()
	closed.append(tri[0])
	draw_polyline(closed, stroke, maxf(0.6, sz * 0.25), true)
