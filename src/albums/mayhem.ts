import type { Album } from './album';

export const mayhem: Album = {
  id: 'mayhem',
  title: 'MAYHEM',
  artist: 'Lady Gaga',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    // Side of a crack running from a to b, and how close it is.
    vec2 crack(vec2 p, vec2 a, vec2 b) {
      vec2 d = normalize(b - a);
      float off = dot(p - a, vec2(-d.y, d.x)) + (noise(p * 23.0 + a * 40.0) - 0.5) * 0.007;
      return vec2(sign(off), abs(off));
    }

    float tone(vec4 p, float wall) {
      return mix(wall, mix(0.02, 0.96, smoothstep(0.25, 2.1, lit(p.rgb))), p.a);
    }

    vec3 cover(vec2 uv) {
      // Broken mirror: every shard shows the scene from a slightly different spot.
      vec2 k1 = crack(uv, vec2(0.335, 0.40), vec2(0.30, -0.1));
      vec2 k2 = crack(uv, vec2(0.335, 0.40), vec2(0.45, 1.05));
      vec2 k3 = crack(uv, vec2(0.335, 0.40), vec2(0.10, -0.1));
      vec2 k4 = crack(uv, vec2(0.335, 0.40), vec2(0.41, -0.1));
      vec2 shift = vec2(0.0);
      float near = 1.0;
      float left;
      if (uv.y < 0.40) {
        left = step(k4.x, 0.0);
        shift += vec2(0.012, 0.02) * k1.x + vec2(-0.02, 0.012) * k3.x + vec2(0.006, -0.02) * k4.x;
        near = min(k1.y, min(k3.y, k4.y));
      } else {
        left = step(0.0, k2.x);
        near = k2.y;
      }
      float wall = mix(0.83, 0.70, uv.y);
      vec2 at = behind(uv);
      float c = tone(person(at), wall);
      if (left > 0.5) {
        // Behind the crack is a second, moving image from a moment ago.
        float ghost = 0.0;
        for (float i = 0.0; i < 6.0; i++) {
          vec4 s = past(behind(uv + shift + vec2(0.24 + 0.02 * i, 0.03)), i);
          ghost += tone(vec4(s.rgb, smoothstep(0.4, 0.8, s.a)), wall) / 6.0;
        }
        c = mix(ghost, c, 0.12);
      }
      c = mix(c, 0.98, smoothstep(0.0045, 0.0008, near) * 0.9);
      c = mix(c, 0.05, smoothstep(0.004, 0.0, abs(near - 0.0065)) * 0.5);
      return vec3(c) + grain(uv) * 0.10;
    }
  `,
};
