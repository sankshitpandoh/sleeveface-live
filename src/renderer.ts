import type { Album } from './albums/album';
import { visibleFraction, type Rect, type Size } from './geometry';
import { Program } from './gl/program';
import {
  COPY_FRAGMENT,
  COVER_MAIN,
  COVER_PRELUDE,
  FRAME_FRAGMENT,
  QUAD_VERTEX,
  SHADOW_FRAGMENT,
} from './gl/shaders';
import type { Mask } from './vision';

const MAX_FRAME_HEIGHT = 1080;
const PRINT_SIZE = 1024;
const SHADOW_GROW = 0.09;
const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };

/** An album's GPU resources. */
interface Sleeve {
  program: Program;
  print: WebGLTexture;
}

export interface PlacedCover {
  album: Album;
  rect: Rect;
}

export class Renderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly framePass: Program;
  private readonly copyPass: Program;
  private readonly shadowPass: Program;
  private readonly sleeves = new Map<string, Sleeve>();
  private readonly video: WebGLTexture;
  private readonly mask: WebGLTexture;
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
    this.shadowPass = new Program(gl, QUAD_VERTEX, SHADOW_FRAGMENT);
    // Everything that blends is premultiplied.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    this.video = this.createTexture(gl.LINEAR);
    this.mask = this.createTexture(gl.LINEAR);
    this.uploadMask({ data: new Uint8Array(1), w: 1, h: 1 });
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

  /** Uploads a new camera frame and the mask that was computed from it. */
  update(source: HTMLCanvasElement, mask: Mask | null) {
    if (mask) this.uploadMask(mask);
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
      .float('uVisible', visible.w, visible.h)
      .texture('uVideo', 0, this.video)
      .texture('uMask', 1, this.mask);
    this.quad(this.framePass, FULL, 0);

    // Mipmaps give correct averages for mosaics and blurs.
    gl.bindTexture(gl.TEXTURE_2D, this.frame);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /** Draws the camera and the covers on top of it, back to front. */
  render(covers: readonly PlacedCover[], time: number) {
    const { gl, stage } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, stage.w, stage.h);
    this.copyPass.use().texture('uFrame', 0, this.frame);
    this.quad(this.copyPass, FULL);

    for (const { album, rect } of covers) {
      const growX = rect.w * SHADOW_GROW;
      const growY = rect.h * SHADOW_GROW;
      gl.enable(gl.BLEND);
      this.shadowPass.use().float('uGrow', SHADOW_GROW);
      this.quad(this.shadowPass, {
        x: rect.x - growX,
        y: rect.y - growY,
        w: rect.w + 2 * growX,
        h: rect.h + 2 * growY,
      });
      gl.disable(gl.BLEND);
      this.drawCover(album, rect, rect, time);
    }
  }

  /**
   * Draws one cover on its own, looking at `view`, into a 2D canvas. It borrows
   * a corner of the main canvas, so call this before render().
   */
  renderThumbnail(album: Album, view: Rect, target: CanvasRenderingContext2D, time: number) {
    const { gl } = this;
    const { width, height } = target.canvas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    this.drawCover(album, view, FULL, time);
    target.drawImage(this.canvas, 0, this.stage.h - height, width, height, 0, 0, width, height);
  }

  private drawCover(album: Album, view: Rect, dest: Rect, time: number) {
    const { program, print } = this.sleeve(album);
    program
      .use()
      .float('uRect', view.x, view.y, view.w, view.h)
      .float('uTime', time)
      .texture('uFrame', 0, this.frame)
      .texture('uPrint', 1, print);
    this.quad(program, dest);
  }

  private quad(program: Program, dest: Rect, flip = 1) {
    program.float('uDest', dest.x, dest.y, dest.w, dest.h).float('uFlip', flip);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  private sleeve(album: Album): Sleeve {
    let sleeve = this.sleeves.get(album.id);
    if (!sleeve) {
      sleeve = {
        program: new Program(this.gl, QUAD_VERTEX, COVER_PRELUDE + album.shader + COVER_MAIN),
        print: this.paint(PRINT_SIZE, album.print),
      };
      this.sleeves.set(album.id, sleeve);
    }
    return sleeve;
  }

  /** Runs a 2D drawing function and uploads the result as a texture. */
  private paint(size: number, draw?: (ctx: CanvasRenderingContext2D, size: number) => void) {
    const { gl } = this;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = draw ? size : 1;
    draw?.(canvas.getContext('2d')!, size);
    const texture = this.createTexture(gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }

  private uploadMask({ data, w, h }: Mask) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.mask);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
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
