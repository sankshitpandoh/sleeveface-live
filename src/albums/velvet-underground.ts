import type { Album } from './album';
import { type Ctx, FACES, fitText } from './print';

/** The outline of the banana, stem at the top right. */
function banana(ctx: Ctx, size: number) {
  const s = (v: number) => v * size;
  ctx.beginPath();
  ctx.moveTo(s(0.64), s(0.03));
  ctx.bezierCurveTo(s(0.66), s(0.02), s(0.7), s(0.025), s(0.71), s(0.05));
  ctx.bezierCurveTo(s(0.72), s(0.12), s(0.76), s(0.15), s(0.8), s(0.2));
  ctx.bezierCurveTo(s(0.93), s(0.36), s(0.9), s(0.6), s(0.72), s(0.75));
  ctx.bezierCurveTo(s(0.55), s(0.88), s(0.34), s(0.93), s(0.13), s(0.945));
  ctx.bezierCurveTo(s(0.08), s(0.95), s(0.05), s(0.9), s(0.09), s(0.865));
  ctx.bezierCurveTo(s(0.15), s(0.82), s(0.2), s(0.79), s(0.235), s(0.73));
  ctx.bezierCurveTo(s(0.27), s(0.62), s(0.22), s(0.5), s(0.29), s(0.37));
  ctx.bezierCurveTo(s(0.37), s(0.24), s(0.55), s(0.24), s(0.64), s(0.18));
  ctx.bezierCurveTo(s(0.67), s(0.14), s(0.645), s(0.08), s(0.64), s(0.03));
  ctx.closePath();
}

export const velvetUnderground: Album = {
  id: 'velvet-underground',
  title: 'The Velvet Underground & Nico',
  artist: 'The Velvet Underground & Nico',
  year: 1967,
  genre: 'rock',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      float peel = texture(uBackdrop, uv).a;
      vec3 paper = vec3(0.985, 0.985, 0.98);
      // Two screens: flat yellow, then black pulled over it a little unevenly.
      vec2 at = behind(uv);
      vec4 p = textureLod(uFrame, at, 1.0);
      float body = smoothstep(0.45, 0.7, p.a);
      float rough = (fbm(uv * 60.0) - 0.5) * 0.5 + (fbm(uv * 9.0) - 0.5) * 0.35;
      float black = body * (1.0 - smoothstep(0.60, 0.70, lit(p.rgb) + rough * 0.5));
      // Bruises on the bare skin of the fruit, along its length.
      float streak = fbm(vec2(dot(uv, vec2(0.75, 0.66)) * 26.0, dot(uv, vec2(-0.66, 0.75)) * 6.0) + 3.0);
      black = max(black, (1.0 - body) * smoothstep(0.60, 0.64, streak));
      vec3 c = mix(vec3(0.985, 0.875, 0.035), vec3(0.035, 0.03, 0.025), black);
      return mix(paper, c, smoothstep(0.4, 0.6, peel));
    }
  `,
  // Only its shape is used: the shader prints the person inside it.
  backdrop(ctx, size) {
    banana(ctx, size);
    ctx.fill();
  },
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.save();
    banana(ctx, size);
    ctx.clip();
    ctx.fillStyle = '#0b0a08';
    // Black tips and the ridge of the stem.
    ctx.beginPath();
    ctx.ellipse(s(0.075), s(0.915), s(0.05), s(0.05), 0.3, 0, 7);
    ctx.ellipse(s(0.67), s(0.03), s(0.06), s(0.022), 0.1, 0, 7);
    ctx.fill();
    ctx.lineWidth = s(0.009);
    ctx.strokeStyle = '#0b0a08';
    ctx.beginPath();
    ctx.moveTo(s(0.69), s(0.05));
    ctx.bezierCurveTo(s(0.69), s(0.16), s(0.74), s(0.17), s(0.77), s(0.24));
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#0b0a08';
    ctx.lineWidth = s(0.004);
    banana(ctx, size);
    ctx.stroke();
    ctx.fillStyle = '#0b0a08';
    fitText(ctx, 'Andy Warhol', '$', { x: s(0.5), y: s(0.9), w: s(0.4), h: s(0.062) }, FACES.script);
  },
};
