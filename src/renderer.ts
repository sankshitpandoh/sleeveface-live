import { visibleFraction, type Size } from './geometry';
import { Program } from './gl/program';
import { COPY_FRAGMENT, FRAME_FRAGMENT, QUAD_VERTEX } from './gl/shaders';

const MAX_FRAME_HEIGHT = 1080;

export class Renderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly framePass: Program;
  private readonly copyPass: Program;
  private readonly video: WebGLTexture;
  /** The camera frame in stage space. Every cover samples this. */
  private readonly frame: WebGLTexture;
  private readonly frameTarget: WebGLFramebuffer;
  private frameSize: Size = { w: 0, h: 0 };

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    gl.bindVertexArray(gl.createVertexArray());

    this.framePass = new Program(gl, QUAD_VERTEX, FRAME_FRAGMENT);
    this.copyPass = new Program(gl, QUAD_VERTEX, COPY_FRAGMENT);

    this.video = this.createTexture(gl.LINEAR);
    this.frame = this.createTexture(gl.LINEAR_MIPMAP_LINEAR);
    this.frameTarget = gl.createFramebuffer();
    this.allocateFrame({ w: 16, h: 9 });
  }

  get stage(): Size {
    return { w: this.canvas.width, h: this.canvas.height };
  }

  resize(w: number, h: number) {
    this.canvas.width = Math.max(1, Math.round(w));
    this.canvas.height = Math.max(1, Math.round(h));
  }

  /** Uploads a new camera frame. */
  update(source: HTMLCanvasElement) {
    const { gl, stage } = this;
    const visible = visibleFraction(stage, { w: source.width, h: source.height });

    // No point in storing more pixels than the camera delivered.
    const h = Math.round(Math.min(stage.h, source.height * visible.h, MAX_FRAME_HEIGHT));
    this.allocateFrame({ w: Math.round((h * stage.w) / stage.h), h });

    gl.bindTexture(gl.TEXTURE_2D, this.video);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frameTarget);
    gl.viewport(0, 0, this.frameSize.w, this.frameSize.h);
    this.framePass
      .use()
      .float('uDest', 0, 0, 1, 1)
      .float('uFlip', 0)
      .float('uVisible', visible.w, visible.h)
      .texture('uVideo', 0, this.video);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Mipmaps give correct averages for mosaics and blurs.
    gl.bindTexture(gl.TEXTURE_2D, this.frame);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  render() {
    const { gl, stage } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, stage.w, stage.h);
    this.copyPass
      .use()
      .float('uDest', 0, 0, 1, 1)
      .float('uFlip', 1)
      .texture('uFrame', 0, this.frame);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private createTexture(minFilter: number) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  private allocateFrame(size: Size) {
    if (size.w === this.frameSize.w && size.h === this.frameSize.h) return;
    const { gl } = this;
    this.frameSize = size;
    gl.bindTexture(gl.TEXTURE_2D, this.frame);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size.w, size.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frameTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.frame, 0);
    // An empty room, so covers have something to show before the camera is on.
    gl.clearColor(0.45, 0.42, 0.38, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, this.frame);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
}
