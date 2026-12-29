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

/** Brings the camera frame into stage space. */
export const FRAME_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uVideo;
uniform vec2 uVisible;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 cam = 0.5 + (vUv - 0.5) * vec2(-uVisible.x, uVisible.y);
  outColor = vec4(texture(uVideo, cam).rgb, 0.0);
}`;

export const COPY_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uFrame;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = vec4(texture(uFrame, vUv).rgb, 1.0);
}`;
