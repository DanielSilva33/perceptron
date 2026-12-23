// Every word the site shows, in Brazilian Portuguese. A second language is a file of the type `Text` beside this one.
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** How much of a list shows: all of it, what a search or a filter found, or one page (`from` and `to`) of either. */
const counted = (one: string, many: string) => (shown: number, total: number, { from, to }: { from: number; to: number }) => {
  if (to - from < shown) return `${from + 1} a ${to} de ${plural(shown, one, many)}${shown === total ? "" : ` (${total} ao todo)`}`;
  return shown === total ? plural(total, one, many) : `${shown} de ${plural(total, one, many)}`;
};

const minutes = (n: number) => {
  if (n < 60) return `${n} min`;
  return n % 60 === 0 ? `${n / 60} h` : `${Math.floor(n / 60)} h ${n % 60} min`;
};

const itemType = { class: "Aula", video: "Vídeo", article: "Artigo", paper: "Paper" };
const language = { pt: "Português", en: "Inglês" };
const level = { beginner: "Iniciante", intermediate: "Intermediário", advanced: "Avançado" };

export const pt = {
  brand: "Perceptron",
  brandHome: "Perceptron, ir para a trilha",
  skipToContent: "Pular para o conteúdo",
  backToRoadmap: "Voltar para a trilha",
  newTab: "(abre em outra aba)",
  footer: {
    code: "© 2026 Daniel Silva. Código sob a licença MIT",
    content: "Textos sob CC BY 4.0",
    repository: "Repositório no GitHub",
  },
  menu: { open: "Menu", close: "Fechar" },
  nav: {
    primary: "Principal",
    roadmap: "Trilha",
    library: "Biblioteca",
    glossary: "Glossário",
    stages: "Etapas",
    noStages: "Nenhuma etapa ainda.",
  },
  roadmap: {
    lead: "Inteligência artificial por dentro, uma etapa de cada vez.",
    total: "Seu progresso",
    /** After the number of stages done. */
    stagesDone: (total: number) => `de ${total} etapas concluídas`,
    track: (done: number, total: number, steps: string | null) => `${done} de ${total} etapas concluídas${steps === null ? "" : `, ${steps}`}`,
    resume: { start: "Comece por aqui", resume: "Continue de onde parou", next: "Próximo passo" },
    /** In place of where he goes on, when nothing is left to do. */
    rest: {
      done: { title: "Você concluiu tudo o que há hoje", body: "Quando entrar conteúdo na trilha, o próximo passo aparece aqui." },
      preparing: { title: "Nada para fazer por enquanto", body: "A trilha está em preparação." },
    },
    empty: {
      title: "A trilha ainda está vazia",
      body: "As etapas entram aqui em ordem, do mapa geral até construir um GPT pequeno. Cada uma mostra o objetivo, o tamanho e o seu progresso.",
    },
  },
  stage: {
    preparing: "Em preparação",
    states: { not_started: "Não iniciada", in_progress: "Em andamento", done: "Concluída" },
    progress: "Progresso da etapa",
    /** The tag on what was added after he finished the stage. */
    isNew: "Novo",
    /** Of what the stage has today. */
    count: (done: number, total: number) => `${done} de ${plural(total, "passo concluído", "passos concluídos")}`,
    size: ({ lessons, minutes: m }: { lessons: number; minutes: number }) =>
      lessons === 0 ? minutes(m) : `${plural(lessons, "lição", "lições")} · ${minutes(m)}`,
    minutes,
    numbered: (n: number, title: string) => `${n}. ${title}`,
    lessonNumber: (n: number) => `Lição ${n}`,
    /** A thing to do, named out of its page. */
    step: {
      lesson: (title: string, n: number) => `Lição ${n}: ${title}`,
      item: (title: string) => `Conteúdo: ${title}`,
      exercise: (title: string) => `Exercício: ${title}`,
      question: (title: string) => `Pergunta: ${title}`,
    },
    why: "Por que importa",
    lessons: "Lições",
    items: "Conteúdo selecionado",
    essential: "Essencial",
    extra: "Extra, não conta para concluir a etapa",
    exercise: "Mão na massa",
    doneWhen: "Você terminou quando:",
    questions: "Confira o que aprendeu",
    showAnswer: "Ver a resposta",
    hideAnswer: "Esconder a resposta",
    standing: { known: "O que se sabe", simplified: "O que está simplificado", debated: "O que ainda se discute" },
    sources: "Fontes",
    noSources: "Esta lição ainda não tem fontes.",
    /** The list of the parts of the page. A mark goes after the title of a lesson, for who hears the page. */
    index: { title: "Nesta etapa", done: "(concluída)", toDo: "(não concluída)" },
    note: { title: "Suas notas", placeholder: "O que você quer lembrar desta etapa. Fica salvo neste navegador." },
    marks: { lesson: "Lição concluída", item: "Concluído", exercise: "Exercício concluído", question: "Pergunta concluída" },
    markOf: (mark: string, name: string) => `${mark}: ${name}`,
    next: (title: string) => `Próxima etapa: ${title}`,
    empty: {
      body: "As lições, o material selecionado, o exercício e as perguntas entram aqui.",
    },
    missing: {
      title: "Etapa não encontrada",
      heading: "Não existe etapa neste endereço",
      body: "O endereço pode ter mudado. A trilha mostra todas as etapas que existem.",
    },
  },
  item: {
    type: itemType,
    language,
    level,
    access: { free: "Gratuito", partly_free: "Gratuito em parte" },
    essential: "Essencial",
    extra: "Extra",
  },
  /** The pages of a long list. */
  pages: {
    name: "Páginas",
    previous: "Anterior",
    next: "Próxima",
    number: (n: number) => `Página ${n}`,
    /** In place of the numbers left out. */
    gap: "…",
    size: "Por página",
  },
  library: {
    lead: "Aulas, vídeos, artigos e papers de todas as etapas, em uma lista só.",
    empty: {
      title: "A biblioteca ainda está vazia",
      body: "Cada item das etapas aparece aqui, com filtro por etapa, tipo, idioma, nível e o que você já concluiu.",
    },
    filters: "Filtros",
    labels: { stage: "Etapa", type: "Tipo", language: "Idioma", level: "Nível", done: "Situação" },
    /** The option of each filter that filters nothing. */
    all: { stage: "Todas", type: "Todos", language: "Todos", level: "Todos", done: "Todas" },
    values: { type: itemType, language, level, done: { no: "A fazer", yes: "Concluído" } },
    count: counted("item", "itens"),
    clear: "Limpar os filtros",
    none: {
      title: "Nenhum item com estes filtros",
      one: "Tire um deles para voltar a ver itens:",
      many: "Tirar só um deles não basta. Limpe os filtros e escolha de novo, um de cada vez.",
      takeOff: (filter: string, value: string, count: number) => `Tirar ${filter}: ${value} (${plural(count, "item", "itens")})`,
    },
  },
  glossary: {
    lead: "Os termos de IA, uma frase para cada um.",
    empty: {
      title: "Nenhum termo ainda",
      body: "Os termos entram aqui junto com as lições, que apontam para eles.",
    },
    search: "Buscar um termo",
    example: "Ex.: token",
    count: counted("termo", "termos"),
    none: {
      title: (search: string) => `Nenhum termo com “${search}”`,
      body: "Tente só uma parte da palavra ou o nome em inglês, ou limpe a busca para ver todos.",
      clear: "Limpar a busca",
    },
  },
  notFound: {
    title: "Página não encontrada",
    heading: "Nenhuma página neste endereço",
  },
  progress: {
    /** What is wrong with the saving. */
    problems: {
      blocked: {
        title: "Seu progresso não está sendo salvo",
        body: "O navegador bloqueou o armazenamento deste site. Você pode continuar, mas o que marcar e anotar agora se perde ao fechar ou recarregar a página. Libere os dados do site nas configurações do navegador.",
      },
      full: {
        title: "Seu progresso não está sendo salvo",
        body: "O armazenamento do navegador está cheio. O que já estava salvo continua lá, mas as últimas mudanças se perdem ao fechar ou recarregar a página. Libere espaço nos dados do navegador, sem apagar os deste site.",
      },
      unreadable: {
        title: "O progresso salvo não pôde ser lido",
        body: "Os dados salvos neste navegador estão danificados. Eles não são apagados: uma cópia fica guardada no navegador quando algo novo é salvo. Se você tem um backup, pode importá-lo.",
      },
      outdated: {
        title: "Seu progresso não está sendo salvo",
        body: "Ele foi salvo por uma versão mais nova do site e não foi alterado. Recarregue a página para abrir a versão nova.",
      },
    },
    /** Why a backup file was not imported. */
    refused: {
      broken: "O arquivo não é um backup do Perceptron ou está danificado. Nada foi alterado.",
      newer: "O arquivo foi criado por uma versão mais nova do site. Atualize o site e tente de novo. Nada foi alterado.",
      blocked: "O navegador bloqueou o armazenamento deste site, então o backup não pode ser salvo. Nada foi alterado.",
      full: "O backup não cabe no armazenamento do navegador. Nada foi alterado.",
      outdated: "O progresso deste navegador foi salvo por uma versão mais nova do site. Recarregue a página e tente de novo. Nada foi alterado.",
    },
  },
  broken: {
    title: "Esta página quebrou",
    body: "Recarregar costuma resolver. O erro foi este:",
    reload: "Recarregar",
  },
};

export type Text = typeof pt;
