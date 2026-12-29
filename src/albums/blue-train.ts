import type { Album } from './album';
import { FACES, fitText } from './print';

export const blueTrain: Album = {
  id: 'blue-train',
  title: 'Blue Train',
  artist: 'John Coltrane',
  year: 1958,
  genre: 'jazz',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec4 p = person(behind(uv));
      // One ink on black paper: only what catches the lamp is printed.
      float light = lit(p.rgb);
      light = smoothstep(0.15, 2.1, light);
      vec3 ink = mix(vec3(0.02, 0.05, 0.06), vec3(0.15, 0.69, 0.77), light);
      ink = mix(ink, vec3(0.55, 0.90, 0.92), smoothstep(0.75, 1.0, light) * 0.5);
      vec3 room = vec3(0.025, 0.045, 0.052) + vec3(0.01, 0.08, 0.09) * smoothstep(0.7, 0.1, distance(uv, vec2(0.8, 0.7)));
      return mix(room, ink, p.a) + grain(uv) * 0.045;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#4db53c';
    fitText(ctx, 'john coltrane', '$', { x: s(0.42), y: s(0.028), w: s(0.53), h: s(0.066) }, FACES.slab);
    ctx.fillStyle = '#e9efec';
    fitText(ctx, 'BLUE TRAIN', '$', { x: s(0.05), y: s(0.118), w: s(0.3), h: s(0.026) }, FACES.slab);
    fitText(ctx, 'blue note 1577', '$', { x: s(0.645), y: s(0.116), w: s(0.305), h: s(0.028) }, FACES.slab);
  },
};
