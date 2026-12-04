# Decisões: movimento

- O tilt move a **câmera** (yaw ±0.30 rad, pitch ±0.10 rad, leve roll) em vez de mover a imagem:
  o disco e a lente mudam de forma de verdade, o que é mais impressionante que um parallax 2D.
- v0.6: baseline do giroscópio deriva 0.08% por evento (~20 s). Os 0.4% da v0.1 (~4 s)
  faziam o efeito sumir enquanto a pessoa ainda estava inclinando.
- Baseline antiga: deriva 0.4% por evento para a posição atual: a pessoa pode mudar o jeito
  de segurar o celular sem o efeito ficar "preso" num canto.
