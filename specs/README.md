# specs/

Pasta de contexto vivo do projeto (estilo openspec, sem usar a ferramenta).
Serve para qualquer sessão futura (humana ou IA) entender **o que existe, por que, e o que falta**
antes de mexer no código.

## Convenção

Uma subpasta por funcionalidade. Cada uma tem:

| Arquivo | Para que serve |
|---|---|
| `proposta.md` | O que é e por que existe. Requisitos e critérios de aceite. |
| `tarefas.md` | Checklist (`- [x]` feito, `- [ ]` pendente). Atualize ao implementar. |
| `decisoes.md` | Decisões técnicas e de design, com o motivo. Registre também o que foi descartado. |
| `estado.md` | Estado atual: onde está o código, como funciona hoje, problemas conhecidos e suposições. |

Regra: **ao mudar uma funcionalidade, atualize `tarefas.md` e `estado.md` dela no mesmo commit.**
Nova funcionalidade = nova pasta com os quatro arquivos.

## Funcionalidades

| Pasta | Resumo | Status |
|---|---|---|
| [00-fundacao](00-fundacao/) | Vite, estrutura de pastas, tokens, fontes | protótipo v0.8 |
| [black-hole-hero](black-hole-hero/) | Buraco negro em WebGL com lente gravitacional e título lenteado | protótipo v0.8 |
| [interacao-movimento](interacao-movimento/) | Mouse (desktop) e giroscópio (celular) inclinam a câmera | protótipo v0.8 |
| [menu](menu/) | Tela inicial com título e menu lateral estilo jogo | protótipo v0.8 |
| [cosmic-transition](cosmic-transition/) | Página "esfarela", é sugada pelo buraco e se reconstrói | protótipo v0.8 |
| [paginas-conteudo](paginas-conteudo/) | Fases em camadas (órbita, disco STAR, dossiê), conquistas e contato | protótipo v0.9 (texto em revisão, v1.3) |
| [conteudo](conteudo/) | Frente editorial: textos, projetos, STAR, métricas, guia de voz | rascunhos v1 |
| [imersao](imersao/) | Som ambiente, poeira em profundidade, câmera viva, bloom | protótipo v0.8 |
| [texturas-blender](texturas-blender/) | Céu 360° e gás do disco pré-renderizados no Blender (Cycles) | protótipo v0.8 |
| [carregamento](carregamento/) | CSS crítico e tela de carregamento 2D em traços (JM, buraco negro, órbitas, galáxia) | protótipo v0.12 |
| [navegacao](navegacao/) | Roda/trackpad/swipe trocam de fase sem pular sem querer (conteúdo primeiro, limiar, indicador) | v1.2 |
| [deploy](deploy/) | GitHub Pages via Action + preview single-file | publicado (v1) |

## Referência de estilo

Landing "Embers Foundry" (só inspiração): tela cheia sem scroll, um tique de roda/swipe troca de estado,
texto entrando por máscara, palavra gigante atrás dos elementos, Archivo expandida + sans de corpo.
**Não recriar** a página nem usar os assets dela.
