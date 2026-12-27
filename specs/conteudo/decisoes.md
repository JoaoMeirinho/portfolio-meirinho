# Decisões: conteúdo

## Formato
- Narrativa em três camadas (órbita, disco, além do horizonte). Motivo: o site é tela cheia sem
  scroll; texto longo na fase quebraria o ritmo. Detalhe fica em mergulho opcional.
- STAR como padrão de escrita dos cartões. Motivo: pedido do João; é o formato que recrutador e
  tech lead já sabem ler.
- Projetos principais: no máximo 3 dossiês. Motivo: profundidade vale mais que quantidade para
  perfil júnior.

## Processo
- Fonte de verdade do texto: este repo (`specs/conteudo/` para rascunhos e
  `src/content.js` para o texto final). Revisão por PR, com comentários linha a linha.
- Coleta por entrevista assíncrona (`entrevista-star.md`), um projeto por vez, começando pelos
  que viram dossiê.

## Conteúdo (05/12/2026)
- **Mike on Mars** é o dossiê principal. Motivo: único repo liberado, resultado público (5º de 25),
  e o tema espacial conversa com o buraco negro.
- **IC** entra como pesquisa em andamento: mostrar pergunta, pipeline e método, sem números.
  Escrever o modelo de forma que aguente a troca ("modelo de linguagem para português, hoje o
  BERTimbau"), porque o João pode mudar o modelo.
- **TV TEM** entra sem código: cartão STAR com métricas liberadas e diagrama genérico da arquitetura.
- **Semana da Tecnologia** passa de "comissão organizadora" para também "instrutor do minicurso de Docker".
- BookApi e TemporAll ficam fora por enquanto (decisão do João). O 2º dossiê passa a ser a TV TEM,
  sem código, com diagrama antes/depois.
- **Certificação AWS** ganha destaque visual (selo/conquista desbloqueada).

## Guia de voz (provisório, validar com o João)
- 1ª pessoa, frases curtas, verbos concretos ("modelei", "automatizei", "reduzi").
- Técnico sem jargão vazio: nomear a tecnologia e a decisão, não adjetivos ("robusto",
  "escalável", "inovador" só com prova).
- A metáfora espacial fica nos títulos e transições; o corpo do texto é direto.
- Sem exagero: nada de "especialista" ou "sênior"; o tom é de alguém que constrói e aprende rápido.

## Descartado
- Lista de logos de tecnologias soltas. Substituída pela árvore de skills ligada às fases.

## Frase da home (24/12/2026, decidida em 27/12/2026)
- João pediu algo menos genérico, de preferência citação real. Em teste: S. Chandrasekhar, prólogo de *The Mathematical Theory of Black Holes* ("The black holes of nature are the most perfect macroscopic objects there are in the universe"), tradução nossa.
- Alternativa: Stephen Hawking, Royal Institution, 07/01/2016 ("black holes ain't as black as they are painted").
- Anterior: "Todo sistema tem um horizonte de eventos. Eu gosto de entender o que acontece depois dele."
- 27/12: João descartou as citações e pediu uma frase profissional, que diga quem ele é e o que faz. Em teste: "Construo sistemas web em Laravel, otimizo bancos de dados e pesquiso IA aplicada à linguagem."
- 27/12, decisão final do João: "Construo sistemas pensando em arquitetura, regras de negócio e resultados."

## Skills por etapa (27/12/2026, decisão do João)
- Órbita dupla: "Fundamentos" no lugar de "Estruturas de dados".
- Semana da Tecnologia: entra "Trabalho em equipe".
- Mike on Mars: saem "Godot 4" e "GDScript", entra "Resolução de problemas".
