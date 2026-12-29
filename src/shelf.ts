import type { Album } from './albums/album';

const THUMB = 144;

/** An album can be under more than one of these. */
const FILTERS: ReadonlyArray<readonly [label: string, test: (album: Album) => boolean]> = [
  ['All', () => true],
  ['New', ({ year }) => year >= 2024],
  ['Hip hop', ({ genre }) => genre === 'hip-hop'],
  ['Pop and R&B', ({ genre }) => genre === 'pop'],
  ['Rock', ({ genre }) => genre === 'rock'],
  ['Classics', ({ year }) => year < 1985],
];

/** The list of albums. Each thumbnail is the live cover, not a picture of it. */
export class Shelf {
  readonly items: ReadonlyArray<{
    album: Album;
    button: HTMLButtonElement;
    thumbnail: CanvasRenderingContext2D;
  }>;
  /** The items that are currently scrolled into view. */
  visible: Shelf['items'];
  private readonly clear = document.createElement('button');

  constructor(
    root: HTMLElement,
    albums: readonly Album[],
    onPick: (album: Album) => void,
    onClear: () => void,
  ) {
    const list = document.createElement('ul');
    this.items = albums.map((album) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = THUMB;
      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = album.title;
      const artist = document.createElement('span');
      artist.className = 'artist';
      artist.textContent = album.artist;

      const button = document.createElement('button');
      button.type = 'button';
      button.title = `${album.title} – ${album.artist}, ${album.year}`;
      button.setAttribute('aria-label', `Add ${album.title} by ${album.artist}`);
      button.append(canvas, title, artist);
      button.addEventListener('click', () => onPick(album));

      const item = document.createElement('li');
      item.append(button);
      list.append(item);
      return { album, button, thumbnail: canvas.getContext('2d', { alpha: false })! };
    });

    this.visible = this.items;
    const seen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) seen.add(target);
          else seen.delete(target);
        }
        const visible = this.items.filter(({ button }) => seen.has(button));
        if (visible.length) this.visible = visible;
      },
      { root: list },
    );
    for (const { button } of this.items) observer.observe(button);

    // A plain mouse wheel only scrolls vertically, so let it move the shelf too.
    list.addEventListener(
      'wheel',
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        event.preventDefault();
        list.scrollLeft += event.deltaY;
      },
      { passive: false },
    );

    this.clear.type = 'button';
    this.clear.className = 'clear';
    this.clear.textContent = 'Clear all';
    this.clear.addEventListener('click', onClear);
    root.append(this.filters(list), list, this.clear);
    this.sync(0, false);
  }

  private filters(list: HTMLElement) {
    const group = document.createElement('div');
    group.className = 'filters';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Show albums');
    const buttons = FILTERS.map(([label, test], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-pressed', String(index === 0));
      button.addEventListener('click', () => {
        for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
        for (const item of this.items) item.button.parentElement!.hidden = !test(item.album);
        list.scrollLeft = 0;
      });
      return button;
    });
    group.append(...buttons);
    return group;
  }

  sync(coverCount: number, live: boolean) {
    this.clear.disabled = coverCount === 0;
    for (const { button } of this.items) button.disabled = !live;
  }
}
