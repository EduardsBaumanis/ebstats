class_name VectorMapCanvas
extends Node2D

## Transparent interactive geographic region host layered directly over
## GalvenaKarteLayer (the real 1898 Debes physical scan + 21 reconstructed
## period maps from galvenā karte/). Zero fake generated outer frames or
## opaque vector land fills — the real galvenā karte imagery shines through!

var chunks: Array[MapGridChunk] = []
var chunk_grid: Dictionary = {}
var region_grid: RegionGridLayer
var cols: int = 7
var rows: int = 9
var cell_size: float = 500.0
var frame_rect: Rect2 = HistoricalData.MAP_INNER_RECT

var palette: Dictionary = {}
var region_display_colors: Dictionary = {}
var show_regions: bool = true
var show_region_net: bool = true
var show_graticule: bool = false
var show_grid_overlay: bool = false
var overlay_opacity: float = 0.22
var net_opacity: float = 0.42
var lithograph_opacity: float = 1.0
var hover_region_id: String = ""
var selected_region_id: String = ""
var hover_geo_id: int = 0
var selected_geo_id: int = 0
var cam_zoom: float = 0.62
var visible_chunk_count: int = 0

func _ready() -> void:
	palette = HistoricalData.get_vector_palette(0)
	region_grid = RegionGridLayer.new()
	region_grid.name = "RegionGridLayer"
	region_grid.z_index = 3
	add_child(region_grid)

func load_vector_bundle(data: Dictionary) -> void:
	var fr: Array = data.get("frame", [484.14, 869.15, 3342.90, 4416.09])
	frame_rect = Rect2(float(fr[0]), float(fr[1]), float(fr[2]), float(fr[3]))
	queue_redraw()

func update_culling(_view_rect: Rect2) -> void:
	visible_chunk_count = 1

func hit_test_geo_region(world_pos: Vector2) -> int:
	if region_grid != null and region_grid.is_loaded():
		return region_grid.hit_test_geo_region(world_pos)
	return 0

func hit_test_region(world_pos: Vector2) -> String:
	if region_grid != null and region_grid.is_loaded():
		var rid: int = region_grid.hit_test_geo_region(world_pos)
		if rid > 0:
			return region_grid.get_region_province_id(rid)
	return ""

func sync_chunk_styles(_force_all: bool = false) -> void:
	if region_grid != null and region_grid.is_loaded():
		region_grid.sync_province_palette(region_display_colors)

func sync_region_shader(time_sec: float) -> void:
	if region_grid == null or not region_grid.is_loaded():
		return
	var is_dark: bool = bool(palette.get("is_dark", false))
	region_grid.sync_shader_uniforms(
		show_regions,
		show_region_net,
		overlay_opacity,
		net_opacity,
		cam_zoom,
		time_sec,
		hover_geo_id,
		selected_geo_id,
		is_dark
	)

func mark_frame_dirty() -> void:
	queue_redraw()
