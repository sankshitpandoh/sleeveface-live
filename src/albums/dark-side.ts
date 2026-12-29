import type { Album } from './album';

export const darkSide: Album = {
  id: 'dark-side',
  title: 'The Dark Side of the Moon',
  artist: 'Pink Floyd',
  year: 1973,
  genre: 'rock',
  shader: /* glsl */ `
    const vec2 APEX = vec2(0.5, 0.2), LEFT = vec2(0.205, 0.715), RIGHT = vec2(0.795, 0.715);
    const vec3 BANDS[6] = vec3[6](
      vec3(0.90, 0.13, 0.12), vec3(0.96, 0.52, 0.10), vec3(0.98, 0.90, 0.16),
      vec3(0.36, 0.73, 0.26), vec3(0.16, 0.58, 0.82), vec3(0.42, 0.28, 0.60)
    );

    float edge(vec2 p, vec2 a, vec2 b) {
      vec2 d = normalize(b - a);
      return dot(p - a, vec2(-d.y, d.x));
    }

    vec3 cover(vec2 uv) {
      vec3 c = vec3(0.008, 0.011, 0.028);
      float d = min(min(edge(uv, APEX, RIGHT), edge(uv, RIGHT, LEFT)), edge(uv, LEFT, APEX));
      float aa = fwidth(uv.x);

      // White light comes in on the left...
      vec2 hit = mix(APEX, LEFT, 0.53), out0 = mix(APEX, RIGHT, 0.43);
      float slope = (hit.y - 0.72) / hit.x;
      float ray = abs(uv.y - (0.72 + slope * uv.x));
      if (d < 0.0 && uv.x < 0.5) c += vec3(0.96) * (1.0 - smoothstep(0.0035, 0.0035 + aa * 1.5, ray));

      // ...and leaves on the right as six colours that fan out.
      if (d < 0.0 && uv.x > 0.5) {
        float along = uv.x - out0.x;
        float t = (uv.y - out0.y - 0.115 * along) / (0.075 + 0.26 * along);
        if (t > 0.0 && t < 1.0) c = BANDS[int(t * 6.0)];
      }

      if (d > 0.0) {
        // Inside the glass is the person, already coming apart into colours.
        vec2 at = through(uv, vec2(0.5, 0.52), vec2(0.6, 0.52), 1.5);
        vec2 split = vec2(0.006 + 0.03 * smoothstep(0.4, 0.8, uv.x), 0.0) * uRect.zw;
        vec4 r = person(at - split), g = person(at), b = person(at + split);
        vec3 seen = vec3(r.r * r.a, g.g * g.a, b.b * b.a) / exposure();
        seen = mix(vec3(luma(seen)), seen, 0.75);
        c = vec3(0.012, 0.022, 0.045) + smoothstep(0.1, 2.2, seen) * vec3(0.86, 0.96, 1.05);
        // The beam crosses the prism as a widening ghost.
        float across = (uv.x - hit.x) / (out0.x - hit.x);
        float middle = mix(hit.y, out0.y + 0.035, across);
        float beam = smoothstep(1.0, 0.6, abs(uv.y - middle) / mix(0.004, 0.038, across)) * step(0.0, across);
        c += vec3(0.62, 0.72, 0.78) * beam * mix(0.55, 0.12, across);
        c += vec3(0.42, 0.66, 0.74) * exp(-d * 26.0) * 0.75;
      }
      c = mix(c, vec3(0.80, 0.93, 0.95), 1.0 - smoothstep(0.0022, 0.0022 + aa * 1.5, abs(d)));
      return c;
    }
  `,
};
