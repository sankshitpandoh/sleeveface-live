import type { Album } from './album';

export const manOnTheMoon: Album = {
  id: 'man-on-the-moon',
  title: 'Man on the Moon: The End of Day',
  artist: 'Kid Cudi',
  year: 2009,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // Ink wash from indigo through magenta and orange to cream.
    vec3 wash(float t) {
      vec3 c = mix(vec3(0.085, 0.045, 0.260), vec3(0.560, 0.060, 0.330), smoothstep(0.0, 0.32, t));
      c = mix(c, vec3(0.965, 0.360, 0.165), smoothstep(0.26, 0.60, t));
      return mix(c, vec3(1.0, 0.865, 0.735), smoothstep(0.58, 1.0, t));
    }

    vec3 cover(vec2 uv) {
      vec2 d = uv - vec2(0.52, 0.5);
      float r = length(d) / 0.465;

      // Space: warm dust with a scatter of stars.
      vec3 space = vec3(0.115, 0.045, 0.040) + 0.12 * fbm(uv * 7.0) * vec3(1.0, 0.45, 0.35);
      vec2 g = uv * 85.0, id = floor(g);
      float star = step(0.90, hash(id)) * (1.0 - smoothstep(0.04, 0.32 * hash(id + 4.0) + 0.05, length(fract(g) - 0.5)));
      space += star * (0.5 + 0.5 * sin(uTime * 1.5 + hash(id) * 40.0)) * vec3(1.0, 0.85, 0.7);

      // The moon, with seas and craters.
      float seas = fbm(uv * 5.5 + 3.0) * 0.7 + fbm(uv * 21.0) * 0.3;
      float t = 0.93 - 0.52 * smoothstep(0.38, 0.72, seas);
      t -= 0.20 * smoothstep(0.35, 1.0, dot(d, normalize(vec2(-1.0, 0.35))) / 0.465);

      // The person is painted into it.
      vec2 at = behind(uv);
      vec4 p = person(at);
      float light = luma(textureLod(uFrame, at, 1.0).rgb) / exposure();
      float ink = smoothstep(0.08, 1.9, light + (fbm(uv * 60.0) - 0.5) * 0.35);
      t = mix(t, ink * 0.98, p.a);

      vec3 moon = wash(clamp(t, 0.0, 1.0)) * (1.0 - 0.35 * smoothstep(0.85, 1.0, r));
      vec3 c = mix(moon, space, smoothstep(0.994, 1.004, r));
      // Outside the moon only a dark violet trace of the figure is left.
      c = mix(c, vec3(0.20, 0.035, 0.215) + 0.30 * ink * vec3(1.0, 0.2, 0.5), p.a * 0.85 * step(1.0, r));
      // Sunrise on the right-hand edge.
      float sun = length(uv - vec2(0.985, 0.60));
      return c + vec3(1.0, 0.82, 0.62) * (0.055 / (sun * sun * 40.0 + 0.07) + 0.25 * exp(-r * r * 0.0 - 26.0 * abs(r - 1.0)) * smoothstep(0.0, 0.5, d.x));
    }
  `,
};
