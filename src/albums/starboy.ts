import type { Album } from './album';
import { fitText } from './print';

export const starboy: Album = {
  id: 'starboy',
  title: 'Starboy',
  artist: 'The Weeknd',
  year: 2016,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 red = mix(vec3(0.93, 0.035, 0.17), vec3(0.72, 0.02, 0.13), smoothstep(0.1, 1.0, uv.y));
      red *= 0.94 + 0.12 * fbm(uv * 7.0);
      // The title is behind the head.
      vec3 c = scenery(red, uv);

      vec2 at = behind(uv);
      vec4 p = person(at);
      // Lit by a blue lamp, with the red wall bouncing off one side.
      float light = lit(p.rgb);
      vec3 blue = mix(vec3(0.006, 0.008, 0.035), vec3(0.02, 0.17, 0.62), smoothstep(0.25, 1.5, light));
      blue = mix(blue, vec3(0.16, 0.52, 0.98), smoothstep(1.4, 2.9, light));
      float rim = clamp(p.a - textureLod(uFrame, at + vec2(0.02, 0.0) * uRect.zw, 3.0).a, 0.0, 1.0);
      blue += vec3(0.75, 0.03, 0.12) * rim * 0.7;
      c = mix(c, blue, p.a);
      return c + grain(uv) * 0.09;
    }
  `,
  backdrop(ctx, size) {
    ctx.fillStyle = '#f5cf1b';
    fitText(ctx, 'STARBOY', '900 condensed $', { x: size * 0.012, y: size * 0.02, w: size * 0.976, h: size * 0.2 });
  },
};
