import type { Album } from './album';
import { type Ctx, FACES } from './print';

/** Mirrors a path left to right around the middle of the face. */
function bothSides(ctx: Ctx, size: number, draw: () => void) {
  for (const side of [1, -1]) {
    ctx.save();
    if (side < 0) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    draw();
    ctx.restore();
  }
}

export const madvillainy: Album = {
  id: 'madvillainy',
  title: 'Madvillainy',
  artist: 'Madvillain',
  year: 2004,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 wall = vec3(0.89 - 0.16 * length(uv - vec2(0.35, 0.3)));
      vec4 p = person(behind(uv));
      // Low key: skin outside the mask stays in shadow, so the steel stands out.
      float light = smoothstep(0.25, 3.4, luma(p.rgb) / exposure());
      return mix(wall, vec3(0.015 + 0.62 * light), p.a) + grain(uv) * 0.05;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#f05a22';
    ctx.fillRect(size * 0.877, 0, size * 0.123, size * 0.123);
    ctx.fillStyle = '#111';
    ctx.font = `${size * 0.04}px ${FACES.pixel}`;
    ctx.fillText('MADVILLAIN', size * 0.04, size * 0.068);
  },
  face(ctx, size) {
    const s = (v: number) => v * size;
    // Polished steel plate: hard bands of light and dark, like a curved mirror.
    const steel = ctx.createLinearGradient(0, s(0.08), 0, s(0.95));
    for (const [stop, colour] of [
      [0, '#3a3b3d'], [0.1, '#a7a9ab'], [0.15, '#f7f8f8'], [0.2, '#8d8f91'], [0.27, '#3c3d3f'],
      [0.45, '#77797b'], [0.54, '#d4d6d7'], [0.63, '#66686a'], [0.82, '#2c2d2f'], [1, '#131415'],
    ] as const) steel.addColorStop(stop, colour);
    ctx.fillStyle = steel;
    ctx.fillRect(0, 0, size, size);
    // The ridge down the middle of the forehead.
    const ridge = ctx.createLinearGradient(s(0.42), 0, s(0.58), 0);
    for (const [stop, colour] of [
      [0, 'rgb(0 0 0 / 0)'], [0.42, 'rgb(0 0 0 / 0.55)'], [0.5, 'rgb(255 255 255 / 0.9)'], [0.6, 'rgb(0 0 0 / 0.4)'], [1, 'rgb(0 0 0 / 0)'],
    ] as const) ridge.addColorStop(stop, colour);
    ctx.fillStyle = ridge;
    ctx.fillRect(s(0.42), 0, s(0.16), s(0.38));

    // Scratches and stains.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) {
      ctx.strokeStyle = random() > 0.5 ? 'rgb(255 255 255 / 0.10)' : 'rgb(0 0 0 / 0.13)';
      ctx.lineWidth = s(0.001 + random() * 0.005);
      const x = s(random());
      const y = s(random());
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s((random() - 0.5) * 0.05), y + s(0.03 + random() * 0.12));
      ctx.stroke();
    }

    bothSides(ctx, size, () => {
      // Side of the head falls into shadow.
      const side = ctx.createLinearGradient(0, 0, s(0.3), 0);
      side.addColorStop(0, 'rgb(0 0 0 / 0.75)');
      side.addColorStop(1, 'rgb(0 0 0 / 0)');
      ctx.fillStyle = side;
      ctx.fillRect(0, 0, s(0.3), size);

      // The brow: a deep bright wing over each eye, with a dark lip below it.
      ctx.filter = `blur(${s(0.0035)}px)`;
      const wing = ctx.createLinearGradient(0, s(0.22), 0, s(0.38));
      wing.addColorStop(0, '#ffffff');
      wing.addColorStop(0.5, '#c3c5c7');
      wing.addColorStop(1, '#4b4d4f');
      ctx.fillStyle = '#0c0d0e';
      ctx.beginPath();
      ctx.moveTo(s(0.492), s(0.43));
      ctx.quadraticCurveTo(s(0.33), s(0.17), s(0.09), s(0.235));
      ctx.lineTo(s(0.13), s(0.4));
      ctx.quadraticCurveTo(s(0.32), s(0.33), s(0.47), s(0.47));
      ctx.fill();
      ctx.fillStyle = wing;
      ctx.beginPath();
      ctx.moveTo(s(0.482), s(0.4));
      ctx.quadraticCurveTo(s(0.33), s(0.195), s(0.1), s(0.255));
      ctx.lineTo(s(0.125), s(0.335));
      ctx.quadraticCurveTo(s(0.32), s(0.27), s(0.47), s(0.415));
      ctx.fill();
      // Lit side of the nose, and the cheek edge below the eye.
      ctx.beginPath();
      ctx.moveTo(s(0.497), s(0.37));
      ctx.lineTo(s(0.435), s(0.585));
      ctx.lineTo(s(0.497), s(0.625));
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s(0.445), s(0.5));
      ctx.quadraticCurveTo(s(0.31), s(0.52), s(0.16), s(0.44));
      ctx.quadraticCurveTo(s(0.3), s(0.55), s(0.44), s(0.53));
      ctx.fill();
      ctx.filter = 'none';
    });

    // The eyes show through. Mouth and chin sink into the shadow of the mask.
    ctx.globalCompositeOperation = 'destination-out';
    bothSides(ctx, size, () => {
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.moveTo(s(0.45), s(0.445));
      ctx.quadraticCurveTo(s(0.33), s(0.335), s(0.19), s(0.375));
      ctx.quadraticCurveTo(s(0.29), s(0.475), s(0.45), s(0.465));
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = `blur(${s(0.004)}px)`;
    ctx.fillStyle = '#08090a';
    ctx.beginPath();
    ctx.moveTo(s(0.5), s(0.655));
    ctx.lineTo(s(0.41), s(0.605));
    ctx.quadraticCurveTo(s(0.33), s(0.7), s(0.2), s(0.8));
    ctx.lineTo(0, s(0.86));
    ctx.lineTo(0, size);
    ctx.lineTo(size, size);
    ctx.lineTo(size, s(0.86));
    ctx.lineTo(s(0.8), s(0.8));
    ctx.quadraticCurveTo(s(0.67), s(0.7), s(0.59), s(0.605));
    ctx.fill();
  },
};
