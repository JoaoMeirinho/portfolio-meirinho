# Estado: conteúdo

Início: 05/12/2026. Plano aprovado? Respostas iniciais do João recebidas em 05/12/2026.

## O que já existe
- Texto provisório das fases em `src/content.js`, derivado só do currículo.
- Fontes lidas: currículo (dez/2026). LinkedIn não pôde ser lido automaticamente.

## Projetos confirmados e candidatos (atualizado 05/12/2026)

Confirmado pelo João: **Mike on Mars** é o único repo que entra por enquanto.

### Mike on Mars (confirmado, dossiê principal)
- Repo público: `Out-Of-Space-Exception/mike-on-mars` (Godot 4, jogo web para crianças de 7 a 12 anos).
- NASA Space Apps Challenge 2026, desafio *Junior Astronaut Mission Trainer*. **5º lugar entre 25 projetos**
  em Sorocaba (Demo Day 19/11/2026). Jogável no navegador, 4 idiomas, 36 cartas com fonte NASA,
  tempestades solares vindas da API DONKI da NASA.
- Papel do João (segundo os slides do repo): dupla de Dev com Filipe: build web no Godot, persistência
  de estado, integração com a API DONKI e deploy. Nos commits dele aparecem os efeitos sonoros e a música.
  Segundo o João (05/12): implementou principalmente novas funcionalidades (código), fez algumas artes
  e sugeriu mecânicas de gamificação. **A confirmar:** quais funcionalidades. Rascunho em
  `rascunhos/fase-mike-on-mars.md`.
- Encaixe narrativo perfeito com o tema espacial do site.

### Candidatos encontrados na varredura dos repos públicos (João decide)
| Repo | O que é | Potencial |
|---|---|---|
| BookApi | API REST Laravel 11: Sanctum, OAuth Google via Socialite, Google Books, rede social de leitura (posts com spoiler, comentários encadeados, seguidores), testes de feature, gamificação em andamento | Alto, mas **fica para depois** (decisão do João, 05/12) |
| TemporAll / Temporall_Hackathon | App de previsão climática de longo prazo: React + TS, FastAPI, API NASA POWER, Gemini. Hackathon de 04–05/10/2025 | **Fica para depois** (decisão do João, 05/12) |
| api-curso-docker | API Express + MySQL usada no minicurso de Docker | **Médio.** Artefato da fase Semana da Tecnologia |
| ScrapperDeputados | Raspagem de dados em C# com EF Core (nov/2024) | Missão secundária: precursor da coleta da IC |
| ReflexoterapiasBackEnd | .NET em camadas (Domain, Application, Infra), só cadastro de usuário | Baixo hoje. Ligaria ao TCC da clínica se for retomado |
| TCC | Sistema da clínica em PHP (2021) | Artefato da fase Origem (print ou vídeo, não dossiê) |
| xadrez-console | Xadrez em C# no console, 24 commits | Missão secundária |
| NumerosAleatoriosQuanticos | Um arquivo Q# | Easter egg |
| financiai, Portfolio, automatego e outros | Gerado no Lovable / placeholder / pequenos | Não recomendo |

### Outros materiais confirmados
- **Certificação AWS Certified Cloud Practitioner** (destacar; não está no currículo de dez/2026; data a confirmar).
- **Minicurso de Docker** ministrado na Semana da Tecnologia 2026 da Fatec Sorocaba.
- **TV TEM:** nenhum repo pode ser mostrado (todos internos). Métricas recebidas; rascunho em `rascunhos/fase-tv-tem.md`.
- **IC:** fase inicial, sem resultados. Proposta lida (05/12/2026): X/Twitter como fonte; políticas
  Pé-de-Meia, Novo Ensino Médio, ENEM, Sisu, ProUni e Fies; CRISP-DM; Playwright; rotulação com IA
  generativa; BERTimbau (João pode trocar o modelo); avaliação por acurácia e F1; entrega em gráficos
  temporais de polaridade. Orientadora: Profª Dra. Maria das Graças J. M. Tomazela.

## Fontes de métricas (preencher)
| Métrica | Valor | Fonte | Pode publicar? |
|---|---|---|---|
| Relatórios do sistema orçamentário legado (ASP.NET, 20+ anos) | ~15 min → 5–7 s | Relato do João, 05/12/2026 | sim, com o nome TV TEM |
| Portal de faturas e cobranças (Laravel) | ≥60% menos tempo que o processo manual (volume mensal: João consegue depois) | Relato do João, 05/12/2026 | sim, com o nome TV TEM |
| Mike on Mars | 5º de 25 no Space Apps Sorocaba 2026 | README do repo + notícia da Prefeitura | sim (público) |

## Suposições
- Projetos da TV TEM: confidenciais. Só métricas que o João liberar, sem nomes de sistemas internos até ele confirmar.
- Repos privados não foram lidos.

## v1.3 (24/12/2026)
- Aplicados os comentários do João na seção "Textos gerais" do documento de revisão; textos de cada etapa ainda sem revisão.
- "Fase" virou "etapa" em todo texto visível (código e specs antigos ainda dizem "fase").
- Frase da home é profissional, escolhida pelo João em 27/12 (`profile.tagline`); `profile.taglineBy` é opcional e está sem uso.
- 27/12: a etapa "Sinais" passou a se chamar "Iniciação Científica" (o id e a rota continuam `sinais`).
