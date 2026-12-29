import type { Album } from './album';
import { fitText } from './print';

export const brat: Album = {
  id: 'brat',
  title: 'BRAT',
  artist: 'Charli xcx',
  year: 2024,
  genre: 'pop',
  shader: /* glsl */ `
    // Saved far too small and blown up again: big soft pixels.
    vec2 lowRes(vec2 uv, float n) {
      vec2 g = uv * n - 0.5, f = fract(g);
      return (floor(g) + 0.5 + smoothstep(0.0, 1.0, f)) / n;
    }

    vec3 cover(vec2 uv) {
      vec3 green = vec3(0.541, 0.812, 0.0);
      vec4 p = textureLod(uFrame, behind(lowRes(uv, 72.0)), 2.6);
      float body = smoothstep(0.35, 0.85, p.a);
      vec3 c = green * mix(0.38, 1.12, smoothstep(0.2, 1.8, lit(p.rgb)));
      c = mix(green, c, body);
      return c * (1.0 - smoothstep(0.1, 0.9, textureLod(uBackdrop, uv, 3.3).a));
    }
  `,
  // The word goes through the same low resolution as the picture.
  backdrop(ctx, size) {
    ctx.fillStyle = '#000';
    fitText(ctx, 'brat', '500 condensed $', { x: size * 0.28, y: size * 0.375, w: size * 0.44, h: size * 0.262 }, 'Arial, Helvetica, sans-serif');
  },
};
