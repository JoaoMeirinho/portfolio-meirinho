# Tarefas: movimento

- [x] Mouse → tilt -1..1, suavizado
- [x] DeviceOrientation com referência que deriva devagar (não trava torto)
- [x] Compensação de paisagem
- [x] Botão de permissão no iOS (só em telas de toque)
- [x] Parallax do DOM via variáveis CSS `--px/--py`
- [x] v0.6: servidor de desenvolvimento em HTTPS (`@vitejs/plugin-basic-ssl`) e aberto na rede: sem HTTPS o celular não entrega o sensor
- [x] v0.6: aviso visível do estado do sensor (ativar, ativo, precisa de https, sem sensor, permissão negada)
- [x] v0.6: fallback para `deviceorientationabsolute` e detecção de "nenhum evento chegou"
- [x] v0.6: referência deriva bem mais devagar (~20 s, antes ~4 s, que anulava o efeito) e curso de ±20°
- [x] v0.6: toque duplo re-centraliza
- [x] v0.7: giroscópio mais suave: passa-baixa, zona morta de 2°, curso de ±40° com curva suave, amplitude máx. 60% do mouse
- [ ] Testar em iPhone e Android reais
- [ ] Efeito extra de hover sobre o próprio buraco (ex.: cursor "puxado" pela gravidade)
- [x] v0.11: giroscópio ligado por padrão, sem botão (iOS pede permissão no primeiro toque em qualquer lugar); levemente mais sensível (curso 32°, amplitude 0,75, zona morta 1,5°, filtro 0,075)
- [x] v0.11.1: eixo vertical do giroscópio mais forte (curso 22°, amplitude cheia; no celular a inclinação vertical gira a câmera 0,15 rad em vez de 0,06 via `uTiltGain`)
- [x] v1.1: cursor personalizado (`src/cursor.js`): ponto creme exato + anel "horizonte de eventos" com arco girando, que segue com atraso; sobre links/botões o anel abre e o ponto vira um mini buraco negro; encolhe ao clicar. Só com mouse (`pointer: fine`); sem atraso nem giro com `prefers-reduced-motion`
- [x] v1.3: único aviso do giroscópio é "precisa de https"
