import type { Album } from './album';
import { advisory } from './print';
import { letterTile, stick, type Placement } from './stickers';

const PURPLE = '#7a1fa8';
const PINK = '#f0379b';
const BLUE = '#2b7fe0';
const TEAL = '#12a39a';
const GOLD = '#ffc928';
const PLUM = '#a01257';
const WHITE = '#fdfdfd';

const STICKERS: readonly Placement[] = [
  // Forehead
  ['gem', PURPLE, 0.36, 0.215, 0.019],
  ['star', PINK, 0.395, 0.17, 0.022, 0.3],
  ['gem', BLUE, 0.405, 0.23, 0.014],
  ['heart', PINK, 0.44, 0.205, 0.02, -0.2],
  ['gem', TEAL, 0.445, 0.155, 0.016],
  ['butterfly', BLUE, 0.505, 0.2, 0.036, 0.15],
  ['gem', PLUM, 0.485, 0.255, 0.014],
  ['smiley', GOLD, 0.565, 0.165, 0.022, 0.2],
  ['gem', PURPLE, 0.575, 0.225, 0.02],
  ['flower', WHITE, 0.62, 0.2, 0.024],
  ['gem', PINK, 0.535, 0.265, 0.013],
  ['star', GOLD, 0.655, 0.235, 0.018, 0.5],
  ['gem', BLUE, 0.61, 0.255, 0.012],
  // Nose
  ['gem', PURPLE, 0.515, 0.42, 0.014],
  ['heart', PLUM, 0.48, 0.475, 0.014, 0.2],
  // Cheek, left of the picture
  ['gem', TEAL, 0.235, 0.47, 0.02],
  ['butterfly', BLUE, 0.285, 0.53, 0.036, -0.3],
  ['gem', PINK, 0.345, 0.49, 0.015],
  ['flower', GOLD, 0.23, 0.565, 0.028],
  ['gem', PURPLE, 0.335, 0.575, 0.018],
  ['star', PINK, 0.285, 0.615, 0.02, 0.4],
  ['gem', BLUE, 0.215, 0.63, 0.014],
  ['gem', PLUM, 0.345, 0.635, 0.012],
  // Cheek, right of the picture
  ['flower', GOLD, 0.725, 0.485, 0.034],
  ['gem', PINK, 0.665, 0.5, 0.017],
  ['smiley', GOLD, 0.69, 0.56, 0.025, -0.15],
  ['butterfly', PINK, 0.765, 0.565, 0.034, 0.35],
  ['flower', WHITE, 0.735, 0.63, 0.024],
  ['gem', PURPLE, 0.78, 0.5, 0.018],
  ['gem', TEAL, 0.655, 0.61, 0.014],
  ['heart', PLUM, 0.685, 0.655, 0.018, 0.3],
  ['gem', BLUE, 0.79, 0.635, 0.015],
];

export const sour: Album = {
  id: 'sour',
  title: 'SOUR',
  artist: 'Olivia Rodrigo',
  year: 2021,
  genre: 'pop',
  shader: /* glsl */ `
    vec3 cover(vec2 uv) {
      // Seamless paper backdrop, a touch brighter in the middle.
      vec3 paper = mix(vec3(0.540, 0.470, 0.765), vec3(0.455, 0.385, 0.690), length(uv - vec2(0.45, 0.45)) * 1.1);
      paper += (fbm(uv * 34.0) - 0.5) * 0.045 + grain(uv) * 0.02;

      vec4 p = person(behind(uv));
      return mix(paper, grade(p.rgb, 1.0, 1.18), p.a);
    }
  `,
  print: (ctx, size) => advisory(ctx, size * 0.865, size * 0.905, size * 0.1),
  face(ctx, size) {
    stick(ctx, size, STICKERS);
    letterTile(ctx, size, 'S', 0.428, 0.815, 0.05, -0.22);
    letterTile(ctx, size, 'O', 0.476, 0.832, 0.05, 0.1);
    letterTile(ctx, size, 'U', 0.527, 0.83, 0.05, -0.08);
    letterTile(ctx, size, 'R', 0.574, 0.812, 0.05, 0.2);
  },
};
