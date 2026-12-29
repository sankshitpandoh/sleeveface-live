import type { Album } from './album';

export const melodrama: Album = {
  id: 'melodrama',
  title: 'Melodrama',
  artist: 'Lorde',
  year: 2017,
  genre: 'pop',
  shader: /* glsl */ `
    // Blue night on one side, a lamp in the next room on the other.
    vec3 palette(float light, float warmth, float vary) {
      vec3 cool = mix(vec3(0.015, 0.030, 0.115), vec3(0.045, 0.175, 0.62), smoothstep(0.05, 0.75, light));
      cool = mix(cool, vec3(0.36, 0.66, 0.93), smoothstep(0.75, 1.8, light));
      cool = mix(cool, vec3(0.90, 0.95, 0.98), smoothstep(1.8, 2.8, light));
      vec3 hot = mix(vec3(0.13, 0.02, 0.09), vec3(0.76, 0.10, 0.16), smoothstep(0.1, 0.9, light));
      hot = mix(hot, vec3(0.99, 0.55, 0.13), smoothstep(0.85, 1.6, light));
      hot = mix(hot, vec3(1.0, 0.86, 0.52), smoothstep(1.7, 2.7, light));
      return mix(cool, hot, smoothstep(0.38, 0.62, warmth + (vary - 0.5) * 0.7));
    }

    vec3 cover(vec2 uv) {
      // Every edge wanders a little, as if laid down with a loaded brush.
      vec2 wander = vec2(fbm(uv * 17.0), fbm(uv * 17.0 + 9.0)) - 0.5;
      vec2 at = behind(uv + wander * 0.022);
      vec4 p = person(at);

      // Rumpled sheets in blue and white.
      vec2 q = uv * vec2(2.3, 3.0) + wander * 0.4;
      float fold = fbm(q + 0.8 * fbm(q * 0.8 + 3.0));
      float ridge = 1.0 - abs(fract(fold * 2.6 + uv.x * 0.8) - 0.5) * 2.0;
      vec3 sheet = mix(vec3(0.025, 0.055, 0.23), vec3(0.08, 0.32, 0.80), smoothstep(0.1, 0.7, ridge));
      sheet = mix(sheet, vec3(0.62, 0.81, 0.95), smoothstep(0.60, 1.05, ridge) * smoothstep(0.1, 0.9, uv.y + 0.4 * uv.x));
      sheet = mix(sheet, vec3(0.02, 0.03, 0.12), smoothstep(0.35, 0.0, uv.y) * 0.65);

      vec3 flat_ = oil(at);
      float vary = fbm(uv * 6.0 + 20.0);
      // Light from the lower left: the left of every form turns orange.
      vec2 px = 0.05 * uRect.zw;
      float turn = lit(textureLod(uFrame, at + vec2(px.x, 0.0), 4.5).rgb) - lit(textureLod(uFrame, at - vec2(px.x, 0.0), 4.5).rgb);
      vec3 body = palette(lit(flat_) * 1.05, 0.52 + turn * 0.55 + 0.45 * (0.45 - uv.x), vary);
      vec3 c = mix(sheet, body, p.a);
      // Bristle marks.
      float bristle = noise(vec2(dot(uv, vec2(150.0, 60.0)), dot(uv, vec2(-14.0, 34.0))) + wander * 9.0);
      return c * (0.88 + 0.24 * bristle);
    }
  `,
};
