// Poeira cósmica: partículas num canvas 2D sobreposto.
// Modo "in": espiralam para dentro do buraco negro. Modo "out": são cuspidas
// do centro e voam até as letras que estão se reconstruindo.

const COLORS = ['#fff4e8', '#f3dcc4', '#e8c3a0', '#d9a77e', '#fbeee0', '#ffffff'];

export class Dust {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.p = [];
    // poeira ambiente em 3 profundidades: flutua devagar e se desloca com o
    // mouse/giroscópio (quanto mais perto, mais se move) = sensação de profundidade
    const n = matchMedia('(pointer: coarse)').matches ? 36 : 70;
    this.amb = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.00004, vy: -0.00002 - Math.random() * 0.00003,
      ph: Math.random() * 6.28,
    }));
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  resize() {
    this.dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
    this.clean = false;
    this.c.width = innerWidth * this.dpr;
    this.c.height = innerHeight * this.dpr;
  }

  /** Poeira fina que se solta da área (x,y,w,h) e é sugada para o centro.
   *  v0.10: menor, mais tênue, desenhada como rastro e apagando antes do centro. */
  suck(x, y, center, n = 1, w = 8, h = 8) {
    for (let i = 0; i < n; i++) {
      const px = x + (Math.random() - 0.5) * w, py = y + (Math.random() - 0.5) * h;
      const d0 = Math.hypot(center.x - px, center.y - py) + 1;
      this.p.push({
        mode: 'in', x: px, y: py, px, py,
        vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6 - 0.2,
        cx: center.x, cy: center.y, d0, life: 1, a: 0.25 + Math.random() * 0.45,
        size: 0.35 + Math.random() * 0.9,
        col: COLORS[(Math.random() * COLORS.length) | 0], delay: Math.random() * 120,
      });
    }
  }

  /** Poeira que converge de perto até (x,y) enquanto a letra se forma ali. */
  gather(x, y, center, dur, delay = 0, n = 1) {
    for (let i = 0; i < n; i++) {
      // nasce a 30–80 px, do lado do buraco, e chega girando no sentido do fluxo
      const dx = center.x - x, dy = center.y - y;
      const d = Math.hypot(dx, dy) + 1;
      const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.6;
      const r = 30 + Math.random() * 50;
      this.p.push({
        mode: 'gather', sx: x + Math.cos(ang) * r, sy: y + Math.sin(ang) * r, tx: x, ty: y,
        px: null, py: null, t: 0, dur: dur * (0.8 + Math.random() * 0.4), delay: Math.max(0, delay + Math.random() * 80),
        swirl: 0.6 + Math.random() * 0.8, nx: -dy / d, ny: dx / d,
        size: 0.35 + Math.random() * 0.8, a: 0.3 + Math.random() * 0.4,
        col: COLORS[(Math.random() * COLORS.length) | 0], life: 1,
      });
    }
  }

  /** (compatibilidade) poeira cuspida do centro até (x,y). */
  emit(x, y, center, dur, delay, n = 1) { this.gather(x, y, center, dur, delay, n); }

  get active() { return this.p.length > 0; }

  #ambient(dt, tilt, time) {
    const { ctx } = this;
    const W = innerWidth, H = innerHeight;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#f3e2cf';
    for (const a of this.amb) {
      a.x = (a.x + a.vx * dt + 1) % 1;
      a.y = (a.y + a.vy * dt + 1) % 1;
      const px = (a.x * (W + 120) - 60) - tilt.x * a.z * a.z * 70;
      const py = (a.y * (H + 120) - 60) - tilt.y * a.z * a.z * 50;
      const flick = 0.6 + 0.4 * Math.sin(time * 0.0007 + a.ph);
      ctx.globalAlpha = (0.05 + a.z * 0.22) * flick;
      ctx.beginPath();
      ctx.arc(px, py, 0.4 + a.z * a.z * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  frame(dt, tilt = { x: 0, y: 0 }, time = 0) {
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.c.width, this.c.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.#ambient(dt, tilt, time);
    if (!this.p.length) return;
    ctx.globalCompositeOperation = 'lighter';
    const f = dt / 16.67;
    const next = [];
    ctx.lineCap = 'round';
    for (const p of this.p) {
      if (p.delay > 0) { p.delay -= dt; next.push(p); continue; }
      let x, y, a;
      if (p.mode === 'in') {
        const dx = p.cx - p.x, dy = p.cy - p.y;
        const d = Math.hypot(dx, dy) + 0.001;
        const g = Math.min(1.6, 1400 / (d * d + 900)) + 0.12; // atração
        // componente tangencial (espiral, sempre no mesmo sentido)
        p.vx += ((dx / d) * g - (dy / d) * g * 0.8) * f;
        p.vy += ((dy / d) * g + (dx / d) * g * 0.8) * f;
        p.vx *= 0.95; p.vy *= 0.95;
        p.x += p.vx * f * 2.0; p.y += p.vy * f * 2.0;
        // some aos poucos e já não existe perto do centro (não "cai" como um ponto)
        p.life -= 0.006 * f;
        const near = Math.min(1, Math.max(0, (d - 30) / (Math.min(p.d0, 260) * 0.6)));
        if (d < 30) p.life = 0;
        x = p.x; y = p.y; a = p.a * p.life * near * Math.min(1, (1 - p.life) * 12);
      } else {
        p.t += dt;
        const k = Math.min(1, p.t / p.dur);
        const e = 1 - Math.pow(1 - k, 3);
        const sw = Math.sin(k * Math.PI) * p.swirl * 18;
        x = p.sx + (p.tx - p.sx) * e + p.nx * sw;
        y = p.sy + (p.ty - p.sy) * e + p.ny * sw;
        // aparece e some no caminho: nunca é um ponto parado na letra
        a = p.a * Math.sin(Math.PI * Math.min(1, k * 1.15));
        if (k >= 1) p.life = 0;
      }
      if (p.life <= 0) continue;
      let lx = p.px ?? x, ly = p.py ?? y;
      p.px = x; p.py = y;
      // rastro curto (como desfoque de movimento); limita em frames lentos
      const sl = Math.hypot(x - lx, y - ly);
      if (sl > 10) { lx = x + ((lx - x) / sl) * 10; ly = y + ((ly - y) / sl) * 10; }
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.strokeStyle = p.col;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
      next.push(p);
    }
    ctx.globalAlpha = 1;
    this.p = next.length > 4000 ? next.slice(-4000) : next;
  }
}
