# Estado: fundação

```
index.html              casca: canvas do buraco, HUD, <main id="view">, canvas de poeira, camada fx
src/main.js             bootstrap, layout por tela, roteamento, roda/swipe/teclado, loop principal
src/style.css           tokens, layout desktop e mobile
src/content.js          textos das fases (provisórios)
src/views.js            HTML das telas (home e capítulo)
src/menu.js             comportamento do menu
src/motion.js           mouse + giroscópio
src/blackhole/          renderer WebGL, shader, textura do título
src/transition/         split de letras, poeira, esfarelar/reconstruir
specs/                  esta documentação
```

Comandos: `npm run dev`, `npm run build` (→ `dist/`), `npm run build:single` (→ `dist-single/index.html`).

Suposições: Node 22; navegadores modernos (WebGL2, Web Animations API).
- v0.13: marca no HUD = SVG inline da logo em `index.html` (`.brand .logo`), estilos e animações
  (entrada barra a barra, brilho periódico, acender no hover) em `style.css`.
- v1: entrada e hover da logo em `src/logo.js` (WAAPI): no hover cada barra do M desce, some, volta
  de cima e acende, uma por vez, com o reflexo atravessando; a animação sempre termina.
