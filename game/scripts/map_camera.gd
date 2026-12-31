class_name MapCamera
extends Camera2D

## Smooth pan & cursor-anchored high-zoom camera for the 4x-scale 500x500 chunked vector atlas.

@export var min_zoom: float = 0.14
@export var max_zoom: float = 8.0 # equivalent to 32x on original 1898 scan!
@export var zoom_step: float = 1.22
@export var zoom_smoothing: float = 14.0
@export var pan_speed: float = 640.0

var target_zoom: float = 0.52
var target_position: Vector2 = HistoricalData.LATVIA_CENTER
var _is_dragging: bool = false
var _drag_last_screen: Vector2 = Vector2.ZERO
var _left_drag_allowed: bool = true

func _ready() -> void:
	position = HistoricalData.LATVIA_CENTER
	target_position = HistoricalData.LATVIA_CENTER
	zoom = Vector2.ONE * target_zoom
	position_smoothing_enabled = false
	make_current()

func set_left_drag_enabled(enabled: bool) -> void:
	_left_drag_allowed = enabled

func get_visible_world_rect() -> Rect2:
	var vp: Vector2 = get_viewport_rect().size
	var half_world: Vector2 = (vp * 0.5) / maxf(0.05, zoom.x)
	return Rect2(position - half_world, half_world * 2.0)

func focus_latvia() -> void:
	target_position = HistoricalData.LATVIA_CENTER
	target_zoom = 0.62

func focus_riga_close() -> void:
	target_position = Vector2(1966.0, 2230.0)
	target_zoom = 2.1

func focus_world_point(pos: Vector2, desired_zoom: float = 2.6) -> void:
	target_position = pos
	target_zoom = clampf(maxf(target_zoom, desired_zoom), min_zoom, max_zoom)
	_clamp_target_position()

func focus_full_map() -> void:
	target_position = HistoricalData.MAP_INNER_RECT.get_center()
	var vp: Vector2 = get_viewport_rect().size
	if vp.x > 0.0 and vp.y > 0.0:
		var zx: float = (vp.x * 0.72) / HistoricalData.MAP_INNER_RECT.size.x
		var zy: float = (vp.y * 0.80) / HistoricalData.MAP_INNER_RECT.size.y
		target_zoom = clampf(minf(zx, zy), min_zoom, max_zoom)
	else:
		target_zoom = 0.18

func zoom_by(factor: float, screen_pivot: Vector2) -> void:
	var old_zoom: float = target_zoom
	var new_zoom: float = clampf(target_zoom * factor, min_zoom, max_zoom)
	if is_equal_approx(old_zoom, new_zoom):
		return
	var vp_center: Vector2 = get_viewport_rect().size * 0.5
	var offset_from_center: Vector2 = screen_pivot - vp_center
	var world_before: Vector2 = target_position + offset_from_center / old_zoom
	var world_after: Vector2 = target_position + offset_from_center / new_zoom
	target_position += (world_before - world_after)
	target_zoom = new_zoom
	_clamp_target_position()

func handle_camera_input(event: InputEvent) -> bool:
	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			zoom_by(zoom_step, mb.position)
			return true
		elif mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			zoom_by(1.0 / zoom_step, mb.position)
			return true
		elif mb.button_index == MOUSE_BUTTON_MIDDLE or (mb.button_index == MOUSE_BUTTON_RIGHT and _left_drag_allowed) or (mb.button_index == MOUSE_BUTTON_LEFT and mb.alt_pressed):
			_is_dragging = mb.pressed
			_drag_last_screen = mb.position
			return true
		elif mb.button_index == MOUSE_BUTTON_LEFT and _left_drag_allowed:
			if mb.pressed:
				_is_dragging = true
				_drag_last_screen = mb.position
			else:
				_is_dragging = false
			return false
	elif event is InputEventMouseMotion and _is_dragging:
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		var delta_screen: Vector2 = mm.position - _drag_last_screen
		_drag_last_screen = mm.position
		target_position -= delta_screen / zoom.x
		_clamp_target_position()
		return true
	return false

func stop_dragging() -> void:
	_is_dragging = false

func _process(delta: float) -> void:
	var move: Vector2 = Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
		move.y -= 1.0
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
		move.y += 1.0
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		move.x -= 1.0
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		move.x += 1.0
	if move != Vector2.ZERO:
		target_position += move.normalized() * (pan_speed / zoom.x) * delta
		_clamp_target_position()

	var t: float = 1.0 - exp(-zoom_smoothing * delta)
	var z: float = lerpf(zoom.x, target_zoom, t)
	zoom = Vector2(z, z)
	position = position.lerp(target_position, t)

func _clamp_target_position() -> void:
	target_position.x = clampf(target_position.x, 300.0, HistoricalData.MAP_SIZE.x - 300.0)
	target_position.y = clampf(target_position.y, 600.0, HistoricalData.MAP_SIZE.y - 600.0)
