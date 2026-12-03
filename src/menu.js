// Menu lateral estilo "menu de jogo leve":
// foco/hover move o cursor ▸, embaralha as letras do item e faz o disco do
// buraco negro brilhar/girar mais rápido. ↑ ↓ navegam, Enter seleciona.

const GLYPHS = '!<>-_\\/[]{}=+*^?#01ΛΣΦΨΩ∆';

function scramble(label) {
  const chars = [...label.querySelectorAll('.ch')];
  const orig = chars.map((c) => c.dataset.orig ?? (c.dataset.orig = c.textContent));
  let frame = 0;
  const total = 14;
  clearInterval(label._scr);
  label._scr = setInterval(() => {
    frame++;
    chars.forEach((c, i) => {
      const settle = (i / chars.length) * total * 0.8;
      c.textContent = frame >= settle + 4 ? orig[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    });
    if (frame > total + 4) { clearInterval(label._scr); chars.forEach((c, i) => { c.textContent = orig[i]; }); }
  }, 28);
}

export function attachMenu(root, bh) {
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
    if (!document.body.classList.contains('is-transitioning')) scramble(it.querySelector('.mi-label'));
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
