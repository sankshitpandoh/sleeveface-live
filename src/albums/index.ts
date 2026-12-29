import type { Album } from './album';
import { blonde } from './blonde';
import { caseStudy } from './case-study';
import { darkFantasy } from './dark-fantasy';
import { sour } from './sour';

/** In shelf order. Adding an album means writing one file and listing it here. */
export const ALBUMS: readonly Album[] = [darkFantasy, sour, blonde, caseStudy];
