# Decisões: imersão

- **Som sintetizado, sem arquivos:** zero download, sem licença, e dá para reagir ao estado
  (transição, hover). Desligado por padrão porque navegador bloqueia autoplay e som inesperado
  irrita; a escolha fica em `localStorage` (`pm-som`).
- **Poeira ambiente no mesmo canvas da poeira da transição**, para não somar mais uma camada
  em tela cheia. 36 partículas no celular, 70 no desktop.
- **Bloom em 1/4 da resolução** com limiar alto: aparece só no miolo quente do disco e no clarão
  da transição. A névoa volumétrica foi reduzida para não somar brilho demais.
