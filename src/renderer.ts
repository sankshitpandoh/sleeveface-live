import type { Album } from './albums/album';
import { cameraToStage, visibleFraction, type Rect, type Size } from './geometry';
import faceMesh from './face-mesh.json';
import { Program } from './gl/program';
import {
  COPY_FRAGMENT,
  COVER_MAIN,
  COVER_PRELUDE,
  COVER_VERTEX,
  FACE_FRAGMENT,
  FACE_VERTEX,
  FRAME_FRAGMENT,
  HISTORY,
  QUAD_VERTEX,
  SHADOW_FRAGMENT,
} from './gl/shaders';
import type { Vision } from './vision';

type Tracking = Pick<Vision, 'mask' | 'face'>;

const MAX_FRAME_HEIGHT = 1080;
const PRINT_SIZE = 1024;
const FACE_MAP_SIZE = 1024;
/** Seconds between the frames kept for covers that look back in time. */
const HISTORY_STEP = 0.12;
const HISTORY_SIZE: Size = { w: 480, h: 270 };
const SHADOW_GROW = 0.09;
const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };

/** An album's GPU resources. */
interface Sleeve {
  program: Program;
  /** Painted on first use. */
  textures?: { print: WebGLTexture; backdrop: WebGLTexture; face: WebGLTexture | null };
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
  private readonly facePass: Program;
  private readonly faceMesh: WebGLVertexArrayObject;
  private readonly facePoints: WebGLBuffer;
  private hasFace = false;
  /** An empty vertex array for quads, which need no attributes. */
  private readonly noMesh: WebGLVertexArrayObject;
  private readonly sleeves = new Map<string, Sleeve>();
  private readonly video: WebGLTexture;
  private readonly mask: WebGLTexture;
  /** The camera frame in stage space. Every cover samples this. */
  private readonly frame: WebGLTexture;
  private readonly frameTarget: WebGLFramebuffer;
  private frameSize: Size = { w: 0, h: 0 };
  private readonly history: WebGLTexture;
  private readonly historyTargets: WebGLFramebuffer[];
  private newest = 0;
  private newestAt = -Infinity;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    this.noMesh = gl.createVertexArray();

    this.framePass = new Program(gl, QUAD_VERTEX, FRAME_FRAGMENT);
    this.copyPass = new Program(gl, QUAD_VERTEX, COPY_FRAGMENT);
    this.shadowPass = new Program(gl, QUAD_VERTEX, SHADOW_FRAGMENT);
    this.facePass = new Program(gl, FACE_VERTEX, FACE_FRAGMENT);
    // Everything that blends is premultiplied.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    this.faceMesh = gl.createVertexArray();
    gl.bindVertexArray(this.faceMesh);
    this.facePoints = this.attribute(0, new Float32Array(faceMesh.uvs.length), gl.DYNAMIC_DRAW);
    this.attribute(1, new Float32Array(faceMesh.uvs), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faceMesh.triangles), gl.STATIC_DRAW);
    gl.bindVertexArray(this.noMesh);
    // The mesh winds counter-clockwise seen from the front; the mirror flips that.
    gl.frontFace(gl.CW);

    this.video = this.createTexture(gl.LINEAR);
    this.mask = this.createTexture(gl.LINEAR);
    this.uploadMask({ data: new Uint8Array(1), w: 1, h: 1 });
    this.frame = this.createTexture(gl.LINEAR_MIPMAP_LINEAR);
    this.frameTarget = gl.createFramebuffer();
    this.allocateFrame({ w: 16, h: 9 });

    this.history = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.history);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, HISTORY_SIZE.w, HISTORY_SIZE.h, HISTORY);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, name, value);
    }
    this.historyTargets = Array.from({ length: HISTORY }, (_, layer) => {
      const target = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.history, 0, layer);
      return target;
    });
  }

  get stage(): Size {
    return { w: this.canvas.width, h: this.canvas.height };
  }

  resize(w: number, h: number) {
    this.canvas.width = Math.max(1, Math.round(w));
    this.canvas.height = Math.max(1, Math.round(h));
  }

  /** Uploads a new camera frame and what was found in it. */
  update(source: HTMLCanvasElement, tracking: Tracking | null) {
    if (tracking?.mask) this.uploadMask(tracking.mask);
    const { gl, stage } = this;
    const visible = visibleFraction(stage, { w: source.width, h: source.height });

    this.hasFace = !!tracking?.face;
    if (tracking?.face) this.uploadFace(tracking.face, visible);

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

  /** Keeps a small copy of the current frame every so often. */
  remember(time: number) {
    if (time - this.newestAt < HISTORY_STEP) return;
    const { gl } = this;
    this.newestAt = time;
    this.newest = (this.newest + 1) % HISTORY;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.historyTargets[this.newest]);
    gl.viewport(0, 0, HISTORY_SIZE.w, HISTORY_SIZE.h);
    this.copyPass.use().texture('uFrame', 0, this.frame);
    this.quad(this.copyPass, FULL, 0);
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

  /** Starts compiling an album's shader; true once drawing it will not stall. */
  prepare(album: Album): boolean {
    return this.sleeve(album).program.ready;
  }

  private drawCover(album: Album, view: Rect, dest: Rect, time: number) {
    const { gl } = this;
    const sleeve = this.sleeve(album);
    const { program } = sleeve;
    sleeve.textures ??= {
      print: this.paint(PRINT_SIZE, album.print),
      backdrop: this.paint(PRINT_SIZE, album.backdrop),
      face: album.face ? this.paint(FACE_MAP_SIZE, album.face) : null,
    };
    const { print, backdrop, face } = sleeve.textures;
    program
      .use()
      .float('uRect', view.x, view.y, view.w, view.h)
      .float('uTime', time)
      .texture('uFrame', 0, this.frame)
      .texture('uPrint', 1, print)
      .texture('uHistory', 2, this.history, gl.TEXTURE_2D_ARRAY)
      .float('uNewest', this.newest)
      .texture('uBackdrop', 3, backdrop);
    this.quad(program, dest);
    if (!face || !this.hasFace) return;

    const clip = album.faceArea ?? FULL;
    this.facePass
      .use()
      .float('uClip', clip.x, clip.y, clip.w, clip.h)
      .float('uRect', view.x, view.y, view.w, view.h)
      .float('uDest', dest.x, dest.y, dest.w, dest.h)
      .texture('uFrame', 0, this.frame)
      .texture('uFace', 1, face);
    gl.enable(gl.BLEND);
    // Hides the far side of the face when the head turns.
    gl.enable(gl.CULL_FACE);
    gl.bindVertexArray(this.faceMesh);
    gl.drawElements(gl.TRIANGLES, faceMesh.triangles.length, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(this.noMesh);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  }

  private quad(program: Program, dest: Rect, flip = 1) {
    program.float('uDest', dest.x, dest.y, dest.w, dest.h).float('uFlip', flip);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  private sleeve(album: Album): Sleeve {
    let sleeve = this.sleeves.get(album.id);
    if (!sleeve) {
      sleeve = {
        program: new Program(this.gl, COVER_VERTEX, COVER_PRELUDE + album.shader + COVER_MAIN),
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

  private uploadMask({ data, w, h }: NonNullable<Tracking['mask']>) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.mask);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }

  private uploadFace(points: Float32Array, visible: Size) {
    const { gl } = this;
    const stage = new Float32Array(points.length);
    for (let i = 0; i < points.length; i += 2) {
      const p = cameraToStage({ x: points[i], y: points[i + 1] }, visible);
      stage[i] = p.x;
      stage[i + 1] = p.y;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.facePoints);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, stage);
  }

  private attribute(location: number, data: Float32Array, usage: number) {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    return buffer;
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
