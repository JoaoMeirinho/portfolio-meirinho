# Rascunho: Mike on Mars (v2, 05/12/2026)

Fontes: relato do João (05/12/2026), README, slides e código do repo público
`Out-Of-Space-Exception/mike-on-mars`. Tudo aqui é público.

## Órbita
- **Kicker:** Missão · NASA Space Apps 2026
- **Título:** Mike on Mars
- **Frase de impacto:** Um jogo para crianças cuidarem de uma base em Marte com dados reais da NASA,
  feito em um fim de semana.
- **Métrica destaque:** 5º lugar entre 25 projetos (Sorocaba)
- **Tags:** Godot 4 · GDScript · Web (HTML5) · NASA DONKI · Gamificação

## Disco: cartão STAR
- **S/T:** No NASA Space Apps Challenge 2026 (desafio *Junior Astronaut Mission Trainer*), nosso time
  de seis pessoas tinha um fim de semana para criar um treinador de missão para crianças de 7 a 12
  anos. Eu fazia parte da dupla de desenvolvimento.
- **A:** Na dupla de dev, transformei em código as ideias de arte, som e jogo do time: construção
  na grade, estufa e plantas, exploração com tubo de amostra, tempestades solares com dados da
  DONKI, base que continua crescendo com o jogo fechado e álbum de cartas. O desafio maior era de
  produto: equilibrar o jogo para não ficar simples demais para quem tem 12 anos nem difícil demais
  para quem tem 7. Também fiz artes de menu e integrei os sons ao jogo.
- **R:** O jogo roda no navegador, no celular e no computador, em 4 idiomas, com 36 cartas com
  fonte NASA e tempestades solares vindas da base DONKI. Ficou em **5º lugar entre 25 projetos**
  no Demo Day de Sorocaba (19/11/2026).

## Além do horizonte (dossiê)
1. **O desafio** e o público (crianças, sem login, sem dado pessoal, sem game over).
2. **O loop do jogo:** construir → plantar → explorar → evento → carta. Diagrama em anel
   (combina com o disco de acreção).
3. **Dados reais:** tempestades solares de 2024 que chegaram a Marte, baixadas da API DONKI
   por script e empacotadas no jogo.
4. **O que eu fiz:** as seis mecânicas centrais (lista no cartão), artes de menu, integração dos sons.
4b. **O problema de produto:** um jogo para 7 e para 12 anos ao mesmo tempo. Como as barras que
   crescem com a casa, a ausência de game over e as raridades das cartas resolvem isso.
5. **Trabalho em equipe:** 6 pessoas, 3 duplas, repositório organizado por passos para quem não
   sabia git.
6. **Links:** jogar, vídeo do pitch (29 s), repositório, notícia da Prefeitura.
7. **O que eu faria diferente.**

## Perguntas abertas
- Nenhuma bloqueante. Revisar o texto no PR.
