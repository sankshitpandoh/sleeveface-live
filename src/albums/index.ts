import { aladdinSane } from './aladdin-sane';
import type { Album } from './album';
import { blonde } from './blonde';
import { caseStudy } from './case-study';
import { damn } from './damn';
import { darkFantasy } from './dark-fantasy';
import { getRich } from './get-rich';
import { hardDaysNight } from './hard-days-night';
import { igor } from './igor';
import { madvillainy } from './madvillainy';
import { sour } from './sour';
import { unknownPleasures } from './unknown-pleasures';

/** In shelf order. Adding an album means writing one file and listing it here. */
export const ALBUMS: readonly Album[] = [
  darkFantasy,
  sour,
  blonde,
  caseStudy,
  damn,
  madvillainy,
  getRich,
  igor,
  aladdinSane,
  unknownPleasures,
  hardDaysNight,
];
