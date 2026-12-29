import type { Album } from './album';

export const chromakopia: Album = {
  id: 'chromakopia',
  title: 'CHROMAKOPIA',
  artist: 'Tyler, The Creator',
  year: 2024,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // One spotlight from the left throws a pool of light and a hard shadow.
      float d = length((uv - vec2(0.36, 0.37)) * vec2(1.0, 0.92));
      float wall = mix(0.045, 0.80, smoothstep(0.50, 0.33, d)) * (0.93 + 0.12 * fbm(uv * 5.0));
      vec2 at = behind(uv);
      float shadow = smoothstep(0.3, 0.8, textureLod(uFrame, at + vec2(-0.085, -0.02) * uRect.zw, 3.0).a);
      wall *= 1.0 - 0.82 * shadow;

      vec4 p = person(at);
      vec4 blur = textureLod(uFrame, at, 3.5);
      float light = lit(p.rgb + (p.rgb - blur.rgb) * 0.8);
      // Modelled like an old studio portrait: lit side, dark side, bright rim.
      float side = textureLod(uFrame, at - vec2(0.06, 0.0) * uRect.zw, 5.0).a - textureLod(uFrame, at + vec2(0.06, 0.0) * uRect.zw, 5.0).a;
      float tone = smoothstep(0.35, 2.5, light) * clamp(1.05 - 0.95 * side, 0.25, 1.35);
      float g = mix(wall, 0.02 + 0.92 * tone, p.a);
      vec3 c = mix(vec3(0.030, 0.027, 0.018), vec3(0.955, 0.930, 0.800), g);
      return c * (1.05 - 0.55 * dot(uv - 0.5, uv - 0.5)) + grain(uv) * 0.07;
    }
  `,
};
