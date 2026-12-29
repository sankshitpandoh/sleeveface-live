import type { Album } from './album';
import { advisory } from './print';

export const darkFantasy: Album = {
  id: 'dark-fantasy',
  title: 'My Beautiful Dark Twisted Fantasy',
  artist: 'Kanye West',
  year: 2010,
  genre: 'hip-hop',
  shader: /* glsl */ `
    const float LO = 0.31, HI = 0.69, CELLS = 10.0;

    vec3 cover(vec2 uv) {
      // Red paint on canvas: broad strokes, then the weave.
      float strokes = fbm(vec2(uv.x * 5.0 + uv.y * 2.0, uv.y * 26.0));
      float weave = sin(uv.x * 900.0) * sin(uv.y * 900.0);
      vec3 red = vec3(0.925, 0.115, 0.225) + (strokes - 0.5) * vec3(0.10, 0.07, 0.07) + weave * 0.008;

      vec2 slot = (uv - LO) / (HI - LO);
      if (inside(slot)) {
        // One averaged sample per cell, so the mosaic does not shimmer.
        vec2 cell = (floor(slot * CELLS) + 0.5) / CELLS;
        float zoom = 1.5;
        float level = log2((HI - LO) * uRect.w * zoom / CELLS * float(textureSize(uFrame, 0).y)) - 1.0;
        vec3 c = textureLod(uFrame, through(mix(vec2(LO), vec2(HI), cell), vec2(0.5), vec2(HI - LO), zoom), level).rgb;
        return grade(c, 1.35, 1.15);
      }
      // Gilt frame, lit from the top left.
      vec2 edge = abs(uv - 0.5) - (HI - LO) * 0.5;
      if (max(edge.x, edge.y) < 0.013) {
        float shine = 0.5 + 0.5 * sin((uv.x + uv.y) * 9.0 + 0.6);
        return mix(vec3(0.80, 0.52, 0.16), vec3(0.98, 0.80, 0.36), shine);
      }
      return red;
    }
  `,
  print: (ctx, size) => advisory(ctx, size * 0.865, size * 0.89, size * 0.115),
};
