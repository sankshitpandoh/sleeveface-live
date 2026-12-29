import type { Album } from './album';
import { blonde } from './blonde';
import { darkFantasy } from './dark-fantasy';

/** In shelf order. Adding an album means writing one file and listing it here. */
export const ALBUMS: readonly Album[] = [darkFantasy, blonde];
