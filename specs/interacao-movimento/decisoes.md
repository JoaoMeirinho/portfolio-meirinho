# Decisões: movimento

- O tilt move a **câmera** (yaw ±0.30 rad, pitch ±0.10 rad, leve roll) em vez de mover a imagem:
  o disco e a lente mudam de forma de verdade, o que é mais impressionante que um parallax 2D.
- v0.7: no celular real ficou sensível demais com ±20° lineares. Agora os parâmetros ficam no
  objeto `GYRO` no topo de `src/motion.js` (filter, dead, range, max) para calibrar fácil.
- v0.6: baseline do giroscópio deriva 0.08% por evento (~20 s). Os 0.4% da v0.1 (~4 s)
  faziam o efeito sumir enquanto a pessoa ainda estava inclinando.
- Baseline antiga: deriva 0.4% por evento para a posição atual: a pessoa pode mudar o jeito
  de segurar o celular sem o efeito ficar "preso" num canto.
- **v0.11, sem botão.** Pedido do João. No Android os eventos chegam direto; no iOS a permissão
  só pode ser pedida num gesto, então o primeiro `touchend`/`click` em qualquer lugar a pede (uma
  vez). O antigo botão `#gyro` só aparece como aviso curto quando algo falha (http, sem sensor, negado).
