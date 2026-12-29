import type { Album } from './album';
import { fitText } from './print';

export const heroes: Album = {
  id: 'heroes',
  title: '“Heroes”',
  artist: 'David Bowie',
  year: 1977,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // A studio wall, brighter behind the head, printed on coarse paper.
      float wall = 0.27 - 0.20 * length((uv - vec2(0.45, 0.4)) * vec2(0.9, 1.1));
      wall += (fbm(uv * 9.0) - 0.5) * 0.04;

      vec2 at = behind(uv);
      vec4 p = person(at);
      // Local contrast makes skin look sculpted, like the hard flash of the photo.
      float detail = luma(p.rgb) - luma(textureLod(uFrame, at, 4.0).rgb);
      float light = lit(p.rgb + detail * 0.9);
      float tone = smoothstep(0.35, 2.15, light);
      return vec3(mix(wall, mix(0.02, 0.97, tone), p.a)) + grain(uv) * 0.07;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#f4f4f2';
    fitText(ctx, '“HEROES” DAVID BOWIE', '900 expanded $', { x: size * 0.49, y: size * 0.026, w: size * 0.36, h: size * 0.022 });
  },
};
