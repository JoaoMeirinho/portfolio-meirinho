// Menu lateral estilo "menu de jogo leve" (v0.2: visual mais sutil, sem glitch):
// foco/hover acende a linha-cursor, abre o espaçamento do item e faz o disco do
// buraco negro brilhar/girar mais rápido. ↑ ↓ navegam, Enter seleciona.

export function attachMenu(root, bh, audio) {
  const items = [...root.querySelectorAll('.menu-item')];
  let active = -1;

  const activate = (i) => {
    if (i === active) return;
    items[active]?.classList.remove('is-active');
    active = i;
    const it = items[i];
    if (!it) { bh.target.hover = 0; return; }
    it.classList.add('is-active');
    bh.target.hover = 1;
    audio?.tick();
  };

  const onEnter = (e) => activate(Number(e.currentTarget.dataset.index));
  const onLeave = () => { if (!root.contains(document.activeElement) || !document.activeElement.classList.contains('menu-item')) activate(-1); };
  items.forEach((it) => {
    it.addEventListener('pointerenter', onEnter);
    it.addEventListener('focus', onEnter);
    it.addEventListener('pointerleave', onLeave);
    it.addEventListener('blur', onLeave);
  });

  const onKey = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const n = items.length;
    const next = active < 0 ? (e.key === 'ArrowDown' ? 0 : n - 1) : (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
    items[next].focus();
  };
  addEventListener('keydown', onKey);
  return () => removeEventListener('keydown', onKey);
}
