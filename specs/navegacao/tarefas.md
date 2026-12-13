# Tarefas: navegação por roda e swipe

- [x] v1.2: módulo `src/scrollnav.js` com conteúdo primeiro, gesto consumido, limiar acumulado e repouso
- [x] v1.2: roda com o ponteiro fora da caixa rola o texto da fase
- [x] v1.2: indicador "continue rolando" (linha que enche) no lugar do paginador / acima do texto
- [x] v1.2: swipe mais rígido (horizontal 2×, ignora se rolou texto, ignora pinça)
- [x] v1.2: `go()` chama `nav.settle()` ao fim da reconstrução
- [ ] Validar no trackpad do João e no celular; ajustar `NEED`/`GESTURE_GAP` se ainda estiver fácil/difícil
- [ ] Avaliar indicador equivalente no celular (hoje vertical não navega quando há texto rolável)
