# Estado: movimento

- Código: `src/motion.js` (`createMotion` devolve `{x, y, source}`), consumido no loop de `src/main.js`.
- Botão `#gyro` em `index.html`, exibido só se `DeviceOrientationEvent.requestPermission` existir e
  o ponteiro for "coarse".
- Suposição: Android não precisa de permissão (Chrome entrega eventos direto em HTTPS).
