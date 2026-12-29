import { aladdinSane } from './aladdin-sane';
import type { Album } from './album';
import { blonde } from './blonde';
import { caseStudy } from './case-study';
import { damn } from './damn';
import { darkFantasy } from './dark-fantasy';
import { getRich } from './get-rich';
import { goodKid } from './good-kid';
import { hardDaysNight } from './hard-days-night';
import { igor } from './igor';
import { illmatic } from './illmatic';
import { lowEndTheory } from './low-end-theory';
import { madvillainy } from './madvillainy';
import { manOnTheMoon } from './man-on-the-moon';
import { miseducation } from './miseducation';
import { nothingWasTheSame } from './nothing-was-the-same';
import { sour } from './sour';
import { stankonia } from './stankonia';
import { theChronic } from './the-chronic';
import { unknownPleasures } from './unknown-pleasures';
import { wholeLottaRed } from './whole-lotta-red';

/** In shelf order. Adding an album means writing one file and listing it here. */
export const ALBUMS: readonly Album[] = [
  darkFantasy,
  sour,
  blonde,
  caseStudy,
  damn,
  madvillainy,
  getRich,
  miseducation,
  goodKid,
  nothingWasTheSame,
  igor,
  manOnTheMoon,
  lowEndTheory,
  illmatic,
  stankonia,
  wholeLottaRed,
  theChronic,
  aladdinSane,
  unknownPleasures,
  hardDaysNight,
];
