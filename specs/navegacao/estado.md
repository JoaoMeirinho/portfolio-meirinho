# Estado: navegação por roda e swipe

## v1.2 (13/12/2026)
- Código: `src/scrollnav.js` (`attachScrollNav`), ligado em `src/main.js` (substituiu os listeners de
  `wheel`/`touch*` antigos). `step()` continua em `main.js` com o freio de 700 ms; teclado não mudou.
- `attachScrollNav` recebe `scroller` (`.ch-inner` da tela; o dossiê usa `.ch-inner.d-inner`), `kind`,
  `busy`, `target(dir)` (rótulo do destino ou null) e `step`. Devolve `settle()`, chamado no fim de `go()`.
- Indicador: `.scroll-cue` criado no `body`, posição calculada no `show()` (topo do `.pager` para a
  próxima; 40 px acima da caixa de texto para a anterior). `body.cue-on` apaga o paginador. CSS no fim de `style.css`.
- Testado em Chromium headless (sem WebGL, eventos sintéticos): gesto longo com inércia rola até o fim
  sem trocar; 1 tique depois mostra o indicador; 3 tiques trocam; flick forte numa fase sem rolagem troca
  só uma fase; no celular emulado, swipe diagonal não troca e horizontal troca.

Problemas conhecidos / suposições:
- Constantes calibradas para mouse comum (Chrome: 100 px por tique) e trackpad de Mac; falta validar
  em mouse de rolagem livre (Logitech) e trackpad de Windows.
- Com WebGL em software (headless) os eventos chegam espaçados e cada um vira um gesto; nos testes
  automáticos use `--disable-webgl`.
