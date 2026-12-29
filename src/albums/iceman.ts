import type { Album } from './album';

export const iceman: Album = {
  id: 'iceman',
  title: 'ICEMAN',
  artist: 'Drake',
  year: 2026,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // One layer of rhinestones; returns colour, zero between the stones.
    vec3 stones(vec2 uv, float n) {
      vec2 g = uv * n;
      g.x += 0.5 * mod(floor(g.y), 2.0);
      vec2 id = floor(g), f = fract(g) - 0.5;
      vec2 centre = (id + 0.5 - vec2(0.5 * mod(id.y, 2.0), 0.0)) / n;
      vec4 p = textureLod(uFrame, behind(centre), 1.8);
      float body = smoothstep(0.45, 0.8, p.a);
      float light = smoothstep(0.05, 2.0, lit(p.rgb));

      float r = length(f), seed = hash(id);
      float stone = smoothstep(0.47, 0.36, r);
      // Facets flash as the light and the wearer move.
      float angle = atan(f.y, f.x);
      float facet = 0.55 + 0.45 * sin(angle * 4.0 + seed * 20.0 + uTime * (0.6 + seed));
      float flash = 1.6 * pow(0.5 + 0.5 * sin(seed * 90.0 + uTime * (1.5 + 2.0 * seed) + p.g * 18.0), 14.0);
      vec3 fire = 0.72 + 0.28 * cos(6.28318 * (seed * 3.0 + vec3(0.0, 0.33, 0.67)));
      vec3 c = mix(vec3(0.87, 0.90, 0.95), fire, 0.42) * (0.10 + 1.45 * light) * (0.50 + 0.80 * facet);
      c += flash * (0.25 + light) * smoothstep(0.34, 0.0, r) * mix(vec3(1.0), fire, 0.35);
      return c * stone * body;
    }

    vec3 cover(vec2 uv) {
      vec3 c = vec3(0.004, 0.004, 0.006);
      vec4 p = person(behind(uv));
      // White fabric shows between the stones.
      c += p.a * (0.02 + 0.30 * smoothstep(0.1, 2.0, lit(p.rgb))) * vec3(0.85, 0.87, 0.92);
      c += stones(uv, 88.0);
      // Fast movement leaves streaks.
      vec4 before = past(behind(uv + vec2(0.012, 0.0)), 2.0);
      float trail = smoothstep(0.5, 0.9, before.a) * (1.0 - p.a);
      float streak = pow(noise(vec2(uv.x * 9.0, uv.y * 190.0)), 3.0);
      c += trail * streak * vec3(0.75, 0.80, 0.90) * smoothstep(0.1, 1.6, lit(before.rgb));
      return c;
    }
  `,
};
