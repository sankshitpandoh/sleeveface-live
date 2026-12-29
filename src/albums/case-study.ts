import type { Album } from './album';
import { advisory } from './print';

export const caseStudy: Album = {
  id: 'case-study',
  title: 'CASE STUDY 01',
  artist: 'Daniel Caesar',
  year: 2019,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Evening sky, lighter towards the bottom.
      vec3 sky = mix(vec3(0.255, 0.405, 0.545), vec3(0.815, 0.835, 0.895), smoothstep(-0.05, 0.95, uv.y));

      // A long exposure: the silhouette smears sideways and stays out of focus.
      vec2 p = behind(uv);
      float shape = 0.0;
      for (int i = -4; i <= 4; i++) {
        shape += textureLod(uFrame, p + vec2(float(i) * 0.0085 * uRect.z, 0.0), 2.5).a;
      }
      shape = smoothstep(0.22, 0.78, shape / 9.0);

      vec3 c = mix(sky, vec3(0.022, 0.018, 0.016), shape);
      return c + grain(uv) * mix(0.15, 0.03, shape);
    }
  `,
  print: (ctx, size) => advisory(ctx, size * 0.04, size * 0.84, size * 0.19),
};
