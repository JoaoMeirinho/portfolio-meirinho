import '@fontsource-variable/jost/index.css';
import '@fontsource-variable/onest/index.css';
import './style.css';

import { BlackHole } from './blackhole/renderer.js';
import { createMotion } from './motion.js';
import { Dust } from './transition/dust.js';
import { splitText } from './transition/split.js';
import { crumble, rebuild, flash } from './transition/cosmic.js';
import { chapters } from './content.js';
import { homeView, chapterView, dossierView } from './views.js';
import { visit, toast } from './progress.js';
import { attachMenu } from './menu.js';
import { attachPitch, stopPitch } from './player.js';
import { createAudio } from './audio.js';
import { attachLogo } from './logo.js';
import { attachCursor } from './cursor.js';
import { attachScrollNav } from './scrollnav.js';

const isTouch = matchMedia('(pointer: coarse)').matches;
const root = document.documentElement;
const view = document.getElementById('view');
const fx = document.getElementById('fx');

const loader = window.__loader;
loader?.progress(0.35);
const bh = new BlackHole(document.getElementById('bh'), { mobile: isTouch });
loader?.progress(0.7);          // shaders compilados e céu/disco procedurais prontos
if (!bh.ok) document.body.classList.add('no-webgl');
const dust = new Dust(document.getElementById('dust'));
const audio = createAudio(document.getElementById('sound'));
const logo = attachLogo(document.querySelector('.brand'));
attachCursor();

// ---------- movimento (mouse / giroscópio) ----------
const gyroBtn = document.getElementById('gyro');
// o mesmo botão serve de aviso: mostra o estado do sensor e some quando não precisa
let gyroAction = null, gyroHide = 0;
// v0.11: giroscópio ligado por padrão, sem botão; só avisa quando falta https
const gyroMsg = {
  active: ['', 1],
  insecure: ['○ giroscópio precisa de https', 6000],
};
gyroBtn.addEventListener('click', async () => { if (gyroAction) { const a = gyroAction; gyroAction = null; await a(); } });
const tilt = createMotion({
  onStatus: (state, action) => {
    const [text, hideAfter] = gyroMsg[state] ?? ['', 1];
    gyroAction = action ?? null;
    gyroBtn.textContent = text;
    gyroBtn.dataset.state = state;
    gyroBtn.hidden = !text;
    clearTimeout(gyroHide);
    if (hideAfter) gyroHide = setTimeout(() => { gyroBtn.hidden = true; }, hideAfter);
  },
});
const hint = document.getElementById('hint');
const hints = {
  home: isTouch ? 'incline · deslize' : 'mova o mouse · role ou use ↑ ↓ enter',
  chapter: isTouch ? 'deslize ↔ etapas' : 'role ou ← → troca de etapa · ↓ ver mais',
  plain: isTouch ? 'deslize ↔ etapas' : 'role ou ← → troca de etapa',
  dossier: isTouch ? 'role para ler' : 'role para ler · esc volta',
};
const setHint = (name) => { hint.textContent = hints[name] ?? ''; };
setHint('home');

// ---------- layout do buraco negro por tela ----------
// v0.10: cada fase mostra o buraco de um ângulo diferente (pitch = inclinação da
// câmera sobre o disco, yaw = volta em torno dele, roll = rolagem da imagem).
// A câmera viaja até o novo ângulo durante a reconstrução da página.
const HOME_VIEW = { pitch: 0.115, yaw: 0, roll: 0.24 };
const VIEWS = {
  origem: { pitch: 0.035, yaw: 0.3, roll: -0.08 },        // rente ao disco: linha fina e arco enorme
  orbita: { pitch: 0.42, yaw: 0.9, roll: 0.45 },          // de cima e de lado: disco aberto em elipse
  'tv-tem': { pitch: -0.22, yaw: -0.5, roll: -0.3 },      // por baixo do disco
  semana: { pitch: 0.85, yaw: 1.6, roll: 0.15 },          // quase de cima: anéis concêntricos
  sinais: { pitch: 0.16, yaw: -1.2, roll: 1.05 },         // disco quase em pé
  'mike-on-mars': { pitch: -0.08, yaw: 2.4, roll: 2.75 }, // virado: lado brilhante à direita
  contato: { pitch: 0.28, yaw: -2.2, roll: -0.5 },
};
const viewFor = (route) => (route?.index >= 0 && VIEWS[chapters[route.index].id]) || HOME_VIEW;

// v1.4: no desktop as etapas alternam os lados: texto à direita, depois à esquerda, e o
// buraco sempre do lado oposto. Mesma condição do CSS (bloco "lados alternados").
const wide = matchMedia('(min-aspect-ratio: 901/1000) and (min-width: 760.02px)');
const textSide = (route) => (route?.index >= 0 && route.index % 2 === 1 ? 'left' : 'right');

function layoutFor(route) {
  const { name } = route;
  const side = wide.matches && textSide(route) === 'left' ? 1 : -1;   // lado do buraco
  const w = innerWidth, h = innerHeight, aspect = w / h;
  const portrait = aspect < 0.9;
  if (portrait) {
    return name === 'home'
      ? { offX: 0.1, offY: 0.1, zoom: 0.8, titleAlpha: 0, titleW: 17, titleY: 0 }
      : name === 'dossier'
        ? { offX: 0.0, offY: 0.5, zoom: 1.2, titleAlpha: 0, titleW: 17, titleY: 0 }
        : { offX: 0.08, offY: 0.36, zoom: 0.6, titleAlpha: 0, titleW: 17, titleY: 0 };
  }
  if (name === 'dossier') return { offX: side * aspect * 0.34, offY: 0.0, zoom: 2.1, titleAlpha: 0, titleW: 40, titleY: 0 };
  return name === 'home'
    ? { offX: aspect * 0.2, offY: 0.02, zoom: 1.35, titleAlpha: 0, titleW: 40, titleY: 0 }
    : { offX: side * aspect * 0.3, offY: 0.0, zoom: 1.15, titleAlpha: 0, titleW: 40, titleY: 0 };
}

// ---------- roteamento ----------
function parseRoute() {
  const [id, sub] = location.hash.replace(/^#\/?/, '').split('/');
  const idx = chapters.findIndex((c) => c.id === id);
  if (idx < 0) return { name: 'home', index: -1 };
  if (sub === 'dossie' && chapters[idx].dossier) return { name: 'dossier', index: idx };
  return { name: 'chapter', index: idx };
}

let current = null;
let busy = false;
let queued = null;
let detachMenu = null;
let nav = null;   // navegação por roda/swipe (src/scrollnav.js)

function mount(route) {
  const first = route.name === 'chapter' && visit(chapters[route.index].id);
  view.innerHTML = route.name === 'home' ? homeView() : route.name === 'dossier' ? dossierView(route.index) : chapterView(route.index);
  const el = view.firstElementChild;
  splitText(el);
  document.body.dataset.view = route.name;
  document.body.dataset.side = textSide(route);
  setHint(route.name);
  document.title = route.name === 'home' ? 'João Meirinho · Portfólio' : `${chapters[route.index].title} · João Meirinho`;
  if (route.name === 'chapter') { attachDisk(el); if (!diskToggle) setHint('plain'); }
  if (first) {
    const c = chapters[route.index];
    setTimeout(() => {
      if (c.tags.length) toast(`${c.tags.length} ${c.tags.length > 1 ? 'skills desbloqueadas' : 'skill desbloqueada'}`, c.tags.join(' · '));
      if (c.achievement) setTimeout(() => toast('Conquista desbloqueada', c.achievement.title), 900);
    }, 1400);
  }
  attachPitch(el, audio);
  detachMenu?.();
  detachMenu = route.name === 'home' ? attachMenu(el, bh, audio) : null;
  return el;
}

// ---------- disco (segunda camada da fase) ----------
let diskToggle = null;
function attachDisk(el) {
  const btn = el.querySelector('.zoom');
  const disk = el.querySelector('.disk');
  diskToggle = null;
  if (!btn || !disk) return;
  const set = (open) => {
    if (open === (btn.getAttribute('aria-expanded') === 'true')) return;
    btn.setAttribute('aria-expanded', String(open));
    el.classList.toggle('is-disk', open);
    audio.tick?.();
    bh.target.zoom = layoutFor(current).zoom * (open ? 1.18 : 1);   // câmera se aproxima do disco
    if (open) {
      disk.hidden = false;
      const cards = disk.querySelectorAll('.star-card, .horizon');
      cards.forEach((c, i) => c.animate(
        [{ opacity: 0, transform: 'translateY(18px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
        { duration: 700, delay: 80 + i * 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
      setTimeout(() => btn.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } else {
      disk.hidden = true;
      el.querySelector('.ch-inner').scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  diskToggle = set;
}

async function go(route, { intro = false } = {}) {
  if (busy) { queued = route; return; }
  busy = true;
  bh.holdQuality(true);          // não reage aos picos da troca baixando a resolução
  document.body.classList.add('is-transitioning');
  bh.target.hover = 0;

  if (!intro && view.firstElementChild) {
    bh.target.warp = 1;
    bh.target.zoom *= 1.3;        // câmera "cai" em direção ao buraco
    stopPitch();
    audio.transition();
    await crumble(view.firstElementChild, bh.center(), dust);
    flash(fx, bh.center());
  }

  const lay = { ...layoutFor(route), ...viewFor(route) };
  Object.assign(bh.target, lay);
  const el = mount(route);
  current = route;

  setTimeout(() => { bh.target.warp = 0; }, intro ? 200 : 120);
  await rebuild(el, bh.center(lay), dust);

  document.body.classList.remove('is-transitioning');
  bh.holdQuality(false);
  nav?.settle();
  el.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
  busy = false;
  if (queued) { const q = queued; queued = null; if (q.name !== current.name || q.index !== current.index) go(q); }
}

addEventListener('hashchange', () => go(parseRoute()));
addEventListener('resize', () => { if (current) Object.assign(bh.target, layoutFor(current)); });

// ---------- navegação por roda / swipe / teclado (um "tique" = uma fase) ----------
let lastStep = 0;
function step(dir) {
  const now = performance.now();
  if (busy || now - lastStep < 700) return;
  lastStep = now;
  const r = current;
  if (r.name === 'dossier') return;   // no dossiê a roda só rola o texto
  let target;
  if (r.name === 'home') target = dir > 0 ? 0 : null;
  else target = r.index + dir;
  if (target === null) return;
  if (target < 0) location.hash = '#/';
  else if (target < chapters.length) location.hash = `#/${chapters[target].id}`;
}

// v1.2: roda e swipe passam por src/scrollnav.js (conteúdo primeiro, gesto consumido,
// limiar acumulado com indicador e repouso depois da transição). Ver specs/navegacao/.
nav = attachScrollNav({
  scroller: () => view.firstElementChild?.querySelector('.ch-inner, .d-inner') ?? null,
  kind: () => current?.name ?? '',
  busy: () => busy,
  step,
  target: (dir) => {
    const r = current;
    if (!r || r.name === 'dossier') return null;
    if (r.name === 'home') return dir > 0 ? chapters[0].menu : null;
    const t = r.index + dir;
    if (t < 0) return 'menu';
    return t < chapters.length ? chapters[t].menu : null;
  },
});

addEventListener('keydown', (e) => {
  if (!current) return;
  if (current.name === 'dossier' && e.key === 'Escape') location.hash = `#/${chapters[current.index].id}`;
  if (current.name === 'chapter') {
    if (e.key === 'ArrowDown' && diskToggle) { e.preventDefault(); diskToggle(true); return; }
    if (e.key === 'ArrowUp' && diskToggle) { e.preventDefault(); diskToggle(false); return; }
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
  // parallax do DOM (congelado durante a troca: mudar a variável no :root recalcula o
  // estilo da página inteira, inclusive de cada letra que está animando)
  if (!busy) {
    root.style.setProperty('--px', bh.state.tiltX.toFixed(3));
    root.style.setProperty('--py', bh.state.tiltY.toFixed(3));
  }
  requestAnimationFrame(loop);
}

// estado inicial: buraco "formando" (warp alto) e conteúdo saindo dele
// e a câmera começa mais longe e se aproxima (abertura de cinema)
const firstLayout = { ...layoutFor(parseRoute()), ...viewFor(parseRoute()) };
Object.assign(bh.state, firstLayout, { warp: 1, zoom: firstLayout.zoom * 0.55 });
Object.assign(bh.target, bh.state);   // nada se mexe atrás da tela de carregamento
requestAnimationFrame(loop);
// v0.12: fontes prontas + dois frames desenhados → a tela de carregamento sai e,
// no meio da saída, começa a abertura (a câmera se aproxima e o conteúdo se forma)
document.fonts.ready
  .then(() => { loader?.progress(0.92); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })
  .then(() => loader?.done())
  .then(() => { document.body.classList.add('is-ready'); logo.intro(); go(parseRoute(), { intro: true }); });
