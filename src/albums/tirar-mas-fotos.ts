import type { Album } from './album';
import type { Ctx } from './print';

/** A repeatable sequence of numbers from 0 to 1. */
function sequence(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** A banana leaf from its stem, with a pale rib and torn edges. */
function leaf(ctx: Ctx, size: number, x: number, y: number, length: number, angle: number, green: string, rib: string, random: () => number) {
  ctx.save();
  ctx.translate(x * size, y * size);
  ctx.rotate(angle);
  ctx.scale(length * size, length * size);
  const shade = ctx.createLinearGradient(0, -0.17, 0, 0.17);
  shade.addColorStop(0, green);
  shade.addColorStop(0.49, green);
  shade.addColorStop(0.51, 'rgb(12 38 20)');
  shade.addColorStop(1, green);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 14; i++) {
      const t = side < 0 ? i / 14 : 1 - i / 14;
      const tear = random() > 0.8 ? 0.55 : 1;
      ctx.lineTo(t, side * 0.17 * Math.sin(Math.PI * Math.min(t * 0.92 + 0.06, 1)) ** 0.7 * tear + t * t * 0.16);
    }
  }
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 0.014;
  ctx.beginPath();
  ctx.moveTo(-0.12, 0);
  ctx.quadraticCurveTo(0.5, 0, 1, 0.16);
  ctx.stroke();
  ctx.restore();
}

/** A white plastic garden chair, w wide, standing with its feet at y. */
function chair(ctx: Ctx, size: number, x: number, y: number, w: number, lean: number) {
  ctx.save();
  ctx.translate(x * size, y * size);
  ctx.scale(w * size, w * size);
  ctx.fillStyle = 'rgb(20 25 10 / 0.35)';
  ctx.beginPath();
  ctx.ellipse(0.05, 0, 0.62, 0.09, 0, 0, 7);
  ctx.fill();
  ctx.transform(1, 0, lean, 1, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const line = (colour: string, width: number, points: [number, number][]) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [px, py] of points) ctx.lineTo(px, py);
    ctx.stroke();
  };
  line('#b9c2bd', 0.075, [[-0.3, -0.72], [-0.33, -0.08]]);
  line('#b9c2bd', 0.075, [[0.3, -0.72], [0.36, -0.08]]);
  // Back rest with slats.
  line('#e9eeea', 0.085, [[-0.34, -0.76], [-0.38, -1.35], [-0.3, -1.68], [0, -1.76], [0.3, -1.68], [0.38, -1.35], [0.34, -0.76]]);
  for (const [a, b] of [[-0.2, -0.24], [-0.07, -0.085], [0.07, 0.085], [0.2, 0.24]]) line('#f4f7f4', 0.06, [[a, -0.76], [b, -1.68]]);
  // Seat.
  ctx.fillStyle = '#f8faf7';
  ctx.beginPath();
  ctx.roundRect(-0.44, -0.86, 0.88, 0.17, 0.05);
  ctx.fill();
  ctx.fillStyle = '#c3ccc6';
  ctx.fillRect(-0.41, -0.71, 0.82, 0.035);
  line('#f3f6f3', 0.09, [[-0.4, -0.72], [-0.48, 0]]);
  line('#dfe5e1', 0.09, [[0.4, -0.72], [0.49, 0]]);
  // Arms.
  line('#fcfdfb', 0.075, [[-0.38, -1.22], [-0.52, -1.16], [-0.5, -0.78]]);
  line('#e3e9e5', 0.075, [[0.38, -1.22], [0.52, -1.16], [0.5, -0.78]]);
  ctx.restore();
}

export const tirarMasFotos: Album = {
  id: 'tirar-mas-fotos',
  title: 'DeBÍ TiRAR MáS FOToS',
  artist: 'Bad Bunny',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // A light breeze in the leaves.
      float reach = smoothstep(0.62, 0.0, uv.y);
      vec2 wind = vec2(sin(uTime * 0.9 + uv.y * 9.0), cos(uTime * 0.7 + uv.x * 8.0)) * 0.0035 * reach;
      vec3 c = scenery(vec3(0.05), uv + wind);
      vec2 at = behind(uv);
      float shade = textureLod(uFrame, at + vec2(-0.02, -0.02) * uRect.zw, 4.5).a;
      c *= 1.0 - 0.45 * shade;
      vec4 p = person(at);
      vec3 body = photo(p.rgb, 0.82) * vec3(0.95, 0.99, 0.88);
      return mix(c, body, p.a) + grain(uv) * 0.05;
    }
  `,
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const random = sequence(20250105);
    ctx.fillStyle = '#0d1a10';
    ctx.fillRect(0, 0, size, size);
    // Undergrowth.
    for (let i = 0; i < 900; i++) {
      const y = 0.12 + random() * 0.55;
      ctx.fillStyle = `rgb(${18 + random() * 30} ${45 + random() * 50} ${24 + random() * 22})`;
      ctx.beginPath();
      ctx.ellipse(s(random()), s(y), s(0.006 + random() * 0.014), s(0.003 + random() * 0.006), random() * 3, 0, 7);
      ctx.fill();
    }
    // Trunks with dead leaves hanging off them.
    for (const x of [0.14, 0.33, 0.52, 0.72, 0.93]) {
      ctx.fillStyle = '#4a3f33';
      ctx.fillRect(s(x - 0.022), s(0.02), s(0.044), s(0.6));
      for (let i = 0; i < 16; i++) {
        const y = 0.02 + random() * 0.4;
        const dx = (random() - 0.5) * 0.11;
        ctx.fillStyle = ['#7d6a56', '#93806a', '#5c4c3c', '#a8957d'][Math.floor(random() * 4)];
        ctx.beginPath();
        ctx.moveTo(s(x), s(y));
        ctx.quadraticCurveTo(s(x + dx), s(y + 0.03), s(x + dx * 1.1), s(y + 0.1 + random() * 0.12));
        ctx.quadraticCurveTo(s(x + dx * 0.4), s(y + 0.08), s(x), s(y));
        ctx.fill();
      }
    }
    const greens = ['#2f6b35', '#3f8241', '#245a30', '#5a9a4a', '#1d4a29'];
    const leaves: [number, number, number, number][] = [
      [0.12, 0.34, 0.36, -2.3], [0.13, 0.33, 0.36, -1.25], [0.14, 0.36, 0.3, -0.55], [0.1, 0.36, 0.26, -2.95],
      [0.56, 0.2, 0.34, -2.2], [0.6, 0.22, 0.4, -0.75], [0.62, 0.24, 0.34, -1.4], [0.92, 0.3, 0.42, -2.45],
      [0.95, 0.28, 0.4, -1.75], [0.97, 0.34, 0.32, -2.95], [0.3, 0.12, 0.3, -2.8], [0.76, 0.14, 0.32, -0.4],
      [0.25, 0.5, 0.2, -1.9], [0.27, 0.5, 0.19, -0.9], [0.02, 0.5, 0.24, -0.7], [0.84, 0.5, 0.2, -1.2],
    ];
    leaves.forEach(([x, y, length, angle], i) => leaf(ctx, size, x, y, length, angle, greens[i % greens.length], '#a9c67c', random));
    // The bunch of green bananas.
    ctx.strokeStyle = '#4d5a2a';
    ctx.lineWidth = s(0.008);
    ctx.beginPath();
    ctx.moveTo(s(0.44), 0);
    ctx.lineTo(s(0.45), s(0.08));
    ctx.stroke();
    for (let row = 0; row < 7; row++) {
      for (let i = 0; i < 6; i++) {
        const x = 0.415 + i * 0.0145 + (row % 2) * 0.006;
        const y = 0.075 + row * 0.027;
        ctx.fillStyle = i % 2 ? '#8fb53e' : '#76a033';
        ctx.beginPath();
        ctx.ellipse(s(x), s(y), s(0.0085), s(0.021), (i - 2.5) * 0.13, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#48701f';
        ctx.lineWidth = s(0.0016);
        ctx.stroke();
      }
    }
    // Patchy grass and dry leaves.
    const earth = ctx.createLinearGradient(0, s(0.58), 0, size);
    earth.addColorStop(0, '#33421f');
    earth.addColorStop(0.25, '#63603a');
    earth.addColorStop(1, '#7c6a48');
    ctx.fillStyle = earth;
    ctx.fillRect(0, s(0.6), size, s(0.4));
    for (let i = 0; i < 5200; i++) {
      const y = 0.595 + random() * 0.41;
      const depth = (y - 0.55) / 0.45;
      const x = random();
      const green = Math.sin(x * 9 + y * 14) + Math.sin(x * 23 - y * 31) > -0.1 + random() * 1.2;
      ctx.strokeStyle = green ? `rgb(${70 + random() * 60} ${105 + random() * 60} ${35 + random() * 30})` : `rgb(${120 + random() * 60} ${98 + random() * 45} ${66 + random() * 35})`;
      ctx.lineWidth = s(0.0012 + depth * 0.0016);
      ctx.beginPath();
      ctx.moveTo(s(x), s(y));
      ctx.lineTo(s(x + (random() - 0.5) * 0.02 * depth), s(y - (0.008 + random() * 0.024) * depth));
      ctx.stroke();
    }
  },
  print(ctx, size) {
    chair(ctx, size, 0.24, 0.965, 0.2, 0.02);
    chair(ctx, size, 0.755, 0.915, 0.19, -0.05);
  },
};
