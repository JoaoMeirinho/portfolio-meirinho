# Estado: menu

- HTML: `homeView()` em `src/views.js`. Comportamento: `attachMenu()` em `src/menu.js`.
- Marcador: constante `STAR` (SVG inline) em `src/views.js`, classe `.mi-star`.
- Estilos: seção "Home / menu" em `src/style.css`.
- Problema conhecido: o embaralhamento troca o texto das letras; se a transição começar no meio,
  o texto final é restaurado no fim do intervalo (ok), mas vale observar.
