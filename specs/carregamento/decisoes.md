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
