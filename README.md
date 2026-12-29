# Sleeveface Live

Step in and out of live album covers with your webcam.

**[Try it in your browser](https://sankshitpandoh.github.io/sleeveface-live/)**

Pick an album and its cover appears over your camera. It isn't a picture: each
cover is a window onto the part of the camera behind it, redrawn in the style of
that sleeve. Covers stay put while you move, so when you lean out of one you turn
up in the next.

## Run it

```sh
npm install
npm run dev
```

Open the printed address and allow the camera. Needs Node 20 or later and a
browser with WebGL2. Away from `localhost`, browsers only allow the camera over
https.

`npm test` runs the unit tests and `npm run build` writes a static site to `dist/`.
Every push to `main` is tested and published to GitHub Pages.

## Controls

| | Mouse or touch | Keyboard, with a cover selected |
|---|---|---|
| Add | Click an album on the shelf | <kbd>Enter</kbd> on an album |
| Move | Drag | Arrow keys (<kbd>Shift</kbd> for bigger steps) |
| Resize | Drag a corner | <kbd>+</kbd> / <kbd>-</kbd> |
| Change the overlap | Backward / Forward | <kbd>[</kbd> / <kbd>]</kbd> |
| Remove | Remove | <kbd>Delete</kbd> |

The controls fade after a few seconds without input, so they stay out of the picture.

## Albums

| Album | What happens to you |
|---|---|
| My Beautiful Dark Twisted Fantasy | A 10 × 10 mosaic in a gilt frame |
| SOUR | Cut out on purple paper, with stickers that follow your face |
| Blonde | The photo on the white sleeve |
| CASE STUDY 01 | A blurred silhouette against the evening sky |
| DAMN. | Cut out against a dark red brick wall |
| Madvillainy | Wearing the metal mask, in black and white |
| Get Rich or Die Tryin' | Behind shattered glass, each shard slightly out of place |
| The Miseducation of Lauryn Hill | Carved into a wooden desk |
| good kid, m.A.A.d city | A faded Polaroid with a black bar over your eyes |
| Nothing Was the Same | An oil painting against a cloudy sky |
| Man on the Moon | Ink-washed into the moon |
| The Low End Theory | Painted in red and green stripes |
| Illmatic | Faded over a street of apartment blocks |
| Stankonia | In front of the black and white flag |
| Whole Lotta Red | A two-tone stencil |
| The Chronic | A studio portrait in the oval frame |
| IGOR | A black and white photocopy on pink |
| Aladdin Sane | Airbrushed, with the lightning bolt painted on your face |
| Unknown Pleasures | The ridges in the plot |
| A Hard Day's Night | Twenty photos, each a moment older than the last |

### Adding one

Create a file in `src/albums/` and list it in `src/albums/index.ts`. An album has:

- `shader`: a GLSL function, `vec3 cover(vec2 uv)`, that colours each point of the
  sleeve. `COVER_PRELUDE` in `src/gl/shaders.ts` has the helpers: `behind` and
  `through` look at the stage behind the cover, `person` cuts people out, and
  `past` looks back in time.
- `print` (optional): draws type and labels with the 2D canvas API.
- `face` (optional): draws make-up or stickers, which are wrapped around the face.
  `faceArea` limits them to part of the cover, such as a photo.

## How it works

For every camera frame:

1. `camera.ts` copies the frame once, so tracking and drawing use the same picture.
2. `vision.ts` runs MediaPipe to find the person and, if a cover needs it, the face.
3. `renderer.ts` mirrors and crops the frame to fill the stage, refines the edge of
   the person mask, and draws the covers from back to front.

`geometry.ts` holds the one camera-to-stage transform they all share. `scene.ts` is
the list of covers, and `editor.ts` makes them draggable.

Everything runs in the browser. The models and runtime are served with the app, and
no video leaves the device.

## Limits

- Stickers and face paint follow one face at a time. Cutouts work for several people.
- Stickers are drawn over a hand held in front of the face.

## Credits

The sleeves are drawn in code as tributes; no original artwork is included. Album
titles and designs belong to their owners, and this project isn't affiliated with them.
Models, runtime and `src/face-mesh.json` (derived from the canonical face model) come
from [MediaPipe](https://github.com/google-ai-edge/mediapipe), Apache 2.0. Typefaces
are Archivo, Pirata One, Playball, Rye and Silkscreen (OFL 1.1), and Rock Salt and
Permanent Marker (Apache 2.0).
