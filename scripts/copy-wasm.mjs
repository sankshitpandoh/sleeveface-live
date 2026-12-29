// MediaPipe's runtime is served from our own origin, so the app makes no
// third-party requests. It is copied from node_modules rather than committed.
import { copyFile, mkdir } from 'node:fs/promises';

const from = new URL('../node_modules/@mediapipe/tasks-vision/wasm/', import.meta.url);
const to = new URL('../public/wasm/', import.meta.url);

await mkdir(to, { recursive: true });
await Promise.all(
  ['vision_wasm_internal.js', 'vision_wasm_internal.wasm'].map((file) =>
    copyFile(new URL(file, from), new URL(file, to)),
  ),
);
