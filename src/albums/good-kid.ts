import type { Album } from './album';
import { FACES } from './print';

const PHOTO = { x: 0.042, y: 0.04, w: 0.916, h: 0.79 };

export const goodKid: Album = {
  id: 'good-kid',
  title: 'good kid, m.A.A.d city',
  artist: 'Kendrick Lamar',
  year: 2012,
  genre: 'hip-hop',
  shader: /* glsl */ `
    const vec4 PHOTO = vec4(0.042, 0.040, 0.916, 0.790);

    // Thin creases where the print has been folded and scratched.
    float crease(vec2 uv, float seed) {
      vec2 n = normalize(vec2(hash(vec2(seed, 1.0)) - 0.5, hash(vec2(seed, 2.0)) - 0.5));
      float d = abs(dot(uv - vec2(hash(vec2(seed, 3.0)), hash(vec2(seed, 4.0))), n) + (noise(uv * 14.0 + seed) - 0.5) * 0.035);
      return (1.0 - smoothstep(0.0005, 0.0022, d)) * smoothstep(0.45, 0.75, noise(uv * 5.0 + seed * 3.1));
    }

    vec3 cover(vec2 uv) {
      float wear = crease(uv, 2.0) + crease(uv, 5.0) + crease(uv, 11.0);
      vec2 q = (uv - PHOTO.xy) / PHOTO.zw;
      if (!inside(q)) {
        float dirt = fbm(uv * 24.0) * 0.6 + fbm(uv * 120.0) * 0.4;
        return vec3(0.86, 0.87, 0.88) - (dirt - 0.35) * 0.26 - wear * 0.2;
      }
      vec3 c = textureLod(uFrame, behind(uv), 0.6).rgb;
      c = grade(c, 0.62, clamp(0.40 / exposure(), 0.9, 1.6));
      // Old instant film: lifted blacks, yellow-green cast, fading corners.
      c = mix(vec3(0.085, 0.100, 0.065), vec3(0.93, 0.92, 0.70), c);
      c += 0.10 * smoothstep(0.35, 0.8, length(q - vec2(0.55, 0.35))) * vec3(0.7, 0.8, 0.45);
      return c + wear * 0.55 + grain(uv) * 0.05;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#16161a';
    ctx.textAlign = 'center';
    ctx.font = `${size * 0.0235}px ${FACES.pen}`;
    ['good kid, m.A.A.d city', 'a short film', 'by Kendrick', 'Lamar'].forEach((line, i) => {
      ctx.fillText(line, size * (0.52 + i * 0.012), size * (0.872 + i * 0.036));
    });
  },
  face(ctx, size) {
    ctx.fillStyle = '#060606';
    ctx.fillRect(size * 0.19, size * 0.345, size * 0.62, size * 0.085);
  },
  faceArea: PHOTO,
};
