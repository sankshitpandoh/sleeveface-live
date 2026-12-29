import type { Album } from './album';
import { FACES, fitText } from './print';

export const parallelLines: Album = {
  id: 'parallel-lines',
  title: 'Parallel Lines',
  artist: 'Blondie',
  year: 1978,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Seven painted stripes, white on the outside.
      float x = uv.x * 7.0;
      float edge = fwidth(x) * 0.7;
      float white = smoothstep(-edge, edge, 0.5 - abs(fract(x * 0.5 + 0.25) - 0.5) * 2.0);
      vec2 at = behind(uv);
      float shade = textureLod(uFrame, at + vec2(-0.03, -0.012) * uRect.zw, 4.0).a;
      vec3 wall = mix(vec3(0.025), vec3(0.965, 0.955, 0.94), white) * (1.0 - 0.32 * smoothstep(0.1, 1.0, shade));

      vec4 p = person(at);
      vec3 c = photo(p.rgb, 0.8) * vec3(1.04, 0.99, 0.94);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.5);
      return mix(wall, c, p.a) + grain(uv) * 0.03;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#d9202b';
    ctx.save();
    ctx.translate(s(0.2), s(0.072));
    ctx.transform(1, -0.03, -0.08, 1, 0, 0);
    fitText(ctx, 'Blondie', '$', { x: 0, y: 0, w: s(0.58), h: s(0.13) }, FACES.script);
    ctx.fillRect(s(0.15), s(0.142), s(0.43), s(0.008));
    ctx.restore();
    fitText(ctx, 'PARALLEL LINES', 'italic 900 expanded $', { x: s(0.45), y: s(0.03), w: s(0.25), h: s(0.022) });
  },
};
