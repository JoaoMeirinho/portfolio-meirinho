# Conteúdo do portfólio (frente editorial)

Frente paralela à renderização. Cuida do **que** o site diz: textos, projetos, stacks, métricas
e a forma de apresentar tudo dentro da narrativa do buraco negro. A pasta
[paginas-conteudo](../paginas-conteudo/) cuida do layout das fases; esta pasta cuida do conteúdo
que entra nelas.

## Objetivo

Cada fase precisa responder, em menos de 30 segundos de leitura, à pergunta de quem recruta:
**"o que essa pessoa resolveu, com o quê, e qual foi o resultado?"**. O visual imersivo prende a
atenção; o conteúdo é o que faz alguém mandar mensagem.

## Público (em ordem de prioridade)

1. Tech leads e devs que avaliam vagas de backend (júnior / estágio avançado). Leem stack,
   decisões técnicas e evidência (código, diagrama, número).
2. Recrutadores não técnicos. Leem a frase de impacto, a métrica e o contato.
3. Banca/colegas acadêmicos (IC). Leem método e resultado da pesquisa.

## Estrutura narrativa: três camadas de profundidade

A metáfora do buraco negro vira a regra de profundidade do conteúdo. Quanto mais perto do
horizonte, mais detalhe.

| Camada | Metáfora | O que mostra | Tamanho |
|---|---|---|---|
| **Órbita** | a fase vista de longe | kicker, título, frase de impacto (1 linha), 1 métrica destaque, tags | ~25 palavras |
| **Disco de acreção** | a fase de perto | cartão STAR curto (S/T, A, R), stack, link de evidência | ~80–120 palavras |
| **Além do horizonte** | mergulho opcional | dossiê do projeto: problema, arquitetura (diagrama), decisões e trade-offs, o que eu faria diferente, código | página própria |

Toda fase tem órbita e disco. Só os 2–3 projetos principais ganham "além do horizonte".

## Mecânica semi-gameficada aplicada ao conteúdo

- **Fases** = capítulos da trajetória (já existem no site).
- **Skills desbloqueadas**: cada fase termina com as habilidades "adquiridas" ali. Na tela de
  contato, a árvore de skills aparece completa (resumo das stacks sem virar lista de logos).
- **Artefato da fase**: um item colecionável por fase (ex.: "o primeiro banco de dados",
  "o modelo treinado") que linka para a evidência real (repo, print, diagrama, artigo).
- **Missões secundárias**: projetos menores (hackathon, cursos, experimentos como Q#) num
  painel lateral, sem competir com as fases principais.

## Modelo de cartão STAR (padrão de escrita)

- **Situação/Tarefa** (1 frase): contexto + o problema que era meu.
- **Ação** (1–2 frases): o que eu fiz, com verbos na 1ª pessoa e as decisões técnicas.
- **Resultado** (1 frase): número sempre que existir; se não existir, consequência concreta
  (quem usou, o que deixou de dar errado, o que foi aprovado).

Regra de métrica: preferir número real e verificável a número bonito. Quando o dado é
confidencial (TV TEM), usar ordem de grandeza ou percentual aprovado pela empresa.

## Critérios de aceite

- [ ] Toda fase tem órbita + cartão STAR revisados e aprovados pelo João.
- [ ] Pelo menos 2 dossiês "além do horizonte" com diagrama e link de código.
- [ ] Cada métrica publicada tem fonte registrada em `estado.md` (de onde veio o número).
- [ ] Nada confidencial da TV TEM publicado sem aprovação.
- [ ] Guia de voz aplicado em todos os textos (ver `decisoes.md`).
- [ ] `src/content.js` reflete o texto final.

## Como trabalhamos juntos

1. **Inventário** (eu): cruzo currículo, GitHub e LinkedIn e proponho quais projetos viram fase,
   dossiê ou missão secundária. Você só marca sim/não/talvez.
2. **Entrevista STAR** (você): um projeto por vez com o roteiro de
   [entrevista-star.md](entrevista-star.md). Responder por áudio transcrito costuma render mais
   detalhe que escrever.
3. **Rascunho** (eu): escrevo órbita + cartão STAR + (se for o caso) dossiê, e leio o código do
   repo para tirar decisões técnicas e números que você não lembrou.
4. **Revisão** (você): por PR no GitHub, comentando direto na linha. Corrijo e aprendo o seu tom;
   o guia de voz em `decisoes.md` evolui com cada rodada.
5. **Publicação** (eu): passo o texto final para `src/content.js`.

## O que você pode me dar para render mais

| Integração / material | Ganho |
|---|---|
| Repos dos projetos adicionados ao projeto (Configurações do projeto → repositórios), inclusive os privados que puderem aparecer | Leio o código, histórico de commits e testes para tirar stack real, decisões e métricas |
| Export do LinkedIn em PDF | Projetos, certificações e posts que não estão no currículo |
| Relatório/artigo da IC (PDF ou Google Drive) | Números do dataset, métricas do modelo (acurácia, F1), método |
| Prints, vídeos curtos e diagramas antigos | Artefatos das fases e material visual |
| Feedbacks recebidos (avaliações, e-mails, nota do TCC, certificado do hackathon) | Prova social e resultados concretos |
| O que pode ou não ser publicado da TV TEM | Evita retrabalho e risco de expor algo confidencial |
