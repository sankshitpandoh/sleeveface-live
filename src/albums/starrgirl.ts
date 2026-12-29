import type { Album } from './album';
import { FACES, fitText } from './print';

export const starrgirl: Album = {
  id: 'starrgirl',
  title: 'Starrgirl',
  artist: 'Ayra Starr',
  year: 2026,
  genre: 'pop',
  shader: /* glsl */ `
    const vec2 STAR = vec2(0.80, 0.315);

    vec3 cover(vec2 uv) {
      vec3 c = vec3(0.006, 0.004, 0.010);
      // A blue window of light on the floor.
      vec2 f = vec2((uv.x - 0.5 + (uv.y - 0.9) * 0.9) / 0.34, (uv.y - 0.89) / 0.075);
      c += vec3(0.02, 0.16, 0.42) * smoothstep(1.05, 0.9, max(abs(f.x), abs(f.y))) * step(0.04, abs(f.x)) * (0.75 + 0.4 * noise(uv * 90.0));

      vec2 d = uv - STAR;
      float r = length(d);
      float pulse = 1.0 + 0.07 * sin(uTime * 7.0) + 0.05 * sin(uTime * 11.3);

      vec2 at = behind(uv);
      vec4 p = person(at);
      vec3 body = photo(p.rgb, 1.05);
      body = mix(body, body * body * (3.0 - 2.0 * body), 0.75) * vec3(1.03, 0.95, 0.92);
      // The star lights whatever faces it.
      vec2 toward = -normalize(d) * 0.05;
      float facing = max(textureLod(uFrame, at + toward * uRect.zw, 4.5).a - textureLod(uFrame, at - toward * uRect.zw, 4.5).a, 0.0);
      body += vec3(0.62, 0.16, 0.95) * facing * smoothstep(0.75, 0.1, r) * 1.5 * (0.25 + lit(p.rgb) * 0.4);
      c = mix(c, body, p.a);

      // Burst: spikes in every direction, longer along the diagonals.
      float angle = atan(d.y, d.x);
      float spikes = pow(abs(cos(angle * 4.0 + 0.3)), 24.0) + 0.7 * pow(abs(cos(angle * 7.0 + 1.1)), 40.0);
      float reach = 0.085 + 0.075 * noise(vec2(angle * 6.0, 2.0));
      vec3 violet = vec3(0.33, 0.13, 1.0), pink = vec3(1.0, 0.33, 0.95);
      c += violet * exp(-r * r / 0.0055) * 0.95 * pulse;
      c += mix(violet, pink, 0.35) * spikes * smoothstep(reach, 0.0, r) * 0.9 * pulse;
      // Laser: a beam to the right and a thin one falling away.
      float beam = d.x > 0.0 ? abs(d.y - 0.085 * d.x) : 9.0;
      c += pink * exp(-beam * beam / 0.00006) + violet * exp(-beam / 0.022) * 0.55;
      vec2 low = normalize(vec2(0.55, 0.84));
      float along = dot(d, low), off = abs(d.x * low.y - d.y * low.x);
      c += pink * exp(-off * off / 0.000006) * smoothstep(0.30, 0.0, along) * step(0.0, along);
      c += vec3(1.0, 0.92, 1.0) * exp(-r * r / 0.0005) * pulse;
      return c + grain(uv) * 0.03;
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = '#7a3bb8';
    fitText(ctx, 'StarrGirl', '$', { x: size * 0.715, y: size * 0.915, w: size * 0.26, h: size * 0.06 }, FACES.blackletter);
  },
};
