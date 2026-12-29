import type { Album } from './album';
import type { Ctx } from './print';

/** A chain from one point to another, links alternating between front and side view. */
function chain(ctx: Ctx, size: number, x0: number, y0: number, x1: number, y1: number) {
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const link = 0.021;
  const count = Math.hypot(x1 - x0, y1 - y0) / link;
  for (const [dx, dy, colour] of [[0.002, 0.002, '#1d2023'], [0, 0, '#757b80'], [-0.001, -0.0015, '#dfe4e8']] as const) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = size * (colour === '#dfe4e8' ? 0.0014 : 0.0045);
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.translate((x0 + dx + Math.cos(angle) * link * i) * size, (y0 + dy + Math.sin(angle) * link * i) * size);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.0135, size * (i % 2 ? 0.0012 : 0.0062), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export const prettySad: Album = {
  id: 'pretty-sad',
  title: 'you seem pretty sad for a girl so in love',
  artist: 'Olivia Rodrigo',
  year: 2026,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 sky = mix(vec3(0.355, 0.530, 0.640), vec3(0.545, 0.705, 0.770), smoothstep(0.0, 1.0, uv.y));
      vec2 q = vec2(uv.x * 1.6 + uv.y * 1.1 + uTime * 0.008, uv.y * 4.2 - uv.x * 1.5);
      float wisp = smoothstep(0.46, 0.85, fbm(q + 0.5 * fbm(q * 2.2)));
      sky = mix(sky, vec3(0.80, 0.865, 0.885), wisp * 0.5);

      // Hanging upside down from the swing, and swinging.
      float a = 0.09 * sin(uTime * 1.1);
      vec2 pivot = vec2(0.5, -0.4), d = uv - pivot;
      vec2 swung = pivot + mat2(cos(a), sin(a), -sin(a), cos(a)) * d;
      vec4 p = person(behind(vec2(swung.x, 1.0 - swung.y)));
      vec3 c = photo(p.rgb, 0.92) * vec3(1.05, 1.0, 0.93);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.4);
      return mix(sky, c, p.a) + grain(uv) * 0.05;
    }
  `,
  print(ctx, size) {
    chain(ctx, size, 0.02, -0.01, 0.27, 0.4);
    chain(ctx, size, 0.5, -0.01, 0.75, 0.4);
  },
};
