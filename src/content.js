// Conteúdo das fases (v0.9, rascunho para revisão do João).
// Fonte: specs/conteudo/rascunhos/. Estrutura em três camadas:
//   órbita  → kicker, title, lead (frase de impacto), metric, tags (skills desbloqueadas)
//   disco   → star: cartões STAR (abre com "aproximar")
//   além do horizonte → dossier (página própria em #/<id>/dossie)

export const profile = {
  name: 'João Meirinho',
  role: 'Desenvolvedor de software · backend e dados',
  tagline: 'Construo sistemas pensando em arquitetura, regras de negócio e resultados.',
  location: 'Sorocaba · SP',
};

export const chapters = [
  {
    id: 'origem',
    menu: 'Origem',
    kicker: 'Etapa 01 · 2019–2021',
    title: 'Origem',
    lead: 'O primeiro sistema que eu fiz tinha cliente de verdade: uma clínica.',
    metric: { value: 'Nota máxima', label: 'no projeto final do técnico' },
    star: [
      {
        s: 'No técnico em Informática para Internet da Etec Fernando Prestes, o projeto final era um sistema completo, do banco à interface.',
        a: 'Desenvolvi um sistema de agendamento de consultas para uma clínica de massagens terapêuticas, com PHP e banco de dados SQL.',
        r: 'O projeto foi avaliado com nota máxima, e foi ali que PHP e SQL deixaram de ser matéria e viraram ferramenta.',
      },
    ],
    tags: ['PHP', 'SQL', 'HTML/CSS'],
  },
  {
    id: 'orbita',
    menu: 'Órbita dupla',
    kicker: 'Etapa 02 · 2023–2027',
    title: 'Órbita dupla',
    lead: 'Duas graduações ao mesmo tempo: teoria de um lado, prática do outro.',
    metric: { value: '2', label: 'graduações em paralelo' },
    // badge: arquivo em src/assets/badges/ (sem ele, aparece a estrela); verify: link público do Credly (opcional)
    achievement: { title: 'AWS Certified Cloud Practitioner', note: 'Amazon Web Services', badge: 'aws-ccp', verify: 'https://www.credly.com/badges/47603356-77f5-4fed-a079-cdfeb061836a/public_url' },
    star: [
      {
        s: 'Em 2023 comecei Ciência da Computação na Uniamérica. Em 2025 somei Análise e Desenvolvimento de Sistemas na Fatec Sorocaba.',
        a: 'Na Ciência da Computação, fundamentos, algoritmos e arquitetura. Na ADS, engenharia aplicada a sistemas reais. No caminho, estudei cloud e tirei a certificação AWS Cloud Practitioner.',
        r: 'Ciência da Computação termina em dezembro de 2026; a ADS segue até 2027.',
      },
    ],
    tags: ['Algoritmos', 'Fundamentos', 'Engenharia de software', 'AWS'],
  },
  {
    id: 'tv-tem',
    menu: 'TV TEM',
    kicker: 'Etapa 03 · 2025–agora',
    title: 'TV TEM',
    lead: 'Relatórios que levavam 15 minutos agora abrem em segundos.',
    metric: { value: '15 min → 5–7 s', label: 'tempo de carga dos relatórios de um sistema com mais de 20 anos' },
    star: [
      {
        title: 'Um legado de 20 anos',
        s: 'O sistema de gestão orçamentária da TV TEM, em ASP.NET e em produção há mais de 20 anos, tinha relatórios que levavam cerca de 15 minutos para carregar, além de bugs críticos.',
        a: 'Reescrevi as queries e stored procedures dos relatórios mais pesados, usei linked servers para a comunicação entre bancos SQL Server e apliquei cache. Corrigi erros em relatórios muito usados, no permissionamento e na exibição de valores.',
        r: 'Os relatórios passaram a carregar em 5 a 7 segundos: mais de 99% mais rápido.',
      },
      {
        title: 'Portal de faturas e cobranças',
        s: 'O envio de faturas e cobranças era manual: reunir documentos, redigir e-mails e disparar um por um.',
        a: 'No portal interno em Laravel, construí a geração e o envio dos documentos de fatura e boa parte do módulo de cobrança: modelagem, regras de negócio, geração de documentos e envio.',
        r: 'O processo ficou pelo menos 60% mais rápido que o anterior.',
      },
    ],
    tags: ['Laravel', 'ASP.NET', 'SQL Server', 'Stored procedures', 'Docker'],
    dossier: {
      intro: 'Estágio em desenvolvimento na TV TEM. Os sistemas são internos, então aqui não há código: há o problema, o raciocínio e o resultado.',
      sections: [
        {
          h: 'O problema',
          p: [
            'A gestão orçamentária da empresa roda há mais de 20 anos em ASP.NET. É o tipo de sistema que ninguém quer desligar e ninguém quer mexer. Alguns dos relatórios mais usados levavam cerca de 15 minutos para abrir.',
          ],
        },
        {
          h: 'Antes e depois',
          flow: {
            before: ['Relatório', 'Consulta pesada', 'Vários bancos', '≈ 15 min'],
            after: ['Relatório', 'Query e procedure reescritas', 'Linked server + cache', '5–7 s'],
          },
        },
        {
          h: 'O que eu fiz',
          list: [
            'Reescrevi queries e stored procedures dos relatórios mais lentos.',
            'Usei linked servers para a comunicação entre bancos SQL Server.',
            'Apliquei cache nos relatórios.',
            'Corrigi bugs críticos: relatórios muito usados que falhavam, permissionamento e valores exibidos errado.',
          ],
        },
        {
          h: 'O portal de cobranças',
          p: [
            'Em paralelo, ajudei a construir um portal interno em Laravel para faturas e cobranças. Fiquei com a geração e o envio dos documentos de fatura e com boa parte do módulo de cobrança, da modelagem às regras de negócio. O processo, que antes exigia juntar documentos e escrever e-mails à mão, ficou pelo menos 60% mais rápido.',
          ],
        },
      ],
    },
  },
  {
    id: 'semana',
    menu: 'Semana da Tecnologia',
    kicker: 'Etapa 04 · 2025–2026',
    title: 'Semana da Tecnologia',
    lead: 'Do bastidor ao palco: organizei o evento e depois ensinei Docker nele.',
    metric: { value: '2 edições', label: 'organizador em 2025, instrutor em 2026' },
    star: [
      {
        s: 'A Semana da Tecnologia é o principal evento acadêmico da Fatec Sorocaba.',
        a: 'Em 2025, fiz parte da comissão organizadora: cronograma de palestras, contato com palestrantes e alunos e suporte aos participantes. Em 2026, voltei como instrutor de um minicurso de Docker.',
        r: 'Passei de quem organiza a quem ensina: o minicurso levou containers para alunos da própria faculdade.',
      },
    ],
    tags: ['Docker', 'Ensino', 'Comunidade', 'Trabalho em equipe'],
  },
  {
    id: 'sinais',
    menu: 'Iniciação Científica',
    kicker: 'Etapa 05 · 2026–agora',
    title: 'Iniciação Científica',
    lead: 'O que o Brasil está dizendo sobre ENEM, Sisu, ProUni e Pé-de-Meia? Estou construindo um sistema para responder.',
    metric: { value: 'Em andamento', label: 'Fatec Sorocaba' },
    star: [
      {
        s: 'As políticas de educação geram picos de conversa nas redes, mas o volume é grande e ruidoso demais para ler à mão.',
        a: 'Na Iniciação Científica, orientado pela Profª Dra. Maria das Graças Tomazela, estou montando um pipeline que coleta posts públicos com Playwright, usa IA generativa para acelerar a rotulação e ajusta um modelo de linguagem para português (hoje o BERTimbau) para classificar sentimentos.',
        r: 'O objetivo são gráficos temporais da percepção pública sobre as políticas de educação. A pesquisa está no começo.',
      },
    ],
    tags: ['Python', 'Playwright', 'CRISP-DM', 'NLP', 'IA generativa'],
  },
  {
    id: 'mike-on-mars',
    menu: 'Mike on Mars',
    kicker: 'Missão · NASA Space Apps 2026',
    title: 'Mike on Mars',
    lead: 'Um jogo para crianças cuidarem de uma base em Marte com dados reais da NASA, feito em um fim de semana.',
    metric: { value: '5º de 25', label: 'NASA Space Apps Challenge · Sorocaba' },
    star: [
      {
        s: 'No NASA Space Apps Challenge 2026, nosso time de seis pessoas tinha um fim de semana para criar um treinador de missão para crianças de 7 a 12 anos. Eu fazia parte da dupla de desenvolvimento.',
        a: 'Transformei em código as ideias de arte, som e jogo do time: construção na grade, estufa e plantas, exploração com tubo de amostra, tempestades solares com dados da NASA, base que cresce com o jogo fechado e álbum de cartas.',
        r: 'O jogo roda no navegador, no celular e no computador, em 4 idiomas, e ficou em 5º lugar entre 25 projetos no Demo Day de Sorocaba.',
      },
    ],
    video: { id: 'a0S8g7tr5jQ', title: 'Pitch do Mike on Mars', label: 'Pitch · 29 s', href: 'https://youtu.be/a0S8g7tr5jQ' },
    tags: ['NASA DONKI', 'Game design', 'Resolução de problemas'],
    links: [
      { label: 'Jogar', value: 'mike-on-mars', href: 'https://out-of-space-exception.github.io/mike-on-mars/' },
      { label: 'Pitch', value: 'vídeo de 29 s', href: 'https://youtu.be/a0S8g7tr5jQ' },
      { label: 'Código', value: 'GitHub', href: 'https://github.com/Out-Of-Space-Exception/mike-on-mars' },
    ],
    dossier: {
      intro: 'Time Out of Space Exception, NASA Space Apps Challenge 2026, desafio Junior Astronaut Mission Trainer.',
      sections: [
        {
          h: 'O desafio de produto',
          p: [
            'O difícil não foi técnico. Foi fazer um jogo que não parecesse coisa de bebê para quem tem 12 anos nem complicado demais para quem tem 7.',
            'As respostas viraram mecânica: só três barras (energia, oxigênio e escudo), nenhum game over (barra baixa só desacelera uma ação) e cartas com raridades nas cores que as crianças já conhecem de outros jogos.',
          ],
        },
        {
          h: 'O loop do jogo',
          loop: ['Construir', 'Plantar', 'Explorar', 'Evento', 'Carta'],
        },
        {
          h: 'O que eu implementei',
          list: [
            'Construção na grade: tocar no item, tocar no chão; mover, girar e melhorar.',
            'Estufa e plantas com tempo de crescimento proporcional ao real.',
            'Exploração com o tubo de amostra que revela uma carta.',
            'Tempestades solares a partir de dados da DONKI, a base de clima espacial da NASA.',
            'Base salva no aparelho que continua crescendo com o jogo fechado.',
            'Álbum com 36 cartas, cada uma com foto e fonte da NASA.',
            'Também fiz artes de menu e integrei os sons ao jogo.',
          ],
        },
        {
          h: 'O time',
          p: [
            'Seis pessoas em três duplas: conteúdo, design e desenvolvimento. O repositório foi organizado em passos para que quem nunca usou git conseguisse entregar arquivos.',
          ],
        },
      ],
    },
  },
  {
    id: 'contato',
    menu: 'Contato',
    kicker: 'Sinal · aberto',
    title: 'Contato',
    lead: 'Disponível para trabalho presencial, remoto ou híbrido, com foco em back-end.',
    links: [
      { label: 'E-mail', value: 'meirinhojoao2004@gmail.com', href: 'mailto:meirinhojoao2004@gmail.com' },
      { label: 'LinkedIn', value: 'in/joao-meirinho', href: 'https://linkedin.com/in/joao-meirinho' },
      { label: 'GitHub', value: 'JoaoMeirinho', href: 'https://github.com/JoaoMeirinho' },
    ],
    tags: [],
    skillTree: true,
  },
];
