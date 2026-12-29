import type { Album } from './album';
import { fitText } from './print';

export const showgirl: Album = {
  id: 'showgirl',
  title: 'The Life of a Showgirl',
  artist: 'Taylor Swift',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    // Shards of the same photo, cut up and laid back slightly wrong:
    // centre, half size; and turn, shift x, shift y, tint.
    const vec4 PLACE[6] = vec4[6](
      vec4(0.10, 0.12, 0.12, 0.10), vec4(0.33, 0.17, 0.10, 0.075), vec4(0.10, 0.40, 0.085, 0.14),
      vec4(0.88, 0.10, 0.13, 0.09), vec4(0.07, 0.82, 0.10, 0.12), vec4(0.86, 0.86, 0.15, 0.10)
    );
    const vec4 CUT[6] = vec4[6](
      vec4(0.05, 0.05, 0.03, 0.30), vec4(-0.06, -0.04, 0.05, 0.16), vec4(0.12, 0.09, -0.02, 0.10),
      vec4(-0.35, -0.06, 0.03, 0.26), vec4(-0.05, 0.07, 0.02, 0.05), vec4(0.42, -0.07, -0.05, 0.18)
    );

    vec3 scene(vec2 uv) {
      // Cloudy bath water with soft light from above.
      float milk = fbm(uv * 2.6 + 0.6 * fbm(uv * 3.1 + uTime * 0.05));
      vec3 water = mix(vec3(0.045, 0.33, 0.27), vec3(0.29, 0.66, 0.54), smoothstep(0.2, 0.75, milk));
      vec2 at = behind(uv + 0.0025 * vec2(sin(uv.y * 30.0 + uTime), cos(uv.x * 26.0 + uTime * 1.2)));
      vec4 p = person(at);
      vec3 body = photo(p.rgb, 0.9) * vec3(1.03, 1.0, 0.82);
      body = mix(body, vec3(0.10, 0.38, 0.29) * (0.5 + 0.9 * lit(p.rgb)), 0.26 + 0.42 * smoothstep(0.55, 0.95, uv.y));
      // The water line laps over the edge of the body.
      float deep = textureLod(uFrame, at, 5.0).a;
      return mix(water, body, p.a * smoothstep(0.1, 0.6, deep));
    }

    vec3 cover(vec2 uv) {
      vec2 look = uv;
      float tint = 0.0, rim = 0.0;
      for (int i = 0; i < 6; i++) {
        float a = CUT[i].x;
        vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (uv - PLACE[i].xy);
        vec2 d = PLACE[i].zw - abs(q);
        float edge = min(d.x, d.y);
        if (edge > 0.0) {
          look = PLACE[i].xy + q + CUT[i].yz;
          tint = CUT[i].w;
          rim = smoothstep(0.004, 0.0, edge);
        }
      }
      vec3 c = scene(look);
      c = mix(c, vec3(0.60, 0.85, 0.74), tint);
      c = mix(c, vec3(0.88, 0.99, 0.93), rim * 0.55);
      // Glints where the surface catches the lamps.
      float a1 = noise(uv * vec2(20.0, 15.0) + uTime * 0.25), a2 = noise(uv * vec2(17.0, 19.0) - uTime * 0.21 + 5.0);
      float glint = pow(1.0 - min(abs(a1 - a2) * 3.4, 1.0), 9.0) * smoothstep(0.60, 0.80, noise(uv * 4.0 + 2.0))
        * (1.0 - smoothstep(0.3, 0.8, textureLod(uFrame, behind(uv), 3.0).a));
      c += vec3(0.85, 0.95, 0.85) * glint * 0.7;

      // Lettering in orange glitter.
      float ink = texture(uBackdrop, uv).a;
      float speck = hash(floor(uv * 330.0));
      float blink = 0.5 + 0.5 * sin(uTime * 2.0 + speck * 50.0);
      vec3 glitter = mix(vec3(0.72, 0.15, 0.07), vec3(0.98, 0.44, 0.16), speck);
      glitter = mix(glitter, vec3(1.0, 0.86, 0.62), step(0.93, speck) * blink);
      c = mix(c, glitter, ink);
      return c + grain(uv) * 0.03;
    }
  `,
  // Only the shape of the letters; the shader fills them with glitter.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    for (const [word, x, y, w, h] of [
      ['THE', 0.03, 0.045, 0.14, 0.14], ['LIFE', 0.21, 0.075, 0.155, 0.14], ['OF', 0.83, 0.33, 0.1, 0.14],
      ['A', 0.115, 0.7, 0.058, 0.14], ['SHOWGIRL', 0.57, 0.815, 0.41, 0.15],
    ] as const) {
      fitText(ctx, word, 'italic 800 condensed $', { x: s(x), y: s(y), w: s(w), h: s(h) });
    }
  },
};
