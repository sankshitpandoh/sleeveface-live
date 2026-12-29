import type { FaceLandmarker, ImageSegmenter } from '@mediapipe/tasks-vision';

const asset = (path: string) => new URL(path, document.baseURI).href;

/** The input size of the segmentation model. */
const MASK_SIZE = 256;

/** The tracked points that make up the face mesh; the iris points after them are unused. */
const FACE_POINTS = 468;

/** Tracking can miss the odd frame; stickers should not blink when it does. */
const MAX_FACE_GAP = 4;

export interface Mask {
  /** One byte per pixel, 255 = certainly a person. Camera space. */
  data: Uint8Array;
  w: number;
  h: number;
}

/** Runs MediaPipe on camera frames. Everything is local; nothing is uploaded. */
export class Vision {
  mask: Mask | null = null;
  /** Face mesh points as x, y pairs in camera space, or null if there is no face. */
  face: Float32Array | null = null;
  private faceGap = 0;
  private readonly small: CanvasRenderingContext2D;

  private constructor(
    private readonly segmenter: ImageSegmenter,
    private readonly landmarker: FaceLandmarker,
  ) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = MASK_SIZE;
    this.small = canvas.getContext('2d', { alpha: false, willReadFrequently: true })!;
  }

  static async load(): Promise<Vision> {
    const { FaceLandmarker, FilesetResolver, ImageSegmenter } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks(asset('wasm'));
    // CPU on purpose: the GPU delegate is only a few milliseconds faster per
    // frame, but freezes the page for seconds while it compiles its shaders.
    const [segmenter, landmarker] = await Promise.all([
      ImageSegmenter.createFromOptions(files, {
        baseOptions: { modelAssetPath: asset('models/selfie_segmenter.tflite'), delegate: 'CPU' },
        runningMode: 'VIDEO',
        outputConfidenceMasks: true,
        outputCategoryMask: false,
      }),
      FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: asset('models/face_landmarker.task'), delegate: 'CPU' },
        runningMode: 'VIDEO',
        // MediaPipe only smooths the points over time when tracking one face.
        numFaces: 1,
      }),
    ]);
    return new Vision(segmenter, landmarker);
  }

  /** Looks at a new frame. Finding the face is the slower part, so it is optional. */
  process(frame: HTMLCanvasElement, now: number, findFace: boolean) {
    if (findFace) this.trackFace(frame, now);

    // Masks come back at the size of the input, so shrink it to what the model
    // sees anyway. The mask is stretched back over the frame when it is drawn.
    this.small.drawImage(frame, 0, 0, MASK_SIZE, MASK_SIZE);
    this.segmenter.segmentForVideo(this.small.canvas, now, ({ confidenceMasks }) => {
      // The selfie model has a single output: how likely each pixel is a person.
      const mask = confidenceMasks?.[0];
      if (mask) this.blend(mask.getAsFloat32Array(), mask.width, mask.height);
    });
  }

  private trackFace(frame: HTMLCanvasElement, now: number) {
    const [points] = this.landmarker.detectForVideo(frame, now).faceLandmarks;
    if (points) {
      this.faceGap = 0;
      this.face = Float32Array.from(
        { length: FACE_POINTS * 2 },
        (_, i) => points[i >> 1][i % 2 ? 'y' : 'x'],
      );
    } else if (++this.faceGap > MAX_FACE_GAP) {
      this.face = null;
    }
  }

  /** Steadies the mask: small flickers are averaged out, real movement is not. */
  private blend(next: Float32Array, w: number, h: number) {
    if (this.mask?.w !== w || this.mask.h !== h) {
      this.mask = { data: Uint8Array.from(next, (v) => v * 255), w, h };
      return;
    }
    const { data } = this.mask;
    for (let i = 0; i < data.length; i++) {
      const target = next[i] * 255;
      const change = target - data[i];
      data[i] += change * Math.min(1, 0.45 + Math.abs(change) / 128);
    }
  }
}
