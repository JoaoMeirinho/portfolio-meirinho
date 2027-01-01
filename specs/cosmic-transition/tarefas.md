# Tarefas: transição

- [x] Split de texto em letras (`.ch`) mantendo quebra por palavra
- [x] Peças inteiras (`[data-piece]`, ex.: chips de tecnologia)
- [x] Esfarelar: WAAPI com trajetória em espiral, atraso por distância ao buraco
- [x] Poeira em canvas 2D (sugada e emitida), blend aditivo
- [x] `uWarp` no shader: massa maior, disco mais rápido e brilhante
- [x] Clarão no centro na troca
- [x] Reconstruir a partir do centro **novo** (o buraco muda de posição entre telas)
- [x] Fila de navegação (cliques durante a transição)
- [x] Fallback para reduced motion
- [ ] Afinar tempos (hoje ~1.3 s para sair + ~1.2 s para entrar; talvez encurtar)
- [ ] Efeito de "espaguetificação" (esticar letras na direção do centro)
- [ ] Leitores de tela: letras em spans podem ser lidas soletradas em alguns leitores; testar e,
      se preciso, usar `aria-label` no bloco + `aria-hidden` nas letras
- [x] v0.10: erosão orgânica (João: "engessado", pontos indo e voltando, frases inteiras sugadas):
      letras se desfazem no lugar, ordem por campo de ruído + distância, fluxo num só sentido,
      blocos (`[data-piece]` grandes) corroídos por máscara, poeira em rastros finos que somem antes
      do centro; na volta as letras se condensam no lugar e a poeira converge de perto
- [x] v0.10.1: bordas, fundos e traços (::before/::after) de elementos que não são peças somem e
      aparecem junto com o texto (a linha laranja da métrica ficava parada à esquerda); ícones
      `[data-nosplit]` soltos (◎, ↓, ◂) viraram peças
- [x] v0.10.1: desempenho na troca: sem desfoque por letra, sem `will-change` em massa, máscara
      só no desktop, parallax do DOM congelado e qualidade adaptativa pausada durante a troca
- [x] v0.10.2: a caixa de rolagem (`.ch-inner`, `overflow: auto`) cortava as letras que andam para o
      buraco rente ao texto, desenhando uma linha invisível na troca e com o parallax; ganhou folga
      (`--bleed`: 240 px à esquerda no desktop, 40 px dos lados + 70 px em cima no celular)
- [x] v1.6.1: tracinhos do menu não piscam mais ao entrar ou sair do menu; ícones terminam no próprio estado do CSS
