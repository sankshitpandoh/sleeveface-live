import type { Album } from './album';
import { fitText } from './print';

export const miseducation: Album = {
  id: 'miseducation',
  title: 'The Miseducation of Lauryn Hill',
  artist: 'Lauryn Hill',
  year: 1998,
  genre: 'hip-hop',
  shader: /* glsl */ `
    // How deep the knife went: the dark parts of the picture, plus the outline.
    float carved(vec2 stage, float mean) {
      vec4 c = textureLod(uFrame, stage, 1.6);
      float body = smoothstep(0.4, 0.7, c.a);
      float dark = 1.0 - smoothstep(0.55, 0.95, luma(c.rgb) / mean);
      float outline = body * (1.0 - smoothstep(0.7, 0.97, c.a));
      return max(body * dark, outline);
    }

    vec3 cover(vec2 uv) {
      // The desk top has rounded corners on a dark floor.
      vec2 corner = max(abs(uv - 0.5) - 0.445, 0.0);
      float desk = 1.0 - smoothstep(0.046, 0.050, length(corner));

      float warp = fbm(uv * vec2(2.5, 5.0)) * 7.0;
      float rings = 0.5 + 0.5 * sin((uv.y * 26.0 + warp) * 2.2);
      float fibre = fbm(vec2(uv.x * 9.0, uv.y * 210.0));
      vec3 wood = mix(vec3(0.60, 0.29, 0.115), vec3(0.92, 0.63, 0.35), 0.30 * rings + 0.75 * fibre);
      wood = mix(wood, vec3(0.97, 0.80, 0.58), 0.45 * smoothstep(0.45, 0.0, length(uv - vec2(0.35, 0.45))));
      wood *= 1.0 - 0.55 * smoothstep(0.35, 0.80, length(uv - vec2(0.45, 0.45)));

      vec2 at = behind(uv);
      float mean = exposure();
      vec2 e = 0.0032 * uRect.zw;
      float h = carved(at, mean);
      // Knife strokes, crossing at an angle.
      float hatch = 0.5 + 0.5 * sin((uv.x + uv.y * 0.6) * 330.0 + noise(uv * 28.0) * 5.0);
      vec3 cut = vec3(0.23, 0.065, 0.040) * (0.65 + 0.75 * hatch) + wood * 0.10;
      vec3 c = mix(wood, cut, h * 0.93);
      // Light from the top left catches the far wall of each cut.
      c += (carved(at - e, mean) - carved(at + e, mean)) * vec3(0.42, 0.29, 0.17);

      // The pencil groove.
      vec2 g = abs(uv - vec2(0.485, 0.062)) - vec2(0.335, 0.0);
      float groove = length(max(g, 0.0));
      c = mix(vec3(0.10, 0.035, 0.02), c, smoothstep(0.019, 0.022, groove));
      vec2 pencil = uv - vec2(0.52, 0.062);
      if (abs(pencil.x) < 0.2 && abs(pencil.y) < 0.0075) {
        vec3 paint = vec3(0.93, 0.63, 0.14) * (1.15 - 90.0 * abs(pencil.y + 0.002));
        c = pencil.x < -0.165 ? vec3(0.87, 0.70, 0.48) : pencil.x > 0.175 ? vec3(0.75, 0.33, 0.32) : paint;
      }
      return mix(vec3(0.055, 0.02, 0.015), c, desk);
    }
  `,
  print(ctx, size) {
    const lines = [
      ['THE MISEDUCATION OF', { x: 0.15, y: 0.1, w: 0.66, h: 0.037 }],
      ['LAURYN HILL', { x: 0.15, y: 0.152, w: 0.66, h: 0.062 }],
    ] as const;
    // A bright lower edge under dark letters reads as a cut.
    for (const [colour, shift] of [['rgb(255 214 160 / 0.7)', 0.003], ['#4a1a0c', 0]] as const) {
      ctx.fillStyle = colour;
      for (const [text, box] of lines) {
        fitText(ctx, text, '500 expanded $', {
          x: (box.x + shift) * size,
          y: (box.y + shift) * size,
          w: box.w * size,
          h: box.h * size,
        });
      }
    }
  },
};
