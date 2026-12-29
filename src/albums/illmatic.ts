import type { Album } from './album';
import { FACES, fitText } from './print';

export const illmatic: Album = {
  id: 'illmatic',
  title: 'Illmatic',
  artist: 'Nas',
  year: 1994,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // One apartment block: brick with a grid of windows, a few of them lit.
    vec3 block(vec2 q, vec2 count, float seed) {
      vec2 g = q * count, id = floor(g), f = fract(g);
      vec3 wall = vec3(0.43, 0.215, 0.160) * (0.85 + 0.3 * fbm(q * 30.0 + seed));
      float pane = step(0.26, f.x) * step(f.x, 0.74) * step(0.22, f.y) * step(f.y, 0.78);
      float lit = step(0.84, hash(id + seed));
      vec3 glass = mix(vec3(0.115, 0.090, 0.085), vec3(0.88, 0.70, 0.42), lit);
      return mix(wall, glass, pane);
    }

    vec3 street(vec2 uv) {
      vec3 c = mix(vec3(0.60, 0.545, 0.50), vec3(0.76, 0.66, 0.56), smoothstep(0.0, 0.62, uv.y));
      // Far block, then the two sides of the street running to a vanishing point.
      if (uv.x > 0.36 && uv.x < 0.60 && uv.y > 0.25 && uv.y < 0.62) c = mix(c, block((uv - vec2(0.36, 0.25)) / vec2(0.24, 0.37), vec2(8.0, 10.0), 3.0), 0.6);
      float left = (0.40 - uv.x) / 0.40, right = (uv.x - 0.58) / 0.42;
      if (left > 0.0) {
        float top = mix(0.30, 0.02, left), floorY = mix(0.62, 0.78, left);
        if (uv.y > top && uv.y < floorY) c = block(vec2(1.0 / (0.35 + left), (uv.y - top) / (floorY - top)), vec2(6.0, 13.0), 1.0);
      }
      if (right > 0.0) {
        float top = mix(0.27, -0.06, right), floorY = mix(0.62, 0.80, right);
        if (uv.y > top && uv.y < floorY) c = block(vec2(1.0 / (0.35 + right), (uv.y - top) / (floorY - top)), vec2(6.0, 14.0), 2.0);
      }
      float road = smoothstep(0.605, 0.63, uv.y - 0.36 * max(abs(uv.x - 0.49) - 0.09, 0.0));
      return mix(c, vec3(0.36, 0.30, 0.275) + 0.10 * fbm(uv * vec2(14.0, 60.0)), road);
    }

    vec3 cover(vec2 uv) {
      vec3 c = street(uv);
      vec2 at = behind(uv);
      vec4 p = textureLod(uFrame, at, 0.8);
      float light = luma(p.rgb) / exposure();
      // A double exposure: strongest over the face, thinning out at the edges.
      vec3 portrait = mix(vec3(0.115, 0.065, 0.055), vec3(0.955, 0.745, 0.575), smoothstep(0.1, 2.0, light));
      portrait = mix(portrait, grade(p.rgb, 0.7, clamp(0.45 / exposure(), 0.9, 1.8)), 0.3);
      float body = smoothstep(0.35, 0.8, textureLod(uFrame, at, 2.0).a);
      c = mix(c, portrait, body * 0.83);
      c = mix(vec3(luma(c)), c, 0.9) * vec3(1.03, 0.97, 0.90);
      return c * (1.08 - 0.45 * dot(uv - 0.5, uv - 0.5)) + grain(uv) * 0.055;
    }
  `,
  print(ctx, size) {
    const nas = { x: 0.575 * size, y: 0.035 * size, w: 0.38 * size, h: 0.24 * size };
    // A black halo in several passes stands in for the heavy outline.
    ctx.fillStyle = '#120505';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      fitText(ctx, 'nas', '$', { ...nas, x: nas.x + Math.cos(a) * size * 0.009, y: nas.y + Math.sin(a) * size * 0.009 }, FACES.blackletter);
    }
    ctx.fillStyle = '#7d1a1c';
    fitText(ctx, 'nas', '$', nas, FACES.blackletter);
    ctx.fillStyle = '#efe7dc';
    fitText(ctx, 'ill', '$', { x: 0.045 * size, y: 0.845 * size, w: 0.075 * size, h: 0.075 * size }, FACES.blackletter);
    ctx.fillStyle = '#120c0a';
    fitText(ctx, 'matic', '900 condensed $', { x: 0.128 * size, y: 0.87 * size, w: 0.135 * size, h: 0.05 * size });
  },
};
