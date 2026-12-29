import type { Album } from './album';
import { arcText, FACES, FAMILY } from './print';

const GOLD = '#a5935c';

export const theChronic: Album = {
  id: 'the-chronic',
  title: 'The Chronic',
  artist: 'Dr. Dre',
  year: 1992,
  genre: 'hip-hop',
  shader: /* glsl */ `
    const vec2 CENTRE = vec2(0.5, 0.5), OVAL = vec2(0.205, 0.255);

    vec3 cover(vec2 uv) {
      vec2 q = (uv - CENTRE) / OVAL;
      float r = length(q);
      vec3 paper = vec3(0.988, 0.988, 0.975) - 0.02 * fbm(uv * 40.0);
      if (r > 1.0) return paper;

      // Studio portrait: a plum backdrop with a light behind the shoulder.
      vec2 at = through(uv, CENTRE, OVAL * 2.0, 1.45);
      vec3 backdrop = mix(vec3(0.60, 0.52, 0.64), vec3(0.235, 0.165, 0.270), smoothstep(0.0, 1.5, length(q - vec2(0.45, 0.1))));
      vec4 p = person(at);
      vec3 c = mix(backdrop, grade(p.rgb, 0.9, clamp(0.42 / exposure(), 0.9, 1.7)), p.a);
      return c * (1.0 - 0.45 * smoothstep(0.80, 1.0, r)) + grain(uv) * 0.03;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    ctx.strokeStyle = ctx.fillStyle = GOLD;

    // Rolling-paper packet border, notched on the right.
    ctx.lineWidth = s(0.003);
    ctx.beginPath();
    ctx.moveTo(s(0.03), s(0.035));
    ctx.lineTo(s(0.9), s(0.035));
    ctx.quadraticCurveTo(s(0.905), s(0.08), s(0.955), s(0.085));
    ctx.lineTo(s(0.955), s(0.915));
    ctx.quadraticCurveTo(s(0.905), s(0.92), s(0.9), s(0.965));
    ctx.lineTo(s(0.03), s(0.965));
    ctx.closePath();
    ctx.stroke();

    // The oval frame, then a fine inner line.
    const oval = (grow: number) => {
      ctx.beginPath();
      ctx.ellipse(s(0.5), s(0.5), s(0.205 + grow), s(0.255 + grow), 0, 0, Math.PI * 2);
      ctx.stroke();
    };
    ctx.lineWidth = s(0.019);
    oval(0.009);
    ctx.lineWidth = s(0.0035);
    oval(0.027);

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(s(0.5), 0);
      ctx.scale(side, 1);
      // Scrolls down each side, and a tassel.
      ctx.lineWidth = s(0.006);
      ctx.beginPath();
      ctx.moveTo(s(0.215), s(0.36));
      ctx.bezierCurveTo(s(0.3), s(0.38), s(0.25), s(0.45), s(0.262), s(0.5));
      ctx.bezierCurveTo(s(0.275), s(0.58), s(0.3), s(0.6), s(0.225), s(0.655));
      ctx.stroke();
      for (const y of [0.4, 0.6]) {
        ctx.beginPath();
        ctx.arc(s(0.272), s(y), s(0.013), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = s(0.003);
      ctx.beginPath();
      ctx.moveTo(s(0.155), s(0.69));
      ctx.lineTo(s(0.155), s(0.745));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s(0.155), s(0.748), s(0.011), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s(0.147), s(0.757));
      ctx.lineTo(s(0.163), s(0.757));
      ctx.lineTo(s(0.17), s(0.805));
      ctx.lineTo(s(0.14), s(0.805));
      ctx.fill();
      // Palmettes above and below the frame.
      for (const [y, up] of [[0.225, -1], [0.775, 1]] as const) {
        for (const [dx, dy, turn] of [[0, 0.018, 0], [0.018, 0.013, 0.6], [0.034, 0.004, 1.15]] as const) {
          ctx.beginPath();
          ctx.ellipse(s(dx), s(y + up * dy), s(0.0065), s(0.019), turn * -up, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    arcText(ctx, 'DR. DRE', `${s(0.15)}px ${FACES.engraved}`, {
      x: s(0.5), y: s(0.66), radius: s(0.475), angle: -Math.PI / 2, spacing: s(0.004),
    });
    ctx.fillStyle = '#4a6da8';
    arcText(ctx, 'THE CHRONIC', `800 condensed ${s(0.088)}px ${FAMILY}`, {
      x: s(0.5), y: s(0.36), radius: s(-0.56), angle: Math.PI / 2, spacing: s(0.003),
    });
  },
};
