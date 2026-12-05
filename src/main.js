import '@fontsource-variable/jost/index.css';
import '@fontsource-variable/onest/index.css';
import './style.css';

import { BlackHole } from './blackhole/renderer.js';
import { createMotion } from './motion.js';
import { Dust } from './transition/dust.js';
import { splitText } from './transition/split.js';
import { crumble, rebuild, flash } from './transition/cosmic.js';
import { chapters } from './content.js';
import { homeView, chapterView } from './views.js';
import { attachMenu } from './menu.js';
import { createAudio } from './audio.js';

const isTouch = matchMedia('(pointer: coarse)').matches;
const root = document.documentElement;
const view = document.getElementById('view');
const fx = document.getElementById('fx');

const bh = new BlackHole(document.getElementById('bh'), { mobile: isTouch });
if (!bh.ok) document.body.classList.add('no-webgl');
const dust = new Dust(document.getElementById('dust'));
const audio = createAudio(document.getElementById('sound'));

// ---------- movimento (mouse / giroscópio) ----------
const gyroBtn = document.getElementById('gyro');
// o mesmo botão serve de aviso: mostra o estado do sensor e some quando não precisa
let gyroAction = null, gyroHide = 0;
const gyroMsg = {
  'need-permission': ['◎ ativar giroscópio', 0],
  active: ['◉ giroscópio ativo', 1800],
  insecure: ['○ giroscópio precisa de https', 6000],
  unavailable: ['○ sem sensor de movimento', 4000],
  denied: ['○ permissão negada', 4000],
};
gyroBtn.addEventListener('click', async () => { if (gyroAction) { const a = gyroAction; gyroAction = null; await a(); } });
const tilt = createMotion({
  onStatus: (state, action) => {
    const [text, hideAfter] = gyroMsg[state] ?? ['', 1];
    gyroAction = action ?? null;
    gyroBtn.textContent = text;
    gyroBtn.dataset.state = state;
    gyroBtn.hidden = false;
    clearTimeout(gyroHide);
    if (hideAfter) gyroHide = setTimeout(() => { gyroBtn.hidden = true; }, hideAfter);
  },
});
const hint = document.getElementById('hint');
hint.textContent = isTouch ? 'incline · deslize' : 'mova o mouse · role ou use ↑ ↓ enter';

// ---------- layout do buraco negro por tela ----------
function layoutFor(name) {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  const portrait = aspect < 0.9;
  if (portrait) {
    return name === 'home'
      ? { offX: 0.1, offY: 0.1, zoom: 0.8, titleAlpha: 0, titleW: 17, titleY: 0 }
      : { offX: 0.08, offY: 0.36, zoom: 0.6, titleAlpha: 0, titleW: 17, titleY: 0 };
  }
  return name === 'home'
    ? { offX: aspect * 0.2, offY: 0.02, zoom: 1.35, titleAlpha: 0, titleW: 40, titleY: 0 }
    : { offX: -aspect * 0.3, offY: 0.0, zoom: 1.15, titleAlpha: 0, titleW: 40, titleY: 0 };
}

// ---------- roteamento ----------
function parseRoute() {
  const id = location.hash.replace(/^#\/?/, '');
  const idx = chapters.findIndex((c) => c.id === id);
  return idx >= 0 ? { name: 'chapter', index: idx } : { name: 'home', index: -1 };
}

let current = null;
let busy = false;
let queued = null;
let detachMenu = null;

function mount(route) {
  view.innerHTML = route.name === 'home' ? homeView() : chapterView(route.index);
  const el = view.firstElementChild;
  splitText(el);
  document.body.dataset.view = route.name;
  document.title = route.name === 'home' ? 'João Meirinho · Portfólio' : `${chapters[route.index].title} · João Meirinho`;
  detachMenu?.();
  detachMenu = route.name === 'home' ? attachMenu(el, bh, audio) : null;
  return el;
}

async function go(route, { intro = false } = {}) {
  if (busy) { queued = route; return; }
  busy = true;
  document.body.classList.add('is-transitioning');
  bh.target.hover = 0;

  if (!intro && view.firstElementChild) {
    bh.target.warp = 1;
    bh.target.zoom *= 1.3;        // câmera "cai" em direção ao buraco
    audio.transition();
    await crumble(view.firstElementChild, bh.center(), dust);
    flash(fx, bh.center());
  }

  const lay = layoutFor(route.name);
  Object.assign(bh.target, lay);
  const el = mount(route);
  current = route;

  setTimeout(() => { bh.target.warp = 0; }, intro ? 200 : 120);
  await rebuild(el, bh.center(lay), dust);

  document.body.classList.remove('is-transitioning');
  el.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
  busy = false;
  if (queued) { const q = queued; queued = null; if (q.name !== current.name || q.index !== current.index) go(q); }
}

addEventListener('hashchange', () => go(parseRoute()));
addEventListener('resize', () => { if (current) Object.assign(bh.target, layoutFor(current.name)); });

// ---------- navegação por roda / swipe / teclado (um "tique" = uma fase) ----------
let lastStep = 0;
function step(dir) {
  const now = performance.now();
  if (busy || now - lastStep < 700) return;
  lastStep = now;
  const r = current;
  let target;
  if (r.name === 'home') target = dir > 0 ? 0 : null;
  else target = r.index + dir;
  if (target === null) return;
  if (target < 0) location.hash = '#/';
  else if (target < chapters.length) location.hash = `#/${chapters[target].id}`;
}

addEventListener('wheel', (e) => {
  // permite rolar o conteúdo interno se ele tiver scroll
  const scroller = e.target.closest?.('.ch-inner');
  if (scroller && scroller.scrollHeight > scroller.clientHeight + 2) {
    const atEnd = e.deltaY > 0 ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2 : scroller.scrollTop <= 0;
    if (!atEnd) return;
  }
  if (Math.abs(e.deltaY) > 8) step(Math.sign(e.deltaY));
}, { passive: true });

let touchStart = null;
addEventListener('touchstart', (e) => { touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() }; }, { passive: true });
addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
  const scroller = e.target.closest?.('.ch-inner');
  const canScroll = scroller && scroller.scrollHeight > scroller.clientHeight + 2;
  touchStart = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1); // horizontal sempre navega
  else if (!canScroll && Math.abs(dy) > 70) step(dy < 0 ? 1 : -1);
}, { passive: true });

addEventListener('keydown', (e) => {
  if (!current) return;
  if (current.name === 'chapter') {
    if (e.key === 'Escape') location.hash = '#/';
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') step(1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1);
  }
});

// ---------- painel de desempenho (abra com ?debug na URL) ----------
const debug = /[?&]debug\b/.test(location.search) ? document.createElement('pre') : null;
if (debug) {
  window.__bh = bh;
  debug.className = 'debug';
  document.body.appendChild(debug);
}
let fpsAcc = 0, fpsN = 0, fpsT = 0;

// ---------- loop principal ----------
// (requestAnimationFrame já pausa sozinho quando a aba está oculta)
let last = performance.now();
function loop(now) {
  const raw = now - last;
  const dt = Math.min(64, raw);
  last = now;
  if (debug) {
    fpsAcc += raw; fpsN++;
    if (now - fpsT > 500) {
      debug.textContent = `${Math.round(1000 / (fpsAcc / fpsN))} fps · cena ${bh.rtScene?.w}×${bh.rtScene?.h} (${bh.scale?.toFixed(2)}) · tela ${bh.canvas.width}×${bh.canvas.height}${bh.halfRate ? ' · 30fps' : ''}\nbake ${bh.bakeMs}ms · texturas ${bh.baked} · ${isTouch ? 'mobile' : 'desktop'} · passos ${bh.q?.steps}`;
      fpsAcc = 0; fpsN = 0; fpsT = now;
    }
  }
  // leve deriva contínua da câmera: a cena nunca fica parada
  const t = now / 1000;
  bh.target.tiltX = tilt.x + Math.sin(t * 0.11) * 0.07;
  bh.target.tiltY = tilt.y + Math.sin(t * 0.07 + 1.3) * 0.05;
  bh.frame(now, dt);
  dust.frame(dt, { x: bh.state.tiltX, y: bh.state.tiltY }, now);
  // parallax do DOM
  root.style.setProperty('--px', bh.state.tiltX.toFixed(4));
  root.style.setProperty('--py', bh.state.tiltY.toFixed(4));
  requestAnimationFrame(loop);
}

// estado inicial: buraco "formando" (warp alto) e conteúdo saindo dele
// e a câmera começa mais longe e se aproxima (abertura de cinema)
const firstLayout = layoutFor(parseRoute().name);
Object.assign(bh.state, firstLayout, { warp: 1, zoom: firstLayout.zoom * 0.55 });
requestAnimationFrame(loop);
document.fonts.ready.then(() => go(parseRoute(), { intro: true }));
