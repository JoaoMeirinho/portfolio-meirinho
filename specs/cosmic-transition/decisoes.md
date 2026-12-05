# Decisões: transição

- **Letras em DOM + WAAPI** em vez de capturar a página em imagem (html2canvas): mais leve,
  nítido em qualquer DPI e anima só `transform/opacity` (compositor).
- Letras mais próximas do horizonte caem primeiro; na volta, as mais próximas saem primeiro.
- Poeira limitada (1 partícula a cada 2–3 letras em textos longos, máx. 4000).
- **v0.10, erosão no lugar em vez de voo até o centro.** Letras encolhidas a 5% viajando até o
  buraco viravam "pontos indo e voltando", e parágrafos inteiros (`data-piece`) voavam como uma
  placa. Agora nenhuma peça chega ao buraco: só a poeira (rastros de 0,35–1,3 px, alfa ≤ 0,7) faz
  esse caminho e apaga a 30 px do centro. Blocos grandes usam `mask-image` (gradiente 3× maior que
  o bloco, deslizando a partir do lado do buraco) em vez de dividir o texto em milhares de spans.
- Ordem: `distância ao buraco + ruído de valor 2D` (escalas de 160 e 55 px) → grupos vizinhos se
  soltam juntos. Desfoque por letra só no desktop com < 900 peças (custo de `filter`).
- **v0.10.1, desempenho.** `filter: blur` por letra repintava cada letra a cada frame; saiu
  (a sensação de "desfazer" vem do movimento, da escala e da opacidade, todos no compositor).
  `will-change` em todas as letras criava centenas de camadas de uma vez no início da troca.
  Atualizar `--px/--py` no `:root` a cada frame recalculava o estilo de todas as letras animando:
  fica congelado durante a troca. A adaptação de qualidade ignorava picos passageiros mal e baixava
  a resolução no meio da troca: `holdQuality()` pausa e reaquece depois. No celular, blocos usam
  opacidade+deslocamento em vez de máscara animada (que repinta).
