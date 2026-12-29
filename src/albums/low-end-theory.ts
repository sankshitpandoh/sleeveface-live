import type { Album } from './album';
import { arcText, FACES } from './print';

export const lowEndTheory: Album = {
  id: 'low-end-theory',
  title: 'The Low End Theory',
  artist: 'A Tribe Called Quest',
  year: 1991,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec2 at = behind(uv);
      vec4 p = person(at);
      if (p.a < 0.01) return vec3(0.008);

      // The blurred outline stands in for how far the body curves away, and the
      // blurred light for its folds. Both push the stripes around the form.
      float round = textureLod(uFrame, at, 5.5).a;
      float light = luma(textureLod(uFrame, at, 3.6).rgb) / exposure();
      float wobble = noise(uv * vec2(9.0, 5.0)) * 0.9;
      float x = uv.x * 25.0 + round * 5.0 * sign(uv.x - 0.5) + light * 1.0 + wobble;

      float stripe = floor(x), f = abs(fract(x) - 0.5) * 2.0;
      float width = 0.50 + 0.22 * hash(vec2(stripe, 1.0)) + 0.12 * (noise(uv * 30.0) - 0.5);
      float aa = fwidth(x) * 2.0;
      float ink = 1.0 - smoothstep(width - aa, width + aa, f);

      bool green = mod(stripe, 5.0) == 2.0;
      vec3 paint = green ? vec3(0.09, 0.42, 0.12) : vec3(0.90, 0.13, 0.055);
      paint *= (0.50 + 0.36 * min(light, 1.7)) * (0.82 + 0.36 * fbm(uv * vec2(70.0, 16.0)));

      // A thin painted contour holds the figure together.
      float outline = p.a * (1.0 - smoothstep(0.62, 0.95, textureLod(uFrame, at, 2.0).a));
      return mix(vec3(0.008), mix(paint * ink, vec3(0.80, 0.11, 0.05), outline * 0.9), p.a);
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#1fa13a';
    arcText(ctx, 'THE LOW END THEORY', `${size * 0.075}px ${FACES.marker}`, {
      x: size * 0.02,
      y: size * 0.92,
      radius: size * 0.86,
      angle: -0.56,
      spacing: size * 0.004,
    });
  },
};
