import type { Album } from './album';
import { fitText } from './print';

export const containHope: Album = {
  id: 'contain-hope',
  title: 'THIS MUSIC MAY CONTAIN HOPE.',
  artist: 'RAYE',
  year: 2026,
  genre: 'pop',
  shader: /* glsl */ `
    // Storm clouds, piled up and lit from behind.
    vec3 storm(vec2 uv) {
      vec2 q = uv * vec2(2.6, 3.0) + vec2(uTime * 0.012, 0.0);
      vec2 curl = vec2(fbm(q * 1.4 + 3.0), fbm(q * 1.4 + 11.0));
      float a = fbm(q + curl * 1.5), b = fbm(q + curl * 1.5 + vec2(0.07, 0.11));
      float relief = clamp((a - b) * 4.0 + 0.5, 0.0, 1.0);
      float glow = smoothstep(0.55, 0.0, length((uv - vec2(0.50, 0.40)) * vec2(1.25, 0.8)));
      float g = mix(0.07, 0.36, smoothstep(0.25, 0.75, a)) * (0.55 + 0.9 * relief) + 0.33 * glow * smoothstep(0.75, 0.35, a);
      return g * vec3(1.02, 0.97, 1.01) + vec3(0.03, 0.012, 0.02) * glow;
    }

    vec3 cover(vec2 uv) {
      vec3 c = storm(uv);
      float field = smoothstep(0.845, 0.852, uv.y);
      float blades = noise(vec2(uv.x * 260.0, uv.y * 60.0)) * 0.5 + noise(uv * vec2(30.0, 90.0)) * 0.5;
      vec3 grass = mix(vec3(0.05, 0.10, 0.02), vec3(0.27, 0.42, 0.10), blades) * mix(0.75, 1.15, smoothstep(0.85, 1.0, uv.y));
      c = scenery(mix(c, grass, field), uv);

      vec2 at = behind(uv);
      vec4 p = person(at);
      // Theatre light from the upper right, where the hatch is open.
      float side = textureLod(uFrame, at - vec2(0.05, -0.03) * uRect.zw, 5.0).a - textureLod(uFrame, at + vec2(0.05, -0.03) * uRect.zw, 5.0).a;
      vec3 body = photo(p.rgb, 0.88) * vec3(0.98, 0.95, 0.96) * clamp(0.86 + 0.6 * side, 0.45, 1.3);
      return mix(c, body, p.a) + grain(uv) * 0.045;
    }
  `,
  // A hatch in the sky with the title on the other side of it.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const door = ctx.createLinearGradient(s(0.6), 0, s(0.75), 0);
    door.addColorStop(0, '#5a5c64');
    door.addColorStop(1, '#30323a');
    ctx.fillStyle = door;
    ctx.beginPath();
    for (const [x, y] of [[0.555, 0.045], [0.7, 0.07], [0.7, 0.245], [0.555, 0.235]]) ctx.lineTo(s(x), s(y));
    ctx.fill();
    ctx.strokeStyle = '#8d8f98';
    ctx.lineWidth = s(0.002);
    ctx.stroke();
    ctx.fillStyle = '#86a6f2';
    ctx.fillRect(s(0.7), s(0.07), s(0.215), s(0.215));
    ctx.fillStyle = '#fff';
    ['THIS', 'MUSIC', 'MAY', 'CONTAIN', 'HOPE.'].forEach((line, i) => {
      const w = [0.1, 0.15, 0.1, 0.205, 0.14][i];
      fitText(ctx, line, '700 $', { x: s(0.8075 - w / 2), y: s(0.08 + i * 0.041), w: s(w), h: s(0.032) }, 'Georgia, "Times New Roman", serif');
    });
  },
  print(ctx, size) {
    const s = (v: number) => v * size;
    // The rope that pulled it open.
    ctx.lineCap = 'round';
    for (const [colour, width, dash] of [['#2c1f15', 0.0095, []], ['#a98657', 0.007, []], ['#6b4f30', 0.007, [0.004, 0.009]]] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = s(width);
      ctx.lineCap = dash.length ? 'butt' : 'round';
      ctx.setLineDash(dash.map(s));
      ctx.beginPath();
      ctx.moveTo(s(0.625), s(0.15));
      ctx.quadraticCurveTo(s(0.25), s(0.42), s(0.05), s(1.01));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = '#b8935f';
    for (const [dx, dy, r] of [[0, 0, 0.6], [0.014, -0.01, -0.5], [0.004, 0.014, 0.1]]) {
      ctx.beginPath();
      ctx.ellipse(s(0.625 + dx), s(0.15 + dy), s(0.016), s(0.007), r, 0, 7);
      ctx.fill();
    }
    // One flower in the grass.
    ctx.strokeStyle = '#3d5a22';
    ctx.lineWidth = s(0.003);
    ctx.beginPath();
    ctx.moveTo(s(0.93), s(0.93));
    ctx.quadraticCurveTo(s(0.927), s(0.86), s(0.93), s(0.805));
    ctx.stroke();
    ctx.fillStyle = '#c3202f';
    ctx.beginPath();
    ctx.ellipse(s(0.93), s(0.797), s(0.013), s(0.011), 0, 0, 7);
    ctx.fill();
  },
};
