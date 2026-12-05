# Estado: buraco negro

- Código: `src/blackhole/shader.js` (GLSL), `renderer.js` (WebGL2, estado + lerp), `titleTexture.js`.
- `BlackHole.target` recebe valores de fora; `state` é suavizado a cada frame (`frame()`).
  Chaves: `tiltX/Y`, `offX/Y` (posição na tela, em unidades da altura), `zoom`, `warp`, `hover`,
  `titleAlpha`, `titleW` (largura do plano do título), `titleY`.
- `center(which)` devolve o centro do buraco em px CSS (usado pela transição).
- Layouts por tela ficam em `layoutFor()` em `src/main.js`.

Layouts v0.2: home desktop `offX = aspect*0.2` (buraco à direita), capítulo `offX = -aspect*0.3`
(buraco à esquerda, texto à direita), celular com o buraco um pouco à direita no topo.

Desempenho: perfis em `this.q` no construtor do `BlackHole` (passos, `dtK`, DPR máx.,
`budget` de pixels da cena, escala mínima, cubemap, textura do disco, amostras de volume, bloom).
Canvas = resolução real; `rtScene` = cena em `scale` (o painel `?debug` mostra as duas).
`#bakeSky()` e `#bakeDisk()` rodam uma vez no init. Abra o site com `?debug` para ver fps,
escala, resolução interna e se entrou no modo 30fps.

## Problemas conhecidos
- No modo 30fps o renderer não volta para 60 sozinho (precisa recarregar a página).
- A Via Láctea lenteada forma anéis grandes e tênues em volta do buraco; é físico, mas pode
  competir com o disco. Ajustável em `sky()` (intensidade 0.15, largura da faixa 0.02).
- Anel de fótons pontilhado (aliasing) principalmente no celular.
- Estrelas não cintilam mais (céu pré-renderizado).
- No celular, o título lenteado aparece pouco legível (fica no anel). Talvez trocar por palavra menor
  ou posicionar acima do buraco.
- Screenshots foram feitas em Chromium headless com renderização por software: lá a resolução
  adaptativa cai bastante. Em GPU real a imagem é mais nítida.
- v0.8: céu e textura do disco podem vir do Blender; ver [texturas-blender](../texturas-blender/).
- v0.10: ângulo da câmera vem de `uView` (pitch, yaw, roll). Início em 0.115/0/0.24; cada fase tem o
  seu em `VIEWS` (`src/main.js`). O lerp desses três usa 40% da velocidade dos outros parâmetros.
