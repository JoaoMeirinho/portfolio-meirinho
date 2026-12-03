// Transição "esfarelar cósmico":
//  1) cada letra/peça da tela atual se desprende e espirala para dentro do buraco negro,
//     soltando poeira;
//  2) o buraco "inspira" (uWarp sobe), há um clarão;
//  3) a nova página é montada e cada letra é cuspida do buraco até seu lugar.

import { pieces } from './split.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function rectCenter(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
}

/** Sugam todas as peças de `root` para `center`. Resolve quando acabam. */
export function crumble(root, center, dust) {
  const els = pieces(root);
  if (reduced.matches) {
    return root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished;
  }
  const maxD = Math.hypot(innerWidth, innerHeight);
  const anims = [];
  els.forEach((el, i) => {
    const c = rectCenter(el);
    if (c.w === 0 && c.h === 0) return;
    const dx = center.x - c.x, dy = center.y - c.y;
    const d = Math.hypot(dx, dy);
    // as mais próximas do horizonte caem primeiro
    const delay = (d / maxD) * 420 + Math.random() * 260;
    // ponto intermediário desviado (espiral)
    const side = (i % 2 ? 1 : -1) * (0.25 + Math.random() * 0.35);
    const mx = dx * 0.45 - dy * side, my = dy * 0.45 + dx * side;
    const rot = (Math.random() - 0.5) * 720;
    const a = el.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: `translate(${(Math.random() - 0.5) * 14}px, ${-6 - Math.random() * 10}px) rotate(${rot * 0.05}deg) scale(1.05)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${mx}px, ${my}px) rotate(${rot * 0.5}deg) scale(0.7)`, opacity: 0.9, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.05)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 250, delay, easing: 'cubic-bezier(.5,0,.85,.45)', fill: 'forwards' });
    anims.push(a);
    // poeira (limita a quantidade em textos longos)
    if (dust && (els.length < 500 || i % 2 === 0)) {
      setTimeout(() => dust.suck(c.x, c.y, center, els.length > 900 ? 1 : 2), delay);
    }
  });
  return Promise.all(anims.map((a) => a.finished)).catch(() => {});
}

/** Reconstrói as peças de `root` vindas de `center`. */
export function rebuild(root, center, dust) {
  const els = pieces(root);
  if (reduced.matches) {
    return root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'backwards' }).finished;
  }
  const maxD = Math.hypot(innerWidth, innerHeight);
  const anims = [];
  els.forEach((el, i) => {
    const c = rectCenter(el);
    if (c.w === 0 && c.h === 0) return;
    const dx = center.x - c.x, dy = center.y - c.y;
    const d = Math.hypot(dx, dy);
    const delay = (d / maxD) * 380 + Math.random() * 300;
    const dur = 850 + Math.random() * 300;
    const side = (i % 2 ? 1 : -1) * (0.2 + Math.random() * 0.3);
    const mx = dx * 0.35 - dy * side, my = dy * 0.35 + dx * side;
    const rot = (Math.random() - 0.5) * 540;
    const a = el.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.05)`, opacity: 0 },
      { transform: `translate(${mx}px, ${my}px) rotate(${rot * 0.3}deg) scale(0.8)`, opacity: 1, offset: 0.55 },
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
    ], { duration: dur, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    anims.push(a);
    if (dust && (els.length < 500 || i % 3 === 0)) dust.emit(c.x, c.y, center, dur * 0.55, delay, 1);
  });
  return Promise.all(anims.map((a) => a.finished)).catch(() => {});
}

/** Clarão circular no centro do buraco. */
export function flash(layer, center) {
  if (reduced.matches) return;
  const el = document.createElement('div');
  el.className = 'flash';
  el.style.left = `${center.x}px`;
  el.style.top = `${center.y}px`;
  layer.appendChild(el);
  el.animate([
    { transform: 'translate(-50%,-50%) scale(0.1)', opacity: 0.95 },
    { transform: 'translate(-50%,-50%) scale(9)', opacity: 0 },
  ], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.then(() => el.remove());
}
