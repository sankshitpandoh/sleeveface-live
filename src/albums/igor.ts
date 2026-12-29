import type { Album } from './album';

export const igor: Album = {
  id: 'igor',
  title: 'IGOR',
  artist: 'Tyler, The Creator',
  year: 2019,
  genre: 'hip-hop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Pink stock with faint horizontal press lines.
      vec3 pink = vec3(0.955, 0.665, 0.770) + (noise(vec2(uv.x * 6.0, uv.y * 420.0)) - 0.5) * 0.035;

      vec4 c = textureLod(uFrame, behind(uv), 0.0);
      // A hard photocopy: crushed blacks, speckled highlights, scissor-cut edge.
      float light = luma(c.rgb) / exposure();
      float ink = smoothstep(0.35, 2.1, light + grain(uv) * 0.45 * smoothstep(0.3, 1.2, light));
      return mix(pink, vec3(0.075 + ink * 0.86), smoothstep(0.42, 0.56, c.a));
    }
  `,
  print(ctx, size) {
    ctx.fillStyle = 'rgb(30 20 24 / 0.85)';
    ctx.font = `${size * 0.0145}px "Courier New", Courier, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('ALL SONGS WRITTEN, PRODUCED AND ARRANGED BY', size * 0.5, size * 0.955);
    ctx.fillText('TYLER OKONMA', size * 0.5, size * 0.975);
  },
};
