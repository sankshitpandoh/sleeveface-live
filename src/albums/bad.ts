import type { Album } from './album';
import { FACES, fitText } from './print';

export const bad: Album = {
  id: 'bad',
  title: 'Bad',
  artist: 'Michael Jackson',
  year: 1987,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec4 p = person(behind(uv));
      vec3 c = photo(p.rgb, 0.95);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.6);
      return mix(vec3(0.985), c, p.a);
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#0a0a0a';
    ctx.save();
    ctx.translate(size, 0);
    ctx.rotate(Math.PI / 2);
    fitText(ctx, 'MICHAEL JACKSON', '900 condensed $', { x: s(-0.012), y: s(0.012), w: s(1.024), h: s(0.15) });
    ctx.restore();
    // Sprayed on by hand, over the edge of the name.
    ctx.save();
    ctx.translate(s(0.56), s(0.17));
    ctx.rotate(-0.04);
    ctx.fillStyle = '#e8101c';
    fitText(ctx, 'BAD', '$', { x: 0, y: 0, w: s(0.31), h: s(0.15) }, FACES.marker);
    ctx.restore();
  },
};
