import type { Album } from './album';
import { type Ctx, fitText } from './print';

const BOLT = [
  [0.5, 0.1], [0.71, 0.115], [0.5, 0.35], [0.61, 0.335], [0.24, 0.76], [0.355, 0.475], [0.235, 0.495],
] as const;

function bolt(ctx: Ctx, size: number, dx: number, dy: number) {
  ctx.beginPath();
  for (const [x, y] of BOLT) ctx.lineTo((x + dx) * size, (y + dy) * size);
  ctx.closePath();
  ctx.fill();
}

export const aladdinSane: Album = {
  id: 'aladdin-sane',
  title: 'Aladdin Sane',
  artist: 'David Bowie',
  year: 1973,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 white = vec3(0.985) - 0.03 * length(uv - 0.5);
      vec4 p = person(behind(uv));

      // Shadows go to flame red, like the hair; skin goes to pale airbrush.
      float light = luma(p.rgb) / exposure();
      vec3 skin = mix(vec3(0.80, 0.56, 0.55), vec3(1.0, 0.955, 0.95), smoothstep(0.55, 1.9, light));
      vec3 flame = mix(vec3(0.20, 0.035, 0.025), vec3(0.80, 0.25, 0.13), smoothstep(0.05, 0.6, light));
      vec3 toned = mix(flame, skin, smoothstep(0.4, 0.8, light));
      vec3 c = mix(toned, grade(p.rgb / exposure() * 0.6, 0.8, 1.0), 0.22);
      return mix(white, c, p.a);
    }
  `,
  print(ctx, size) {
    const ink = ctx.createLinearGradient(0, 0, 0, 72);
    ink.addColorStop(0, '#2c5ea8');
    ink.addColorStop(0.45, '#8fa6cf');
    ink.addColorStop(0.55, '#e58d86');
    ink.addColorStop(1, '#c92f2b');
    ctx.fillStyle = ink;
    fitText(ctx, 'DAVID BOWIE', '500 expanded $', { x: size * 0.65, y: size * 0.03, w: size * 0.32, h: size * 0.03 });
    fitText(ctx, 'ALADDIN SANE', '500 expanded $', { x: size * 0.29, y: size * 0.935, w: size * 0.42, h: size * 0.036 });
  },
  face(ctx, size) {
    // Greasepaint: blue peeks out along one side of the red, edges slightly soft.
    ctx.filter = `blur(${size * 0.0015}px)`;
    ctx.fillStyle = '#2458a6';
    bolt(ctx, size, -0.028, 0.004);
    const red = ctx.createLinearGradient(size * 0.7, size * 0.1, size * 0.25, size * 0.75);
    red.addColorStop(0, '#ee5a45');
    red.addColorStop(0.5, '#dc2b2b');
    red.addColorStop(1, '#c81f2a');
    ctx.fillStyle = red;
    bolt(ctx, size, 0, 0);
  },
};
