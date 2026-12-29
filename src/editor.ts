import { coverRect, type Cover, type Scene } from './scene';
import type { Size } from './geometry';

const IDLE_AFTER_MS = 2500;
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;

/**
 * The invisible layer over the canvas that makes covers selectable, movable,
 * resizable and stackable by mouse, touch and keyboard.
 */
export class Editor {
  selected: number | null = null;
  private readonly hits = new Map<number, HTMLElement>();
  private readonly frame = document.createElement('div');
  private readonly toolbar = document.createElement('div');
  private readonly backward = this.tool('Backward', () => this.reorder(-1));
  private readonly forward = this.tool('Forward', () => this.reorder(1));
  private idleTimer = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly scene: Scene,
    private readonly titleOf: (cover: Cover) => string,
    /** Where focus goes when the last cover is removed. */
    private readonly fallbackFocus: () => void,
  ) {
    this.frame.className = 'frame';
    for (const [sx, sy] of CORNERS) this.frame.append(this.handle(sx, sy));

    this.toolbar.className = 'toolbar';
    this.toolbar.setAttribute('role', 'toolbar');
    this.toolbar.setAttribute('aria-label', 'Selected cover');
    this.toolbar.append(this.backward, this.forward, this.tool('Remove', () => this.removeSelected()));
    root.append(this.frame, this.toolbar);

    root.addEventListener('pointerdown', (event) => {
      if (event.target === root) this.select(null);
    });
    root.addEventListener('keydown', (event) => this.onKey(event));
    // The controls fade while you are busy leaning around, and return on use.
    for (const type of ['pointermove', 'pointerdown', 'keydown', 'focusin']) {
      addEventListener(type, () => this.wake(), { passive: true });
    }
    this.sync();
  }

  private get stage(): Size {
    return { w: this.root.clientWidth, h: this.root.clientHeight };
  }

  select(id: number | null) {
    this.selected = id;
    this.wake();
    this.sync();
  }

  /** Matches the DOM to the scene. */
  sync() {
    const { covers } = this.scene;
    for (const [id, hit] of this.hits) {
      if (!this.scene.get(id)) {
        hit.remove();
        this.hits.delete(id);
      }
    }
    covers.forEach((cover, index) => {
      const hit = this.hits.get(cover.id) ?? this.createHit(cover);
      this.place(hit, cover);
      hit.style.zIndex = String(index);
      hit.setAttribute('aria-pressed', String(cover.id === this.selected));
      hit.setAttribute(
        'aria-label',
        `${this.titleOf(cover)}, layer ${index + 1} of ${covers.length}`,
      );
    });

    const cover = this.scene.get(this.selected);
    if (!cover) this.selected = null;
    this.frame.hidden = this.toolbar.hidden = !cover;
    if (!cover) return;

    this.place(this.frame, cover);
    const index = covers.indexOf(cover);
    this.backward.disabled = index === 0;
    this.forward.disabled = index === covers.length - 1;

    // Above the cover if there is room, otherwise just inside its top edge.
    const { stage } = this;
    const rect = coverRect(cover, stage);
    const { offsetWidth: w, offsetHeight: h } = this.toolbar;
    const above = rect.y * stage.h - h - 12;
    const top = above > 8 ? above : Math.max(8, rect.y * stage.h + 12);
    const left = Math.min(Math.max(cover.x * stage.w - w / 2, 8), Math.max(8, stage.w - w - 8));
    this.toolbar.style.transform = `translate(${left}px, ${top}px)`;
  }

  private place(element: HTMLElement, cover: Cover) {
    const rect = coverRect(cover, this.stage);
    element.style.left = `${rect.x * 100}%`;
    element.style.top = `${rect.y * 100}%`;
    element.style.width = `${rect.w * 100}%`;
    element.style.height = `${rect.h * 100}%`;
  }

  private createHit({ id }: Cover) {
    const hit = document.createElement('div');
    hit.className = 'cover';
    hit.tabIndex = 0;
    hit.setAttribute('role', 'button');
    hit.addEventListener('focus', () => {
      if (this.selected !== id) this.select(id);
    });
    drag(hit, (event) => {
      this.select(id);
      hit.focus({ preventScroll: true });
      const cover = this.scene.get(id)!;
      const { clientX, clientY } = event;
      return (move) => {
        const { stage } = this;
        this.scene.move(id, {
          x: cover.x + (move.clientX - clientX) / stage.w,
          y: cover.y + (move.clientY - clientY) / stage.h,
        });
      };
    });
    this.hits.set(id, hit);
    this.root.append(hit);
    return hit;
  }

  /** A corner handle. The opposite corner stays where it is. */
  private handle(sx: number, sy: number) {
    const handle = document.createElement('div');
    handle.className = 'handle';
    handle.style.left = sx < 0 ? '0' : '100%';
    handle.style.top = sy < 0 ? '0' : '100%';
    handle.style.cursor = sx === sy ? 'nwse-resize' : 'nesw-resize';
    drag(handle, () => {
      const cover = this.scene.get(this.selected)!;
      const { stage } = this;
      const shortSide = Math.min(stage.w, stage.h);
      const half = (cover.size * shortSide) / 2;
      const anchorX = cover.x * stage.w - sx * half;
      const anchorY = cover.y * stage.h - sy * half;
      const bounds = this.root.getBoundingClientRect();
      return (move) => {
        const side = Math.max(
          (move.clientX - bounds.left - anchorX) * sx,
          (move.clientY - bounds.top - anchorY) * sy,
        );
        this.scene.resize(cover.id, side / shortSide);
        const newHalf = (this.scene.get(cover.id)!.size * shortSide) / 2;
        this.scene.move(cover.id, {
          x: (anchorX + sx * newHalf) / stage.w,
          y: (anchorY + sy * newHalf) / stage.h,
        });
      };
    });
    return handle;
  }

  private tool(label: string, run: () => void) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    // A tap that wakes the faded controls is delivered as a click on whatever
    // has appeared under the finger, so only count presses that began here.
    let pressed = false;
    button.addEventListener('pointerdown', () => (pressed = true));
    button.addEventListener('click', (event) => {
      const fromKeyboard = event.detail === 0;
      if (pressed || fromKeyboard) run();
      pressed = false;
    });
    return button;
  }

  private reorder(step: 1 | -1) {
    if (this.selected !== null) this.scene.reorder(this.selected, step);
  }

  private removeSelected() {
    if (this.selected === null) return;
    this.scene.remove(this.selected);
    const next = this.scene.covers.at(-1);
    if (next) this.hits.get(next.id)!.focus({ preventScroll: true });
    else this.fallbackFocus();
  }

  private onKey(event: KeyboardEvent) {
    const cover = this.scene.get(this.selected);
    if (!cover || event.metaKey || event.ctrlKey || event.altKey) return;
    const step = event.shiftKey ? 0.05 : 0.01;
    const { x, y, size, id } = cover;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => this.scene.move(id, { x: x - step, y }),
      ArrowRight: () => this.scene.move(id, { x: x + step, y }),
      ArrowUp: () => this.scene.move(id, { x, y: y - step }),
      ArrowDown: () => this.scene.move(id, { x, y: y + step }),
      '+': () => this.scene.resize(id, size + 0.04),
      '=': () => this.scene.resize(id, size + 0.04),
      '-': () => this.scene.resize(id, size - 0.04),
      '[': () => this.reorder(-1),
      ']': () => this.reorder(1),
      Delete: () => this.removeSelected(),
      Backspace: () => this.removeSelected(),
      Escape: () => this.select(null),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  private wake() {
    this.root.classList.remove('idle');
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => this.root.classList.add('idle'), IDLE_AFTER_MS);
  }
}

/** Runs `begin` when a drag starts, then feeds every move to what it returns. */
function drag(element: HTMLElement, begin: (event: PointerEvent) => (move: PointerEvent) => void) {
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    element.setPointerCapture(event.pointerId);
    const onMove = begin(event);
    const own = (handler: (e: PointerEvent) => void) => (e: PointerEvent) => {
      if (e.pointerId === event.pointerId) handler(e);
    };
    const stop = new AbortController();
    const { signal } = stop;
    element.addEventListener('pointermove', own(onMove), { signal });
    element.addEventListener('pointerup', own(() => stop.abort()), { signal });
    element.addEventListener('pointercancel', own(() => stop.abort()), { signal });
  });
}
