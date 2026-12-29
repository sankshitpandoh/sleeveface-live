import type { Album } from './album';
import { fitText } from './print';

export const remainInLight: Album = {
  id: 'remain-in-light',
  title: 'Remain in Light',
  artist: 'Talking Heads',
  year: 1980,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec2 g = (uv - vec2(0.0, 0.17)) / vec2(0.5, 0.38);
      vec2 cell = floor(g), q = fract(g);
      if (cell.y < 0.0 || cell.y > 1.0) return vec3(0.02);
      if (q.x < 0.012 || q.x > 0.988 || q.y > 0.982) return vec3(0.02);

      vec2 size = vec2(0.5, 0.38), centre = vec2(0.0, 0.17) + (cell + 0.5) * size;
      float zoom = 1.75;
      vec2 at = copyOf(uv, centre, size, zoom);
      vec4 p = person(at);
      vec3 blue = mix(vec3(0.27, 0.53, 0.78), vec3(0.36, 0.63, 0.86), q.y);
      vec3 c = mix(blue, vec3(smoothstep(0.1, 2.0, lit(p.rgb))) * vec3(0.93, 0.98, 1.0), p.a);

      // An early paint program: everything bright on the face is filled in with
      // red, one coarse pixel at a time. Eyes and mouth are too dark to catch.
      vec2 n = vec2(96.0, 74.0);
      vec2 block = (floor(q * n) + 0.5) / n;
      block.x += (hash(vec2(floor(q.y * n.y), cell.x + cell.y * 7.0)) - 0.5) * 0.03;
      vec2 there = copyOf(vec2(0.0, 0.17) + (cell + block) * size, centre, size, zoom);
      vec4 b = textureLod(uFrame, there, 1.6);
      vec4 wide = textureLod(uFrame, there, 5.0);
      float warm = smoothstep(0.02, 0.10, (b.r - b.b) / max(luma(b.rgb), 0.05));
      float filled = step(0.5, smoothstep(0.45, 0.75, lit(b.rgb)) * warm * step(0.85, b.a)) * step(0.72, wide.a)
        * step(0.80, luma(b.rgb) / max(luma(textureLod(uFrame, there, 4.2).rgb), 0.02));
      vec3 red = vec3(0.86, 0.13, 0.13) * (0.90 + 0.12 * smoothstep(0.8, 2.0, lit(p.rgb)));
      return mix(c, red, filled) + grain(uv) * 0.05;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#fff';
    // Every A in the name is upside down.
    const letters = [...'TALKINGHEADS'];
    const widths = letters.map((letter) => (letter === 'I' ? 0.5 : 1));
    const unit = 0.97 / widths.reduce((sum, w) => sum + w, 0);
    let x = 0.015;
    letters.forEach((letter, i) => {
      const w = widths[i] * unit;
      ctx.save();
      if (letter === 'A') {
        ctx.translate(0, s(0.182));
        ctx.scale(1, -1);
      }
      fitText(ctx, letter, '900 condensed $', { x: s(x), y: s(0.022), w: s(w - 0.008), h: s(0.138) });
      ctx.restore();
      x += w;
    });
    fitText(ctx, 'REMAIN IN LIGHT', '900 condensed $', { x: s(0.39), y: s(0.955), w: s(0.22), h: s(0.026) });
  },
};
