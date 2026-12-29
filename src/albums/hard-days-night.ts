import type { Album } from './album';
import { fitText } from './print';

export const hardDaysNight: Album = {
  id: 'hard-days-night',
  title: 'A Hard Day’s Night',
  artist: 'The Beatles',
  year: 1964,
  genre: 'rock',
  shader: /* glsl */ `
    const vec4 GRID = vec4(0.012, 0.175, 0.976, 0.785);
    const vec2 CELLS = vec2(5.0, 4.0);

    vec3 cover(vec2 uv) {
      vec3 blue = vec3(0.0, 0.275, 0.560);
      vec2 g = (uv - GRID.xy) / GRID.zw * CELLS;
      if (!inside(g / CELLS)) return blue;

      // Rounded photo inside each cell.
      vec2 cell = floor(g), q = fract(g) - 0.5;
      vec2 corner = max(abs(q) - vec2(0.455, 0.455) + 0.06, 0.0);
      float photo = 1.0 - smoothstep(0.052, 0.062, length(corner));

      // Every photo is the same window, a moment later than the one after it.
      float age = cell.y * CELLS.x + cell.x;
      vec4 c = past(through(vec2(0.5) + q, vec2(0.5), vec2(1.0), 0.95), age);
      float light = luma(c.rgb) / exposure();
      float ink = smoothstep(0.45, 1.25, light);
      vec3 paper = vec3(0.83 - 0.1 * q.y);
      return mix(blue, mix(paper, vec3(0.05 + 0.9 * ink), smoothstep(0.4, 0.65, c.a)), photo);
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, s(0.075));
    ctx.fillRect(0, s(0.15), size, s(0.007));
    ctx.fillRect(0, s(0.972), size, s(0.007));
    ctx.fillStyle = '#111';
    fitText(ctx, 'THE BEATLES', '900 expanded $', { x: s(0.02), y: s(0.018), w: s(0.5), h: s(0.04) });
    fitText(ctx, 'stereo', '900 expanded $', { x: s(0.86), y: s(0.026), w: s(0.115), h: s(0.024) });
    ctx.fillStyle = '#e3262e';
    fitText(ctx, 'A HARD DAY’S NIGHT', '600 expanded $', { x: s(0.02), y: s(0.092), w: s(0.955), h: s(0.042) });
  },
};
