# Decisões: buraco negro

- **Ray marching em vez de imagem/vídeo.** Permite reagir a mouse/giroscópio e à transição em tempo
  real, sem assets pesados. Custo: GPU.
- **Física:** aceleração `-1.5·h²·r/|r|⁵` (truque clássico que reproduz a geodésica de fótons em
  Schwarzschild com rs = 1). Passo adaptativo `dt = clamp(0.09·r)`. 170 passos desktop, 110 celular.
- **Câmera** a 20 unidades, levemente acima do disco (pitch ~6°): dá o visual "Interstellar"
  com o disco passando por cima e por baixo da sombra.
- **Título lenteado:** desenhado num canvas 2D (Archivo 125% / 800) e usado como textura num plano
  em z = +16. Raios que escapam são extrapolados em linha reta até o plano. Assim o título é
  distorcido de verdade pela lente (efeito de anel de Einstein nas letras do meio).
- **Resolução interna** 0.65× (desktop) / 0.6× (celular), ajustada pela média de frame time.
- **v0.2 realismo:** a "névoa" é acumulada passo a passo ao longo do raio (gaussiana em torno do
  plano do disco). Fica mais barato que um pós-processo de bloom e é distorcida pela lente como
  o resto da cena.
- **v0.2 título lenteado desligado:** um texto gigante flutuando no espaço quebrava o realismo
  pedido. O mecanismo segue no shader (`uTitleAlpha`), se quiser voltar.
- **v0.2 céu:** estrelas geradas por célula de grade 3D na direção do raio (sem textura),
  brilho `pow(h, 14)` para ter poucas estrelas fortes e muitas fracas. A Via Láctea passa pela
  cena e aparece lenteada em volta do buraco (anel de Einstein).
- O `<h1>` real com o nome continua no DOM (acessibilidade/SEO); a palavra lenteada é decorativa.
