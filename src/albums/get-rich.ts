import type { Album } from './album';
import { FACES, fitText } from './print';

export const getRich: Album = {
  id: 'get-rich',
  title: 'Get Rich or Die Tryin’',
  artist: '50 Cent',
  year: 2003,
  genre: 'hip-hop',
  shader: /* glsl */ `
    const vec2 HIT = vec2(0.54, 0.60);
    const float SPOKES = 15.0;

    vec3 cover(vec2 uv) {
      vec2 d = uv - HIT;
      float r = length(d);

      // Cracks run outwards in nearly straight lines, unevenly spaced.
      float a = (atan(d.y, d.x) / 6.28318 + 0.5) * SPOKES;
      a += 0.55 * sin(a * 2.1) + 0.3 * sin(a * 0.84 + 1.0) + (noise(vec2(r * 9.0, 3.0)) - 0.5) * 0.22;
      float s = mod(floor(a), SPOKES), f = fract(a);
      float near = f < 0.5 ? s : mod(s + 1.0, SPOKES);
      float reach = 0.26 + 0.42 * hash(vec2(near, 8.0));
      float spoke = min(f, 1.0 - f) / SPOKES * 6.28318 * r;

      // Rings of broken glass around the hole.
      float bend = r * (1.0 + 0.24 * (hash(vec2(s, 2.0)) - 0.5) + 0.10 * (f - 0.5) * (hash(vec2(s, 4.0)) - 0.5));
      float ring = bend < 0.045 ? 0.0 : bend < 0.10 ? 1.0 : bend < 0.17 ? 2.0 : bend < 0.255 ? 3.0 : 4.0;
      float ringEdge = min(min(abs(bend - 0.045), abs(bend - 0.10)), min(abs(bend - 0.17), abs(bend - 0.255)));

      // Every shard tilts its own way, so it shows a shifted piece of the picture.
      vec2 shard = vec2(s, ring);
      float broken = ring > 3.5 ? 0.0 : 1.0;
      vec2 tilt = (vec2(hash(shard + 0.3), hash(shard + 7.7)) - 0.5) * broken * (ring < 0.5 ? 0.0 : 0.075);

      vec3 red = mix(vec3(0.62, 0.065, 0.060), vec3(0.24, 0.012, 0.016), smoothstep(0.1, 0.85, length(uv - vec2(0.5, 0.42))));
      vec4 p = person(behind(uv + tilt));
      vec3 c = mix(red, grade(p.rgb, 1.12, clamp(0.46 / exposure(), 0.95, 1.9)) * vec3(1.05, 0.97, 0.88), p.a);

      c += broken * (hash(shard + 3.1) - 0.42) * 0.16;
      // Cracks taper as they run out of energy.
      float w = (0.0008 + 0.0016 * hash(vec2(near, 5.0))) * (1.2 - smoothstep(0.05, reach, r));
      float line = (1.0 - smoothstep(w, w * 2.4, spoke)) * (1.0 - smoothstep(reach * 0.8, reach, r));
      line = max(line, (1.0 - smoothstep(0.0012, 0.0034, ringEdge)) * step(0.25, hash(shard + 1.9)));
      float glint = 0.35 + 0.65 * noise(uv * 26.0);
      c = mix(c, vec3(0.86, 0.95, 0.90) * glint, line * 0.85);
      // A dark lip beside each crack gives the glass some thickness.
      c *= 1.0 - 0.45 * (1.0 - smoothstep(w * 2.4, w * 5.0, spoke)) * (1.0 - line) * (1.0 - smoothstep(reach * 0.6, reach, r));
      return ring < 0.5 ? mix(vec3(0.10, 0.015, 0.015), c, 0.25) : c;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#d9cdb8';
    ctx.shadowColor = 'rgb(0 0 0 / 0.6)';
    ctx.shadowBlur = size * 0.01;
    fitText(ctx, '50', '900 condensed $', { x: 0.775 * size, y: 0.06 * size, w: 0.17 * size, h: 0.145 * size });
    fitText(ctx, 'CENT', '900 expanded $', { x: 0.77 * size, y: 0.222 * size, w: 0.18 * size, h: 0.055 * size });
    fitText(ctx, 'Get Rich Or Die Tryin’', '$', { x: 0.035 * size, y: 0.135 * size, w: 0.37 * size, h: 0.05 * size }, FACES.script);
  },
};
