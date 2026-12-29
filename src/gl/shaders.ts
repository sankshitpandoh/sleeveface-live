/**
 * Every quad is generated from gl_VertexID, so no vertex buffers are needed.
 * uv and stage coordinates have their origin at the top left throughout;
 * uFlip is 1 when drawing to the screen and 0 when drawing into a texture.
 */
export const QUAD_VERTEX = `#version 300 es
uniform vec4 uDest;
uniform float uFlip;
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 p = uDest.xy + vUv * uDest.zw;
  p.y = mix(p.y, 1.0 - p.y, uFlip);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/**
 * Brings the camera frame into stage space, with the person mask in alpha.
 *
 * The mask is only 256 px wide, so its edges are refined against the camera
 * picture: neighbouring mask samples count for more when the camera shows a
 * similar colour there. That pulls the edge onto the real outline.
 */
export const FRAME_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uVideo;
uniform sampler2D uMask;
uniform vec2 uVisible;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 cam = 0.5 + (vUv - 0.5) * vec2(-uVisible.x, uVisible.y);
  vec3 here = texture(uVideo, cam).rgb;
  vec2 texel = 1.0 / vec2(textureSize(uMask, 0));
  float sum = 0.0, total = 0.0;
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      vec2 at = cam + vec2(x, y) * texel * 0.9;
      vec3 d = texture(uVideo, at).rgb - here;
      float w = exp(-float(x * x + y * y) * 0.22 - dot(d, d) * 90.0);
      sum += texture(uMask, at).r * w;
      total += w;
    }
  }
  outColor = vec4(here, sum / total);
}`;

export const COPY_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uFrame;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = texture(uFrame, vUv);
}`;

/** How many past frames covers can look back on. */
export const HISTORY = 20;

/** Prepended to every album's shader. */
export const COVER_PRELUDE = `#version 300 es
precision highp float;
precision highp sampler2DArray;
/** The camera in stage space, mipmapped. Alpha is how likely a person is there. */
uniform sampler2D uFrame;
/** The printed parts of the sleeve, premultiplied. */
uniform sampler2D uPrint;
/** Small copies of uFrame from the last few seconds; uNewest is the latest layer. */
uniform sampler2DArray uHistory;
uniform float uNewest;
/** Where this cover sits on the stage: x, y, width, height. */
uniform vec4 uRect;
uniform float uTime;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.15 + noise(p * 8.3) * 0.08;
}

/** Moving film grain, -0.5..0.5, at a fixed scale relative to the cover. */
float grain(vec2 uv) {
  return hash(floor(uv * 520.0) + floor(uTime * 18.0) * 17.0) - 0.5;
}

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

vec3 grade(vec3 c, float saturation, float gain) {
  return clamp(mix(vec3(luma(c)), c, saturation) * gain, 0.0, 1.0);
}

/** Average brightness of the picture, for looks that must survive dim rooms. */
float exposure() {
  return clamp(luma(textureLod(uFrame, vec2(0.5), 20.0).rgb), 0.08, 0.6);
}

/** The camera at this point of the stage, age steps ago. */
vec4 past(vec2 stage, float age) {
  return texture(uHistory, vec3(stage, mod(uNewest - age + ${HISTORY}.0, ${HISTORY}.0)));
}

/** The camera at this point of the stage, with alpha cut out around people. */
vec4 person(vec2 stage) {
  vec4 c = textureLod(uFrame, stage, 0.0);
  return vec4(c.rgb, smoothstep(0.45, 0.8, c.a));
}

bool inside(vec2 p) { return all(greaterThanEqual(p, vec2(0))) && all(lessThan(p, vec2(1))); }

/** The point of the stage directly behind this point of the cover. */
vec2 behind(vec2 uv) { return uRect.xy + uv * uRect.zw; }

/**
 * Like behind(), but zoomed out around the centre of a window in the cover.
 * The view shifts just enough to never run off the edge of the camera.
 */
vec2 through(vec2 uv, vec2 centre, vec2 size, float zoom) {
  vec2 halfView = size * uRect.zw * zoom * 0.5;
  halfView *= min(1.0, 0.5 / max(halfView.x, halfView.y));
  vec2 middle = clamp(behind(centre), halfView, 1.0 - halfView);
  return middle + (uv - centre) / size * 2.0 * halfView;
}
`;

export const COVER_MAIN = `
void main() {
  vec3 c = cover(vUv);
  vec4 printed = texture(uPrint, vUv);
  outColor = vec4(c * (1.0 - printed.a) + printed.rgb, 1.0);
}`;

/** A soft drop shadow. The quad is the cover grown by uGrow on every side. */
export const SHADOW_FRAGMENT = `#version 300 es
precision highp float;
uniform float uGrow;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 p = abs(vUv - 0.5) * (1.0 + 2.0 * uGrow) - 0.5 + uGrow * 0.35;
  float d = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0);
  float a = 1.0 - smoothstep(-uGrow * 0.6, uGrow * 0.8, d);
  outColor = vec4(0.0, 0.0, 0.0, a * 0.42);
}`;

/** Wraps a face map around the tracked face, clipped to the cover. */
export const FACE_VERTEX = `#version 300 es
layout(location = 0) in vec2 aStage;
layout(location = 1) in vec2 aUv;
uniform vec4 uRect;
uniform vec4 uDest;
out vec2 vUv;
out vec2 vStage;
out vec2 vCover;
void main() {
  vUv = aUv;
  vStage = aStage;
  vCover = (aStage - uRect.xy) / uRect.zw;
  vec2 p = uDest.xy + vCover * uDest.zw;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;

export const FACE_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uFrame;
uniform sampler2D uFace;
uniform vec4 uClip;
in vec2 vUv;
in vec2 vStage;
in vec2 vCover;
out vec4 outColor;
void main() {
  vec2 p = (vCover - uClip.xy) / uClip.zw;
  if (any(lessThan(p, vec2(0))) || any(greaterThan(p, vec2(1)))) discard;
  vec4 paint = texture(uFace, vUv);
  // Pick up some of the light that falls on the skin underneath.
  float light = dot(textureLod(uFrame, vStage, 3.0).rgb, vec3(0.299, 0.587, 0.114));
  outColor = vec4(paint.rgb * mix(0.72, 1.12, smoothstep(0.05, 0.6, light)), paint.a);
}`;
