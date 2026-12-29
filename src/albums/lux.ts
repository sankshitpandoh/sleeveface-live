import type { Album } from './album';
import { FACES, fitText } from './print';

export const lux: Album = {
  id: 'lux',
  title: 'LUX',
  artist: 'ROSALÍA',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 sky = mix(vec3(0.375, 0.475, 0.605), vec3(0.535, 0.630, 0.735), smoothstep(0.0, 1.0, uv.y + 0.25 * uv.x));
      vec2 at = behind(uv);
      vec4 p = person(at);
      float light = lit(p.rgb);

      // Skin keeps its colour in a low sun. Everything that is not skin turns
      // to white cloth, with folds taken from whatever is really there.
      vec3 skin = photo(p.rgb, 0.68) * vec3(1.05, 0.98, 0.86);
      vec4 soft = textureLod(uFrame, at, 2.5);
      // Judged by hue alone, which works for any skin tone, and over an area,
      // so that eyes and lips count as part of the face.
      vec3 area = textureLod(uFrame, at, 5.0).rgb * 0.6 + textureLod(uFrame, at, 3.5).rgb * 0.4;
      float warm = smoothstep(0.16, 0.34, (area.r - area.b) / max(max(area.r, area.b), 0.05));
      float weave = light / max(lit(soft.rgb), 0.12);
      vec3 cloth = mix(vec3(0.60, 0.53, 0.45), vec3(0.985, 0.95, 0.885), clamp(0.62 + 0.42 * (weave - 1.0) + 0.12 * lit(soft.rgb), 0.0, 1.0));
      float turn = textureLod(uFrame, at + vec2(0.05, -0.05) * uRect.zw, 5.0).a - textureLod(uFrame, at - vec2(0.05, -0.05) * uRect.zw, 5.0).a;
      cloth *= 1.0 - 0.75 * max(turn, 0.0) + 0.12 * max(-turn, 0.0);
      vec3 c = mix(cloth, skin, warm);
      return mix(sky, c, p.a) + grain(uv) * 0.05;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#1c1a1d';
    fitText(ctx, 'L', '$', { x: s(0.04), y: s(0.63), w: s(0.034), h: s(0.043) }, FACES.roman);
    fitText(ctx, 'U', '$', { x: s(0.478), y: s(0.63), w: s(0.044), h: s(0.044) }, FACES.roman);
    fitText(ctx, 'X', '$', { x: s(0.918), y: s(0.63), w: s(0.044), h: s(0.043) }, FACES.roman);
  },
};
