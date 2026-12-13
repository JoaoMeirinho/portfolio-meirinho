# Proposta: navegação por roda e swipe

## O quê
Rolar (roda do mouse, trackpad) ou deslizar (toque) troca de fase, como na referência de estilo,
mas **sem trocar sem querer** enquanto a pessoa está lendo uma fase.

## Por quê
O João relatou (13/12/2026) que, ao rolar para ler uma seção, acabava pulando para a próxima.
Causas no código anterior (`src/main.js`):
- assim que o texto chegava ao fim, o próximo evento de roda (inclusive a **inércia** do trackpad
  do mesmo gesto) trocava de fase;
- com o ponteiro fora da caixa de texto (em cima do buraco negro), a roda trocava de fase direto,
  mesmo com texto para ler;
- bastava `|deltaY| > 8` e o único freio era 700 ms entre trocas, menor que a inércia de um trackpad;
- no celular, um swipe só 1,3× mais horizontal que vertical já trocava, mesmo rolando o texto.

## Critérios de aceite
- Um gesto que rolou texto nunca troca de fase, nem com a inércia depois de chegar ao fim.
- A roda rola o texto da fase onde quer que o ponteiro esteja.
- No fim do texto, trocar exige um gesto novo e deliberado (~3 tiques de mouse); um indicador
  "continue rolando · <próxima fase>" mostra o progresso. Para cima, o mesmo, rumo à fase anterior.
- A inércia que sobra durante e logo depois da transição não troca outra fase.
- Home continua trocando com um tique (estilo da referência).
- Toque: swipe horizontal só se for claramente horizontal (2×) e não tiver rolado o texto.
- A transição "esfarelar cósmico" não muda.
