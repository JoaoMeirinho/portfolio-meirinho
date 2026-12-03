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
- O `<h1>` real com o nome continua no DOM (acessibilidade/SEO); a palavra lenteada é decorativa.
