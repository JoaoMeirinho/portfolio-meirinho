# Decisões: fundação

- **Vite + JS puro, sem React/three.js.** O núcleo é um shader fullscreen e animações de DOM;
  um framework não ajudaria e aumentaria o bundle (hoje ~26 KB de JS).
- **WebGL2 cru em vez de three.js.** Só precisamos de um triângulo fullscreen e uma textura.
- **Hash routing.** GitHub Pages não tem fallback de SPA; hash evita 404 em links diretos.
- **`base: './'`** no Vite: o build funciona em qualquer subcaminho (nome do repo pode mudar).
- **Fontes:** Archivo (variável, eixo de largura até 125%) para display; Tektur (variável) para o
  menu estilo jogo e HUD; Onest para texto corrido.
- **Paleta:** vazio quase preto `#08070a`, texto `#ede3da`, brasa `#ff8a3d`, violeta `#b9a7ff` (nebulosa).
