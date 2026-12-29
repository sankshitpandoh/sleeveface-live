export interface Size {
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Two spaces matter here, both 0..1 with the origin at the top left:
 *
 * - camera: the raw webcam frame
 * - stage:  what is on screen, i.e. the frame mirrored and cropped to fill
 *
 * Covers live in stage space. Everything that comes from the camera (pixels,
 * mask, landmarks) goes through this one transform, so it cannot drift apart.
 */

/** The fraction of the camera frame that is still visible after filling the stage. */
export function visibleFraction(stage: Size, camera: Size): Size {
  const stageAspect = stage.w / stage.h;
  const cameraAspect = camera.w / camera.h;
  return stageAspect > cameraAspect
    ? { w: 1, h: cameraAspect / stageAspect }
    : { w: stageAspect / cameraAspect, h: 1 };
}

export function cameraToStage(p: Point, visible: Size): Point {
  return {
    x: 0.5 - (p.x - 0.5) / visible.w,
    y: 0.5 + (p.y - 0.5) / visible.h,
  };
}

export function stageToCamera(p: Point, visible: Size): Point {
  return {
    x: 0.5 - (p.x - 0.5) * visible.w,
    y: 0.5 + (p.y - 0.5) * visible.h,
  };
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
