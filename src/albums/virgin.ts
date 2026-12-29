import type { Album } from './album';

export const virgin: Album = {
  id: 'virgin',
  title: 'Virgin',
  artist: 'Lorde',
  year: 2025,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      vec2 at = behind(uv);
      vec4 p = textureLod(uFrame, at, 0.8);
      float body = smoothstep(0.35, 0.85, p.a);
      // An X-ray: thickness counts, so the middle of the body is densest and
      // whatever is dark to the camera glows through as bone.
      float thick = body * (0.45 * smoothstep(0.4, 1.0, textureLod(uFrame, at, 4.0).a) + 0.55 * smoothstep(0.3, 1.0, textureLod(uFrame, at, 6.0).a));
      float bone = 1.0 - smoothstep(0.1, 1.9, lit(p.rgb));
      vec2 px = 0.006 * uRect.zw;
      float relief = lit(textureLod(uFrame, at - px, 1.5).rgb) - lit(textureLod(uFrame, at + px, 1.5).rgb);
      float film = 0.93 + 0.05 * fbm(uv * 3.0);
      float density = film - thick * (0.80 - 0.62 * bone) + relief * 0.28 * body;
      density -= 0.10 * smoothstep(0.35, 0.0, abs(textureLod(uFrame, at, 2.0).a - 0.5));
      density = clamp(density * (1.0 - 0.30 * dot(uv - 0.5, uv - 0.5)), 0.0, 1.0);
      vec3 c = mix(vec3(0.0, 0.075, 0.17), vec3(0.045, 0.45, 0.76), smoothstep(0.0, 0.52, density));
      c = mix(c, vec3(0.86, 0.955, 0.985), smoothstep(0.48, 0.98, density));
      return c + grain(uv) * 0.045;
    }
  `,
  print(ctx, size) {
    const s = (v: number) => v * size;
    // Metal stops the rays completely: a buckle and a zip.
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#041a2e';
    ctx.fillStyle = '#041a2e';
    ctx.lineWidth = s(0.026);
    ctx.save();
    ctx.translate(s(0.5), s(0.855));
    ctx.rotate(0.03);
    ctx.strokeRect(s(-0.08), s(-0.055), s(0.16), s(0.11));
    ctx.fillRect(s(-0.1), s(-0.011), s(0.12), s(0.022));
    ctx.restore();
    ctx.fillRect(s(0.494), s(0.91), s(0.014), s(0.14));
    for (let y = 0.918; y < 1; y += 0.0115) ctx.fillRect(s(0.482), s(y), s(0.038), s(0.006));
  },
};
