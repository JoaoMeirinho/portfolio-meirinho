// Cursor personalizado: um ponto creme na posição exata e um "horizonte de eventos"
// (anel fino com um arco de disco girando) que segue com atraso. Sobre links e
// botões o anel abre e o ponto vira um pequeno buraco negro. Só em mouse (pointer:
// fine); no touch e com prefers-reduced-motion o anel acompanha sem atraso.
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const HOT = 'a, button, [role="button"], .menu-item, label, summary, [data-cursor]';

export function attachCursor() {
  if (!fine.matches) return;
  const root = document.createElement('div');
  root.className = 'cur';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="cur-ring"><div class="cur-o"><i class="cur-arc"></i></div></div><div class="cur-dot"><i></i></div>';
  document.body.append(root);
  document.documentElement.classList.add('has-cursor');
  const ring = root.firstChild, dot = root.lastChild;

  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0, seen = false;
  function frame() {
    const k = reduced.matches ? 1 : 0.2;
    rx += (x - rx) * k; ry += (y - ry) * k;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(frame) : 0;
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (!seen) { seen = true; rx = x; ry = y; root.classList.add('is-on'); }
    root.classList.toggle('is-hot', !!e.target.closest?.(HOT));
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
  addEventListener('pointerdown', () => root.classList.add('is-down'));
  addEventListener('pointerup', () => root.classList.remove('is-down'));
  const hide = () => { root.classList.remove('is-on'); seen = false; };
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) hide(); });
  addEventListener('blur', hide);
  // dentro de um iframe (player do pitch) a página não recebe o movimento: fica o cursor do sistema
  document.addEventListener('mouseover', (e) => { if (e.target.tagName === 'IFRAME') hide(); });
}
