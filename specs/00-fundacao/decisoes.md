# Decisões: fundação

- **Vite + JS puro, sem React/three.js.** O núcleo é um shader fullscreen e animações de DOM;
  um framework não ajudaria e aumentaria o bundle (hoje ~26 KB de JS).
- **WebGL2 cru em vez de three.js.** Só precisamos de um triângulo fullscreen e uma textura.
- **Hash routing.** GitHub Pages não tem fallback de SPA; hash evita 404 em links diretos.
- **`base: './'`** no Vite: o build funciona em qualquer subcaminho (nome do repo pode mudar).
- **Fontes (v0.2):** Jost (variável) para títulos, menu e HUD; Onest para texto corrido.
  (v0.1 usava Archivo expandida + Tektur; trocadas a pedido do João por algo mais sutil.)
- **Paleta (v0.2):** vazio quase preto `#08070a`, texto `#ede3da`, destaque creme/cobre `#e9c4a0`.
