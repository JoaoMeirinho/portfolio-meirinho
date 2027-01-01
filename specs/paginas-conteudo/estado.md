# Estado: conteúdo

## v0.9 (05/12/2026): conteúdo em camadas
- `src/content.js`: fases com `lead` (frase de impacto), `metric`, `tags` (= skills desbloqueadas),
  `star` (lista de cartões S/A/R), `achievement` opcional e `dossier` opcional (TV TEM e Mike on Mars).
- `src/views.js`: `chapterView` monta órbita + botão "Aproximar do disco" + disco (oculto) + link
  "Atravessar: dossiê completo"; `dossierView` é a página além do horizonte (seções com texto, lista,
  fluxo antes/depois e anel do loop em CSS trig).
- `src/progress.js`: fases visitadas em `localStorage` (`jm.visited.v1`, com try/catch), contagem de
  skills e toasts.
- `src/main.js`: rota `#/<id>/dossie`; ↓/↑ abrem/fecham o disco; no dossiê a roda só rola o texto e
  Esc volta à órbita; layout do buraco `dossier` (câmera mais perto, deslocada).
- Ordem das fases: Origem, Órbita dupla, TV TEM, Semana da Tecnologia, Sinais (IC), Mike on Mars, Contato.

Problemas conhecidos / suposições:
- Elementos com parallax nunca ficam "estáveis" para o Playwright: nos testes, clique com `force: true`.
- Textos ainda são rascunho; revisão do João pendente.
- Dossiê usa parágrafos inteiros como peça da transição (não letra a letra) para não pesar no celular.


Suposições a validar com o João:
- Na fase TV TEM, a frase "serviços desacoplados, filas e jobs, deploy em servidores" veio do resumo
  geral do currículo, não necessariamente do estágio.
- Título da fase 4 ("Sinais de IA") e nomes de fases são criativos, não oficiais.
- Tags de tecnologia por fase foram inferidas.

## v1.2 (08/12/2026): selo oficial nas conquistas
- `achievement.badge` (em `src/content.js`) aponta para `src/assets/badges/<id>.{png,webp,svg,jpg}`,
  carregado por `import.meta.glob` em `src/views.js`. Sem o arquivo, volta a estrela (build não quebra).
- `achievement.verify` (opcional): link do Credly; quando preenchido, o cartão vira link com
  "Verificar credencial ↗".
- CSS `.a-medal`: disco claro de 64 px, brilho âmbar que "respira" (desligado em reduced-motion).
- Link de verificação e arte oficial (`src/assets/badges/aws-ccp.png`, 510 px, do Credly) no lugar.
- O toast de conquista continua com ✦.

## v1.3 (24/12/2026)
- Botão do disco: "Ver mais" / "Retornar à órbita". Link do dossiê: "Além do horizonte: Descrição completa".

## v1.4 (01/01/2027): lados alternados no desktop
- Etapas 1, 3, 5 e 7: texto à direita, buraco à esquerda. Etapas 2, 4 e 6: o inverso. O dossiê segue o lado da etapa.
- `textSide` e `layoutFor` em `src/main.js` (`body[data-side]`) e o bloco "lados alternados" no fim de `src/style.css`.
- Celular sem mudança.

## v1.5 (01/01/2027): player do pitch
- `video` em `src/content.js` faz `chapterView` montar o player (`pitchBlock`). `src/player.js` troca a capa pelo iframe do YouTube (nocookie) no clique e volta para a capa no fim.
- O som ambiente silencia enquanto o vídeo toca (`audio.duck`). Sair da etapa para o vídeo.
- O link do pitch sai da lista da etapa, mas continua no dossiê.

## v1.6 (01/01/2027): card do dossiê
- `.horizon` tem um entalhe redondo na borda esquerda, onde o buraco se encaixa, ondas fracas no fundo e borda do cobre ao violeta. Vale também para "Voltar à órbita", no fim do dossiê.
