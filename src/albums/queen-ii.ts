import type { Album } from './album';
import { FACES, fitText } from './print';

export const queenII: Album = {
  id: 'queen-ii',
  title: 'Queen II',
  artist: 'Queen',
  year: 1974,
  genre: 'rock',
  shader: /* glsl */ `
    // One face in the dark, lit from straight above.
    vec3 face(vec3 under, vec2 uv, vec2 centre) {
      vec2 q = (uv - centre) / 0.5;
      if (abs(q.x) > 0.5 || abs(q.y) > 0.5) return under;
      vec4 p = person(copyOf(uv, centre, vec2(0.5), 1.75));
      float light = lit(p.rgb);
      vec3 c = grade(p.rgb / exposure() * 0.62, 0.62, 1.0) * smoothstep(0.25, 1.5, light);
      c *= mix(1.25, 0.5, smoothstep(-0.3, 0.35, q.y)) * vec3(1.03, 0.97, 0.93);
      // The bodies dissolve into black.
      float fade = smoothstep(0.5, 0.3, length(q * vec2(1.05, 1.0)));
      return mix(under, c, p.a * fade);
    }

    vec3 cover(vec2 uv) {
      vec3 c = vec3(0.018, 0.02, 0.028) + 0.02 * smoothstep(0.6, 0.0, distance(uv, vec2(0.5, 0.35)));
      c = face(c, uv, vec2(0.50, 0.27));
      c = face(c, uv, vec2(0.225, 0.46));
      c = face(c, uv, vec2(0.775, 0.46));
      c = face(c, uv, vec2(0.50, 0.66));
      return c + grain(uv) * 0.035;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#c9ccd2';
    fitText(ctx, 'Queen II', '$', { x: size * 0.035, y: size * 0.05, w: size * 0.27, h: size * 0.095 }, FACES.blackletter);
  },
};
