import type { Album } from './album';
import { FACES, fitText } from './print';

export const nothingWasTheSame: Album = {
  id: 'nothing-was-the-same',
  title: 'Nothing Was the Same',
  artist: 'Drake',
  year: 2013,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 sky = mix(vec3(0.075, 0.375, 0.745), vec3(0.400, 0.700, 0.915), smoothstep(0.0, 1.0, uv.y));
      vec2 q = uv * vec2(3.2, 4.6) + vec2(uTime * 0.012, 0.0);
      float puff = fbm(q + 0.35 * fbm(q * 3.0));
      float cloud = smoothstep(0.50, 0.76, puff);
      vec3 white = mix(vec3(0.70, 0.83, 0.93), vec3(0.985, 0.99, 1.0), smoothstep(0.52, 0.82, fbm(q + vec2(0.05, 0.09))+ 0.12));
      vec3 c = mix(sky, white, cloud * 0.88);

      vec2 at = behind(uv);
      vec3 paint = grade(oil(at), 0.98, clamp(0.46 / exposure(), 0.95, 1.9)) * vec3(1.02, 0.98, 0.91);
      c = mix(c, paint, person(at).a);
      // Canvas and bristle marks over everything.
      return c + (fbm(vec2(uv.x * 60.0 + uv.y * 25.0, uv.y * 190.0)) - 0.5) * 0.05;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#fff';
    fitText(ctx, 'DRAKE', '$', { x: 0.055 * size, y: 0.9 * size, w: 0.19 * size, h: 0.04 * size }, FACES.pen);
    fitText(ctx, 'NOTHING WAS THE SAME', '$', { x: 0.06 * size, y: 0.95 * size, w: 0.18 * size, h: 0.014 * size }, FACES.pen);
  },
};
