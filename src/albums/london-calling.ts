import type { Album } from './album';
import { type Ctx, FAMILY, fitText } from './print';

/** Cut-out letters that jump up and down a little. */
function jumble(ctx: Ctx, letters: readonly (readonly [string, number, number, number, number, number])[], size: number) {
  for (const [letter, x, y, w, h, tilt] of letters) {
    ctx.save();
    ctx.translate((x + w / 2) * size, (y + h / 2) * size);
    ctx.rotate(tilt);
    fitText(ctx, letter, '900 $', { x: (-w / 2) * size, y: (-h / 2) * size, w: w * size, h: h * size }, FAMILY);
    ctx.restore();
  }
}

export const londonCalling: Album = {
  id: 'london-calling',
  title: 'London Calling',
  artist: 'The Clash',
  year: 1979,
  genre: 'rock',
  shader: /* glsl */ `
    // Out of focus stage lights and amplifiers.
    float club(vec2 uv) {
      float c = 0.30 + 0.26 * fbm(uv * vec2(3.0, 5.0) + 2.0);
      c += 0.30 * smoothstep(0.17, 0.0, distance(uv, vec2(0.70, 0.12)));
      c += 0.24 * smoothstep(0.13, 0.0, distance(uv, vec2(0.93, 0.22)));
      c -= 0.24 * smoothstep(0.03, 0.0, abs(uv.y - 0.36) - 0.07) * step(0.3, noise(uv * vec2(9.0, 1.0)));
      float spot = smoothstep(0.55, 0.0, length((uv - vec2(0.72, 0.95)) * vec2(1.0, 2.6)));
      return mix(c, 0.92, spot * 0.8);
    }

    vec3 cover(vec2 uv) {
      vec2 at = behind(uv);
      vec4 c = textureLod(uFrame, at, 0.0);
      // Shaken camera: the edges of the person smear along the swing.
      float light = 0.0, body = 0.0;
      for (float i = -4.0; i <= 4.0; i++) {
        vec4 s = textureLod(uFrame, at + vec2(0.0035, 0.0022) * i * uRect.zw, 1.0);
        light += luma(s.rgb);
        body += s.a;
      }
      float edge = 1.0 - smoothstep(0.55, 1.0, body / 9.0);
      light = mix(luma(c.rgb), light / 9.0, 0.25 + 0.75 * edge) / exposure();
      float tone = mix(0.035, 0.93, smoothstep(0.3, 2.3, light));
      float g = mix(club(uv), tone, smoothstep(0.3, 0.75, body / 9.0));
      return vec3(g) * vec3(1.0, 0.99, 0.95) + grain(uv) * 0.17;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#ee7ba6';
    jumble(ctx, [
      ['L', 0.055, 0.015, 0.105, 0.118, 0.02], ['O', 0.052, 0.148, 0.12, 0.124, -0.05], ['N', 0.058, 0.288, 0.118, 0.122, 0.03],
      ['D', 0.06, 0.424, 0.112, 0.122, -0.03], ['O', 0.052, 0.558, 0.12, 0.122, 0.04], ['N', 0.056, 0.692, 0.12, 0.12, -0.02],
    ], size);
    ctx.fillStyle = '#0f9a5b';
    jumble(ctx, [
      ['C', 0.045, 0.832, 0.125, 0.142, -0.04], ['A', 0.172, 0.836, 0.135, 0.134, 0.03], ['L', 0.312, 0.832, 0.09, 0.138, -0.02],
      ['L', 0.41, 0.836, 0.09, 0.136, 0.02], ['I', 0.51, 0.832, 0.05, 0.138, -0.03], ['N', 0.572, 0.834, 0.128, 0.136, 0.02],
      ['G', 0.712, 0.83, 0.132, 0.144, 0.03],
    ], size);
    ctx.fillStyle = '#f3f3ee';
    fitText(ctx, 'The Clash', 'italic 900 $', { x: size * 0.195, y: size * 0.055, w: size * 0.36, h: size * 0.062 });
  },
};
