# Estado: imersão

- Som: `src/audio.js` (`createAudio(botão)` → `{ transition(), tick() }`), ligado em `src/main.js`
  e `src/menu.js`. Botão `#sound` em `index.html`.
- Poeira ambiente: `#ambient()` em `src/transition/dust.js`; `frame(dt, tilt, time)`.
- Deriva da câmera, abertura e "queda" na transição: `src/main.js` (loop e `go()`).
- Bloom: `#bloom()` em `src/blackhole/renderer.js` + shaders `brightShader`, `blurShader`,
  `compositeShader` em `src/blackhole/shader.js`.
