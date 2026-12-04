// Dados iniciais do Quiz Vocacional CEUB.
// Cursos: catálogo oficial https://www.uniceub.br/cursos-graduacao e páginas de cada curso
// (grau, duração, turnos e campus conferidos em 30/11/2026). Descrições escritas pela equipe.
// Perguntas: autoria da equipe, baseadas no modelo RIASEC (Holland).

export type CodigoArea = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export const AREAS: { codigo: CodigoArea; nome: string; descricao: string }[] = [
  {
    codigo: 'R',
    nome: 'Realista',
    descricao:
      'Gosta de atividades práticas e concretas: construir, consertar, operar equipamentos e ver o resultado do trabalho com as próprias mãos.',
  },
  {
    codigo: 'I',
    nome: 'Investigativo',
    descricao:
      'Curioso e analítico: gosta de pesquisar, entender como as coisas funcionam, resolver problemas complexos e lidar com ciência e dados.',
  },
  {
    codigo: 'A',
    nome: 'Artístico',
    descricao:
      'Criativo e expressivo: gosta de criar, inventar, comunicar ideias e trabalhar com liberdade, estética e originalidade.',
  },
  {
    codigo: 'S',
    nome: 'Social',
    descricao:
      'Gosta de pessoas: ensinar, cuidar, orientar e ajudar os outros a crescer e a viver melhor.',
  },
  {
    codigo: 'E',
    nome: 'Empreendedor',
    descricao:
      'Gosta de liderar, convencer, negociar e tomar decisões; se motiva com desafios, metas e resultados.',
  },
  {
    codigo: 'C',
    nome: 'Convencional',
    descricao:
      'Organizado e cuidadoso: gosta de ordem, processos claros, números, planejamento e precisão.',
  },
];

const PAGINA = 'https://www.uniceub.br/pdp/graduacao';
const TURNOS_3 = 'Matutino, Vespertino e Noturno';
const CAMPUS_2 = 'Asa Norte e Taguatinga';

export type CursoSeed = {
  nome: string;
  slug: string;
  descricao: string;
  grau: string;
  duracaoSemestres: number;
  turnos: string;
  campus: string;
  modalidade: string;
  linkOficial: string;
  areas: Partial<Record<CodigoArea, 1 | 2 | 3>>;
};

export const CURSOS: CursoSeed[] = [
  {
    nome: 'Administração',
    slug: 'administracao',
    descricao:
      'Forma gestores para liderar equipes, planejar estratégias e tomar decisões em empresas, órgãos públicos ou no próprio negócio.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/adminsitracao-negocios-e-servicos/administracao`,
    areas: { E: 3, C: 2, S: 1 },
  },
  {
    nome: 'Análise e Desenvolvimento de Sistemas',
    slug: 'analise-e-desenvolvimento-de-sistemas',
    descricao:
      'Curso tecnólogo e rápido para quem quer programar, criar sistemas e aplicativos e entrar logo no mercado de tecnologia.',
    grau: 'Tecnólogo',
    duracaoSemestres: 5,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/ti/analise-e-desenvolvimento-de-sistemas-96`,
    areas: { I: 3, C: 2, R: 1 },
  },
  {
    nome: 'Arquitetura e Urbanismo',
    slug: 'arquitetura-e-urbanismo',
    descricao:
      'Une arte, técnica e cuidado com as pessoas para projetar casas, prédios, interiores e espaços urbanos.',
    grau: 'Bacharelado',
    duracaoSemestres: 10,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/arquitetura-e-design/arquitetura-e-urbanismo`,
    areas: { A: 3, R: 2, I: 1 },
  },
  {
    nome: 'Biomedicina',
    slug: 'biomedicina',
    descricao:
      'Para quem gosta de laboratório: análises clínicas, diagnóstico, pesquisa e biotecnologia a serviço da saúde.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/biomedicina`,
    areas: { I: 3, R: 2, S: 1 },
  },
  {
    nome: 'Ciência da Computação',
    slug: 'ciencia-da-computacao',
    descricao:
      'Base sólida em algoritmos, matemática e programação para criar software e tecnologias que resolvem problemas complexos.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/ti/ciencia-da-computacao`,
    areas: { I: 3, C: 2, R: 1 },
  },
  {
    nome: 'Ciência de Dados e Machine Learning',
    slug: 'ciencia-de-dados-e-machine-learning',
    descricao:
      'Transforma grandes volumes de dados em decisões, usando estatística, programação e aprendizado de máquina.',
    grau: 'Bacharelado',
    duracaoSemestres: 7,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/ti/ciencia-de-dados-e-machine-learning-245`,
    areas: { I: 3, C: 3, E: 1 },
  },
  {
    nome: 'Direito',
    slug: 'direito',
    descricao:
      'Prepara para defender direitos, argumentar, negociar e atuar na advocacia, em concursos públicos e no setor privado.',
    grau: 'Bacharelado',
    duracaoSemestres: 10,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: 'https://www.uniceub.br/pdp/Graduacao/Direito/direito',
    areas: { E: 3, S: 2, I: 1 },
  },
  {
    nome: 'Educação Física (Bacharelado)',
    slug: 'educacao-fisica',
    descricao:
      'Para quem quer promover saúde, desempenho e qualidade de vida por meio do exercício, do esporte e do treinamento.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/educacao-fisica-26`,
    areas: { S: 3, R: 2, E: 1 },
  },
  {
    nome: 'Enfermagem',
    slug: 'enfermagem',
    descricao:
      'Forma profissionais para cuidar de pacientes, coordenar equipes de saúde e atuar na prevenção e na assistência.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/enfermagem`,
    areas: { S: 3, I: 2, R: 1 },
  },
  {
    nome: 'Engenharia Civil',
    slug: 'engenharia-civil',
    descricao:
      'Planeja, calcula e constrói estradas, pontes, edifícios e obras de infraestrutura com segurança e eficiência.',
    grau: 'Bacharelado',
    duracaoSemestres: 10,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/engenharia/engenharia-civil`,
    areas: { R: 3, I: 2, C: 1 },
  },
  {
    nome: 'Engenharia de Computação (Automação e Robótica)',
    slug: 'engenharia-de-computacao',
    descricao:
      'Junta hardware e software para criar robôs, sistemas embarcados, automação industrial e dispositivos inteligentes.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: 'Asa Norte (todos os turnos) e Taguatinga (vespertino e noturno)',
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/engenharia/engenharia-da-computacao`,
    areas: { R: 3, I: 3, C: 1 },
  },
  {
    nome: 'Engenharia de Software',
    slug: 'engenharia-de-software',
    descricao:
      'Ensina a projetar, construir, testar e manter sistemas de software de qualidade, do requisito à entrega.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: 'Vespertino e Noturno',
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/engenharia/engenharia-de-software-384`,
    areas: { I: 3, R: 2, C: 1 },
  },
  {
    nome: 'Estética e Cosmética',
    slug: 'estetica-e-cosmetica',
    descricao:
      'Curso tecnólogo voltado a procedimentos estéticos, cosméticos e bem-estar, com foco no cuidado com as pessoas.',
    grau: 'Tecnólogo',
    duracaoSemestres: 5,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/estetica-e-cosmetica`,
    areas: { S: 3, A: 2, R: 1 },
  },
  {
    nome: 'Fisioterapia',
    slug: 'fisioterapia',
    descricao:
      'Previne e trata problemas de movimento, recuperando a função do corpo de atletas, idosos, crianças e pacientes.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/fisioterapia`,
    areas: { S: 3, R: 2, I: 2 },
  },
  {
    nome: 'Inteligência Artificial',
    slug: 'inteligencia-artificial',
    descricao:
      'Para quem quer criar sistemas que aprendem: modelos de IA, visão computacional, linguagem natural e automação.',
    grau: 'Bacharelado',
    duracaoSemestres: 7,
    turnos: 'Vespertino e Noturno',
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/ti/inteligencia-artificial-392`,
    areas: { I: 3, C: 2, R: 1 },
  },
  {
    nome: 'Jornalismo',
    slug: 'jornalismo',
    descricao:
      'Apurar, escrever e contar histórias com responsabilidade em TV, rádio, internet, podcasts e redes sociais.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/comunicacao/jornalismo`,
    areas: { A: 3, S: 2, I: 1 },
  },
  {
    nome: 'Marketing (Digital & Data Science)',
    slug: 'marketing',
    descricao:
      'Curso tecnólogo que une criatividade e dados para planejar campanhas, posicionar marcas e vender no digital.',
    grau: 'Tecnólogo',
    duracaoSemestres: 4,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/comunicacao/marketing-246`,
    areas: { E: 3, A: 2, C: 1 },
  },
  {
    nome: 'Medicina',
    slug: 'medicina',
    descricao:
      'Forma médicos para diagnosticar, tratar e prevenir doenças, com muita ciência e contato humano com pacientes.',
    grau: 'Bacharelado',
    duracaoSemestres: 12,
    turnos: 'Diurno (integral)',
    campus: 'Asa Norte',
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/medicina`,
    areas: { I: 3, S: 3, R: 1 },
  },
  {
    nome: 'Medicina Veterinária',
    slug: 'medicina-veterinaria',
    descricao:
      'Cuida da saúde dos animais, da produção de alimentos e da saúde pública, unindo clínica, cirurgia e pesquisa.',
    grau: 'Bacharelado',
    duracaoSemestres: 10,
    turnos: TURNOS_3,
    campus: 'Asa Norte',
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/medicina-veterinaria`,
    areas: { I: 3, R: 3, S: 1 },
  },
  {
    nome: 'Nutrição',
    slug: 'nutricao',
    descricao:
      'Estuda a relação entre alimentação e saúde para orientar pessoas, atletas, hospitais e a indústria de alimentos.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: 'Asa Norte (matutino) e Taguatinga (todos os turnos)',
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/nutricao`,
    areas: { S: 3, I: 2, C: 1 },
  },
  {
    nome: 'Psicologia',
    slug: 'psicologia',
    descricao:
      'Compreende o comportamento e a mente humana para promover saúde mental em clínicas, escolas, empresas e comunidades.',
    grau: 'Bacharelado',
    duracaoSemestres: 10,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/saude/psicologia`,
    areas: { S: 3, I: 3, A: 1 },
  },
  {
    nome: 'Publicidade e Propaganda',
    slug: 'publicidade-e-propaganda',
    descricao:
      'Cria campanhas, marcas e conteúdos que comunicam e convencem, unindo criatividade, estratégia e tecnologia.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/comunicacao/publicidade`,
    areas: { A: 3, E: 3, S: 1 },
  },
  {
    nome: 'Relações Internacionais',
    slug: 'relacoes-internacionais',
    descricao:
      'Analisa política, economia e cultura entre países para atuar em diplomacia, comércio exterior e organismos internacionais.',
    grau: 'Bacharelado',
    duracaoSemestres: 8,
    turnos: TURNOS_3,
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: 'https://www.uniceub.br/pdp/Graduacao/Ciencias-Sociais-Aplicadas/relacoes-internacionais',
    areas: { E: 3, S: 2, I: 2 },
  },
  {
    nome: 'Segurança Cibernética',
    slug: 'seguranca-cibernetica',
    descricao:
      'Curso tecnólogo para proteger sistemas, redes e dados contra ataques, com prática em defesa e investigação digital.',
    grau: 'Tecnólogo',
    duracaoSemestres: 5,
    turnos: 'Vespertino e Noturno',
    campus: CAMPUS_2,
    modalidade: 'Presencial',
    linkOficial: `${PAGINA}/ti/seguranca-cibernetica-383`,
    areas: { I: 3, C: 3, R: 1 },
  },
];

export type PerguntaSeed = { enunciado: string; alternativas: Record<CodigoArea, string> };

export const PERGUNTAS: PerguntaSeed[] = [
  {
    enunciado: 'Num sábado livre, o que você mais gostaria de fazer?',
    alternativas: {
      R: 'Montar, consertar ou construir alguma coisa',
      I: 'Assistir a um documentário e pesquisar mais sobre o assunto',
      A: 'Desenhar, compor, fotografar ou escrever',
      S: 'Ajudar um amigo ou participar de um trabalho voluntário',
      E: 'Organizar um evento ou vender algo que você mesmo fez',
      C: 'Colocar em ordem suas coisas, arquivos ou finanças',
    },
  },
  {
    enunciado: 'Em um trabalho em grupo, qual papel você costuma assumir?',
    alternativas: {
      R: 'Faço a parte prática: monto, construo e testo',
      I: 'Pesquiso as informações e confiro se está tudo certo',
      A: 'Cuido das ideias criativas e do visual da apresentação',
      S: 'Garanto que todo mundo se entenda e participe',
      E: 'Lidero, divido as tarefas e apresento para a turma',
      C: 'Organizo os prazos, os arquivos e a formatação final',
    },
  },
  {
    enunciado: 'Que tipo de problema você mais gosta de resolver?',
    alternativas: {
      R: 'Algo quebrado que precisa voltar a funcionar',
      I: 'Um enigma que ninguém conseguiu explicar ainda',
      A: 'Como deixar algo mais bonito, original ou marcante',
      S: 'Um conflito entre pessoas ou alguém que precisa de apoio',
      E: 'Como transformar uma ideia em um negócio de sucesso',
      C: 'Uma bagunça de informações que precisa ser organizada',
    },
  },
  {
    enunciado: 'Qual ambiente de trabalho combina mais com você?',
    alternativas: {
      R: 'Ao ar livre, em uma obra, oficina ou laboratório prático',
      I: 'Um centro de pesquisa ou de tecnologia',
      A: 'Um estúdio, uma agência ou um ateliê',
      S: 'Uma escola, um hospital, uma clínica ou uma ONG',
      E: 'Uma empresa dinâmica ou o meu próprio negócio',
      C: 'Um escritório organizado, com rotina e processos claros',
    },
  },
  {
    enunciado: 'Qual elogio deixaria você mais orgulhoso(a)?',
    alternativas: {
      R: '"Você é muito habilidoso(a) e prático(a)."',
      I: '"Você é muito curioso(a) e inteligente."',
      A: '"Você é muito criativo(a)."',
      S: '"Você faz diferença na vida das pessoas."',
      E: '"Você é um(a) líder nato(a)."',
      C: '"Você é extremamente organizado(a) e confiável."',
    },
  },
  {
    enunciado: 'Que tipo de conteúdo você mais consome na internet?',
    alternativas: {
      R: 'Reformas, mecânica, esportes ou "faça você mesmo"',
      I: 'Ciência, tecnologia e explicações de como as coisas funcionam',
      A: 'Arte, música, cinema, moda ou design',
      S: 'Histórias de vida, comportamento, saúde e bem-estar',
      E: 'Empreendedorismo, marketing, política e negociação',
      C: 'Finanças pessoais, produtividade e organização',
    },
  },
  {
    enunciado: 'Se pudesse escolher um projeto na escola, qual seria?',
    alternativas: {
      R: 'Construir um protótipo, uma maquete ou um robô',
      I: 'Fazer um experimento científico',
      A: 'Produzir um curta, uma peça ou uma exposição',
      S: 'Organizar uma campanha solidária',
      E: 'Criar uma miniempresa e vender o produto',
      C: 'Cuidar do orçamento e do cronograma do projeto',
    },
  },
  {
    enunciado: 'Como você prefere aprender algo novo?',
    alternativas: {
      R: 'Pondo a mão na massa',
      I: 'Lendo, pesquisando e entendendo a teoria',
      A: 'Experimentando do meu jeito, sem roteiro fixo',
      S: 'Conversando e trocando experiências com outras pessoas',
      E: 'Encarando o desafio de frente, mesmo correndo riscos',
      C: 'Seguindo um passo a passo bem explicado',
    },
  },
  {
    enunciado: 'O que mais motivaria você em uma profissão?',
    alternativas: {
      R: 'Ver o resultado concreto do meu trabalho',
      I: 'Descobrir coisas novas e resolver problemas difíceis',
      A: 'Ter liberdade para criar e me expressar',
      S: 'Cuidar das pessoas e melhorar a vida delas',
      E: 'Crescer, liderar e ter boas recompensas',
      C: 'Estabilidade, precisão e tudo funcionando bem',
    },
  },
  {
    enunciado: 'Qual destas tarefas você faria com mais prazer?',
    alternativas: {
      R: 'Instalar e configurar equipamentos',
      I: 'Analisar dados para descobrir a causa de um problema',
      A: 'Criar a identidade visual de uma marca',
      S: 'Orientar alguém que está passando por dificuldades',
      E: 'Negociar um acordo ou apresentar uma proposta',
      C: 'Revisar documentos para garantir que nada está errado',
    },
  },
  {
    enunciado: 'Em uma viagem com amigos, você é quem...',
    alternativas: {
      R: 'Cuida da parte prática: carro, bagagem, equipamentos',
      I: 'Pesquisa tudo sobre o destino antes de ir',
      A: 'Registra tudo com fotos e vídeos criativos',
      S: 'Cuida para que todo mundo esteja bem',
      E: 'Decide o roteiro e convence o grupo',
      C: 'Controla o orçamento e as reservas',
    },
  },
  {
    enunciado: 'Qual frase mais combina com você?',
    alternativas: {
      R: '"Prefiro fazer a ficar só falando."',
      I: '"Sempre quero saber o porquê das coisas."',
      A: '"Gosto de fazer as coisas do meu jeito."',
      S: '"Fico feliz quando ajudo alguém."',
      E: '"Gosto de desafios e de estar no comando."',
      C: '"Gosto de tudo no seu devido lugar."',
    },
  },
];
