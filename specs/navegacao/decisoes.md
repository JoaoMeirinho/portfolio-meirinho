# Decisões: navegação por roda e swipe

- **Gesto = eventos de roda sem pausa maior que 200 ms.** A inércia do trackpad chega a cada ~16 ms,
  então ela fica no mesmo gesto; um gesto que rolou texto fica "consumido" até a pessoa parar.
  Mais robusto que só aumentar o cooldown, que não sabe quanto dura a inércia.
- **Limiar acumulado em px** (`NEED` em `src/scrollnav.js`): home 60 (um tique), fase que cabe na tela
  200, fase com texto rolável 300. Firefox em linhas: 1 linha = 40 px. Pausa de 800 ms zera o acumulado.
- **Indicador em vez de só bloquear:** sem retorno visual, um limiar alto parece "travado". A linha
  ocupa o lugar do paginador (que apaga) para não disputar espaço com o texto.
- **Repouso de 450 ms após a transição**, disparado por `go()` (não por polling, que media do
  primeiro evento seguinte e bloqueava demais).
- **Celular:** vertical continua não navegando quando há texto rolável (o hint já diz "deslize ↔").
  Descartado por ora: navegar com swipe vertical na borda, pelo risco de troca acidental com o bounce do iOS.
- Descartado: `preventDefault` na roda (exigiria listener não passivo e quebraria a rolagem suave nativa).
