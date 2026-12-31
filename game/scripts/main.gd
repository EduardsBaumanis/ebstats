extends Node2D

## Pure full-viewport interactive map controller (no HUD).
## Connects MapWorld (GalvenaKarteLayer + 3,655 real geographic regions &
## 589 Latvian pagasti/pilsētas + 49 cities) and MapCamera for direct mouse/keyboard control.

@onready var map_world: MapWorld = $MapWorld
@onready var map_camera: MapCamera = $MapCamera
@onready var backdrop: ColorRect = $Backdrop

var _is_playing: bool = false
var _play_speed: float = 2.0
var _year_accum: float = 0.0
var _scheme_index: int = 0

var _left_press_screen: Vector2 = Vector2.ZERO
var _left_pressed: bool = false

func _ready() -> void:
	map_world.palette_changed.connect(_on_palette_changed)
	map_world.sandbox_mode = true
	_select_tool(MapWorld.ToolMode.INSPECT)
	map_world.update_viewport(map_camera.zoom.x, map_camera.get_visible_world_rect())

func _process(delta: float) -> void:
	map_world.update_viewport(map_camera.zoom.x, map_camera.get_visible_world_rect())

	if _is_playing:
		_year_accum += delta * _play_speed
		while _year_accum >= 1.0:
			_year_accum -= 1.0
			if map_world.current_year >= HistoricalData.MAX_YEAR:
				_is_playing = false
				break
			map_world.advance_simulation_year()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		var k: InputEventKey = event as InputEventKey
		if k.ctrl_pressed and k.keycode == KEY_Z:
			map_world.undo()
			return
		elif k.ctrl_pressed and (k.keycode == KEY_Y or (k.shift_pressed and k.keycode == KEY_Z)):
			map_world.redo()
			return
		elif k.ctrl_pressed and k.keycode == KEY_S:
			map_world.save_to_disk()
			return
		elif k.ctrl_pressed and k.keycode == KEY_L:
			map_world.load_from_disk()
			return

		match k.keycode:
			KEY_SPACE:
				_is_playing = not _is_playing
				_year_accum = 0.0
				return
			KEY_BRACKETLEFT, KEY_MINUS:
				var step_back: int = 1 if k.shift_pressed else 5
				map_world.set_year(map_world.current_year - step_back)
				return
			KEY_BRACKETRIGHT, KEY_EQUAL:
				var step_fwd: int = 1 if k.shift_pressed else 5
				map_world.set_year(map_world.current_year + step_fwd)
				return
			KEY_O, KEY_L:
				map_world.toggle_original_1898()
				return
			KEY_P:
				if map_world.overlay_opacity < 0.05:
					map_world.set_overlay_opacity(0.16)
				elif map_world.overlay_opacity < 0.30:
					map_world.set_overlay_opacity(0.44)
				else:
					map_world.set_overlay_opacity(0.0)
				return
			KEY_I:
				map_world.set_show_historical_infra(not map_world.show_historical_infra)
				return
			KEY_M:
				map_world.show_cities = not map_world.show_cities
				return
			KEY_C:
				_scheme_index = (_scheme_index + 1) % HistoricalData.COLOR_SCHEMES.size()
				map_world.set_auto_era_scheme(false)
				map_world.set_manual_scheme(_scheme_index)
				return
			KEY_N:
				map_world.set_show_region_net(not map_world.show_region_net)
				return
			KEY_T:
				map_world.show_territory_names = not map_world.show_territory_names
				return
			KEY_G:
				map_world.set_show_graticule(not map_world.show_graticule)
				return
			KEY_ESCAPE:
				if map_world.draft_points.size() > 0:
					map_world.cancel_draft()
				else:
					map_world.clear_selection()
				return
			KEY_ENTER, KEY_KP_ENTER:
				if map_world.is_drawing_tool():
					map_world.commit_draft_line()
				return
			KEY_HOME:
				map_camera.focus_latvia()
				return
			KEY_R:
				map_camera.focus_riga_close()
				return
			KEY_F:
				map_camera.focus_full_map()
				return
			KEY_1: _select_tool(MapWorld.ToolMode.INSPECT); return
			KEY_2: _select_tool(MapWorld.ToolMode.PAINT_REGION); return
			KEY_3: _select_tool(MapWorld.ToolMode.DRAW_RAIL); return
			KEY_4: _select_tool(MapWorld.ToolMode.DRAW_ROAD); return
			KEY_5: _select_tool(MapWorld.ToolMode.DRAW_POWER); return
			KEY_6: _select_tool(MapWorld.ToolMode.DRAW_SEA); return
			KEY_7: _select_tool(MapWorld.ToolMode.PLACE_HUB); return
			KEY_8: _select_tool(MapWorld.ToolMode.ERASE); return

	var cam_consumed: bool = map_camera.handle_camera_input(event)
	var world_pos: Vector2 = get_global_mouse_position()

	if event is InputEventMouseMotion:
		map_world.handle_world_motion(world_pos)
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_WHEEL_UP or mb.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			return
		if mb.button_index == MOUSE_BUTTON_MIDDLE:
			return

		if map_world.tool_mode == MapWorld.ToolMode.INSPECT:
			if mb.button_index == MOUSE_BUTTON_LEFT:
				if mb.pressed:
					_left_pressed = true
					_left_press_screen = mb.position
					if mb.double_click:
						map_world.handle_world_click(world_pos, MOUSE_BUTTON_LEFT, true, mb.shift_pressed)
						var focus_pt: Vector2 = world_pos
						if map_world.selected_geo_id > 0 and map_world.vector_canvas != null and map_world.vector_canvas.region_grid != null:
							focus_pt = map_world.vector_canvas.region_grid.get_region_center(map_world.selected_geo_id)
						map_camera.focus_world_point(focus_pt, maxf(map_camera.target_zoom * 1.6, 2.0))
						_left_pressed = false
						map_camera.stop_dragging()
				else:
					if _left_pressed and mb.position.distance_to(_left_press_screen) <= 6.0:
						map_world.handle_world_click(world_pos, MOUSE_BUTTON_LEFT, false, mb.shift_pressed)
					_left_pressed = false
					map_camera.stop_dragging()
		elif map_world.tool_mode == MapWorld.ToolMode.PAINT_REGION:
			if cam_consumed:
				return
			if mb.button_index == MOUSE_BUTTON_LEFT:
				if mb.pressed:
					map_world.begin_paint_stroke(world_pos)
				else:
					map_world.end_paint_stroke()
			elif mb.pressed:
				map_world.handle_world_click(world_pos, mb.button_index, mb.double_click, mb.shift_pressed)
		else:
			if cam_consumed:
				return
			if mb.pressed:
				map_world.handle_world_click(world_pos, mb.button_index, mb.double_click, mb.shift_pressed)

func _select_tool(mode: MapWorld.ToolMode) -> void:
	map_world.set_tool_mode(mode)
	map_camera.set_left_drag_enabled(mode == MapWorld.ToolMode.INSPECT)
	map_camera.stop_dragging()

func _on_palette_changed(pal: Dictionary) -> void:
	if backdrop != null and pal.has("backdrop"):
		backdrop.color = Color(pal["backdrop"])
