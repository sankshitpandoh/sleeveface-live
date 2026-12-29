import type { Album } from './album';

const PANES = { left: 0.165, right: 0.84, top: 0.06, middle: 0.475, bottom: 0.895 };

export const greatDivide: Album = {
  id: 'great-divide',
  title: 'The Great Divide',
  artist: 'Noah Kahan',
  year: 2026,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Bare woods at dusk, and a field that still has some sun on it.
      vec3 woods = mix(vec3(0.085, 0.060, 0.030), vec3(0.135, 0.105, 0.045), uv.y * 1.6);
      float trunk = 0.0;
      for (float i = 1.0; i < 4.0; i++) {
        float x = uv.x * 9.0 * i + 0.35 * noise(vec2(uv.y * 6.0, i * 9.0)) + i * 3.1;
        trunk += smoothstep(0.12 / i, 0.0, abs(fract(x) - 0.5)) * step(0.45, hash(vec2(floor(x), i))) * (0.6 / i);
      }
      woods += vec3(0.13, 0.105, 0.06) * trunk;
      float blades = noise(vec2(uv.x * 210.0, uv.y * 95.0)) * 0.6 + noise(uv * vec2(24.0, 60.0)) * 0.4;
      vec3 field = mix(vec3(0.15, 0.135, 0.03), vec3(0.62, 0.47, 0.14), blades * smoothstep(0.56, 0.9, uv.y));
      vec3 c = mix(woods, field, smoothstep(0.55, 0.62, uv.y + 0.015 * noise(uv * vec2(30.0, 4.0))));

      vec2 at = through(uv, vec2(0.5), vec2(0.7), 1.18);
      vec4 p = person(at);
      vec3 body = photo(p.rgb, 0.78) * vec3(0.98, 0.80, 0.50) * 0.86;
      float side = textureLod(uFrame, at + vec2(0.04, 0.0) * uRect.zw, 4.5).a - textureLod(uFrame, at - vec2(0.04, 0.0) * uRect.zw, 4.5).a;
      body *= clamp(0.95 + 0.6 * side, 0.6, 1.4);
      c = mix(c, body, p.a);
      // Old glass: a faint reflection of the lamp in the room.
      c += vec3(0.10, 0.065, 0.02) * smoothstep(0.35, 0.0, distance(uv, vec2(0.25, 0.25)));
      return c + grain(uv) * 0.045;
    }
  `,
  // The window, seen from inside a dim room.
  print(ctx, size) {
    const s = (v: number) => v * size;
    const { left, right, top, middle, bottom } = PANES;
    const wall = ctx.createLinearGradient(0, 0, size, 0);
    wall.addColorStop(0, '#3f2b10');
    wall.addColorStop(0.12, '#5e431c');
    wall.addColorStop(1, '#4a3416');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, size, size);
    // Mouldings: thin light and dark lines around the frame.
    for (const [inset, colour, width] of [
      [0.075, '#2f200b', 0.006], [0.068, '#7d5d2c', 0.004], [0.045, '#33230d', 0.004], [0.04, '#86652f', 0.003], [0.012, '#2a1c09', 0.007],
    ] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = s(width);
      ctx.strokeRect(s(left - inset), s(top - inset * 0.7), s(right - left + inset * 2), s(bottom - top + inset * 1.4));
    }
    // Sill.
    ctx.fillStyle = '#6d5024';
    ctx.fillRect(s(0.04), s(0.94), s(0.92), s(0.018));
    ctx.fillStyle = '#2b1d0a';
    ctx.fillRect(s(0.04), s(0.958), s(0.92), s(0.008));
    ctx.fillStyle = '#7a5a28';
    ctx.fillRect(s(left - 0.012), s(top - 0.012), s(right - left + 0.024), s(bottom - top + 0.024));

    const bar = 0.013;
    const cut = (x0: number, y0: number, x1: number, y1: number) => {
      ctx.fillStyle = '#23170a';
      ctx.fillRect(s(x0 - 0.004), s(y0 - 0.004), s(x1 - x0 + 0.008), s(y1 - y0 + 0.008));
      ctx.clearRect(s(x0), s(y0), s(x1 - x0), s(y1 - y0));
    };
    const column = (right - left - bar * 3) / 4;
    const row = (middle - 0.012 - top - bar) / 2;
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 2; y++) {
        const x0 = left + x * (column + bar);
        const y0 = top + y * (row + bar);
        cut(x0, y0, x0 + column, y0 + row);
      }
    }
    const half = (right - left - bar) / 2;
    cut(left, middle + 0.014, left + half, bottom);
    cut(left + half + bar, middle + 0.014, right, bottom);
    // Yellow flowers in the room, out of focus.
    for (const [x, y, r] of [[0.03, 0.62, 0.034], [0.06, 0.66, 0.026], [0.015, 0.7, 0.036], [0.05, 0.6, 0.022], [0.02, 0.83, 0.03]]) {
      const petal = ctx.createRadialGradient(s(x), s(y), 0, s(x), s(y), s(r));
      petal.addColorStop(0.3, 'rgb(196 140 34 / 0.85)');
      petal.addColorStop(1, 'rgb(196 140 34 / 0)');
      ctx.fillStyle = petal;
      ctx.fillRect(s(x - r), s(y - r), s(r * 2), s(r * 2));
    }
  },
};
