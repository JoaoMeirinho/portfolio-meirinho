# Estado: buraco negro

- Código: `src/blackhole/shader.js` (GLSL), `renderer.js` (WebGL2, estado + lerp), `titleTexture.js`.
- `BlackHole.target` recebe valores de fora; `state` é suavizado a cada frame (`frame()`).
  Chaves: `tiltX/Y`, `offX/Y` (posição na tela, em unidades da altura), `zoom`, `warp`, `hover`,
  `titleAlpha`, `titleW` (largura do plano do título), `titleY`.
- `center(which)` devolve o centro do buraco em px CSS (usado pela transição).
- Layouts por tela ficam em `layoutFor()` em `src/main.js`.

Layouts v0.2: home desktop `offX = aspect*0.2` (buraco à direita), capítulo `offX = -aspect*0.3`
(buraco à esquerda, texto à direita), celular com o buraco um pouco à direita no topo.

## Problemas conhecidos
- A Via Láctea lenteada forma anéis grandes e tênues em volta do buraco; é físico, mas pode
  competir com o disco. Ajustável em `sky()` (intensidade 0.15, largura da faixa 0.02).
- Anel de fótons pontilhado (aliasing) principalmente no celular.
- No celular, o título lenteado aparece pouco legível (fica no anel). Talvez trocar por palavra menor
  ou posicionar acima do buraco.
- Screenshots foram feitas em Chromium headless com renderização por software: lá a resolução
  adaptativa cai bastante. Em GPU real a imagem é mais nítida.
