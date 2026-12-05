# Proposta: tela de carregamento

Pedido do João (05/12/2026): no primeiro acesso a página aparecia por um instante branca, com o
menu cru (sem CSS). Corrigir isso e criar uma tela de carregamento 2D breve, inspirada nas telas
de carregamento de jogo de traços finos (referência: vídeo de loading do Destiny 2), **sem copiar
formas nem símbolos**: alternar entre as iniciais JM, temas de universo e o buraco negro, com
detalhes e a paleta do site.

## Critérios de aceite
- Nenhum quadro branco ou sem estilo no primeiro acesso.
- A tela cobre a compilação dos shaders e o carregamento das fontes, com no mínimo uma
  transformação visível (no mínimo 3 s), e sai suavemente para a abertura do site.
- Funciona no celular e respeita `prefers-reduced-motion` (sem transformação, só a forma parada).
