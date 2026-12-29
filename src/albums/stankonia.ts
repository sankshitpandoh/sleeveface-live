import type { Album } from './album';

export const stankonia: Album = {
  id: 'stankonia',
  title: 'Stankonia',
  artist: 'Outkast',
  year: 2000,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // Signed distance to a five-pointed star.
    float star(vec2 p, float r) {
      const vec2 k1 = vec2(0.809016994, -0.587785252), k2 = vec2(-0.809016994, -0.587785252);
      p.x = abs(p.x);
      p -= 2.0 * max(dot(k1, p), 0.0) * k1;
      p -= 2.0 * max(dot(k2, p), 0.0) * k2;
      p.x = abs(p.x);
      p.y -= r;
      vec2 ba = 0.42 * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
      float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
      return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
    }

    vec3 cover(vec2 uv) {
      // Cloth hangs in folds that shift the pattern and catch the light.
      float sway = uTime * 0.35;
      float fold = sin(uv.x * 17.0 + sin(uv.y * 4.0 + sway) * 1.3) * 0.6 + sin(uv.x * 41.0 + uv.y * 6.0 - sway) * 0.25;
      vec2 q = uv + vec2(0.0, 0.007 * fold + 0.012 * sin(uv.x * 5.0 + sway));

      float y = q.y / 0.097;
      float white = smoothstep(0.0, 0.03, abs(fract(y * 0.5) - 0.5) - 0.25);
      if (q.x < 0.475 && q.y < 0.388) {
        vec2 g = vec2(q.x / 0.106, q.y / 0.0565 - 0.25);
        g.x += 0.5 * mod(floor(g.y), 2.0);
        vec2 f = (fract(g) - 0.5) * vec2(0.106, 0.0565);
        white = 1.0 - smoothstep(-0.001, 0.001, star(vec2(f.x, -f.y), 0.026));
      }
      vec3 flag = mix(vec3(0.045), vec3(0.90, 0.89, 0.87), white) * (0.86 + 0.20 * fold);

      vec2 at = behind(uv);
      flag *= 1.0 - 0.4 * textureLod(uFrame, at + vec2(-0.02, 0.0) * uRect.zw, 4.5).a;
      vec4 p = person(at);
      vec3 c = grade(p.rgb, 0.95, clamp(0.45 / exposure(), 0.95, 1.9));
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.55);
      return mix(flag, c * vec3(1.03, 0.98, 0.93), p.a) + grain(uv) * 0.03;
    }
  `,
};
