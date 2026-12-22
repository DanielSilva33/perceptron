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
