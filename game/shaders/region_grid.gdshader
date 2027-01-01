shader_type canvas_item;

// Real geographic regions (3,655 parishes, towns, communes and districts) in one draw call.
//
// The id texture (tools/smooth_regions.cjs) holds for each pixel its region, the region across the
// nearest border, and the distance to that border. Blending the distances of the four nearest pixels
// gives a smooth border at any zoom, and every line below has a width in screen pixels.

uniform sampler2D region_id_tex : filter_nearest, repeat_disable;    // R + low G = region, B + high G = neighbour, A = distance
uniform sampler2D land_mask_tex : filter_linear, repeat_disable;     // distance to the coast, land above the middle
uniform sampler2D region_state_tex : filter_nearest, repeat_disable; // 256x32 RGB8: R=province(1..12), G=override_faction(0..13), B=tone
uniform sampler2D palette_tex : filter_nearest, repeat_disable;      // 16x2 RGBA8: row 0=province colors, row 1=override faction colors

uniform vec2 tex_size = vec2(2532.0, 3348.0);
uniform int hover_region_num = 0;
uniform int selected_region_num = 0;
uniform float overlay_opacity = 0.68;
uniform float net_opacity = 0.52;
uniform float cam_zoom = 0.52;
uniform float time_sec = 0.0;
uniform vec4 net_color = vec4(0.30, 0.21, 0.13, 1.0);
uniform vec4 select_color = vec4(0.76, 0.42, 0.08, 1.0);
uniform bool show_regions = true;
uniform bool show_net = true;

const float RANGE = 4.0; // texels; the largest distance the textures hold

ivec4 state_of(int rid) {
	return ivec4(texelFetch(region_state_tex, ivec2(rid & 255, rid >> 8), 0) * 255.0 + 0.5);
}

int owner_of(ivec4 st) {
	return (st.g > 0) ? (100 + st.g) : st.r;
}

vec4 color_of(ivec4 st) {
	vec4 c = (st.g > 0)
		? texelFetch(palette_tex, ivec2(clamp(st.g, 0, 15), 1), 0)
		: texelFetch(palette_tex, ivec2(clamp(st.r, 0, 15), 0), 0);
	// Subtle tonal variation (+/- 5.5%) so adjacent parishes are distinct
	return vec4(clamp(c.rgb + vec3((float(st.b) / 255.0 - 0.5) * 0.11), 0.0, 1.0), c.a);
}

// Lay a colour over what is there
void lay(inout vec4 under, vec3 c, float a) {
	float sum = a + under.a * (1.0 - a);
	if (sum > 0.0) {
		under.rgb = (c * a + under.rgb * under.a * (1.0 - a)) / sum;
	}
	under.a = sum;
}

// Cover of a line along a border, `e` screen pixels away, `w` wide
float line(float e, float w) {
	return clamp(w * 0.5 + 0.5 - e, 0.0, 1.0);
}

void fragment() {
	vec2 p = UV * tex_size;
	float px = max(length(dFdx(p)), 0.0001); // texels in one screen pixel
	float coast = (texture(land_mask_tex, UV).r * 255.0 - 127.5) / 127.0 * RANGE;
	float cover = clamp(coast / px + 0.5, 0.0, 1.0);
	if (cover <= 0.0) {
		discard;
	}

	// The four nearest texels: region, neighbour, weighted distance
	vec2 q = p - 0.5;
	ivec2 base = ivec2(floor(q));
	vec2 f = q - floor(q);
	ivec2 top = ivec2(tex_size) - ivec2(1);
	ivec4 t0 = ivec4(texelFetch(region_id_tex, clamp(base, ivec2(0), top), 0) * 255.0 + 0.5);
	ivec4 t1 = ivec4(texelFetch(region_id_tex, clamp(base + ivec2(1, 0), ivec2(0), top), 0) * 255.0 + 0.5);
	ivec4 t2 = ivec4(texelFetch(region_id_tex, clamp(base + ivec2(0, 1), ivec2(0), top), 0) * 255.0 + 0.5);
	ivec4 t3 = ivec4(texelFetch(region_id_tex, clamp(base + ivec2(1, 1), ivec2(0), top), 0) * 255.0 + 0.5);
	ivec4 ids = ivec4(t0.r, t1.r, t2.r, t3.r) + (ivec4(t0.g, t1.g, t2.g, t3.g) & ivec4(15)) * 256;
	ivec4 others = ivec4(t0.b, t1.b, t2.b, t3.b) + (ivec4(t0.g, t1.g, t2.g, t3.g) >> ivec4(4)) * 256;
	vec4 w = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
	vec4 wd = w * vec4(float(t0.a - 1), float(t1.a - 1), float(t2.a - 1), float(t3.a - 1)) / 254.0 * RANGE;

	// The region with the largest share owns the pixel; the lead over the next one is the distance
	int rid = 0;
	int next = 0;
	float s1 = -1.0;
	float s2 = -1.0;
	for (int k = 0; k < 4; k++) {
		int id = ids[k];
		float s = dot(wd, vec4(float(ids.x == id), float(ids.y == id), float(ids.z == id), float(ids.w == id)));
		if (id == rid || id == next) {
			continue;
		}
		if (s > s1) {
			next = rid;
			s2 = s1;
			rid = id;
			s1 = s;
		} else if (s > s2) {
			next = id;
			s2 = s;
		}
	}
	if (rid <= 0) {
		discard;
	}
	if (next == 0) { // all four are the same region: the neighbour is the one noted nearest to here
		int k = (f.x > 0.5 ? 1 : 0) + (f.y > 0.5 ? 2 : 0);
		next = others[k];
	}
	float dist = s1 - max(s2, 0.0);
	float e = (next == 0 || dist > RANGE * 0.97) ? 1000.0 : dist / px;

	ivec4 st = state_of(rid);
	vec4 col = color_of(st);
	bool other_owner = false;
	if (next > 0) {
		ivec4 st2 = state_of(next);
		other_owner = owner_of(st2) != owner_of(st);
		col = mix(col, color_of(st2), clamp(0.5 - e, 0.0, 0.5));
	}
	col.a = show_regions ? col.a * overlay_opacity : 0.0;

	// Parish and municipality borders: a hairline in ink that fades as the map gets smaller
	if (show_net) {
		float near = smoothstep(0.35, 2.0, cam_zoom);
		lay(col, net_color.rgb, net_opacity * mix(0.20, 0.78, near) * line(e, 1.0));
	}

	// Borders between provinces and painted areas
	if (show_regions && other_owner && overlay_opacity > 0.02) {
		lay(col, mix(color_of(st).rgb * 0.36, net_color.rgb, 0.5), min(0.85, 0.02 + overlay_opacity * 1.05) * line(e, 1.5));
	}

	// Region under the cursor
	if (hover_region_num > 0 && hover_region_num != selected_region_num) {
		float he = (rid == hover_region_num) ? min(e, max(coast, 0.0) / px) : ((next == hover_region_num) ? e : 1000.0);
		if (rid == hover_region_num) {
			lay(col, vec3(1.0, 0.97, 0.84), 0.20);
		}
		lay(col, net_color.rgb, 0.60 * line(he, 1.4));
	}

	// Selected region: a light tint, a soft edge inside, and a line
	if (selected_region_num > 0) {
		float pulse = 0.86 + 0.14 * sin(time_sec * 2.6);
		float inside = min(dist, max(coast, 0.0));
		float se = (rid == selected_region_num) ? min(e, max(coast, 0.0) / px) : ((next == selected_region_num) ? e : 1000.0);
		if (rid == selected_region_num) {
			float glow = 1.0 - smoothstep(0.0, min(9.0 * px, RANGE * 0.9), inside);
			lay(col, select_color.rgb, 0.12 + 0.26 * glow * pulse);
		}
		lay(col, select_color.rgb, 0.95 * line(se, 2.2));
	}

	col.a *= cover;
	COLOR = col;
}
