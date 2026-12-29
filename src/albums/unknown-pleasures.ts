import type { Album } from './album';

export const unknownPleasures: Album = {
  id: 'unknown-pleasures',
  title: 'Unknown Pleasures',
  artist: 'Joy Division',
  year: 1979,
  genre: 'rock',
  shader: /* glsl */ `
    const vec4 PLOT = vec4(0.24, 0.24, 0.52, 0.56);
    const float LINES = 56.0;
    const float PEAK = 6.5;

    // How far a line rises here: the person's brightness becomes the signal.
    float signal(float x, float line, float mean) {
      vec2 uv = PLOT.xy + vec2(x, line / LINES) * PLOT.zw;
      vec4 c = textureLod(uFrame, through(uv, vec2(0.5), PLOT.zw, 1.35), 1.5);
      float body = smoothstep(0.35, 0.75, c.a) * smoothstep(0.0, 0.12, x) * smoothstep(1.0, 0.88, x);
      float jitter = noise(vec2(x * 70.0, line * 9.7 + uTime * 1.6));
      return body * (0.12 + 0.30 * min(luma(c.rgb) / mean, 2.4) + 0.16 * jitter) + jitter * 0.035;
    }

    vec3 cover(vec2 uv) {
      vec3 ground = vec3(0.0, 0.055, 0.09);
      vec2 p = (uv - PLOT.xy) / PLOT.zw;
      if (p.x < 0.0 || p.x > 1.0) return ground;

      float mean = exposure();
      float y = p.y * LINES;
      float aa = fwidth(y);
      const float DX = 0.004;
      // Nearest line first. Each one hides whatever is behind it.
      for (float i = min(floor(y) + PEAK + 1.0, LINES); i >= max(floor(y), 0.0); i--) {
        float rise = signal(p.x, i, mean) * PEAK;
        float slope = (signal(p.x + DX, i, mean) * PEAK - rise) / (DX * LINES * PLOT.z / PLOT.w);
        float d = (y - (i - rise)) / sqrt(1.0 + slope * slope);
        float ink = 1.0 - smoothstep(0.13, 0.13 + aa * 1.2, abs(d));
        if (ink > 0.01) return mix(ground, vec3(0.95), ink);
        if (d > 0.0) return ground;
      }
      return ground;
    }
  `,
};
