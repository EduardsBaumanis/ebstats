shader_type canvas_item;

// Real-time historical color scheme processor for the 1898 West-Russland atlas plate.
// Smoothly interpolates between two schemes (scheme_a -> scheme_b using blend_t)
// so the map can visually evolve across eras as time advances, or switch instantly.
//
// Scheme IDs:
// 0 = Archival Lithograph (1898 Original)
// 1 = Imperial Sepia (Antique Copperplate)
// 2 = Wartime Tactical (Desaturated Field Slate)
// 3 = Soviet Print (Cool Industrial Paper)
// 4 = Modern Cartographic (Crisp Daylight)
// 5 = Blueprint Night Ops (Deep Navy & Cyan)

uniform int scheme_a : hint_range(0, 5) = 0;
uniform int scheme_b : hint_range(0, 5) = 0;
uniform float blend_t : hint_range(0.0, 1.0) = 0.0;
uniform float brightness : hint_range(0.6, 1.4) = 1.0;
uniform float contrast : hint_range(0.6, 1.6) = 1.0;
uniform float vignette_strength : hint_range(0.0, 0.8) = 0.14;
uniform float parchment_age : hint_range(0.0, 1.0) = 0.0;

vec3 apply_scheme(vec3 c, int scheme_id) {
	float luma = dot(c, vec3(0.299, 0.587, 0.114));

	if (scheme_id == 0) {
		// 0: Original Authentic Galvenā Karte / 1898 Debes Lithograph (zero tint distortion)
		return clamp(c, 0.0, 1.0);
	} else if (scheme_id == 1) {
		// 1: Imperial Sepia
		vec3 dark_ink = vec3(0.18, 0.12, 0.07);
		vec3 mid_tone = vec3(0.64, 0.51, 0.34);
		vec3 paper = vec3(0.95, 0.88, 0.74);
		vec3 sepia = mix(dark_ink, paper, smoothstep(0.08, 0.92, luma));
		sepia = mix(sepia, mid_tone, 0.12 * (1.0 - abs(luma * 2.0 - 1.0)));
		return mix(c, sepia, 0.82);
	} else if (scheme_id == 2) {
		// 2: Wartime Tactical (Desaturated Olive/Slate field map so overlays & frontlines pop)
		vec3 gray = vec3(luma);
		vec3 desat = mix(c, gray, 0.78);
		vec3 olive = desat * vec3(0.84, 0.88, 0.80);
		olive = (olive - 0.5) * 1.16 + 0.5;
		return clamp(olive, 0.0, 1.0);
	} else if (scheme_id == 3) {
		// 3: Soviet Mid-Century Print (Cool pale paper, crisp dark ink)
		vec3 cool = mix(c, vec3(luma), 0.35);
		cool *= vec3(0.93, 0.97, 1.01);
		cool = (cool - 0.5) * 1.12 + 0.5;
		return clamp(cool, 0.0, 1.0);
	} else if (scheme_id == 4) {
		// 4: Modern Cartographic (Bright, clean, elevated color clarity)
		vec3 sat = mix(vec3(luma), c, 1.32);
		vec3 clean = sat * vec3(0.98, 1.01, 1.04);
		clean = (clean - 0.5) * 1.14 + 0.52;
		return clamp(clean, 0.0, 1.0);
	} else {
		// 5: Night Operations / Blueprint
		float inv = 1.0 - luma;
		vec3 deep_navy = vec3(0.05, 0.09, 0.16);
		vec3 mid_blue = vec3(0.11, 0.24, 0.39);
		vec3 cyan_ink = vec3(0.56, 0.86, 0.98);
		vec3 bp = mix(deep_navy, mid_blue, smoothstep(0.0, 0.45, inv));
		bp = mix(bp, cyan_ink, smoothstep(0.45, 0.95, inv));
		// Subtle sea detection (original sea has higher blue/green than red)
		float sea_hint = clamp((c.b - c.r) * 4.0, 0.0, 1.0);
		bp = mix(bp, vec3(0.03, 0.14, 0.26), sea_hint * 0.45);
		return clamp(bp, 0.0, 1.0);
	}
}

void fragment() {
	vec4 tex = texture(TEXTURE, UV);
	vec3 col_a = apply_scheme(tex.rgb, scheme_a);
	vec3 col_b = apply_scheme(tex.rgb, scheme_b);
	vec3 col = mix(col_a, col_b, blend_t);

	// Optional archival aging warmth
	if (parchment_age > 0.001) {
		float grain = fract(sin(dot(UV * 640.0, vec2(12.9898, 78.233))) * 43758.5453);
		vec3 aged = col * vec3(1.0, 0.95, 0.86) - vec3(grain * 0.035);
		col = mix(col, aged, parchment_age);
	}

	// Global brightness & contrast
	col = (col - 0.5) * contrast + 0.5;
	col *= brightness;

	// Subtle map-edge vignette
	vec2 centered = UV - vec2(0.5);
	float dist = length(centered * vec2(1.15, 1.0));
	float vig = 1.0 - smoothstep(0.42, 0.85, dist) * vignette_strength;
	col *= vig;

	COLOR = vec4(clamp(col, 0.0, 1.0), tex.a);
}
