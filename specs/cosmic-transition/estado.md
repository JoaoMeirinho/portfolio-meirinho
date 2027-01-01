# Estado: transição

- Código: `src/transition/split.js`, `dust.js`, `cosmic.js`; orquestração em `go()` de `src/main.js`.
- Ordem em `go()`: warp=1 → `crumble()` → `flash()` → aplica layout novo → monta HTML →
  warp=0 → `rebuild()` com o centro do layout de destino → foco no título.
- Intro do site usa só o `rebuild()` (buraco começa com warp=1 e "forma" a página).

## v0.10
- `crumble()` / `rebuild()` em `src/transition/cosmic.js`: letras (`.ch`) andam 25–90 px no fluxo,
  borram e somem; peças grandes passam por `erodeBlock()` (máscara). Poeira: `dust.suck()` (para o
  centro, rastro) e `dust.gather()` (converge até a letra) em `src/transition/dust.js`; `emit()` ficou
  só por compatibilidade.
- A troca de ângulo da câmera por fase acontece durante a reconstrução (ver black-hole-hero).
- v0.10.1: `decorations()`/`animateDecor()` em `cosmic.js` acham elementos com borda, fundo, sombra
  ou pseudo-elemento visível que não são peças e animam essas propriedades (pseudo só se o
  navegador suportar `pseudoElement` no WAAPI). `pieces()` em `split.js` inclui `[data-nosplit]`
  soltos. `bh.holdQuality(on)` em `renderer.js`, chamado por `go()`.
- v0.10.2: `.ch-inner`/`.d-inner` têm `--bleed` em `style.css`: largura e padding crescem para o lado
  do buraco, o texto fica no mesmo lugar e o corte do overflow fica longe dele.
- v1.6.1: `restOf()` em `cosmic.js` lê a opacidade e a transformação de repouso de cada peça; com opacidade 0, a peça não anima.
