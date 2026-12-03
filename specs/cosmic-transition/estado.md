# Estado: transição

- Código: `src/transition/split.js`, `dust.js`, `cosmic.js`; orquestração em `go()` de `src/main.js`.
- Ordem em `go()`: warp=1 → `crumble()` → `flash()` → aplica layout novo → monta HTML →
  warp=0 → `rebuild()` com o centro do layout de destino → foco no título.
- Intro do site usa só o `rebuild()` (buraco começa com warp=1 e "forma" a página).
