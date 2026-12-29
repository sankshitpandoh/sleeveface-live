import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource/besley/latin-400.css';
import '@fontsource/permanent-marker/latin-400.css';
import '@fontsource/pirata-one/latin-400.css';
import '@fontsource/playball/latin-400.css';
import '@fontsource/rock-salt/latin-400.css';
import '@fontsource/rye/latin-400.css';
import '@fontsource/silkscreen/latin-400.css';
import './styles.css';
import { ALBUMS } from './albums';
import { SLEEVE_FONTS } from './albums/print';
import { Camera, CameraError, type CameraProblem } from './camera';
import { Editor } from './editor';
import type { Rect } from './geometry';
import { Renderer } from './renderer';
import { coverRect, Scene } from './scene';
import { Shelf } from './shelf';
import { Vision } from './vision';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const stage = $('stage');
const hint = $('hint');
const intro = $('intro');
const introText = $('intro-text');
const startButton = $<HTMLButtonElement>('start');

const CAMERA_HELP: Record<CameraProblem, string> = {
  denied:
    'Camera access is blocked for this page. Allow it from the icon in the address bar, then try again.',
  missing: 'No camera was found. Connect one, then try again.',
  busy: 'The camera did not start. Close any other app that is using it, then try again.',
  unsupported: 'This page can only use the camera over https or on localhost.',
};

const renderer = createRenderer();
const camera = new Camera(() => showIntro('The camera was disconnected.'));
const albums = new Map(ALBUMS.map((album) => [album.id, album]));
let vision: Vision | null = null;
let live = false;
let dirty = true;
let nextThumbnail = 0;
/** Albums whose thumbnail has been drawn at least once. */
const drawn = new Set<string>();
let explained = false;

const scene = new Scene(() => {
  dirty = true;
  refresh();
});
const editor = new Editor(
  $('covers'),
  scene,
  (cover) => albums.get(cover.album)!.title,
  () => shelf.items[0].button.focus(),
);
const shelf = new Shelf(
  $('shelf'),
  ALBUMS,
  (album) => {
    editor.select(scene.add(album.id, renderer.stage).id);
    if (scene.covers.length === 2 && !explained) {
      explained = true;
      say('Now move: step out of one cover and into the other', 6000);
    }
  },
  () => scene.clear(),
);

function refresh() {
  editor.sync();
  shelf.sync(scene.covers.length, live);
  if (live && scene.covers.length === 0) say('Pick a cover below');
  else if (scene.covers.length === 1 || !live) hint.hidden = true;
}

let hintTimer = 0;
function say(message: string, forMs?: number) {
  clearTimeout(hintTimer);
  hint.textContent = message;
  hint.hidden = false;
  if (forMs) hintTimer = window.setTimeout(() => (hint.hidden = true), forMs);
}

function createRenderer() {
  try {
    return new Renderer($<HTMLCanvasElement>('view'));
  } catch (error) {
    introText.textContent =
      'This browser cannot draw the covers because WebGL2 is off or missing. Try a current version of Chrome, Edge, Firefox or Safari.';
    startButton.hidden = true;
    throw error;
  }
}

function showIntro(message: string) {
  live = false;
  introText.textContent = message;
  startButton.textContent = 'Try again';
  startButton.disabled = false;
  intro.hidden = false;
  refresh();
}

async function start() {
  startButton.disabled = true;
  startButton.textContent = 'Starting…';
  try {
    [vision] = await Promise.all([vision ?? loadVision(), camera.start()]);
    live = true;
    intro.hidden = true;
    refresh();
    if (!vision) {
      say('Person tracking did not load, so some covers will stay empty. Reload to try again.');
    }
  } catch (error) {
    showIntro(CAMERA_HELP[error instanceof CameraError ? error.problem : 'busy']);
  }
}

/** The part of the stage that thumbnails look at: a square in the middle. */
function thumbnailView(): Rect {
  return coverRect({ x: 0.5, y: 0.5, size: 0.95 }, renderer.stage);
}

/**
 * One thumbnail per frame is plenty, and keeps the cost flat as the list grows.
 * Only albums in view are drawn, new ones first, and never before their shader
 * is ready.
 */
function upNext() {
  const ready = shelf.visible.filter(({ album }) => renderer.prepare(album));
  return ready.find(({ album }) => !drawn.has(album.id)) ?? ready[nextThumbnail++ % ready.length];
}

const thumbnailsMissing = () => shelf.visible.some(({ album }) => !drawn.has(album.id));

function draw(now: number, item = upNext()) {
  const time = now / 1000;
  if (item) {
    renderer.renderThumbnail(item.album, thumbnailView(), item.thumbnail, time);
    drawn.add(item.album.id);
  }
  renderer.render(
    scene.covers.map((cover) => ({
      album: albums.get(cover.album)!,
      rect: coverRect(cover, renderer.stage),
    })),
    time,
  );
  dirty = false;
}

/** Without the models the window covers still work, so carry on and say so. */
async function loadVision() {
  try {
    return await Vision.load();
  } catch (error) {
    console.error('Could not load the vision models.', error);
    return null;
  }
}

function frame(now: number) {
  requestAnimationFrame(frame);
  const item = upNext();
  const fresh = live && camera.grab();
  if (fresh) {
    const faces =
      !!item?.album.face || scene.covers.some((cover) => albums.get(cover.album)!.face);
    vision?.process(camera.frame, now, faces);
    renderer.update(camera.frame, vision);
    renderer.remember(now / 1000);
  }
  if (fresh || dirty || thumbnailsMissing()) draw(now, item);
}

function resize() {
  const density = Math.min(devicePixelRatio, 2);
  renderer.resize(stage.clientWidth * density, stage.clientHeight * density);
  if (live) renderer.update(camera.frame, vision);
  editor.sync();
  draw(performance.now());
}

startButton.addEventListener('click', start);

// Sleeves are typeset once, so their fonts have to be ready before the first draw.
await Promise.allSettled(SLEEVE_FONTS.map((font) => document.fonts.load(font)));
for (const album of ALBUMS) renderer.prepare(album);
new ResizeObserver(resize).observe(stage);
requestAnimationFrame(frame);

// Returning visitors who already allowed the camera go straight in.
navigator.permissions
  ?.query({ name: 'camera' as PermissionName })
  .then((permission) => {
    if (permission.state === 'granted') void start();
  })
  .catch(() => {});
