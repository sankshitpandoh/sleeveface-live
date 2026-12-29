import type { Album } from './album';
import { fitText } from './print';

export const nevermind: Album = {
  id: 'nevermind',
  title: 'Nevermind',
  artist: 'Nirvana',
  year: 1991,
  genre: 'rock',
  shader: /* glsl */ `
    // Ridges where two moving noise fields cross, like light through waves.
    float caustic(vec2 p) {
      float a = abs(noise(p + vec2(uTime * 0.35, 0.0)) - noise(p * 1.13 + vec2(4.0, uTime * 0.31)));
      return pow(1.0 - min(a * 1.7, 1.0), 5.0);
    }

    vec3 cover(vec2 uv) {
      vec3 water = mix(vec3(0.045, 0.62, 0.78), vec3(0.0, 0.33, 0.70), smoothstep(0.05, 0.75, uv.y));
      vec2 far = vec2(uv.x * 7.0, uv.y * 26.0) / (0.35 + uv.y);
      float top = smoothstep(0.42, 0.0, uv.y);
      water += vec3(0.42, 0.52, 0.42) * caustic(far) * top;
      water -= vec3(0.0, 0.16, 0.16) * (1.0 - smoothstep(0.2, 0.6, fbm(far * 0.6))) * top;

      // Floating, and wobbling with the water in front of the lens.
      vec2 bob = vec2(0.010 * sin(uTime * 0.9), 0.016 * sin(uTime * 0.7));
      vec2 q = uv + bob + 0.004 * vec2(sin(uv.y * 24.0 + uTime * 2.0), cos(uv.x * 21.0 + uTime * 1.6));
      vec2 at = behind(q);
      vec4 p = person(at);
      vec3 c = photo(p.rgb, 0.8);
      c = mix(vec3(0.0, 0.21, 0.42), vec3(0.90, 1.0, 0.96), c);
      c = mix(c, vec3(0.03, 0.46, 0.72), 0.16 + 0.42 * smoothstep(0.55, 1.05, uv.y));
      c += vec3(0.42, 0.44, 0.34) * caustic(uv * 8.0) * smoothstep(0.75, 0.2, uv.y) * 0.65;
      return mix(water, c, p.a) + grain(uv) * 0.03;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    // A dollar on a fish hook, always just out of reach.
    ctx.strokeStyle = 'rgb(225 240 240 / 0.75)';
    ctx.lineWidth = s(0.0022);
    ctx.beginPath();
    ctx.moveTo(s(0.93), 0);
    ctx.lineTo(s(0.865), s(0.165));
    ctx.stroke();
    ctx.save();
    ctx.translate(s(0.845), s(0.25));
    ctx.rotate(0.32);
    const w = 0.115;
    const h = 0.23;
    // Bent by the water: a stack of slices, each shifted a little.
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      const shift = Math.sin(t * 6.5) * 0.014;
      const shade = 0.5 + 0.5 * Math.cos(t * 6.5);
      const slice = (x0: number, x1: number, colour: string) => {
        ctx.fillStyle = colour;
        ctx.fillRect(s(-w / 2 + shift + x0 * w), s((t - 0.5) * h), s((x1 - x0) * w), s(h / 60 + 0.001));
      };
      slice(0, 1, `rgb(${150 + 60 * shade} ${190 + 45 * shade} ${165 + 45 * shade})`);
      const ink = `rgb(${55 + 40 * shade} ${115 + 40 * shade} ${100 + 35 * shade})`;
      if (t > 0.04 && t < 0.96) {
        slice(0.09, 0.15, ink);
        slice(0.85, 0.91, ink);
      }
      if ((t > 0.04 && t < 0.075) || (t > 0.925 && t < 0.96)) slice(0.09, 0.91, ink);
      // The portrait in the middle.
      const oval = 1 - ((t - 0.5) / 0.19) ** 2;
      if (oval > 0) slice(0.5 - 0.27 * Math.sqrt(oval), 0.5 + 0.27 * Math.sqrt(oval), ink);
      const face = 1 - ((t - 0.49) / 0.11) ** 2;
      if (face > 0) slice(0.5 - 0.14 * Math.sqrt(face), 0.5 + 0.14 * Math.sqrt(face), `rgb(${165 + 50 * shade} 220 195)`);
      if ((t > 0.12 && t < 0.2) || (t > 0.8 && t < 0.88)) slice(0.3, 0.7, ink);
    }
    ctx.restore();
    ctx.strokeStyle = '#dfe9ea';
    ctx.lineWidth = s(0.004);
    ctx.beginPath();
    ctx.moveTo(s(0.865), s(0.16));
    ctx.quadraticCurveTo(s(0.845), s(0.215), s(0.868), s(0.21));
    ctx.quadraticCurveTo(s(0.884), s(0.205), s(0.878), s(0.188));
    ctx.stroke();

    ctx.fillStyle = '#07131f';
    fitText(ctx, 'NIRVANA', '$', { x: s(0.05), y: s(0.795), w: s(0.32), h: s(0.092) }, 'Didot, "Bodoni 72", "Times New Roman", serif');
    // The title ripples.
    const title = document.createElement('canvas');
    title.width = Math.round(s(0.32));
    title.height = Math.round(s(0.06));
    const ink = title.getContext('2d')!;
    ink.fillStyle = '#07131f';
    fitText(ink, 'NEVERMIND', '900 expanded $', { x: 0, y: s(0.008), w: title.width, h: s(0.036) });
    for (let x = 0; x < title.width; x++) {
      const t = x / title.width;
      ctx.drawImage(title, x, 0, 1, title.height, s(0.05) + x, s(0.905) + s(0.007) * Math.sin(t * 15), 1, title.height);
    }
  },
};
