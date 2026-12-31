class_name MapGridChunk
extends Node2D

## One independent 500x500 loose spatial grid cell.
## All vector geometry inside this cell is drawn ONCE in pure white onto GPU
## and colored dynamically via CanvasItem.modulate — ZERO per-frame redraws or
## earcut triangulation during pan, zoom, color-scheme morph, or era playback!

class StaticPolyLayer extends Node2D:
	var polys: Array[PackedVector2Array] = []
	func _draw() -> void:
		for p in polys:
			draw_colored_polygon(p, Color.WHITE)

class StaticLineLayer extends Node2D:
	var lines: Array[PackedVector2Array] = []
	var weights: PackedFloat32Array = PackedFloat32Array()
	var base_width: float = 2.0
	func _draw() -> void:
		for i in range(lines.size()):
			var w: float = weights[i] if i < weights.size() else base_width
			draw_polyline(lines[i], Color.WHITE, w, true)

var gx: int = 0
var gy: int = 0
var cell_rect: Rect2 = Rect2()
var loose_rect: Rect2 = Rect2()

var coast_glow_layer: StaticLineLayer
var land_layer: StaticPolyLayer
var region_fill_layers: Dictionary = {} # rid -> StaticPolyLayer
var region_border_layers: Dictionary = {} # rid -> StaticLineLayer
var region_polys_ref: Dictionary = {} # rid -> Array[PackedVector2Array] (for O(1) hit-test!)
var river_lod_layers: Array[StaticLineLayer] = []
var lake_layer: StaticPolyLayer
var coast_ink_layer: StaticLineLayer
var grat_maj_layer: StaticLineLayer
var grat_min_layer: StaticLineLayer

func build_from_chunk_data(cdata: Dictionary) -> void:
	gx = int(cdata["gx"])
	gy = int(cdata["gy"])
	var r: Array = cdata["rect"]
	var lr: Array = cdata["loose"]
	cell_rect = Rect2(float(r[0]), float(r[1]), float(r[2]), float(r[3]))
	loose_rect = Rect2(float(lr[0]), float(lr[1]), float(lr[2]), float(lr[3]))

	# 1. Soft coastal bathymetry glow (behind land)
	var coast_lines: Array[PackedVector2Array] = _unpack_list(cdata.get("coast", []), 2)
	if not coast_lines.is_empty():
		coast_glow_layer = StaticLineLayer.new()
		coast_glow_layer.lines = coast_lines
		coast_glow_layer.base_width = 14.0
		coast_glow_layer.z_index = 1
		add_child(coast_glow_layer)

	# 2. Land & island fills
	var land_polys: Array[PackedVector2Array] = _unpack_list(cdata.get("land", []), 3)
	if not land_polys.is_empty():
		land_layer = StaticPolyLayer.new()
		land_layer.polys = land_polys
		land_layer.z_index = 2
		add_child(land_layer)

	# 3. Per-region fills & borders are now rendered by GPU RegionGridLayer (422x558 net; 173x101 Latvia).
	# Keep region_polys_ref for fallback queries only if needed, without spawning extra polygon draw nodes.
	var raw_regs: Dictionary = cdata.get("regions", {})
	for rid in raw_regs.keys():
		var rid_s: String = String(rid)
		var rpolys: Array[PackedVector2Array] = _unpack_list(raw_regs[rid], 3)
		if not rpolys.is_empty():
			region_polys_ref[rid_s] = rpolys

	# 4. Rivers split into 3 zoom LOD layers (0=major, 1=medium, 2=detail)
	var raw_rivs: Array = cdata.get("rivers", [[], [], []])
	for lod in range(3):
		var rlayer: StaticLineLayer = StaticLineLayer.new()
		rlayer.z_index = 5
		if lod < raw_rivs.size():
			var bucket: Array = raw_rivs[lod]
			for item in bucket:
				var idict: Dictionary = item
				var pva: PackedVector2Array = _unpack_flat(idict.get("pts", []))
				if pva.size() >= 2:
					rlayer.lines.append(pva)
					rlayer.weights.append(clampf(float(idict.get("w", 0.35)) * 6.5, 1.8, 6.2))
		if not rlayer.lines.is_empty():
			add_child(rlayer)
			river_lod_layers.append(rlayer)
		else:
			rlayer.free()
			river_lod_layers.append(null)

	# 5. Lakes
	var lake_polys: Array[PackedVector2Array] = []
	for raw_lk in cdata.get("lakes", []):
		var ldict: Dictionary = raw_lk
		var pva: PackedVector2Array = _unpack_flat(ldict.get("pts", []))
		if pva.size() >= 3:
			lake_polys.append(pva)
	if not lake_polys.is_empty():
		lake_layer = StaticPolyLayer.new()
		lake_layer.polys = lake_polys
		lake_layer.z_index = 6
		add_child(lake_layer)

	# 6. Crisp coastline ink
	if not coast_lines.is_empty():
		coast_ink_layer = StaticLineLayer.new()
		coast_ink_layer.lines = coast_lines
		coast_ink_layer.base_width = 3.2
		coast_ink_layer.z_index = 7
		add_child(coast_ink_layer)

	# 7. Curved conic graticule (major + zoom-in minor)
	var gmaj: Array[PackedVector2Array] = _unpack_list(cdata.get("grat_maj", []), 2)
	if not gmaj.is_empty():
		grat_maj_layer = StaticLineLayer.new()
		grat_maj_layer.lines = gmaj
		grat_maj_layer.base_width = 2.2
		grat_maj_layer.z_index = 8
		add_child(grat_maj_layer)

	var gmin: Array[PackedVector2Array] = _unpack_list(cdata.get("grat_min", []), 2)
	if not gmin.is_empty():
		grat_min_layer = StaticLineLayer.new()
		grat_min_layer.lines = gmin
		grat_min_layer.base_width = 1.4
		grat_min_layer.z_index = 8
		add_child(grat_min_layer)

func apply_palette(pal: Dictionary, base_alpha: float, show_grat: bool, cam_zoom: float) -> void:
	var cg: Color = Color(pal["coast_glow"])
	if coast_glow_layer != null:
		coast_glow_layer.visible = base_alpha > 0.02
		coast_glow_layer.modulate = Color(cg.r, cg.g, cg.b, cg.a * 0.72 * base_alpha)

	var lc: Color = Color(pal["land"])
	if land_layer != null:
		land_layer.visible = base_alpha > 0.02
		land_layer.modulate = Color(lc.r, lc.g, lc.b, base_alpha)

	var rc: Color = Color(pal["river"])
	for lod in range(river_lod_layers.size()):
		var rl: StaticLineLayer = river_lod_layers[lod]
		if rl == null:
			continue
		var lod_vis: bool = (lod == 0) or (lod == 1 and cam_zoom >= 0.42) or (lod == 2 and cam_zoom >= 0.95)
		rl.visible = lod_vis and base_alpha > 0.05
		rl.modulate = Color(rc.r, rc.g, rc.b, rc.a * base_alpha)

	var lkc: Color = Color(pal["lake"])
	if lake_layer != null:
		lake_layer.visible = base_alpha > 0.04
		lake_layer.modulate = Color(lkc.r, lkc.g, lkc.b, lkc.a * base_alpha)

	var ci: Color = Color(pal["coast_ink"])
	if coast_ink_layer != null:
		coast_ink_layer.visible = base_alpha > 0.04
		coast_ink_layer.modulate = Color(ci.r, ci.g, ci.b, ci.a * base_alpha)

	var gc: Color = Color(pal["graticule"])
	if grat_maj_layer != null:
		grat_maj_layer.visible = show_grat
		grat_maj_layer.modulate = gc
	if grat_min_layer != null:
		grat_min_layer.visible = show_grat and cam_zoom >= 0.75
		grat_min_layer.modulate = Color(gc.r, gc.g, gc.b, gc.a * 0.55)

func apply_regions(region_colors: Dictionary, show_regs: bool, overlay_opacity: float, hover_rid: String, selected_rid: String) -> void:
	for rid in region_fill_layers.keys():
		var fl: StaticPolyLayer = region_fill_layers[rid]
		fl.visible = show_regs and overlay_opacity > 0.01
		if fl.visible:
			var col: Color = region_colors.get(rid, Color(0.5, 0.5, 0.5, 0.3))
			var alpha: float = col.a * overlay_opacity
			if rid == hover_rid:
				alpha = minf(0.76, alpha + 0.14)
			fl.modulate = Color(col.r, col.g, col.b, alpha)

	for rid in region_border_layers.keys():
		var bl: StaticLineLayer = region_border_layers[rid]
		bl.visible = show_regs and overlay_opacity > 0.01
		if bl.visible:
			var col: Color = region_colors.get(rid, Color(0.4, 0.4, 0.4, 0.5))
			if rid == selected_rid:
				bl.modulate = Color(1.0, 0.90, 0.38, 0.96)
			elif rid == hover_rid:
				bl.modulate = Color(1.0, 0.96, 0.78, 0.92)
			else:
				bl.modulate = Color(col.r * 0.52, col.g * 0.52, col.b * 0.52, minf(0.88, overlay_opacity * 0.90))

func hit_test_region(world_pos: Vector2) -> String:
	for rid in region_polys_ref.keys():
		var polys: Array = region_polys_ref[rid]
		for poly in polys:
			if Geometry2D.is_point_in_polygon(world_pos, poly):
				return String(rid)
	return ""

func _unpack_list(raw_list: Array, min_pts: int) -> Array[PackedVector2Array]:
	var out: Array[PackedVector2Array] = []
	for flat in raw_list:
		var pva: PackedVector2Array = _unpack_flat(flat)
		if pva.size() >= min_pts:
			out.append(pva)
	return out

func _unpack_flat(flat: Array) -> PackedVector2Array:
	var n: int = flat.size() / 2
	var out: PackedVector2Array = PackedVector2Array()
	out.resize(n)
	for i in range(n):
		out[i] = Vector2(float(flat[i * 2]), float(flat[i * 2 + 1]))
	return out
