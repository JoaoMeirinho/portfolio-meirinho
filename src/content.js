// Conteúdo das fases. Texto PROVISÓRIO, baseado no currículo (dez/2026).
// Revisar com o João antes de publicar.

export const profile = {
  name: 'João Meirinho',
  role: 'Desenvolvedor de software · backend',
  tagline: 'Todo sistema tem um horizonte de eventos. Eu gosto de entender o que acontece depois dele.',
  location: 'Sorocaba · SP',
};

export const chapters = [
  {
    id: 'origem',
    menu: 'Origem',
    kicker: 'Fase 01 · 2019–2021',
    title: 'Origem',
    lead: 'Informática para Internet na Etec Fernando Prestes. Onde a primeira linha de PHP virou gravidade.',
    body: [
      'No projeto final, desenvolvi um sistema de agendamento de consultas para uma clínica de massagens terapêuticas, avaliado com nota máxima.',
      'Foi ali que banco de dados SQL e PHP deixaram de ser matéria e passaram a ser ferramenta.',
    ],
    tags: ['PHP', 'SQL', 'HTML/CSS', 'JavaScript'],
  },
  {
    id: 'orbita',
    menu: 'Órbita dupla',
    kicker: 'Fase 02 · 2023–2027',
    title: 'Órbita dupla',
    lead: 'Duas graduações ao mesmo tempo, como um sistema binário: teoria de um lado, prática do outro.',
    body: [
      'Ciência da Computação na Faculdade Uniamérica (2023–2026): fundamentos, algoritmos e arquitetura.',
      'Análise e Desenvolvimento de Sistemas na Fatec Sorocaba (2025–2027): engenharia aplicada a sistemas reais.',
    ],
    tags: ['Algoritmos', 'Estruturas de dados', 'Engenharia de software'],
  },
  {
    id: 'missao',
    menu: 'Primeira missão',
    kicker: 'Fase 03 · 2025–agora',
    title: 'TV TEM',
    lead: 'Estágio em desenvolvimento: backend de verdade, em produção.',
    body: [
      'Desenvolvimento de sistemas com PHP e Laravel, modelagem de bancos MySQL e Postgres e aplicações conteinerizadas com Docker.',
      'Serviços desacoplados integrados a APIs externas, processamento assíncrono com filas e jobs, e deploy em servidores.',
    ],
    tags: ['Laravel', 'MySQL', 'Postgres', 'Docker', 'Filas & jobs'],
  },
  {
    id: 'pesquisa',
    menu: 'Pesquisa',
    kicker: 'Fase 04 · 2026–agora',
    title: 'Sinais de IA',
    lead: 'Iniciação Científica na Fatec Sorocaba: IA para mapear a percepção cidadã sobre as políticas nacionais de educação.',
    body: [
      'Coleta automatizada de dados em larga escala com Playwright, fluxo analítico guiado pelo CRISP-DM e rotulação semiautomática com IA generativa.',
      'Fine-tuning do BERTimbau para classificação e análise de sentimentos em português.',
    ],
    tags: ['Python', 'Playwright', 'CRISP-DM', 'BERTimbau', 'NLP'],
  },
  {
    id: 'semana',
    menu: 'Semana da Tecnologia',
    kicker: 'Evento · out/2025',
    title: 'Semana da Tecnologia',
    lead: 'Comissão organizadora da Semana da Tecnologia da Fatec Sorocaba.',
    body: [
      'Cronograma de palestras, contato com palestrantes e discentes e suporte aos participantes durante todo o evento.',
    ],
    tags: ['Organização', 'Comunicação', 'Comunidade'],
  },
  {
    id: 'contato',
    menu: 'Contato',
    kicker: 'Sinal · aberto',
    title: 'Contato',
    lead: 'Disponível para trabalho presencial, remoto ou híbrido, com interesse em back-end.',
    body: [],
    links: [
      { label: 'E-mail', value: 'meirinhojoao2004@gmail.com', href: 'mailto:meirinhojoao2004@gmail.com' },
      { label: 'LinkedIn', value: 'in/joao-meirinho', href: 'https://linkedin.com/in/joao-meirinho' },
      { label: 'GitHub', value: 'JoaoMeirinho', href: 'https://github.com/JoaoMeirinho' },
    ],
    tags: [],
  },
];
