# Decisões: transição

- **Letras em DOM + WAAPI** em vez de capturar a página em imagem (html2canvas): mais leve,
  nítido em qualquer DPI e anima só `transform/opacity` (compositor).
- Letras mais próximas do horizonte caem primeiro; na volta, as mais próximas saem primeiro.
- Poeira limitada (1 partícula a cada 2–3 letras em textos longos, máx. 4000).
