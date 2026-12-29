import type { Rect } from '../geometry';

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: 'hip-hop' | 'pop' | 'rock' | 'jazz';
  /**
   * GLSL defining `vec3 cover(vec2 uv)`, where uv runs 0..1 across the cover
   * from the top left. See COVER_PRELUDE in gl/shaders.ts for what it can use.
   */
  shader: string;
  /** Draws the printed parts of the sleeve; leave the live parts transparent. */
  print?(ctx: CanvasRenderingContext2D, size: number): void;
  /** Draws scenery for the shader to put behind people, with `scenery()`. */
  backdrop?(ctx: CanvasRenderingContext2D, size: number): void;
  /**
   * Draws make-up or stickers onto an unrolled face, which is then wrapped
   * around the real one. Drawn as seen on screen: eyes at (0.36, 0.39) and
   * (0.64, 0.39), nose tip (0.5, 0.53), mouth (0.5, 0.69), chin (0.5, 0.88).
   */
  face?(ctx: CanvasRenderingContext2D, size: number): void;
  /** The part of the cover that `face` may appear in. All of it by default. */
  faceArea?: Rect;
}
