import type { Album } from './album';
import { advisory, barcode, fitText } from './print';

export const blonde: Album = {
  id: 'blonde',
  title: 'Blonde',
  artist: 'Frank Ocean',
  year: 2016,
  genre: 'pop',
  shader: /* glsl */ `
    const vec4 SLOT = vec4(0.265, 0.155, 0.47, 0.71);

    vec3 cover(vec2 uv) {
      vec2 slot = (uv - SLOT.xy) / SLOT.zw;
      if (inside(slot)) {
        // Zoomed out around the slot's own centre, so head and shoulders fit
        // in the photo while it still looks through this part of the stage.
        vec3 c = textureLod(uFrame, through(uv, SLOT.xy + SLOT.zw * 0.5, SLOT.zw, 1.5), 0.0).rgb;
        c = grade(c, 0.88, 1.06);
        // Slightly green shadows and a soft falloff, like the original print.
        c = mix(c, c * vec3(0.93, 1.0, 0.94) + vec3(0.0, 0.012, 0.006), 0.8);
        return c * (1.0 - 0.28 * dot(slot - 0.5, slot - 0.5)) + grain(uv) * 0.035;
      }
      vec2 edge = min(uv, 1.0 - uv);
      if (min(edge.x, edge.y) < 0.018) return vec3(0.985);
      return vec3(0.885) + (fbm(uv * 90.0) - 0.5) * 0.05;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#0a0a0a';
    fitText(ctx, 'blond', 'italic 900 expanded $', {
      x: size * 0.345,
      y: size * 0.05,
      w: size * 0.305,
      h: size * 0.082,
    });
    barcode(ctx, size * 0.4, size * 0.89, size * 0.085, size * 0.055);
    advisory(ctx, size * 0.51, size * 0.89, size * 0.0875);
  },
};
