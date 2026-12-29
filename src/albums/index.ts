import type { Album } from './album';
import { aladdinSane } from './aladdin-sane';
import { blonde } from './blonde';
import { caseStudy } from './case-study';
import { darkFantasy } from './dark-fantasy';
import { hardDaysNight } from './hard-days-night';
import { igor } from './igor';
import { sour } from './sour';
import { unknownPleasures } from './unknown-pleasures';

/** In shelf order. Adding an album means writing one file and listing it here. */
export const ALBUMS: readonly Album[] = [
  darkFantasy,
  sour,
  blonde,
  caseStudy,
  igor,
  aladdinSane,
  unknownPleasures,
  hardDaysNight,
];
