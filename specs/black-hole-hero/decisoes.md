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
- **v0.3 desempenho (João: "no celular está pesado e pixelado"):**
  - O pixelado vinha da resolução adaptativa caindo até 0.3× para compensar o custo. Agora o
    custo por pixel caiu e a resolução tem **piso** (0.5× no celular); se ainda não der, o
    renderer passa a desenhar **1 frame a cada 2** (30fps) em vez de pixelar mais.
  - O céu não depende do tempo (só da direção), então vira um **cubemap** gerado uma vez.
    Perde-se a cintilação das estrelas, ganha-se ~20 ruídos por pixel a menos.
  - O ruído do disco vira textura polar com `REPEAT` no ângulo; a rotação diferencial continua
    sendo aplicada no shader deslocando o ângulo de leitura.
  - Céu codificado em RGBA8 como `sqrt(cor/4)` para caber brilho > 1 sem banding no escuro
    (evita depender de extensão de float).
  - Depois de reduzir a qualidade uma vez, não sobe mais (evita oscilar).
  - Medição (Chromium headless, render por software, tela de celular 390×844): ~1,1 → ~3,2
    megapixels/s (~2,7× mais rápido). Em GPU de verdade a proporção deve ser parecida.
- **v0.4 textura volumétrica:** em vez de pintar só o ponto onde o raio cruza o plano, o shader
  percorre a fatia de gás em volta dele (linha reta, comprimento limitado a 2.2). Como a câmera é
  quase rente ao disco, esse trecho cruza várias nuvens e aparece o relevo da referência. O custo
  só existe nos 1 a 3 cruzamentos de cada raio, não nos ~100 passos do laço.
- **Cisalhamento:** a rotação de Kepler gira o miolo mais rápido; com uma textura fixa isso vira
  riscos cada vez mais finos. Duas leituras defasadas que reiniciam a cada 24 s, em crossfade,
  mantêm o movimento sem acumular cisalhamento.
- Medição v0.4 (Chromium headless por software, 292×633): ~12 fps contra ~15 fps na v0.3
  (~20% mais custo por bloom + volume). A queda adaptativa da v0.3 continua valendo.
- **v0.5 nitidez (João: "roda bem, mas está bem pixelado"):** o pixelado tinha três causas:
  (1) o canvas inteiro era desenhado pequeno e esticado pelo navegador, junto com o grão, que
  virava blocos; (2) a escala começava baixa (0.6–0.75 × DPR limitado a 1.5 no celular);
  (3) a adaptação travava na qualidade baixa se os primeiros frames (compilação, abertura)
  fossem lentos. Agora a cena é calculada numa textura dimensionada por orçamento de pixels e a
  composição final (bicúbico + bloom + grão) roda na resolução real da tela.
- **Mipmap do disco com `textureLod`:** o nível vem da distância até a câmera e da inclinação do
  raio. Com `texture()` normal, a emenda do ângulo (0 ↔ 2π) geraria uma linha visível.
- O `<h1>` real com o nome continua no DOM (acessibilidade/SEO); a palavra lenteada é decorativa.
