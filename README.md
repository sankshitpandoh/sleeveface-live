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

There are 53, from 1958 to 2026. The buttons above the shelf narrow them down.

| Album | Artist | What happens to you |
|---|---|---|
| My Beautiful Dark Twisted Fantasy | Kanye West | A 10 × 10 mosaic in a gilt frame |
| SOUR | Olivia Rodrigo | Cut out on purple paper, with stickers that follow your face |
| Blonde | Frank Ocean | The photo on the white sleeve |
| CASE STUDY 01 | Daniel Caesar | A blurred silhouette against the evening sky |
| DAMN. | Kendrick Lamar | Cut out against a dark red brick wall |
| BRAT | Charli xcx | Low-resolution green, behind the word |
| ICEMAN | Drake | Covered in rhinestones that flash as you move |
| Nevermind | Nirvana | Underwater, with the dollar just out of reach |
| Starboy | The Weeknd | Lit blue against red, in front of the title |
| Madvillainy | Madvillain | Wearing the metal mask, in black and white |
| The Dark Side of the Moon | Pink Floyd | Inside the prism, splitting into colours |
| CHROMAKOPIA | Tyler, The Creator | A sepia portrait with a spotlight and a hard shadow |
| DeBÍ TiRAR MáS FOToS | Bad Bunny | Behind the two plastic chairs, under the banana trees |
| Get Rich or Die Tryin' | 50 Cent | Behind shattered glass, each shard slightly out of place |
| HIT ME HARD AND SOFT | Billie Eilish | Sinking through dark water below the door |
| Remain in Light | Talking Heads | Four portraits with the faces filled in with red pixels |
| The Miseducation of Lauryn Hill | Lauryn Hill | Carved into a wooden desk |
| you seem pretty sad for a girl so in love | Olivia Rodrigo | Upside down on a swing |
| AM | Arctic Monkeys | The sound wave: it swells where you are |
| good kid, m.A.A.d city | Kendrick Lamar | A faded Polaroid with a black bar over your eyes |
| LUX | ROSALÍA | Dressed in white against a blue sky |
| Bad | Michael Jackson | A studio shot on white, with the sprayed title |
| GNX | Kendrick Lamar | In front of the car, in black and white |
| Currents | Tame Impala | Polished chrome that bends the lines around you |
| IGOR | Tyler, The Creator | A black and white photocopy on pink |
| The Life of a Showgirl | Taylor Swift | In green water, cut into shards |
| London Calling | The Clash | A shaken black and white concert photo |
| Nothing Was the Same | Drake | An oil painting against a cloudy sky |
| Harry's House | Harry Styles | In the upside-down living room |
| The Velvet Underground & Nico | The Velvet Underground & Nico | Screen-printed onto the banana |
| Man on the Moon: The End of Day | Kid Cudi | Ink-washed into the moon |
| MAYHEM | Lady Gaga | In a cracked mirror, with an echo of a moment ago |
| Queen II | Queen | Four faces in the dark |
| The Low End Theory | A Tribe Called Quest | Painted in red and green stripes |
| Starrgirl | Ayra Starr | Next to a violet laser that lights you up |
| Demon Days | Gorillaz | Four cartoon portraits |
| Illmatic | Nas | Faded over a street of apartment blocks |
| Melodrama | Lorde | Painted in lamplight orange and midnight blue |
| Aladdin Sane | David Bowie | Airbrushed, with the lightning bolt painted on your face |
| Stankonia | Outkast | In front of the black and white flag |
| Virgin | Lorde | An X-ray |
| Wish You Were Here | Pink Floyd | Meeting yourself, while one of you is on fire |
| Whole Lotta Red | Playboi Carti | A two-tone stencil |
| THIS MUSIC MAY CONTAIN HOPE. | RAYE | Under storm clouds and an open hatch |
| Unknown Pleasures | Joy Division | The ridges in the plot |
| The Chronic | Dr. Dre | A studio portrait in the oval frame |
| The Art of Loving | Olivia Dean | Overexposed black and white film |
| Parallel Lines | Blondie | In front of the stripes |
| The Great Divide | Noah Kahan | Outside the window at dusk |
| The Man-Machine | Kraftwerk | Four robots in red shirts |
| “Heroes” | David Bowie | A hard-lit black and white portrait |
| Blue Train | John Coltrane | Printed in one blue ink |
| A Hard Day's Night | The Beatles | Twenty photos, each a moment older than the last |

### Adding one

Create a file in `src/albums/` and list it in `src/albums/index.ts`. An album has:

- `shader`: a GLSL function, `vec3 cover(vec2 uv)`, that colours each point of the
  sleeve. `COVER_PRELUDE` in `src/gl/shaders.ts` has the helpers: `behind` and
  `through` look at the stage behind the cover, `person` cuts people out, and
  `past` looks back in time. Use `lit` or `photo` rather than raw brightness: they
  allow for the room, and for people who are much darker than it.
- `print` (optional): draws type and labels with the 2D canvas API.
- `backdrop` (optional): draws scenery the same way. The shader places it behind
  people with `scenery`.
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
are Archivo, Besley, Pirata One, Playball, Rye and Silkscreen (OFL 1.1), and Rock Salt and
Permanent Marker (Apache 2.0).
