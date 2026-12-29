import type { Album } from './album';
import { FACES, FAMILY, fitText } from './print';

export const wholeLottaRed: Album = {
  id: 'whole-lotta-red',
  title: 'Whole Lotta Red',
  artist: 'Playboi Carti',
  year: 2020,
  genre: 'hip-hop',
  shader: /* glsl */ `
    const vec4 PANEL = vec4(0.115, 0.065, 0.77, 0.865);

    vec3 cover(vec2 uv) {
      vec2 q = (uv - PANEL.xy) / PANEL.zw;
      // Rough, slightly torn edge on the black panel.
      vec2 edge = min(q, 1.0 - q) - 0.004 * noise(uv * 90.0);
      if (min(edge.x, edge.y) < 0.0) return vec3(0.985);

      // Two-tone stencil: only the lit side of the face survives.
      vec2 at = behind(uv);
      vec4 c = textureLod(uFrame, at, 1.4);
      float light = luma(c.rgb) / exposure() + (noise(uv * 260.0) - 0.5) * 0.16;
      float aa = 0.05;
      float white = smoothstep(1.12 - aa, 1.12 + aa, light) * smoothstep(0.55, 0.7, c.a);
      return vec3(mix(0.012, 0.975, white));
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.fillStyle = '#dc1016';
    fitText(ctx, 'Red', 'italic $', { x: s(0.24), y: s(0.035), w: s(0.5), h: s(0.2) }, FACES.script);
    // Drips.
    for (const [x, y, length, w] of [
      [0.285, 0.2, 0.09, 0.009], [0.345, 0.215, 0.05, 0.007], [0.43, 0.21, 0.12, 0.01],
      [0.5, 0.215, 0.045, 0.007], [0.575, 0.21, 0.085, 0.009], [0.645, 0.205, 0.055, 0.008],
    ]) {
      ctx.beginPath();
      ctx.moveTo(s(x - w * 0.8), s(y));
      ctx.lineTo(s(x - w * 0.35), s(y + length));
      ctx.arc(s(x), s(y + length), s(w * 0.62), Math.PI, 0, true);
      ctx.lineTo(s(x + w * 0.8), s(y));
      ctx.fill();
    }
    ctx.fillStyle = '#111';
    ctx.font = `600 ${s(0.0165)}px ${FAMILY}`;
    ctx.fillText('VOLUME ONE  NUMBER ONE', s(0.118), s(0.956));
    ctx.textAlign = 'center';
    ctx.fillText('MAYDAY ISSUE', s(0.54), s(0.956));
    ctx.textAlign = 'right';
    ctx.fillText('OPIUM', s(0.885), s(0.956));
  },
};
