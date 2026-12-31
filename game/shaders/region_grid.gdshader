shader_type canvas_item;

// High-performance GPU real geographic regions shader (3,882 official regions; 589 Latvian pagasti & pilsētas).
// Renders organic parish/town/commune/district boundaries, dynamic faction borders, hover glow,
// and pulsing selection highlight in ONE single draw call at 120+ FPS.

uniform sampler2D region_id_tex : filter_nearest, repeat_disable;
uniform sampler2D land_mask_tex : filter_linear, repeat_disable;
uniform sampler2D region_state_tex : filter_nearest, repeat_disable; // 256x32 RG8: R=province(1..12), G=override_faction(0..13)
uniform sampler2D palette_tex : filter_nearest, repeat_disable;      // 16x2 RGBA8: row 0=province colors, row 1=override faction colors

uniform vec2 tex_size = vec2(2532.0, 3348.0);
uniform int hover_region_num = 0;
uniform int selected_region_num = 0;
uniform float overlay_opacity = 0.68;
uniform float net_opacity = 0.52;
uniform float cam_zoom = 0.52;
uniform float time_sec = 0.0;
uniform vec4 net_color = vec4(0.16, 0.14, 0.12, 1.0);
uniform bool show_regions = true;
uniform bool show_net = true;

int fetch_rid(ivec2 c, ivec2 sz) {
	if (c.x < 0 || c.y < 0 || c.x >= sz.x || c.y >= sz.y) {
		return 0;
	}
	vec4 raw = texelFetch(region_id_tex, c, 0);
	int lo = int(floor(raw.r * 255.0 + 0.5));
	int hi = int(floor(raw.g * 255.0 + 0.5));
	return lo + (hi << 8);
}

int fetch_owner(int rid) {
	if (rid <= 0) {
		return 0;
	}
	vec4 st = texelFetch(region_state_tex, ivec2(rid & 255, rid >> 8), 0);
	int prov = int(floor(st.r * 255.0 + 0.5));
	int ov = int(floor(st.g * 255.0 + 0.5));
	return (ov > 0) ? (100 + ov) : prov;
}

void fragment() {
	vec2 uv = UV;
	float mask = texture(land_mask_tex, uv).r;
	if (mask < 0.08) {
		discard;
	}

	ivec2 sz = ivec2(tex_size);
	ivec2 ic = clamp(ivec2(floor(uv * tex_size)), ivec2(0), sz - ivec2(1));
	vec4 raw = texelFetch(region_id_tex, ic, 0);
	int rid = int(floor(raw.r * 255.0 + 0.5)) + (int(floor(raw.g * 255.0 + 0.5)) << 8);
	if (rid <= 0) {
		discard;
	}

	vec4 st = texelFetch(region_state_tex, ivec2(rid & 255, rid >> 8), 0);
	int prov = int(floor(st.r * 255.0 + 0.5));
	int ov = int(floor(st.g * 255.0 + 0.5));
	int owner = (ov > 0) ? (100 + ov) : prov;

	vec4 base_col = (ov > 0)
		? texelFetch(palette_tex, ivec2(clamp(ov, 0, 15), 1), 0)
		: texelFetch(palette_tex, ivec2(clamp(prov, 0, 15), 0), 0);

	// Subtle organic per-region tonal variation (+/- 5.5%) so adjacent parishes are clearly distinct
	float micro = (raw.b - 0.5) * 0.11;
	vec3 rgb = clamp(base_col.rgb + vec3(micro), 0.0, 1.0);
	float fill_a = show_regions ? (base_col.a * overlay_opacity) : 0.0;

	// Zoom-adaptive border sampling step (keeps organic borders crisp at every zoom level)
	int step_px = clamp(int(floor(0.85 / max(cam_zoom, 0.15) + 0.5)), 1, 3);
	int id_l = fetch_rid(ic + ivec2(-step_px, 0), sz);
	int id_r = fetch_rid(ic + ivec2(step_px, 0), sz);
	int id_u = fetch_rid(ic + ivec2(0, -step_px), sz);
	int id_d = fetch_rid(ic + ivec2(0, step_px), sz);

	bool is_sub_border = (id_l != rid && id_l > 0) || (id_r != rid && id_r > 0) || (id_u != rid && id_u > 0) || (id_d != rid && id_d > 0);
	bool is_any_edge = (id_l != rid) || (id_r != rid) || (id_u != rid) || (id_d != rid);

	bool is_pol_border = false;
	if (is_sub_border) {
		int o_l = fetch_owner(id_l);
		int o_r = fetch_owner(id_r);
		int o_u = fetch_owner(id_u);
		int o_d = fetch_owner(id_d);
		is_pol_border = (o_l > 0 && o_l != owner) || (o_r > 0 && o_r != owner) || (o_u > 0 && o_u != owner) || (o_d > 0 && o_d != owner);
	}

	vec4 out_col = vec4(rgb, fill_a);

	// Delicate organic parish / municipality boundary lines
	if (show_net && is_sub_border) {
		float zoom_vis = smoothstep(0.16, 0.42, cam_zoom);
		float na = net_opacity * (0.52 + 0.48 * zoom_vis);
		out_col.rgb = mix(out_col.rgb, net_color.rgb, clamp(na * 0.78, 0.0, 0.80));
		out_col.a = max(out_col.a, na * 0.68);
	}

	// Stronger political / painted territory borders (auto-wraps custom painted parishes!)
	if (show_regions && is_pol_border && overlay_opacity > 0.02) {
		vec3 bcol = base_col.rgb * 0.36;
		out_col.rgb = mix(out_col.rgb, bcol, 0.88);
		out_col.a = max(out_col.a, min(0.94, overlay_opacity * 0.98));
	}

	// Hovered real geographic region highlight (exact organic shape + crisp outline!)
	if (hover_region_num > 0 && rid == hover_region_num) {
		float h_edge = is_any_edge ? 1.0 : 0.0;
		out_col.rgb = mix(out_col.rgb, vec3(1.0, 0.97, 0.82), 0.32 + 0.56 * h_edge);
		out_col.a = max(out_col.a, 0.50 + 0.44 * h_edge);
	}

	// Selected real geographic region highlight (exact organic shape + bold pulsing gold border!)
	if (selected_region_num > 0 && rid == selected_region_num) {
		int s2 = step_px * 2;
		bool thick_edge = is_any_edge
			|| (fetch_rid(ic + ivec2(-s2, 0), sz) != rid)
			|| (fetch_rid(ic + ivec2(s2, 0), sz) != rid)
			|| (fetch_rid(ic + ivec2(0, -s2), sz) != rid)
			|| (fetch_rid(ic + ivec2(0, s2), sz) != rid);
		float pulse = 0.78 + 0.22 * sin(time_sec * 4.5);
		vec3 gold = vec3(1.0, 0.86, 0.22);
		float edge_w = thick_edge ? 1.0 : 0.0;
		out_col.rgb = mix(out_col.rgb, gold, 0.38 * pulse + 0.60 * edge_w);
		out_col.a = max(out_col.a, 0.58 * pulse + 0.40 * edge_w);
	}

	out_col.a *= mask;
	COLOR = out_col;
}
