import { vertexShader, fragmentShader, skyBakeShader, diskBakeShader, brightShader, blurShader, compositeShader } from './shader.js';
import { createTitleCanvas } from './titleTexture.js';
import { loadSky, loadDisk } from './baked.js';

const lerp = (a, b, t) => a + (b - a) * t;
const ANGLE = { pitch: 1, yaw: 1, roll: 1 };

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
    // Qualidade por perfil. No celular: menos passos, passo maior, DPR limitado
    // e piso de resolução (abaixo disso fica pixelado; preferimos cair para 30fps).
    this.q = mobile
      ? { steps: 96, dtK: 0.1, dprMax: 2, budget: 1.1e6, min: 0.55, sky: 1024, skyBaked: 1024, disk: [2048, 512], diskSamples: 2, bloom: 0.45 }
      : { steps: 200, dtK: 0.075, dprMax: 2, budget: 2.2e6, min: 0.5, sky: 1024, skyBaked: 2048, disk: [4096, 1024], diskSamples: 5, bloom: 0.55 };
    // v0.5: o canvas fica na resolução real da tela (até dprMax). Só a cena 3D é
    // calculada em escala interna, definida por um orçamento de pixels, e depois
    // ampliada com filtro bicúbico (sem blocos). Grão e composição saem em resolução cheia.
    this.scale = 1;
    this.warmup = 90;        // ignora os primeiros frames (compilação, intro) na adaptação
    this.halfRate = false;   // renderiza 1 a cada 2 frames quando o aparelho não aguenta
    this.frameIndex = 0;
    this.state = { tiltX: 0, tiltY: 0, offX: 0, offY: 0, zoom: 1.3, warp: 1, hover: 0, titleAlpha: 1, titleW: 44, titleY: 0, pitch: 0.115, yaw: 0, roll: 0.24 };
    this.target = { ...this.state, warp: 0 };
    this.frameTimes = [];
    this.good = 0;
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
    const vs = compile(gl.VERTEX_SHADER, vertexShader);
    const link = (fsSrc) => {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.bindAttribLocation(prog, 0, 'aPos');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      return prog;
    };

    // triângulo que cobre a tela inteira (atributo 0 em todos os programas)
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // pré-renderiza céu e disco (uma vez só)
    const t0 = performance.now();
    this.skyTex = this.#bakeSky(link(skyBakeShader), this.q.sky);
    this.diskTex = this.#bakeDisk(link(diskBakeShader), ...this.q.disk);
    this.bakeMs = Math.round(performance.now() - t0);

    this.post = { bright: link(brightShader), blur: link(blurShader), comp: link(compositeShader) };
    const prog = link(fragmentShader(this.q.steps, this.q.dtK.toFixed(3), this.q.diskSamples));
    gl.useProgram(prog);
    this.prog = prog;

    this.u = {};
    for (const n of ['uRes', 'uTime', 'uTilt', 'uOffset', 'uZoom', 'uWarp', 'uHover', 'uTitle', 'uTitleAlpha', 'uTitleAspect', 'uTitleW', 'uTitleY', 'uSky', 'uSky2', 'uSkyMix', 'uView', 'uTiltGain', 'uDisk', 'uDiskSize']) {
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
    gl.uniform1i(this.u.uSky, 1);
    gl.uniform1i(this.u.uDisk, 2);
    gl.uniform2f(this.u.uDiskSize, this.diskSize[0], this.diskSize[1]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.skyTex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.diskTex);
    gl.activeTexture(gl.TEXTURE0);

    this.skyMix = -1;          // >= 0 enquanto o céu do Blender aparece por cima do procedural
    gl.uniform1i(this.u.uSky2, 5);
    // v0.11.1: no celular o eixo vertical do giroscópio gira bem mais a câmera
    gl.uniform2f(this.u.uTiltGain, 0.22, this.mobile ? 0.15 : 0.06);
    gl.uniform1f(this.u.uSkyMix, 0);

    this.resize();
    addEventListener('resize', () => this.resize());
    // v0.8: troca céu e disco pelas versões renderizadas no Blender (?proc mantém o procedural)
    this.baked = 'procedural';
    if (!new URLSearchParams(location.search).has('proc')) this.#loadBaked();
  }

  async #loadBaked() {
    const gl = this.gl;
    const t0 = performance.now();
    try {
      gl.activeTexture(gl.TEXTURE6);                 // unidade livre: não mexe nas do frame
      const [disk, sky] = await Promise.all([loadDisk(gl, ...this.q.disk), loadSky(gl, this.q.skyBaked)]);
      if (gl.isContextLost()) return;
      // disco: mesmo histograma do procedural, troca direta
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, disk);
      gl.deleteTexture(this.diskTex);
      this.diskTex = disk;
      // céu: aparece por cima do procedural em ~2,5 s (ver frame())
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, sky);
      this.skyNew = sky;
      this.skyMix = 0;
      this.baked = `blender (${Math.round(performance.now() - t0)} ms)`;
    } catch (e) {
      console.warn('texturas do Blender indisponíveis, mantendo as procedurais', e);
      this.baked = 'procedural (falha ao carregar)';
    } finally {
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  // fim do fade: o céu novo vai para a unidade 1 e o shader volta a ler um cubemap só
  #finishSky() {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.skyNew);
    gl.deleteTexture(this.skyTex);
    this.skyTex = this.skyNew;
    this.skyNew = null;
    this.skyMix = -1;
    gl.activeTexture(gl.TEXTURE0);
  }

  #bakeSky(prog, size) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.useProgram(prog);
    gl.uniform1f(gl.getUniformLocation(prog, 'uSize'), size);
    const uFace = gl.getUniformLocation(prog, 'uFace');
    gl.viewport(0, 0, size, size);
    for (let f = 0; f < 6; f++) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, tex, 0);
      gl.uniform1i(uFace, f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  // texturas intermediárias: cena (resolução interna) e bloom (1/4)
  #makeTargets(w, h) {
    const gl = this.gl;
    const mk = (tw, th) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w: tw, h: th };
    };
    for (const t of [this.rtScene, this.rtA, this.rtB]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    const bw = Math.max(1, Math.ceil(w / 4)), bh = Math.max(1, Math.ceil(h / 4));
    this.rtScene = mk(w, h);
    this.rtA = mk(bw, bh);
    this.rtB = mk(bw, bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  #bakeDisk(prog, w, h) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
    // com mipmaps; o shader escolhe o nível com textureLod (ver diskVolume)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);        // ângulo dá a volta
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.useProgram(prog);
    gl.uniform2f(gl.getUniformLocation(prog, 'uSize'), w, h);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.diskSize = [w, h];
    return tex;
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
      await document.fonts.load('300 100px "Jost Variable"');
      draw();
    } catch { /* fonte de fallback */ }
  }

  resize(keepScale = false) {
    const dpr = Math.min(devicePixelRatio || 1, this.q?.dprMax ?? 2);
    const cw = Math.max(1, Math.floor(innerWidth * dpr));
    const ch = Math.max(1, Math.floor(innerHeight * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    // escala máxima pelo orçamento de pixels; a adaptação só desce a partir dela
    this.maxScale = Math.min(1, Math.sqrt((this.q?.budget ?? 2e6) / (cw * ch)));
    if (!keepScale) { this.scale = this.maxScale; this.warmup = 60; this.frameTimes.length = 0; }
    this.scale = Math.min(this.scale, this.maxScale);
    const w = Math.max(1, Math.round(cw * this.scale));
    const h = Math.max(1, Math.round(ch * this.scale));
    if (this.gl && this.post && (!this.rtScene || this.rtScene.w !== w || this.rtScene.h !== h)) this.#makeTargets(w, h);
  }

  /** Posição do centro do buraco em pixels CSS (usado pela transição). */
  center(which = this.state) {
    const H = innerHeight;
    return { x: innerWidth / 2 + which.offX * H, y: H / 2 - which.offY * H };
  }

  // Qualidade adaptativa (mediana de 30 intervalos entre frames, depois do aquecimento):
  // 1) se passar de ~21 ms, baixa a escala da cena em passos de 0.08 até o piso;
  // 2) no piso, passa a desenhar a 30fps;
  // 3) se ficar 4 janelas seguidas folgado (< 17.5 ms), sobe um pouco (até o orçamento).
  /** Durante a troca de fases a adaptação fica parada (o pico é passageiro e a
   *  resolução não deve cair no meio da transição); ao soltar, reaquece. */
  holdQuality(on) {
    this.hold = on;
    if (!on) { this.warmup = Math.max(this.warmup, 20); this.frameTimes.length = 0; }
  }

  #adapt(dt) {
    if (this.hold) return;
    if (this.warmup > 0) { this.warmup--; return; }
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 30) return;
    const sorted = [...this.frameTimes].sort((a, b) => a - b);
    const med = sorted[sorted.length >> 1];
    this.frameTimes.length = 0;
    const min = Math.min(this.q.min, this.maxScale);
    if (med > 21) {
      this.good = 0;
      if (this.scale > min + 0.001) { this.scale = Math.max(min, this.scale - 0.08); this.resize(true); this.warmup = 20; }
      else this.halfRate = true;
    } else if (med < 17.5) {
      if (++this.good >= 4 && this.scale < this.maxScale - 0.001) {
        this.good = 0;
        this.scale = Math.min(this.maxScale, this.scale + 0.04); this.resize(true); this.warmup = 20;
      }
    } else this.good = 0;
  }

  frame(time, dt) {
    const s = this.state, t = this.target;
    const k = 1 - Math.pow(0.0015, dt / 1000); // suavização independente de FPS
    // o ângulo da câmera muda mais devagar (um movimento de câmera, não um corte)
    for (const key in t) s[key] = lerp(s[key], t[key], key === 'warp' ? k * 1.4 : ANGLE[key] ? k * 0.4 : k);
    if (!this.ok) return;
    this.#adapt(dt);
    // a 30fps o frame ímpar não redesenha (o canvas mantém a imagem anterior)
    if (this.halfRate && (this.frameIndex++ & 1)) return;
    const gl = this.gl, u = this.u;
    const W = this.rtScene.w, H = this.rtScene.h;
    gl.useProgram(this.prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.rtScene.fb);
    gl.viewport(0, 0, W, H);
    gl.uniform2f(u.uRes, W, H);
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
    gl.uniform3f(u.uView, s.pitch, s.yaw, s.roll);
    if (this.skyMix >= 0) {
      this.skyMix = Math.min(1, this.skyMix + dt / 2500);
      if (this.skyMix >= 1) this.#finishSky();
      gl.uniform1f(u.uSkyMix, this.skyMix >= 0 ? this.skyMix * this.skyMix * (3 - 2 * this.skyMix) : 0);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.#bloom(W, H);
  }

  #bloom(W, H) {
    const gl = this.gl, P = this.post, A = this.rtA, B = this.rtB;
    const loc = (p, n) => (p._u ??= {})[n] ??= gl.getUniformLocation(p, n);
    gl.activeTexture(gl.TEXTURE3);
    // 1) partes claras, reduzidas para 1/4
    gl.useProgram(P.bright);
    gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb);
    gl.viewport(0, 0, A.w, A.h);
    gl.bindTexture(gl.TEXTURE_2D, this.rtScene.tex);
    gl.uniform1i(loc(P.bright, 'uSrc'), 3);
    gl.uniform2f(loc(P.bright, 'uTexel'), 1 / W, 1 / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // 2) desfoque horizontal e vertical (duas vezes, raio maior na segunda)
    gl.useProgram(P.blur);
    gl.uniform1i(loc(P.blur, 'uSrc'), 3);
    gl.uniform2f(loc(P.blur, 'uRes'), A.w, A.h);
    for (const s of [1, 2.5]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform2f(loc(P.blur, 'uDir'), s, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb);
      gl.bindTexture(gl.TEXTURE_2D, B.tex);
      gl.uniform2f(loc(P.blur, 'uDir'), 0, s);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // 3) composição na tela
    gl.useProgram(P.comp);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const CW = this.canvas.width, CH = this.canvas.height;
    gl.viewport(0, 0, CW, CH);
    gl.bindTexture(gl.TEXTURE_2D, this.rtScene.tex);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.uniform1i(loc(P.comp, 'uScene'), 3);
    gl.uniform1i(loc(P.comp, 'uBloom'), 4);
    gl.uniform2f(loc(P.comp, 'uRes'), CW, CH);
    gl.uniform2f(loc(P.comp, 'uSrcRes'), W, H);
    gl.uniform1f(loc(P.comp, 'uTime'), performance.now() / 1000);
    gl.uniform1f(loc(P.comp, 'uStrength'), this.q.bloom * (1 + this.state.warp * 0.8));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }
}
