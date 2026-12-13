// Navegação por roda/trackpad e swipe sem troca acidental de fase (v1.2).
//
// Regras (detalhes em specs/navegacao/):
// 1. Conteúdo primeiro: enquanto a caixa de texto da fase pode rolar, a roda rola o texto,
//    mesmo com o ponteiro fora dela (em cima do buraco negro, por exemplo).
// 2. Gesto consumido: um gesto (sequência de eventos sem pausa) que rolou texto não troca de
//    fase, nem com a inércia do trackpad depois de chegar ao fim. É preciso soltar e rolar de novo.
// 3. Limiar acumulado: na borda, a troca só acontece depois de acumular um tanto de rolagem
//    na mesma direção; um indicador ("continue rolando") mostra o progresso.
// 4. Repouso: durante a transição e logo depois dela, a roda é ignorada e o gesto é consumido.
// 5. Toque: swipe horizontal precisa ser claramente horizontal e não pode ter rolado o texto;
//    vertical só navega quando a fase não tem texto rolável.

const GESTURE_GAP = 200;     // ms sem eventos de roda = gesto novo (inércia vem a cada ~16 ms)
const ACCUM_RESET = 800;     // ms sem eventos zera o acumulado na borda
const SETTLE = 450;          // ms de repouso depois de uma transição
const LINE = 40;             // px por "linha" (deltaMode 1, Firefox com mouse)
// rolagem acumulada (px) para trocar: home é um tique; fase sem rolagem pede um pouco mais;
// fase que tinha texto para rolar pede um gesto deliberado (~3 tiques de mouse)
export const NEED = { home: 60, fit: 200, scroll: 300 };

const SWIPE_X = 70, SWIPE_RATIO = 2, SWIPE_Y = 90;

const scrollable = (el) => el && el.scrollHeight > el.clientHeight + 2;
const atEdge = (el, dir) => dir > 0
  ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2
  : el.scrollTop <= 1;

/**
 * @param {object} o
 * @param {() => HTMLElement|null} o.scroller caixa rolável da tela atual
 * @param {() => string} o.kind 'home' | 'chapter' | 'dossier' (ou outro sem navegação)
 * @param {(dir:number) => string|null} o.target rótulo do destino, ou null se não há para onde ir
 * @param {(dir:number) => void} o.step troca de fase
 * @param {() => boolean} o.busy transição em andamento
 */
export function attachScrollNav(o) {
  const cue = createCue();
  let lastWheel = 0, consumed = false, accum = 0, accDir = 0, settleUntil = 0;
  const blocked = (now) => o.busy() || now < settleUntil;

  addEventListener('wheel', (e) => {
    const now = performance.now();
    let dy = e.deltaY * (e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? innerHeight : 1);
    const dx = e.deltaX * (e.deltaMode === 1 ? LINE : 1);
    if (e.ctrlKey || Math.abs(dx) > Math.abs(dy) || !dy) return;   // zoom de pinça / horizontal
    const dir = Math.sign(dy);

    const gap = now - lastWheel;
    lastWheel = now;
    if (gap > GESTURE_GAP) consumed = false;
    if (gap > ACCUM_RESET) accum = 0;

    if (blocked(now)) { consumed = true; accum = 0; cue.hide(); return; }

    const box = o.scroller();
    if (scrollable(box)) {
      const edge = atEdge(box, dir);
      // ponteiro fora da caixa: o navegador não rola nada, então rolamos nós
      if (!box.contains(e.target)) box.scrollTop += dy;
      if (!edge) { consumed = true; accum = 0; cue.hide(); return; }
    }

    const kind = o.kind();
    const label = o.target(dir);
    if (consumed || label === null) return;

    if (dir !== accDir) { accum = 0; accDir = dir; }
    accum += Math.abs(dy);
    const need = kind === 'home' ? NEED.home : scrollable(box) ? NEED.scroll : NEED.fit;
    if (accum >= need) {
      accum = 0; consumed = true; cue.hide();
      o.step(dir);
    } else if (kind !== 'home') {
      cue.show(dir, accum / need, label);
    }
  }, { passive: true });

  // o indicador apaga sozinho quando a roda para
  setInterval(() => { if (performance.now() - lastWheel > ACCUM_RESET) cue.hide(); }, 250);

  // ---------- toque ----------
  let t0 = null;
  addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) { t0 = null; return; }
    const box = o.scroller();
    t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY, box, top: box?.scrollTop ?? 0 };
  }, { passive: true });
  addEventListener('touchmove', (e) => { if (e.touches.length > 1) t0 = null; }, { passive: true });
  addEventListener('touchend', (e) => {
    if (!t0) return;
    const s = t0; t0 = null;
    if (blocked(performance.now())) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    const canScroll = scrollable(s.box);
    const scrolled = canScroll && Math.abs(s.box.scrollTop - s.top) > 4;
    if (Math.abs(dx) > SWIPE_X && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO && !scrolled) o.step(dx < 0 ? 1 : -1);
    else if (!canScroll && Math.abs(dy) > SWIPE_Y && Math.abs(dy) > Math.abs(dx) * 1.5) o.step(dy < 0 ? 1 : -1);
  }, { passive: true });

  return {
    // chamado por go() quando a página nova termina de se reconstruir
    settle() { settleUntil = performance.now() + SETTLE; consumed = true; accum = 0; cue.hide(); },
  };
}

// "continue rolando": linha fina que enche conforme o acumulado, embaixo (próxima) ou em cima (anterior)
function createCue() {
  const el = document.createElement('div');
  el.className = 'scroll-cue';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="sc-text"></span><span class="sc-bar"><i></i></span>';
  document.body.appendChild(el);
  const text = el.querySelector('.sc-text');
  const fill = el.querySelector('.sc-bar i');
  return {
    show(dir, p, label) {
      el.dataset.dir = dir > 0 ? 'next' : 'prev';
      // embaixo: ocupa o lugar do paginador (que apaga); em cima: logo acima da caixa de texto
      const pager = document.querySelector('#view .pager')?.getBoundingClientRect();
      const box = document.querySelector('#view .ch-inner')?.getBoundingClientRect();
      const y = dir > 0 ? pager?.top ?? innerHeight - 110 : Math.max(16, (box?.top ?? 120) - 40);
      el.style.top = `${Math.round(y)}px`;
      document.body.classList.add('cue-on');
      text.textContent = `continue rolando · ${label}`;
      fill.style.transform = `scaleX(${Math.min(1, p).toFixed(3)})`;
      el.classList.add('is-on');
    },
    hide() {
      el.classList.remove('is-on');
      document.body.classList.remove('cue-on');
      fill.style.transform = 'scaleX(0)';
    },
  };
}
