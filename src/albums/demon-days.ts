import type { Album } from './album';
import { fitText } from './print';

export const demonDays: Album = {
  id: 'demon-days',
  title: 'Demon Days',
  artist: 'Gorillaz',
  year: 2005,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // Shadow, middle and light colour for each of the four characters.
    const vec3 INKS[12] = vec3[12](
      vec3(0.20, 0.07, 0.15), vec3(0.56, 0.36, 0.40), vec3(0.80, 0.60, 0.58),
      vec3(0.30, 0.10, 0.06), vec3(0.74, 0.47, 0.25), vec3(0.93, 0.74, 0.45),
      vec3(0.05, 0.16, 0.17), vec3(0.33, 0.56, 0.38), vec3(0.62, 0.78, 0.52),
      vec3(0.21, 0.12, 0.19), vec3(0.45, 0.31, 0.38), vec3(0.72, 0.55, 0.60)
    );

    vec3 cover(vec2 uv) {
      vec3 ground = vec3(0.0, 0.075, 0.115);
      vec2 g = (uv - vec2(0.035, 0.11)) / vec2(0.475, 0.398);
      vec2 cell = floor(g), q = fract(g) / vec2(0.958, 0.946);
      if (any(lessThan(cell, vec2(0))) || any(greaterThan(cell, vec2(1))) || any(greaterThan(q, vec2(1)))) return ground;

      vec2 size = vec2(0.455, 0.3765);
      vec2 centre = vec2(0.035, 0.11) + cell * vec2(0.475, 0.398) + size * 0.5;
      // Left and right columns look at each other.
      vec2 at = copyOf(vec2(cell.x > 0.5 ? 2.0 * centre.x - uv.x : uv.x, uv.y), centre, size, 2.25);
      vec4 p = person(at);

      // Flat cartoon colours...
      int ink = int(cell.x + cell.y * 2.0) * 3;
      float light = lit(oil(at));
      vec3 c = mix(INKS[ink], INKS[ink + 1], smoothstep(0.62, 0.68, light));
      c = mix(c, INKS[ink + 2], smoothstep(1.42, 1.5, light));
      c *= mix(0.72, 1.0, smoothstep(0.16, 0.22, light));
      // ...inside a drawn outline.
      vec2 px = 0.0065 * uRect.zw;
      float dx = lit(textureLod(uFrame, at + vec2(px.x, 0.0), 1.0).rgb) - lit(textureLod(uFrame, at - vec2(px.x, 0.0), 1.0).rgb);
      float dy = lit(textureLod(uFrame, at + vec2(0.0, px.y), 1.0).rgb) - lit(textureLod(uFrame, at - vec2(0.0, px.y), 1.0).rgb);
      c *= 1.0 - 0.85 * smoothstep(0.42, 0.75, length(vec2(dx, dy)));
      float rim = smoothstep(0.2, 0.45, textureLod(uFrame, at, 1.0).a);
      return mix(mix(vec3(0.995), vec3(0.06, 0.04, 0.06), rim), c, p.a);
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#fff';
    fitText(ctx, 'GORILLAZ', '500 $', { x: size * 0.39, y: size * 0.036, w: size * 0.22, h: size * 0.034 }, 'Futura, "Century Gothic", "Archivo Variable", sans-serif');
    fitText(ctx, 'DEMON DAYS', '500 $', { x: size * 0.388, y: size * 0.93, w: size * 0.224, h: size * 0.027 }, 'Futura, "Century Gothic", "Archivo Variable", sans-serif');
  },
};
