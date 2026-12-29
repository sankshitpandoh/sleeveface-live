import type { Album } from './album';
import { fitText } from './print';

export const gnx: Album = {
  id: 'gnx',
  title: 'GNX',
  artist: 'Kendrick Lamar',
  year: 2024,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      float sky = mix(0.72, 0.88, smoothstep(0.75, 0.1, distance(uv, vec2(0.35, 0.35)))) + (fbm(uv * 4.0) - 0.5) * 0.07;
      float g = scenery(vec3(sky), uv).r;
      vec2 at = behind(uv);
      g *= 1.0 - 0.4 * textureLod(uFrame, at + vec2(0.02, 0.0) * uRect.zw, 4.0).a * smoothstep(0.42, 0.5, uv.y);
      vec4 p = person(at);
      float tone = smoothstep(0.12, 2.5, lit(p.rgb));
      g = mix(g, 0.035 + 0.88 * tone, p.a);
      return vec3(g) + grain(uv) * 0.075;
    }
  `,
  // The back of the car.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const grey = (v: number, a = 1) => `rgb(${v} ${v} ${v} / ${a})`;
    const poly = (fill: string | CanvasGradient, ...points: (readonly [number, number])[]) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(s(x), s(y));
      ctx.closePath();
      ctx.fill();
    };
    const fade = (y0: number, y1: number, a: number, b: number) => {
      const g = ctx.createLinearGradient(0, s(y0), 0, s(y1));
      g.addColorStop(0, grey(a));
      g.addColorStop(1, grey(b));
      return g;
    };
    poly(fade(0.94, 1, 95, 60), [0, 0.94], [1, 0.94], [1, 1], [0, 1]);
    // Roof, pillars and rear window.
    ctx.fillStyle = grey(28);
    ctx.beginPath();
    ctx.moveTo(s(0.12), s(0.64));
    ctx.quadraticCurveTo(s(0.2), s(0.49), s(0.235), s(0.475));
    ctx.quadraticCurveTo(s(0.5), s(0.445), s(0.78), s(0.475));
    ctx.quadraticCurveTo(s(0.82), s(0.49), s(0.9), s(0.64));
    ctx.fill();
    poly(fade(0.49, 0.67, 150, 92), [0.24, 0.498], [0.77, 0.498], [0.835, 0.665], [0.17, 0.665]);
    poly(grey(210, 0.35), [0.3, 0.498], [0.42, 0.498], [0.36, 0.665], [0.2, 0.665]);
    for (const x of [0.32, 0.58]) {
      ctx.fillStyle = grey(48);
      ctx.beginPath();
      ctx.roundRect(s(x), s(0.575), s(0.11), s(0.1), s(0.02));
      ctx.fill();
    }
    // Boot lid, catching the sky.
    poly(fade(0.655, 0.725, 60, 150), [0.1, 0.655], [0.915, 0.655], [0.975, 0.725], [0.03, 0.725]);
    poly(fade(0.72, 0.97, 34, 14), [0.02, 0.722], [0.985, 0.722], [0.995, 0.93], [0.965, 0.975], [0.04, 0.975], [0.005, 0.93]);
    poly(grey(190, 0.7), [0.025, 0.722], [0.98, 0.722], [0.98, 0.7265], [0.025, 0.7265]);
    // Tail lights, number plate, bumper.
    for (const [x0, x1] of [[0.045, 0.335], [0.665, 0.955]]) {
      poly(grey(52), [x0, 0.79], [x1, 0.79], [x1, 0.875], [x0, 0.875]);
      for (let i = 0; i < 3; i++) poly(grey(78 + i * 8), [x0 + 0.006, 0.796 + i * 0.026], [x1 - 0.006, 0.796 + i * 0.026], [x1 - 0.006, 0.816 + i * 0.026], [x0 + 0.006, 0.816 + i * 0.026]);
    }
    poly(grey(205), [0.262, 0.835], [0.332, 0.835], [0.332, 0.87], [0.262, 0.87]);
    poly(grey(205), [0.668, 0.835], [0.738, 0.835], [0.738, 0.87], [0.668, 0.87]);
    poly(grey(168), [0.4, 0.79], [0.6, 0.79], [0.6, 0.885], [0.4, 0.885]);
    poly(grey(120), [0.408, 0.798], [0.592, 0.798], [0.592, 0.877], [0.408, 0.877]);
    poly(fade(0.89, 0.93, 80, 26), [0.01, 0.892], [0.99, 0.892], [0.99, 0.932], [0.01, 0.932]);
    ctx.fillStyle = grey(200);
    fitText(ctx, 'GNX', 'italic 900 expanded $', { x: s(0.05), y: s(0.752), w: s(0.075), h: s(0.02) });
  },
};
