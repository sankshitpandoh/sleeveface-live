import type { Album } from './album';
import { fitText } from './print';

export const currents: Album = {
  id: 'currents',
  title: 'Currents',
  artist: 'Tame Impala',
  year: 2015,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec2 at = behind(uv);
      // The person parts the lines like a stone in a stream. Further down the
      // flow gets turbulent.
      float near = 0.0, wide = 0.0;
      for (float i = 0.0; i < 12.0; i++) {
        vec2 dir = vec2(cos(i * 2.4), sin(i * 2.4)) * sqrt((i + 0.5) / 12.0);
        near += textureLod(uFrame, at + dir * 0.09 * uRect.zw, 4.5).a / 12.0;
        wide += textureLod(uFrame, at + dir * 0.22 * uRect.zw, 5.5).a / 12.0;
      }
      float rough = smoothstep(0.35, 1.0, uv.y) * smoothstep(0.02, 0.5, wide);
      vec2 q = uv * 3.4 - vec2(0.0, uTime * 0.05);
      vec2 swirl = vec2(fbm(q + 1.7), fbm(q + 8.3)) - 0.5;
      float flow = dot(uv, normalize(vec2(-0.55, 1.0))) + near * 0.17 + wide * 0.10;
      flow += rough * (dot(swirl, vec2(0.55, 0.42)));
      float line = flow * 66.0;
      float aa = fwidth(line);
      float ink = smoothstep(0.25 - aa * 0.5, 0.25 + aa * 0.5, abs(fract(line) - 0.5));
      ink = mix(ink, 0.5, smoothstep(0.6, 1.3, aa));
      vec3 lilac = mix(vec3(0.42, 0.33, 0.62), vec3(0.74, 0.60, 0.80), smoothstep(0.1, 0.9, uv.y));
      vec3 night = mix(vec3(0.14, 0.085, 0.24), vec3(0.075, 0.045, 0.10), uv.y);
      vec3 c = mix(night, lilac, ink * smoothstep(-0.15, 0.4, uv.y + 0.25 * (1.0 - uv.x)));

      // The red wake: a beam from the corner that breaks up behind the person.
      float along = dot(uv, normalize(vec2(0.82, 1.0)));
      float off = dot(uv, normalize(vec2(1.0, -0.82))) + rough * (swirl.x + swirl.y) * 0.5;
      float width = mix(0.011, 0.055, smoothstep(0.0, 0.75, along));
      float beam = 1.0 - smoothstep(width, width + 0.004, abs(off - 0.0));
      vec3 hot = mix(vec3(0.96, 0.12, 0.22), vec3(0.98, 0.62, 0.20), smoothstep(0.85, 1.3, along));
      c = mix(c, hot, beam);

      // Polished chrome: the face is still there, wrapped in reflections.
      vec4 p = person(at);
      vec2 px = 0.012 * uRect.zw;
      float light = lit(p.rgb);
      float dx = textureLod(uFrame, at + vec2(px.x, 0.0), 3.0).a - textureLod(uFrame, at - vec2(px.x, 0.0), 3.0).a;
      float dy = textureLod(uFrame, at + vec2(0.0, px.y), 3.0).a - textureLod(uFrame, at - vec2(0.0, px.y), 3.0).a;
      float tone = smoothstep(0.1, 2.3, light);
      // Dark horizon in the middle of the range, bright sky above it.
      float t = tone + 0.10 * dy;
      float chrome = mix(0.10, 0.62, smoothstep(0.0, 0.30, t)) - 0.45 * smoothstep(0.30, 0.42, t) + 0.80 * smoothstep(0.44, 0.78, t);
      vec3 steel = mix(vec3(0.05, 0.04, 0.08), vec3(0.95, 0.94, 0.98), clamp(chrome, 0.0, 1.0));
      steel = mix(steel, vec3(0.45, 0.33, 0.62), smoothstep(0.15, 0.7, length(vec2(dx, dy))) * 0.6);
      steel += smoothstep(1.9, 2.6, light) * 0.25;
      return mix(c, steel, p.a);
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#f0b429';
    fitText(ctx, 'TAME IMPALA', '900 expanded $', { x: size * 0.045, y: size * 0.022, w: size * 0.2, h: size * 0.02 });
    fitText(ctx, 'CURRENTS', '900 expanded $', { x: size * 0.79, y: size * 0.022, w: size * 0.165, h: size * 0.02 });
  },
};
