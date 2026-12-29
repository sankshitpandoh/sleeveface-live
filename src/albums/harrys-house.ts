import type { Album } from './album';

export const harrysHouse: Album = {
  id: 'harrys-house',
  title: 'Harry’s House',
  artist: 'Harry Styles',
  year: 2022,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec3 c = scenery(vec3(0.0), uv);
      vec2 centre = vec2(0.64, 0.67);
      vec2 at = copyOf(uv, centre, vec2(0.66), 1.5);
      float shadow = smoothstep(0.2, 0.9, textureLod(uFrame, at + vec2(-0.05, -0.02) * uRect.zw, 5.0).a);
      vec2 q = abs(uv - centre) / 0.66;
      c *= 1.0 - 0.28 * shadow * smoothstep(0.62, 0.4, q.x) * step(q.y, 0.52);
      vec4 p = person(at);
      vec3 body = photo(p.rgb, 0.85) * vec3(1.04, 0.97, 0.84) + vec3(0.03, 0.02, 0.0);
      return mix(c, body, p.a * smoothstep(0.58, 0.48, q.x)) + grain(uv) * 0.04;
    }
  `,
  // A living room upside down: furniture on the ceiling, a lamp on the floor.
  backdrop(ctx, size) {
    const s = (v: number) => v * size;
    const poly = (fill: string | CanvasGradient, ...points: (readonly [number, number])[]) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(s(x), s(y));
      ctx.fill();
    };
    const fade = (y0: number, y1: number, a: string, b: string) => {
      const g = ctx.createLinearGradient(0, s(y0), 0, s(y1));
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      return g;
    };
    poly(fade(0, 0.24, '#d6ae7e', '#a9764a'), [0, 0], [1, 0], [0.81, 0.235], [0.18, 0.235]);
    poly(fade(0.23, 0.82, '#e9d2a5', '#f8ecd0'), [0.18, 0.235], [0.81, 0.235], [0.81, 0.81], [0.18, 0.81]);
    poly(fade(0, 1, '#d9bd90', '#efdfbf'), [0, 0], [0.18, 0.235], [0.18, 0.81], [0, 1]);
    poly(fade(0, 1, '#e2c696', '#fff3d6'), [1, 0], [0.81, 0.235], [0.81, 0.81], [1, 1]);
    poly(fade(0.8, 1, '#e6d5b4', '#fbf1dc'), [0, 1], [0.18, 0.81], [0.81, 0.81], [1, 1]);
    // Skirting and the door on the left.
    ctx.strokeStyle = 'rgb(150 115 70 / 0.45)';
    ctx.lineWidth = s(0.003);
    ctx.beginPath();
    ctx.moveTo(0, s(0.965));
    ctx.lineTo(s(0.18), s(0.79));
    ctx.lineTo(s(0.81), s(0.79));
    ctx.moveTo(s(0.09), s(0.13));
    ctx.lineTo(s(0.09), s(0.895));
    ctx.moveTo(s(0.015), s(0.12));
    ctx.bezierCurveTo(s(0.03), s(0.82), s(0.085), s(0.82), s(0.082), s(0.2));
    ctx.stroke();
    // Blinds with the sun behind them.
    poly('#fffbe9', [0.865, 0.36], [1, 0.31], [1, 0.8], [0.865, 0.735]);
    ctx.strokeStyle = 'rgb(205 175 125 / 0.7)';
    ctx.lineWidth = s(0.0022);
    for (let t = 0; t <= 1; t += 0.035) {
      ctx.beginPath();
      ctx.moveTo(s(0.865), s(0.36 + t * 0.375));
      ctx.lineTo(size, s(0.31 + t * 0.49));
      ctx.stroke();
    }
    // Small picture.
    poly('#8b6a3c', [0.128, 0.5], [0.155, 0.505], [0.155, 0.585], [0.128, 0.59]);
    poly('#cdb489', [0.133, 0.51], [0.15, 0.513], [0.15, 0.577], [0.133, 0.58]);
    // Sofa, hanging by its feet.
    const cushion = (x: number, y: number, w: number, h: number, top: string, bottom: string) => {
      ctx.fillStyle = fade(y, y + h, top, bottom);
      ctx.beginPath();
      ctx.roundRect(s(x), s(y), s(w), s(h), s(0.012));
      ctx.fill();
    };
    ctx.fillStyle = 'rgb(70 35 15 / 0.45)';
    ctx.fillRect(s(0.335), s(0.225), s(0.31), s(0.02));
    ctx.fillStyle = '#5a2c16';
    for (const x of [0.345, 0.625]) ctx.fillRect(s(x), s(0.235), s(0.01), s(0.05));
    cushion(0.325, 0.262, 0.32, 0.055, '#7c3317', '#a34a24');
    cushion(0.332, 0.31, 0.152, 0.078, '#b4552b', '#8c3b1a');
    cushion(0.487, 0.31, 0.152, 0.078, '#b4552b', '#8c3b1a');
    // Side table and yellow lamp.
    ctx.strokeStyle = '#7b5a35';
    ctx.lineWidth = s(0.004);
    ctx.strokeRect(s(0.218), s(0.205), s(0.075), s(0.1));
    ctx.fillStyle = '#3c2a1a';
    ctx.fillRect(s(0.21), s(0.305), s(0.09), s(0.012));
    ctx.fillStyle = '#f3cf3e';
    ctx.beginPath();
    ctx.arc(s(0.232), s(0.334), s(0.016), 0, 7);
    ctx.fill();
    poly('#fff6c8', [0.217, 0.35], [0.247, 0.35], [0.258, 0.385], [0.206, 0.385]);
    // Flowers and shelves.
    ctx.strokeStyle = '#41602f';
    ctx.lineWidth = s(0.004);
    for (const a of [-0.35, -0.15, 0.05, 0.25, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(s(0.678), s(0.24));
      ctx.lineTo(s(0.678 + a * 0.08), s(0.29));
      ctx.stroke();
      ctx.fillStyle = a > 0 ? '#c8433f' : '#e06b52';
      ctx.beginPath();
      ctx.arc(s(0.678 + a * 0.08), s(0.292), s(0.008), 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#f2e3c4';
    ctx.lineWidth = s(0.005);
    ctx.strokeRect(s(0.715), s(0.2), s(0.1), s(0.045));
    ctx.strokeRect(s(0.73), s(0.245), s(0.1), s(0.07));
    // The ceiling light stands on the floor.
    const glow = ctx.createRadialGradient(s(0.27), s(0.79), 0, s(0.27), s(0.79), s(0.16));
    glow.addColorStop(0, 'rgb(255 252 235 / 0.95)');
    glow.addColorStop(1, 'rgb(255 250 225 / 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(s(0.1), s(0.62), s(0.35), s(0.34));
    ctx.fillStyle = '#fffdf5';
    ctx.beginPath();
    ctx.ellipse(s(0.27), s(0.785), s(0.045), s(0.032), 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#4a3620';
    ctx.fillRect(s(0.262), s(0.814), s(0.016), s(0.02));
    ctx.fillRect(s(0.268), s(0.83), s(0.004), s(0.045));
  },
};
