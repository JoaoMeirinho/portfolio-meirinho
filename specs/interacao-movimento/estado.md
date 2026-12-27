# Estado: movimento

- Código: `src/motion.js` (`createMotion({ onStatus })` devolve `{x, y, source}`), consumido no loop de
  `src/main.js`. Estados: `need-permission` (iOS, com ação), `active`, `insecure`, `unavailable`, `denied`.
- Botão `#gyro` em `index.html` mostra o estado (só em telas de toque).
- **Testar no celular:** `npm run dev` agora sobe em `https://IP-DO-PC:5173`; aceitar o aviso de
  certificado autoassinado uma vez. `npm run dev:http` volta ao HTTP (sem giroscópio no celular).
- Suposição: Android não pede permissão (Chrome entrega eventos direto em HTTPS).
- Cursor: `src/cursor.js` (`attachCursor()` em `main.js`), estilos no fim de `src/style.css` (`.cur*`, `.has-cursor` esconde o cursor nativo). Elementos clicáveis: seletor `HOT`; `data-cursor` marca outros.

## v1.3 (24/12/2026)
- O aviso do giroscópio só aparece quando falta https.
