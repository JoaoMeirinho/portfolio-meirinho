import { vertexShader, fragmentShader } from './shader.js';
import { createTitleCanvas } from './titleTexture.js';

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Renderiza o buraco negro em tela cheia num <canvas> WebGL2.
 * Estado "alvo" (target) é alterado de fora; o renderer suaviza com lerp.
 */
export class BlackHole {
  constructor(canvas, { mobile = false } = {}) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.ok = !!this.gl;
    // escala de resolução interna (adaptativa conforme FPS)
    this.scale = mobile ? 0.6 : 0.65;
    this.state = { tiltX: 0, tiltY: 0, offX: 0, offY: 0, zoom: 1.3, warp: 1, hover: 0, titleAlpha: 1, titleW: 44, titleY: 0 };
    this.target = { ...this.state, warp: 0 };
    this.frameTimes = [];
    if (!this.ok) return;
    this.#init();
  }

  #init() {
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertexShader));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragmentShader(this.mobile ? 110 : 170)));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    this.prog = prog;

    // triângulo que cobre a tela inteira
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.u = {};
    for (const n of ['uRes', 'uTime', 'uTilt', 'uOffset', 'uZoom', 'uWarp', 'uHover', 'uTitle', 'uTitleAlpha', 'uTitleAspect', 'uTitleW', 'uTitleY']) {
      this.u[n] = gl.getUniformLocation(prog, n);
    }

    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.setTitle('MEIRINHO');
    gl.uniform1i(this.u.uTitle, 0);

    this.resize();
    addEventListener('resize', () => this.resize());
  }

  async setTitle(text) {
    const draw = () => {
      const c = createTitleCanvas(text);
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      this.titleAspect = c.width / c.height;
    };
    draw();
    // redesenha quando a fonte personalizada terminar de carregar
    try {
      await document.fonts.load('800 100px "Archivo Variable"');
      draw();
    } catch { /* fonte de fallback */ }
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(innerWidth * dpr * this.scale));
    const h = Math.max(1, Math.floor(innerHeight * dpr * this.scale));
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl?.viewport(0, 0, w, h);
  }

  /** Posição do centro do buraco em pixels CSS (usado pela transição). */
  center(which = this.state) {
    const H = innerHeight;
    return { x: innerWidth / 2 + which.offX * H, y: H / 2 - which.offY * H };
  }

  // reduz a resolução se o aparelho não aguentar ~45fps
  #adapt(dt) {
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 40) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 22 && this.scale > 0.3) { this.scale -= 0.08; this.resize(); }
    else if (avg < 12 && this.scale < (this.mobile ? 0.6 : 0.8)) { this.scale += 0.04; this.resize(); }
  }

  frame(time, dt) {
    const s = this.state, t = this.target;
    const k = 1 - Math.pow(0.0015, dt / 1000); // suavização independente de FPS
    for (const key in t) s[key] = lerp(s[key], t[key], key === 'warp' ? k * 1.4 : k);
    if (!this.ok) return;
    this.#adapt(dt);
    const gl = this.gl, u = this.u;
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uTime, time / 1000);
    gl.uniform2f(u.uTilt, s.tiltX, s.tiltY);
    gl.uniform2f(u.uOffset, s.offX, s.offY);
    gl.uniform1f(u.uZoom, s.zoom);
    gl.uniform1f(u.uWarp, s.warp);
    gl.uniform1f(u.uHover, s.hover);
    gl.uniform1f(u.uTitleAlpha, s.titleAlpha);
    gl.uniform1f(u.uTitleAspect, this.titleAspect || 4);
    gl.uniform1f(u.uTitleW, s.titleW);
    gl.uniform1f(u.uTitleY, s.titleY);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
