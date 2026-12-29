import type { Album } from './album';

export const hitMeHard: Album = {
  id: 'hit-me-hard',
  title: 'HIT ME HARD AND SOFT',
  artist: 'Billie Eilish',
  year: 2024,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Looking up from deep water. The surface is a bright strip at the top.
      vec3 c = mix(vec3(0.035, 0.20, 0.40), vec3(0.0, 0.018, 0.052), smoothstep(0.02, 0.85, uv.y));
      c += vec3(0.02, 0.10, 0.16) * smoothstep(0.6, 0.0, distance(uv, vec2(0.5, 0.3)));
      float ripple = fbm(vec2(uv.x * 9.0, uv.y * 46.0 + uTime * 0.25) + fbm(uv * 8.0 + uTime * 0.1));
      float surface = smoothstep(0.115, 0.0, uv.y + 0.05 * (ripple - 0.5));
      c = mix(c, mix(vec3(0.10, 0.30, 0.44), vec3(0.62, 0.79, 0.84), smoothstep(0.42, 0.66, ripple)), surface);
      c = scenery(c, uv + vec2(0.004, 0.003) * (fbm(uv * 14.0 + uTime * 0.3) - 0.5) * 2.0);

      // Sinking, tipped over backwards, with most of the light already gone.
      float a = 1.95 + 0.07 * sin(uTime * 0.6);
      vec2 middle = vec2(0.5, 0.70 + 0.012 * sin(uTime * 0.8));
      vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (uv - middle);
      q += 0.006 * vec2(sin(q.y * 22.0 + uTime * 1.3), cos(q.x * 19.0 + uTime));
      vec2 at = through(0.5 + q, vec2(0.5), vec2(0.62), 1.55);
      if (inside(at)) {
        vec4 p = person(at);
        float light = smoothstep(0.1, 2.3, lit(p.rgb));
        vec3 body = mix(vec3(0.0, 0.010, 0.028), vec3(0.13, 0.33, 0.47), light);
        // The cut edge of the picture fades into the dark.
        vec2 rim = smoothstep(vec2(0.02), vec2(0.27), 0.5 - abs(q / 0.62));
        c = mix(c, body, p.a * rim.x * rim.y);
      }
      return c + grain(uv) * 0.025;
    }
  `,
  // The underside of a white door, floating.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const paint = ctx.createLinearGradient(0, s(0.08), 0, s(0.36));
    paint.addColorStop(0, '#a9bfc0');
    paint.addColorStop(1, '#75959e');
    const quad = (x0: number, y0: number, x1: number, y1: number) => {
      // Wider towards the bottom, as seen from below.
      const at = (x: number, y: number) => [s(0.5 + (x - 0.5) * (0.92 + 0.1 * y)), s(0.09 + y * 0.265)] as const;
      ctx.beginPath();
      ctx.moveTo(...at(x0, y0));
      ctx.lineTo(...at(x1, y0));
      ctx.lineTo(...at(x1, y1));
      ctx.lineTo(...at(x0, y1));
      ctx.closePath();
    };
    ctx.fillStyle = paint;
    quad(0.225, 0, 0.775, 1);
    ctx.fill();
    ctx.fillStyle = '#4b6c78';
    quad(0.225, 0.965, 0.775, 1);
    ctx.fill();
    for (const [x0, x1] of [[0.27, 0.48], [0.52, 0.73]]) {
      for (const [y0, y1] of [[0.1, 0.27], [0.36, 0.58], [0.67, 0.86]]) {
        ctx.fillStyle = 'rgb(40 75 88 / 0.5)';
        quad(x0, y0, x1, y1);
        ctx.fill();
        ctx.fillStyle = '#8fa9ac';
        quad(x0 + 0.008, y0 + 0.028, x1 - 0.004, y1 - 0.008);
        ctx.fill();
      }
    }
  },
};
