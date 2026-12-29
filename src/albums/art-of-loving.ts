import type { Album } from './album';

export const artOfLoving: Album = {
  id: 'art-of-loving',
  title: 'The Art of Loving',
  artist: 'Olivia Dean',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    // Overexposed film: highlights swell, blacks turn to soft velvet.
    float develop(vec3 c) {
      float x = lit(c);
      return 1.0 - exp(-pow(max(x, 0.0), 1.7) * 0.85);
    }

    vec3 cover(vec2 uv) {
      float cloud = fbm(uv * 2.6 + 0.8 * fbm(uv * 4.0 + uTime * 0.02));
      float sky = mix(0.58, 0.97, smoothstep(0.28, 0.66, cloud)) + 0.12 * (0.5 - uv.y);

      vec2 at = behind(uv);
      vec4 p = textureLod(uFrame, at, 0.8);
      float body = smoothstep(0.30, 0.85, mix(p.a, textureLod(uFrame, at, 2.5).a, 0.5));
      float g = develop(p.rgb);
      // Halation: light bleeds out of the bright parts in widening rings.
      float bloom = 0.0;
      for (float i = 2.0; i < 6.0; i++) bloom += develop(textureLod(uFrame, at, i).rgb) * 0.25;
      g = max(g, bloom * 0.92) * 0.55 + g * 0.45;
      // The outline burns in, as it does when a print is flashed with light.
      float edge = textureLod(uFrame, at, 3.0).a;
      g *= 1.0 - 0.45 * smoothstep(0.30, 0.0, abs(edge - 0.62));
      float c = mix(sky, g * 0.98, body);
      c = mix(c, smoothstep(0.0, 1.0, c), 0.5);
      return vec3(c) + grain(uv) * 0.085;
    }
  `,
};
