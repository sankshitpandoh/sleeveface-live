import type { Album } from './album';

export const am: Album = {
  id: 'am',
  title: 'AM',
  artist: 'Arctic Monkeys',
  year: 2013,
  genre: 'rock',
  shader: /* glsl */ `
    // How much of this column of the cover the person takes up.
    float swell(float x) {
      float sum = 0.0;
      for (float i = 0.0; i < 10.0; i++) {
        sum += textureLod(uFrame, behind(vec2(x, (i + 0.5) / 10.0)), 4.5).a;
      }
      return 0.012 + 0.44 * pow(sum / 10.0, 1.35);
    }

    float wave(float x, float size) {
      return size * sin((x - 0.5) * 6.28318 * 19.0 + uTime * 2.2);
    }

    vec3 cover(vec2 uv) {
      vec3 ground = vec3(0.022, 0.035, 0.040);
      float size = swell(uv.x);
      const float DX = 0.0015;
      // Distance to a steep curve: search around this point instead of trusting
      // the slope, which fails at the turning points.
      float d = 1e3;
      for (float i = -9.0; i <= 9.0; i++) {
        float x0 = uv.x + i * DX, y0 = 0.5 + wave(x0, size), y1 = 0.5 + wave(x0 + DX, size);
        vec2 a = vec2(x0, y0), ab = vec2(DX, y1 - y0), ap = uv - a;
        d = min(d, length(ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0)));
      }
      float aa = fwidth(uv.x);
      return mix(vec3(0.97), ground, smoothstep(0.0058, 0.0058 + aa * 1.5, d));
    }
  `,
};
