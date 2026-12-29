import type { Album } from './album';
import { FACES, fitText } from './print';

export const damn: Album = {
  id: 'damn',
  title: 'DAMN.',
  artist: 'Kendrick Lamar',
  year: 2017,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 brick(vec2 uv) {
      vec2 b = uv * vec2(5.2, 13.0) + (vec2(noise(uv * 40.0), noise(uv * 40.0 + 9.0)) - 0.5) * vec2(0.03, 0.09);
      float row = floor(b.y);
      b.x += 0.5 * mod(row, 2.0) + hash(vec2(row, 3.0)) * 0.15;
      vec2 id = floor(b), f = fract(b);
      vec2 gap = min(f, 1.0 - f) * vec2(2.5, 1.0);
      float face = smoothstep(0.03, 0.13, min(gap.x, gap.y));
      vec3 c = vec3(0.46, 0.115, 0.185) * (0.78 + 0.4 * hash(id)) * (0.72 + 0.56 * fbm(uv * 38.0));
      // Light rakes in from the top left.
      c *= 1.0 + 0.22 * (smoothstep(0.75, 0.95, 1.0 - f.y) - smoothstep(0.8, 0.95, f.y));
      return mix(vec3(0.235, 0.070, 0.110), c, face) * (1.12 - 0.5 * length(uv - vec2(0.4, 0.35)));
    }

    vec3 cover(vec2 uv) {
      vec2 at = behind(uv);
      vec3 wall = brick(uv);
      wall *= 1.0 - 0.5 * textureLod(uFrame, at + vec2(-0.02, -0.012) * uRect.zw * 1.5, 4.5).a;
      vec4 p = person(at);
      vec3 c = grade(p.rgb, 0.82, clamp(0.40 / exposure(), 0.9, 1.7));
      return mix(wall, c, p.a);
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#fb0a0a';
    fitText(ctx, 'DAMN.', '$', { x: 0.005 * size, y: -0.02 * size, w: 0.99 * size, h: 0.232 * size }, FACES.roman);
  },
};
