# Estado: carregamento

- Markup e CSS crítico: topo do `<body>` e `<head>` de `index.html`; script injetado no lugar de
  `<!--loader-inline-->`.
- Código: `src/loader-inline.js` expõe `window.__loader.progress(p)` e `.done()` (Promise que
  resolve 380 ms depois do início da saída). Usado em `src/main.js` (progresso e início da abertura).
- `body.is-ready` é adicionado quando a abertura começa; antes disso `.app` fica oculta.
- Tempo mínimo: `MIN = 3000` em `src/loader-inline.js`; o progresso mostrado é limitado por `t / MIN`.
