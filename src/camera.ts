export type CameraProblem = 'denied' | 'missing' | 'busy' | 'unsupported';

export class CameraError extends Error {
  constructor(readonly problem: CameraProblem) {
    super(`Camera unavailable: ${problem}`);
  }
}

const MAX_WIDTH = 1280;

/**
 * Hands out webcam frames as a canvas. Copying each frame once means the
 * renderer and the vision models are guaranteed to look at the same picture,
 * which keeps cutouts from trailing behind the person.
 */
export class Camera {
  readonly frame = document.createElement('canvas');
  private readonly ctx = this.frame.getContext('2d', { alpha: false })!;
  private readonly video = document.createElement('video');
  private lastTime = -1;

  constructor(private readonly onLost: () => void) {
    this.video.muted = true;
    this.video.playsInline = true;
  }

  async start() {
    if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
      });
    } catch (error) {
      const name = error instanceof DOMException ? error.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') throw new CameraError('denied');
      if (name === 'NotFoundError') throw new CameraError('missing');
      throw new CameraError('busy');
    }
    stream.getVideoTracks()[0].addEventListener('ended', this.onLost);
    this.video.srcObject = stream;
    await this.video.play();
  }

  /** Copies the current picture into `frame`. Returns false if it is not a new one. */
  grab(): boolean {
    const { video } = this;
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) return false;
    if (video.currentTime === this.lastTime) return false;
    this.lastTime = video.currentTime;

    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    const w = Math.round(video.videoWidth * scale);
    const h = Math.round(video.videoHeight * scale);
    if (this.frame.width !== w || this.frame.height !== h) {
      this.frame.width = w;
      this.frame.height = h;
    }
    this.ctx.drawImage(video, 0, 0, w, h);
    return true;
  }
}
