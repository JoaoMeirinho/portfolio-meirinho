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

  /** Partículas saindo de (x,y) e sendo sugadas para o centro. */
  suck(x, y, center, n = 2) {
    for (let i = 0; i < n; i++) {
      this.p.push({
        mode: 'in', x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5 - 0.5,
        cx: center.x, cy: center.y, life: 1, size: 0.6 + Math.random() * 1.8,
        col: COLORS[(Math.random() * COLORS.length) | 0], delay: Math.random() * 180,
      });
    }
  }

  /** Partículas que nascem no centro e chegam em (x,y) após `dur` ms. */
  emit(x, y, center, dur, delay, n = 1) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      this.p.push({
        mode: 'out', sx: center.x, sy: center.y, tx: x, ty: y, t: 0, dur: dur * (0.8 + Math.random() * 0.3),
        delay: delay + Math.random() * 60, swirl: (Math.random() - 0.5) * 2.4, ang,
        size: 0.6 + Math.random() * 1.6, col: COLORS[(Math.random() * COLORS.length) | 0], life: 1,
      });
    }
  }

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
    for (const p of this.p) {
      if (p.delay > 0) { p.delay -= dt; next.push(p); continue; }
      let x, y, a;
      if (p.mode === 'in') {
        const dx = p.cx - p.x, dy = p.cy - p.y;
        const d = Math.hypot(dx, dy) + 0.001;
        const g = Math.min(2.2, 1600 / (d * d + 400)) + 0.18; // atração
        // componente tangencial (espiral)
        p.vx += ((dx / d) * g - (dy / d) * g * 0.9) * f;
        p.vy += ((dy / d) * g + (dx / d) * g * 0.9) * f;
        p.vx *= 0.96; p.vy *= 0.96;
        p.x += p.vx * f * 2.2; p.y += p.vy * f * 2.2;
        if (d < 14) p.life -= 0.12 * f; else p.life -= 0.012 * f;
        x = p.x; y = p.y; a = p.life;
      } else {
        p.t += dt;
        const k = Math.min(1, p.t / p.dur);
        const e = 1 - Math.pow(1 - k, 3);
        // trajetória curva: sai girando do centro
        const sw = Math.sin(k * Math.PI) * p.swirl * 90;
        const nx = -(p.ty - p.sy), ny = p.tx - p.sx;
        const nl = Math.hypot(nx, ny) || 1;
        x = p.sx + (p.tx - p.sx) * e + (nx / nl) * sw;
        y = p.sy + (p.ty - p.sy) * e + (ny / nl) * sw;
        a = k < 0.85 ? 1 : 1 - (k - 0.85) / 0.15;
        if (k >= 1) p.life = 0;
      }
      if (p.life <= 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
      next.push(p);
    }
    ctx.globalAlpha = 1;
    this.p = next.length > 4000 ? next.slice(-4000) : next;
  }
}
