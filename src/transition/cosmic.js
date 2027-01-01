// Transição "esfarelar cósmico" (v0.10: erosão orgânica).
//
// O que mudou em relação à v0.4 (João: "engessado", "pontos indo e voltando",
// "frases inteiras indo direto para o buraco"):
//  - Nenhuma letra viaja até o buraco. Cada letra se desfaz no lugar: anda um
//    pouco no sentido do fluxo, borra e some no caminho. Quem chega ao buraco é
//    só a poeira fina (rastros, não pontos), e ela apaga antes do centro.
//  - A ordem não é aleatória letra a letra: um campo de ruído suave somado à
//    distância até o buraco faz a página se desfazer em "placas" vizinhas, como
//    areia levada pelo vento, a partir do lado mais próximo do horizonte.
//  - Todo o fluxo gira no mesmo sentido (o do disco), em vez de cada letra
//    escolher um lado.
//  - Blocos inteiros (parágrafos, cartões, diagramas) não voam mais como uma
//    peça: são corroídos por uma máscara que avança a partir do lado do buraco,
//    soltando poeira pela borda que se desfaz.
//  - Na volta, nada sai do centro: as letras se condensam no lugar (de um
//    borrão para nítido) e a poeira converge de perto até cada uma.

import { pieces } from './split.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer: coarse)').matches;
const SPIN = 1;                       // sentido do fluxo (igual ao giro do disco)

// ruído de valor 2D suave (para agrupar letras vizinhas)
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
const field = (x, y, seed) => 0.65 * noise(x / 160 + seed, y / 160) + 0.35 * noise(x / 55 - seed, y / 55 + 7);

function rectOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top };
}

// peça grande = bloco corroído pela máscara; o resto (letras, ícones) se desfaz no lugar
const isBlock = (el, r) => !el.classList.contains('ch') && (r.w * r.h > 2400 || r.w > 120);

// v1.6.1: estado de repouso da peça no CSS. Ícones que só aparecem no hover (o tracinho do
// menu) têm opacidade 0 e ficam fora da animação; os outros terminam no próprio valor, sem salto.
function restOf(el) {
  if (el.classList.contains('ch')) return { o: 1, t: '' };
  const cs = getComputedStyle(el);
  return { o: Number(cs.opacity), t: cs.transform === 'none' ? '' : ` ${cs.transform}` };
}

// Máscara de erosão: gradiente apontando para longe do buraco, 3× maior que o bloco.
// A janela visível (o bloco) desliza do lado de longe para o lado do buraco:
//  - ao desfazer: transparente perto do buraco → a borda invade a partir dali;
//  - ao formar:   opaco perto do buraco → o bloco aparece a partir dali.
const MASK_PROPS = ['maskImage', 'webkitMaskImage', 'maskSize', 'webkitMaskSize', 'maskPosition', 'webkitMaskPosition'];
function setMask(el, gx, gy, reverse) {
  const ang = (Math.atan2(gx, -gy) * 180) / Math.PI;
  const stops = reverse ? '#000 0%, #000 40%, transparent 60%, transparent 100%' : 'transparent 0%, transparent 40%, #000 60%, #000 100%';
  const img = `linear-gradient(${ang.toFixed(1)}deg, ${stops})`;
  el.style.maskImage = el.style.webkitMaskImage = img;
  el.style.maskSize = el.style.webkitMaskSize = '300% 300%';
}
const clearMask = (el) => { for (const p of MASK_PROPS) el.style[p] = ''; };
const pos = (x, y) => `${x.toFixed(1)}% ${y.toFixed(1)}%`;

/** Desfaz as peças de `root` na direção de `center`. Resolve quando acabam. */
export function crumble(root, center, dust) {
  const els = pieces(root);
  if (reduced.matches) {
    return root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished;
  }
  const maxD = Math.hypot(innerWidth, innerHeight);
  const seed = Math.random() * 100;
  const dustEvery = Math.max(1, Math.round(els.length / (touch ? 140 : 240)));
  const anims = animateDecor(decorations(root), center, seed, maxD, false);
  els.forEach((el, i) => {
    const r = rectOf(el);
    if (r.w === 0 && r.h === 0) return;
    const { o, t } = restOf(el);
    if (o === 0) return;
    const dx = center.x - r.x, dy = center.y - r.y;
    const d = Math.hypot(dx, dy) + 1;
    const ux = dx / d, uy = dy / d;
    const n = field(r.x, r.y, seed);
    // perto do horizonte primeiro; o ruído forma grupos que se soltam juntos
    const delay = (d / maxD) * 520 + n * 420;

    if (isBlock(el, r)) {
      anims.push(erodeBlock(el, r, ux, uy, delay, dust, center, false));
      return;
    }
    // desvio tangencial coerente (todas giram no mesmo sentido) + um pouco de ruído
    const travel = 26 + n * 50 + Math.min(40, d * 0.06);
    const sw = SPIN * (14 + 22 * n);
    const tx = ux * travel - uy * sw, ty = uy * travel + ux * sw;
    const lift = (n - 0.5) * 10;
    const rot = SPIN * (8 + 30 * n) * (i % 3 ? 1 : -0.6);
    const dur = 760 + n * 380;
    const kf = [
      { transform: `translate(0,0) rotate(0) scale(1)${t}`, opacity: o },
      { transform: `translate(${tx * 0.18}px, ${ty * 0.18 + lift}px) rotate(${rot * 0.2}deg) scale(1.02)${t}`, opacity: 0.95 * o, offset: 0.22 },
      { transform: `translate(${tx * 0.7}px, ${ty * 0.7 + lift}px) rotate(${rot * 0.7}deg) scale(0.78)${t}`, opacity: 0.35 * o, offset: 0.68 },
      { transform: `translate(${tx}px, ${ty + lift}px) rotate(${rot}deg) scale(0.6)${t}`, opacity: 0 },
    ];
    anims.push(el.animate(kf, { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.8,.5)', fill: 'forwards' }));
    if (dust && i % dustEvery === 0) {
      setTimeout(() => dust.suck(r.x, r.y, center, 1, r.w, r.h), delay + dur * 0.25);
    }
  });
  return Promise.all(anims.map((a) => a.finished)).catch(() => {});
}

// bloco: a borda de erosão atravessa a partir do lado do buraco, com leve deriva e
// borrão; a poeira sai (ou chega) pela região que está mudando
function erodeBlock(el, r, ux, uy, delay, dust, center, reverse) {
  const dur = 950 + Math.min(550, (r.w * r.h) / 400);
  const gx = -ux, gy = -uy;                        // para longe do buraco
  if (touch) return fadeBlock(el, ux, uy, delay, dur, reverse);
  setMask(el, gx, gy, reverse);
  const far = pos(50 + 50 * gx, 50 + 50 * gy), near = pos(50 - 50 * gx, 50 - 50 * gy);
  const drift = 16;
  const k0 = { maskPosition: far, webkitMaskPosition: far };
  const k1 = { maskPosition: near, webkitMaskPosition: near };
  const kf = reverse
    ? [{ ...k0, transform: `translate(${ux * drift}px, ${uy * drift}px)` },
      { ...k1, transform: 'translate(0,0)' }]
    : [{ ...k0, transform: 'translate(0,0)' },
      { ...k1, transform: `translate(${ux * drift}px, ${uy * drift}px)` }];
  const a = el.animate(kf, {
    duration: dur, delay,
    easing: reverse ? 'cubic-bezier(.25,.6,.35,1)' : 'cubic-bezier(.5,0,.75,.7)',
    fill: reverse ? 'backwards' : 'forwards',
  });
  if (dust) {
    const n = Math.min(28, 4 + Math.round((r.w * r.h) / 2600));
    const span = Math.abs(r.w * ux) + Math.abs(r.h * uy) + 1;
    for (let k = 0; k < n; k++) {
      const px = r.l + Math.random() * r.w, py = r.t + Math.random() * r.h;
      // 0 = lado do buraco, 1 = lado oposto: a borda passa primeiro perto do buraco
      const side = Math.min(1, Math.max(0, 0.5 - ((px - r.x) * ux + (py - r.y) * uy) / span));
      const t = delay + dur * (0.15 + side * 0.7) + Math.random() * 60;
      if (reverse) dust.gather(px, py, center, 650, t - 450);
      else setTimeout(() => dust.suck(px, py, center, 1, 8, 8), t);
    }
  }
  if (reverse) a.finished.then(() => clearMask(el)).catch(() => {});
  return a;
}

// celular: máscara animada repinta o bloco a cada frame; aqui só opacidade e posição
function fadeBlock(el, ux, uy, delay, dur, reverse) {
  const off = `translate(${ux * 14}px, ${uy * 14}px)`;
  const kf = [{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: off }];
  return el.animate(reverse ? kf.reverse() : kf, {
    duration: dur * 0.8, delay, easing: reverse ? 'cubic-bezier(.25,.6,.35,1)' : 'cubic-bezier(.5,0,.75,.7)',
    fill: reverse ? 'backwards' : 'forwards',
  });
}

// Bordas, fundos e traços (::before/::after) de elementos que não são peças: sem isto
// a linha laranja da métrica, as linhas do botão do disco etc. ficavam paradas na tela
// enquanto o texto se desfazia. Eles somem (ou aparecem) no mesmo ritmo das peças vizinhas.
const PIECE = '.ch, [data-piece], [data-nosplit]';
function decorations(root) {
  const out = [];
  for (const el of root.querySelectorAll('*')) {
    if (el.matches(PIECE) || el.closest('[data-piece], [data-nosplit]')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const cs = getComputedStyle(el);
    const box = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) > 0
      || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none';
    const pseudo = ['::before', '::after'].filter((pe) => {
      const ps = getComputedStyle(el, pe);
      return ps.content !== 'none' && ps.content !== 'normal' && ps.display !== 'none';
    });
    if (box || pseudo.length) out.push({ el, r, box, pseudo });
  }
  return out;
}
const CLEAR = { borderColor: 'transparent', backgroundColor: 'transparent', boxShadow: 'none' };
// navegador antigo que ignora pseudoElement animaria o elemento inteiro: testa antes
const pseudoOK = (() => {
  try {
    const a = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1, pseudoElement: '::before' });
    const ok = a.effect?.pseudoElement === '::before';
    a.cancel();
    return ok;
  } catch { return false; }
})();
function animateDecor(list, center, seed, maxD, reverse) {
  return list.flatMap(({ el, r, box, pseudo }) => {
    // começa pelo ponto do elemento mais perto do buraco (uma borda à esquerda some junto do texto dela)
    const px = Math.min(Math.max(center.x, r.left), r.right), py = Math.min(Math.max(center.y, r.top), r.bottom);
    const d = Math.hypot(center.x - px, center.y - py);
    const n = field(px, py, seed);
    const delay = (reverse ? 120 : 0) + (d / maxD) * (reverse ? 560 : 520) + n * 420 + (reverse ? 250 : 120);
    const opt = { duration: reverse ? 700 : 520, delay, easing: 'ease-in-out', fill: reverse ? 'backwards' : 'forwards' };
    const anims = [];
    if (box) {
      const cs = getComputedStyle(el);
      const now = { borderColor: cs.borderTopColor, backgroundColor: cs.backgroundColor, boxShadow: cs.boxShadow };
      const clear = { ...CLEAR };
      // gradiente de fundo não interpola: troca no meio da animação
      if (cs.backgroundImage !== 'none') { now.backgroundImage = cs.backgroundImage; clear.backgroundImage = 'none'; }
      const kf = [now, clear];
      anims.push(el.animate(reverse ? kf.reverse() : kf, opt));
    }
    for (const pe of pseudoOK ? pseudo : []) {
      const kf = [{ opacity: 1 }, { opacity: 0 }];
      anims.push(el.animate(reverse ? kf.reverse() : kf, { ...opt, pseudoElement: pe }));
    }
    return anims;
  });
}

/** Reconstrói as peças de `root`: elas se condensam no lugar, a partir do lado do buraco. */
export function rebuild(root, center, dust) {
  const els = pieces(root);
  if (reduced.matches) {
    return root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'backwards' }).finished;
  }
  const maxD = Math.hypot(innerWidth, innerHeight);
  const seed = Math.random() * 100;
  const dustEvery = Math.max(1, Math.round(els.length / (touch ? 120 : 200)));
  const anims = animateDecor(decorations(root), center, seed, maxD, true);
  els.forEach((el, i) => {
    const r = rectOf(el);
    if (r.w === 0 && r.h === 0) return;
    const { o, t } = restOf(el);
    if (o === 0) return;
    const dx = center.x - r.x, dy = center.y - r.y;
    const d = Math.hypot(dx, dy) + 1;
    const ux = dx / d, uy = dy / d;
    const n = field(r.x, r.y, seed);
    const delay = 120 + (d / maxD) * 560 + n * 420;
    if (isBlock(el, r)) {
      anims.push(erodeBlock(el, r, ux, uy, delay, dust, center, true));
      return;
    }
    // vem de um pouco antes no fluxo (do lado do buraco), girando no mesmo sentido
    const travel = 22 + n * 40;
    const sw = SPIN * (12 + 18 * n);
    const tx = ux * travel + uy * sw, ty = uy * travel - ux * sw;
    const rot = -SPIN * (6 + 22 * n);
    const dur = 900 + n * 420;
    const kf = [
      { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(1.25)${t}`, opacity: 0 },
      { transform: `translate(${tx * 0.35}px, ${ty * 0.35}px) rotate(${rot * 0.3}deg) scale(1.06)${t}`, opacity: 0.7 * o, offset: 0.5 },
      { transform: `translate(0,0) rotate(0) scale(1)${t}`, opacity: o },
    ];
    anims.push(el.animate(kf, { duration: dur, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    if (dust && i % dustEvery === 0) dust.gather(r.x, r.y, center, dur * 0.6, delay - 120);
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
    { transform: 'translate(-50%,-50%) scale(0.1)', opacity: 0.8 },
    { transform: 'translate(-50%,-50%) scale(9)', opacity: 0 },
  ], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.then(() => el.remove());
}
