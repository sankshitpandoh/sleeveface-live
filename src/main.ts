import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import './styles.css';
import { Camera, CameraError, type CameraProblem } from './camera';
import { Renderer } from './renderer';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const stage = $('stage');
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

const renderer = new Renderer($<HTMLCanvasElement>('view'));
const camera = new Camera(() => showIntro('The camera was disconnected.'));
let live = false;
let dirty = true;

function showIntro(message: string) {
  live = false;
  introText.textContent = message;
  startButton.textContent = 'Try again';
  startButton.disabled = false;
  intro.hidden = false;
}

async function start() {
  startButton.disabled = true;
  startButton.textContent = 'Starting…';
  try {
    await camera.start();
    live = true;
    intro.hidden = true;
  } catch (error) {
    showIntro(CAMERA_HELP[error instanceof CameraError ? error.problem : 'busy']);
  }
}

function frame() {
  requestAnimationFrame(frame);
  const fresh = live && camera.grab();
  if (fresh) renderer.update(camera.frame);
  if (fresh || dirty) renderer.render();
  dirty = false;
}

new ResizeObserver(() => {
  const density = Math.min(devicePixelRatio, 2);
  renderer.resize(stage.clientWidth * density, stage.clientHeight * density);
  if (live) renderer.update(camera.frame);
  renderer.render();
}).observe(stage);

startButton.addEventListener('click', start);
requestAnimationFrame(frame);

// Returning visitors who already allowed the camera go straight in.
navigator.permissions
  ?.query({ name: 'camera' as PermissionName })
  .then((permission) => {
    if (permission.state === 'granted') void start();
  })
  .catch(() => {});
