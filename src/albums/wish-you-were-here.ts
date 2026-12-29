import type { Album } from './album';

export const wishYouWereHere: Album = {
  id: 'wish-you-were-here',
  title: 'Wish You Were Here',
  artist: 'Pink Floyd',
  year: 1975,
  genre: 'rock',
  shader: /* glsl */ `
    const vec4 PHOTO = vec4(0.17, 0.115, 0.66, 0.77);

    vec3 cover(vec2 uv) {
      vec2 q = (uv - PHOTO.xy) / PHOTO.zw;
      // The right edge of the print is scorched.
      float bite = 0.055 * smoothstep(0.16, 0.0, abs(q.y - 0.24)) * (0.6 + 0.8 * noise(vec2(q.y * 26.0, 1.0)));
      float edge = 1.0 - bite - q.x;
      vec3 paper = vec3(0.985);
      if (!inside(q)) return paper;
      if (edge < 0.0) return mix(vec3(0.17, 0.09, 0.05), paper, smoothstep(0.0, 0.02, -edge));

      vec3 c = scenery(vec3(0.5), q);
      // Two of the same person, face to face.
      vec2 size = vec2(0.33, 0.62);
      vec2 left = vec2(0.17 + 0.66 * 0.29, 0.575), right = vec2(0.17 + 0.66 * 0.71, 0.575);
      vec4 a = person(copyOf(uv, left, size, 2.15));
      vec2 mirrored = vec2(2.0 * right.x - uv.x, uv.y);
      vec2 at = copyOf(mirrored, right, size, 2.15);
      vec4 b = person(at);
      float ground = smoothstep(0.98, 0.9, q.y);
      if (uv.x < 0.505) c = mix(c, photo(a.rgb, 0.75), a.a);
      else c = mix(c, photo(b.rgb, 0.8) * vec3(1.08, 0.98, 0.86), b.a);

      // Flames rise off the back of the one on the right.
      float heat = 0.0;
      for (float i = 0.0; i < 7.0; i++) {
        vec2 below = mirrored + vec2(0.03 * (noise(vec2(uv.y * 14.0 + uTime * 3.0, i)) - 0.5) - 0.006 * i, 0.021 * i);
        vec4 s = textureLod(uFrame, copyOf(below, right, size, 2.15), 3.0);
        heat += s.a * (1.0 - i / 8.0);
      }
      heat /= 4.0;
      float inner = textureLod(uFrame, at, 3.5).a;
      float side = smoothstep(right.x - 0.03, right.x + 0.10, uv.x);
      float lick = fbm(vec2(uv.x * 26.0, uv.y * 15.0 + uTime * 3.2) + fbm(vec2(uv.x * 11.0, uv.y * 9.0 + uTime * 2.0)));
      float fire = smoothstep(0.42, 0.78, heat * (1.25 - 0.85 * inner) * (0.35 + 0.9 * side) * (0.45 + 1.25 * lick));
      vec3 flame = mix(vec3(0.93, 0.30, 0.03), vec3(1.0, 0.87, 0.42), smoothstep(0.3, 1.0, fire));
      c = mix(c, flame, fire * step(0.505, uv.x) * 0.94);
      return c * vec3(1.02, 1.0, 0.95) + grain(uv) * 0.04;
    }
  `,
  // An empty street between film studio sheds.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const sky = ctx.createLinearGradient(0, 0, 0, s(0.5));
    sky.addColorStop(0, '#7fa9cf');
    sky.addColorStop(1, '#cfdde0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#6d7f86';
    ctx.beginPath();
    ctx.moveTo(s(0.3), s(0.5));
    ctx.quadraticCurveTo(s(0.45), s(0.45), s(0.56), s(0.475));
    ctx.lineTo(s(0.72), s(0.5));
    ctx.fill();

    // Each shed: a lit or shaded front, a barrel roof, and a long side wall.
    const shed = (x0: number, x1: number, top: number, foot: number, front: string, side: string, inward: number) => {
      const eave = top + (foot - top) * 0.3;
      ctx.fillStyle = side;
      ctx.beginPath();
      ctx.moveTo(s(inward > 0 ? x1 : x0), s(eave));
      ctx.lineTo(s((inward > 0 ? x1 : x0) + inward), s(eave + (0.49 - eave) * 0.55));
      ctx.lineTo(s((inward > 0 ? x1 : x0) + inward), s(foot - (foot - 0.5) * 0.5));
      ctx.lineTo(s(inward > 0 ? x1 : x0), s(foot));
      ctx.fill();
      ctx.fillStyle = front;
      ctx.beginPath();
      ctx.moveTo(s(x0), s(foot));
      ctx.lineTo(s(x0), s(eave));
      ctx.quadraticCurveTo(s((x0 + x1) / 2), s(top - (eave - top) * 0.9), s(x1), s(eave));
      ctx.lineTo(s(x1), s(foot));
      ctx.fill();
      ctx.strokeStyle = 'rgb(60 50 40 / 0.35)';
      ctx.lineWidth = s(0.003);
      ctx.stroke();
      ctx.fillStyle = 'rgb(70 60 50 / 0.45)';
      const w = x1 - x0;
      ctx.fillRect(s(x0 + w * 0.36), s(foot - (foot - eave) * 0.42), s(w * 0.28), s((foot - eave) * 0.42));
      for (const at of [0.16, 0.74]) ctx.fillRect(s(x0 + w * at), s(eave + (foot - eave) * 0.18), s(w * 0.1), s((foot - eave) * 0.16));
    };
    shed(0.33, 0.42, 0.39, 0.52, '#cfc4ae', '#a89b86', 0.03);
    shed(0.19, 0.33, 0.29, 0.55, '#d6cbb5', '#a5977f', 0.05);
    shed(-0.16, 0.17, 0.1, 0.62, '#ddd3bf', '#a89a82', 0.09);
    shed(0.62, 0.7, 0.39, 0.52, '#b7a98f', '#e2d7c0', -0.03);
    shed(0.7, 0.84, 0.28, 0.55, '#b3a489', '#e6dcc6', -0.05);
    shed(0.86, 1.2, 0.08, 0.63, '#b0a187', '#e9dfca', -0.09);

    const road = ctx.createLinearGradient(0, s(0.5), 0, size);
    road.addColorStop(0, '#a9a69d');
    road.addColorStop(1, '#8a8a86');
    ctx.fillStyle = road;
    ctx.beginPath();
    ctx.moveTo(s(-0.02), s(0.64));
    ctx.lineTo(s(0.44), s(0.5));
    ctx.lineTo(s(0.59), s(0.5));
    ctx.lineTo(s(1.02), s(0.65));
    ctx.lineTo(s(1.02), size);
    ctx.lineTo(s(-0.02), size);
    ctx.fill();
    ctx.fillStyle = 'rgb(255 250 235 / 0.16)';
    for (const [x, w] of [[0.36, 0.05], [0.62, 0.06]]) {
      ctx.beginPath();
      ctx.moveTo(s(0.515), s(0.5));
      ctx.lineTo(s(0.52), s(0.5));
      ctx.lineTo(s(x + w), size);
      ctx.lineTo(s(x), size);
      ctx.fill();
    }
  },
};
