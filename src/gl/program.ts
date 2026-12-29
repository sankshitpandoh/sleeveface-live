export class Program {
  readonly handle: WebGLProgram;
  private readonly locations = new Map<string, WebGLUniformLocation | null>();

  constructor(
    private readonly gl: WebGL2RenderingContext,
    vertex: string,
    fragment: string,
  ) {
    this.handle = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source.trim());
      gl.compileShader(shader);
      gl.attachShader(this.handle, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(`Shader failed to compile: ${gl.getShaderInfoLog(shader)}`);
      }
      gl.deleteShader(shader);
    }
    gl.linkProgram(this.handle);
    if (!gl.getProgramParameter(this.handle, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(`Program failed to link: ${gl.getProgramInfoLog(this.handle)}`);
    }
  }

  use() {
    this.gl.useProgram(this.handle);
    return this;
  }

  private at(name: string) {
    let location = this.locations.get(name);
    if (location === undefined) {
      location = this.gl.getUniformLocation(this.handle, name);
      this.locations.set(name, location);
    }
    return location;
  }

  float(name: string, ...v: number[]) {
    const { gl } = this;
    const at = this.at(name);
    if (v.length === 1) gl.uniform1f(at, v[0]);
    else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(at, v[0], v[1], v[2]);
    else gl.uniform4f(at, v[0], v[1], v[2], v[3]);
    return this;
  }

  int(name: string, v: number) {
    this.gl.uniform1i(this.at(name), v);
    return this;
  }

  texture(name: string, unit: number, texture: WebGLTexture, target?: number) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target ?? gl.TEXTURE_2D, texture);
    return this.int(name, unit);
  }
}
