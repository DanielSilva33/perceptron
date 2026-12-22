// Every word the site shows, in Brazilian Portuguese. A second language is a file of the type `Text` beside this one.
export const pt = {
  brand: "Perceptron",
  brandHome: "Perceptron, ir para a trilha",
  skipToContent: "Pular para o conteúdo",
  backToRoadmap: "Voltar para a trilha",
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
    empty: {
      title: "A trilha ainda está vazia",
      body: "As etapas entram aqui em ordem, do mapa geral até construir um GPT pequeno. Cada uma mostra o objetivo, o tamanho e o seu progresso.",
    },
  },
  stage: {
    empty: {
      title: "Esta página ainda está em construção",
      body: "As lições, o material selecionado, o exercício e as perguntas entram aqui.",
    },
    missing: {
      title: "Etapa não encontrada",
      heading: "Não existe etapa neste endereço",
      body: "O endereço pode ter mudado. A trilha mostra todas as etapas que existem.",
    },
  },
  library: {
    lead: "Aulas, vídeos, artigos e papers de todas as etapas, em uma lista só.",
    empty: {
      title: "A biblioteca ainda está vazia",
      body: "Cada item das etapas aparece aqui, com filtro por etapa, tipo, idioma, nível e o que você já concluiu.",
    },
  },
  glossary: {
    lead: "Os termos de IA, uma frase para cada um.",
    empty: {
      title: "Nenhum termo ainda",
      body: "Os termos entram aqui junto com as lições, que apontam para eles.",
    },
  },
  notFound: {
    title: "Página não encontrada",
    heading: "Nenhuma página neste endereço",
  },
  broken: {
    title: "Esta página quebrou",
    body: "Recarregar costuma resolver. O erro foi este:",
    reload: "Recarregar",
  },
};

export type Text = typeof pt;
