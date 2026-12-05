# Decisões: carregamento

- **Inline no HTML**, via plugin `inlineLoader` do `vite.config.js` (fonte em `src/loader-inline.js`):
  no `npm run dev` o CSS do site chega por JS e o bundle demora, então qualquer coisa dentro do
  bundle apareceria tarde demais. Script clássico, sem dependências.
- **Formas como traços reamostrados** (7 traços × 72 pontos por forma): a transformação é só
  interpolação ponto a ponto, com um pequeno atraso por traço para o desenho "desmontar".
  Traços que sobram viram pontos.
- Progresso real e simples: 35% ao iniciar o módulo, 70% com shaders prontos, 92% com fontes,
  100% ao sair. As texturas do Blender não seguram a tela (entram depois com fade).
- Câmera congelada atrás da tela (`bh.target = bh.state`) para a aproximação de abertura não
  acontecer escondida.
- **v0.13, logo.** Redesenhada em SVG a partir das variações que o João mandou (arco + 4 barras:
  o J é o arco e a 1ª barra com o canto curvo, o M são as outras três, 2ª e 4ª arredondadas
  embaixo). Cores da paleta do site, não das variações: J em vazio com contorno creme, M em
  degradê de cobre. A mesma geometria (viewBox 91,25 × 83,75) alimenta a forma do carregamento.
