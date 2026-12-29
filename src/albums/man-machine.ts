import type { Album } from './album';
import { fitText } from './print';

export const manMachine: Album = {
  id: 'man-machine',
  title: 'The Man-Machine',
  artist: 'Kraftwerk',
  year: 1978,
  genre: 'rock',
  shader: /* glsl */ `
    // One of the four: powdered face, black hair, red shirt.
    vec3 robot(vec3 under, vec2 uv, vec2 centre, float size) {
      vec2 q = (uv - centre) / size;
      if (q.y < -0.5) return under;
      // Shirts carry on down to the bottom of the sleeve.
      vec2 at = copyOf(vec2(uv.x, min(uv.y, centre.y + 0.47 * size)), centre, vec2(size), 0.92 / size);
      if (at.x < 0.0 || at.x > 1.0) return under;
      vec4 p = person(at);
      p.a *= smoothstep(0.62, 0.48, abs(q.x));
      float light = lit(p.rgb);
      vec3 face = mix(vec3(0.05, 0.012, 0.016), vec3(0.98, 0.86, 0.80), smoothstep(0.38, 1.75, light));
      vec3 shirt = mix(vec3(0.50, 0.01, 0.035), vec3(0.94, 0.075, 0.09), smoothstep(0.05, 0.7, light));
      float skin = smoothstep(0.55, 0.85, light);
      vec3 c = mix(shirt, face, max(skin, smoothstep(0.23, 0.15, q.y)));
      float shade = textureLod(uFrame, at + vec2(0.05, -0.01) * uRect.zw, 4.0).a * smoothstep(0.6, 0.45, abs(q.x));
      under *= 1.0 - 0.35 * shade;
      return mix(under, c, p.a);
    }

    vec3 cover(vec2 uv) {
      vec3 c = mix(vec3(0.90, 0.055, 0.085), vec3(0.76, 0.03, 0.06), length(uv - vec2(0.6, 0.5)));
      c = robot(c, uv, vec2(0.875, 0.385), 0.40);
      c = robot(c, uv, vec2(0.735, 0.475), 0.47);
      c = robot(c, uv, vec2(0.560, 0.600), 0.56);
      c = robot(c, uv, vec2(0.400, 0.740), 0.66);
      return c + grain(uv) * 0.03;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.save();
    ctx.translate(s(0.035), s(0.33));
    ctx.rotate(-0.6);
    // Slanted bands across the corner, like a constructivist poster.
    ctx.fillStyle = '#0c0a0b';
    ctx.fillRect(s(-0.3), s(-0.4), s(1.1), s(0.4));
    ctx.fillStyle = '#f6f3ee';
    fitText(ctx, 'KRAFTWERK', '900 condensed $', { x: s(0.03), y: s(-0.1), w: s(0.42), h: s(0.082) });
    for (const y of [-0.1, -0.066, -0.032]) ctx.fillRect(s(0.47), s(y), s(0.4), s(0.014));
    ctx.fillStyle = '#0c0a0b';
    fitText(ctx, 'THE', '900 condensed $', { x: s(-0.045), y: s(0.088), w: s(0.055), h: s(0.04) });
    fitText(ctx, 'M', '900 condensed $', { x: s(0.02), y: s(0.018), w: s(0.1), h: s(0.115) });
    fitText(ctx, 'AN·MACHINE', '900 condensed $', { x: s(0.13), y: s(0.018), w: s(0.42), h: s(0.062) });
    ctx.fillRect(s(0.13), s(0.092), s(0.42), s(0.01));
    ctx.restore();
    ctx.save();
    ctx.translate(s(0.05), s(0.6));
    ctx.rotate(0.97);
    ['ЧЕЛОВЕК·МАШИНА', 'DIE MENSCH·MASCHINE', 'L’HOMME·MACHINE'].forEach((line, i) => {
      fitText(ctx, line, '800 condensed $', { x: s(0.03 * i), y: s(-0.03 + i * 0.03), w: s([0.27, 0.29, 0.24][i]), h: s(0.02) });
    });
    ctx.restore();
  },
};
