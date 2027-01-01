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

#include "map_schemes.gdshaderinc"

uniform float brightness : hint_range(0.6, 1.4) = 1.0;
uniform float contrast : hint_range(0.6, 1.6) = 1.0;
uniform float vignette_strength : hint_range(0.0, 0.8) = 0.14;
uniform float parchment_age : hint_range(0.0, 1.0) = 0.0;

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
