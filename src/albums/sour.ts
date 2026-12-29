import type { Album } from './album';
import { advisory } from './print';

export const sour: Album = {
  id: 'sour',
  title: 'SOUR',
  artist: 'Olivia Rodrigo',
  year: 2021,
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Seamless paper backdrop, a touch brighter in the middle.
      vec3 paper = mix(vec3(0.540, 0.470, 0.765), vec3(0.455, 0.385, 0.690), length(uv - vec2(0.45, 0.45)) * 1.1);
      paper += (fbm(uv * 34.0) - 0.5) * 0.045 + grain(uv) * 0.02;

      vec4 p = person(behind(uv));
      return mix(paper, grade(p.rgb, 1.0, 1.18), p.a);
    }
  `,
  print: (ctx, size) => advisory(ctx, size * 0.865, size * 0.905, size * 0.1),
};
