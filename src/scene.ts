import { clamp, type Point, type Rect, type Size } from './geometry';

export interface Cover {
  readonly id: number;
  readonly album: string;
  /** Centre, in stage space. */
  x: number;
  y: number;
  /** Side length as a fraction of the stage's shorter side. */
  size: number;
}

export const MIN_SIZE = 0.2;
export const MAX_SIZE = 1.4;
const DEFAULT_SIZE = 0.66;

/**
 * Where new covers go, relative to the long side of the stage. The first one
 * lands on the person; the next two sit where they end up when leaning over.
 */
const SPOTS: ReadonlyArray<readonly [along: number, across: number]> = [
  [0.5, 0.5],
  [0.78, 0.46],
  [0.22, 0.46],
  [0.64, 0.58],
  [0.36, 0.58],
  [0.5, 0.42],
];

export function coverRect(cover: Pick<Cover, 'x' | 'y' | 'size'>, stage: Size): Rect {
  const side = cover.size * Math.min(stage.w, stage.h);
  const w = side / stage.w;
  const h = side / stage.h;
  return { x: cover.x - w / 2, y: cover.y - h / 2, w, h };
}

/** The covers on stage, ordered from back to front. */
export class Scene {
  covers: readonly Cover[] = [];
  private nextId = 1;

  constructor(private readonly onChange: () => void) {}

  get(id: number | null) {
    return this.covers.find((cover) => cover.id === id);
  }

  add(album: string, stage: Size, at?: Point): Cover {
    const [x, y] = at ? [at.x, at.y] : this.freeSpot(stage);
    const cover = { id: this.nextId++, album, x, y, size: DEFAULT_SIZE };
    this.set([...this.covers, cover]);
    return cover;
  }

  remove(id: number) {
    this.set(this.covers.filter((cover) => cover.id !== id));
  }

  clear() {
    this.set([]);
  }

  /** Centres stay on stage, so a cover can hang off the edge but never get lost. */
  move(id: number, to: Point) {
    this.patch(id, { x: clamp(to.x, 0, 1), y: clamp(to.y, 0, 1) });
  }

  resize(id: number, size: number) {
    this.patch(id, { size: clamp(size, MIN_SIZE, MAX_SIZE) });
  }

  /** Moves a cover up or down the pile by one step. */
  reorder(id: number, step: 1 | -1) {
    const from = this.covers.findIndex((cover) => cover.id === id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= this.covers.length) return;
    const covers = [...this.covers];
    [covers[from], covers[to]] = [covers[to], covers[from]];
    this.set(covers);
  }

  private patch(id: number, change: Partial<Cover>) {
    this.set(this.covers.map((cover) => (cover.id === id ? { ...cover, ...change } : cover)));
  }

  private set(covers: readonly Cover[]) {
    this.covers = covers;
    this.onChange();
  }

  /** The spot farthest from any existing cover; earlier spots win ties. */
  private freeSpot(stage: Size): [number, number] {
    let best = SPOTS[0];
    let bestGap = -1;
    for (const spot of SPOTS) {
      const [x, y] = orient(spot, stage);
      const gap = Math.min(
        Infinity,
        ...this.covers.map((c) => Math.hypot((c.x - x) * stage.w, (c.y - y) * stage.h)),
      );
      if (gap > bestGap + 1e-6) {
        best = spot;
        bestGap = gap;
      }
    }
    return orient(best, stage);
  }
}

function orient([along, across]: readonly [number, number], stage: Size): [number, number] {
  return stage.w >= stage.h ? [along, across] : [across, along];
}
