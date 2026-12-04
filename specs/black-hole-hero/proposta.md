# Buraco negro animado

Elemento central do site: um buraco negro vivo, em tela cheia, que acompanha todas as telas.

## Requisitos
- Animado (disco de acreção girando, estrelas cintilando).
- **v0.2 (feedback do João, 03/12):** menos "cartoon", o mais realista possível, no estilo
  Gargantua (Interstellar): buraco **deslocado para o lado**, não no centro; disco fino e inclinado
  na diagonal, com filamentos de gás; anel de fótons fino; tons creme/cobre; fundo espacial
  realista em destaque.
- **v0.4 (04/12):** mais texturizado, como o vídeo "Interstellar Gargantua Black Hole | 1 Hour
  Full HD Live Wallpaper": gás em nuvens com relevo, filamentos finos, vazios escuros, brilho forte
  no miolo.
- Lente gravitacional real o bastante para "ler" como buraco negro (anel de fótons, disco
  aparecendo por cima e por baixo da sombra).
- Uma palavra gigante atrás dele (inspirado no "Embers" da referência), distorcida pela lente.
- Reage a mouse/giroscópio (ver `interacao-movimento`) e às transições (ver `cosmic-transition`).
- Roda a 60fps em notebook comum e degrada com elegância no celular.
