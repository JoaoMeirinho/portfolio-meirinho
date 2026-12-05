// Quebra o texto de um elemento em <span class="ch"> por letra
// (palavras ficam em <span class="w"> para a quebra de linha continuar natural).
// Elementos com [data-piece] viram uma "peça" única que também esfarela.

export function splitText(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement.closest('[data-nosplit]'))
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  for (const node of nodes) {
    const frag = document.createDocumentFragment();
    const parts = node.nodeValue.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
      const w = document.createElement('span');
      w.className = 'w';
      for (const ch of part) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        w.appendChild(s);
      }
      frag.appendChild(w);
    }
    node.parentNode.replaceChild(frag, node);
  }
  return pieces(root);
}

// peças: letras, [data-piece] e ícones [data-nosplit] soltos (◎, ↓, ◂), que antes
// ficavam parados na tela durante a troca
export function pieces(root) {
  return [...root.querySelectorAll('.ch, [data-piece], [data-nosplit]')]
    .filter((el) => el.matches('.ch, [data-piece]') || !el.parentElement.closest('[data-piece], [data-nosplit]'));
}
