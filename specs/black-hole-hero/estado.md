# Estado: buraco negro

- Código: `src/blackhole/shader.js` (GLSL), `renderer.js` (WebGL2, estado + lerp), `titleTexture.js`.
- `BlackHole.target` recebe valores de fora; `state` é suavizado a cada frame (`frame()`).
  Chaves: `tiltX/Y`, `offX/Y` (posição na tela, em unidades da altura), `zoom`, `warp`, `hover`,
  `titleAlpha`, `titleW` (largura do plano do título), `titleY`.
- `center(which)` devolve o centro do buraco em px CSS (usado pela transição).
- Layouts por tela ficam em `layoutFor()` em `src/main.js`.

## Problemas conhecidos
- Anel de fótons pontilhado (aliasing) principalmente no celular.
- No celular, o título lenteado aparece pouco legível (fica no anel). Talvez trocar por palavra menor
  ou posicionar acima do buraco.
- Screenshots foram feitas em Chromium headless com renderização por software: lá a resolução
  adaptativa cai bastante. Em GPU real a imagem é mais nítida.
