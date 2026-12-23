import type { Stage } from "../types";

export const training: Stage = {
  id: "training",
  number: 6,
  title: "O treino em escala",
  question: "De onde vêm os dados, a computação e as habilidades de um modelo grande?",
  why: "O que um modelo grande sabe fazer vem do treino: muito texto, muita computação e muitos [parâmetros](glossary:parameter); as leis de escala medem quanto o erro cai quando cada um deles cresce. Antes, é preciso saber o que são a [perda](glossary:loss) e o treino, da etapa [Como a máquina aprende](stage:learning), e ter uma ideia do que há em um GPT, da etapa [Transformers](stage:transformers). Se você já trabalha com backend, vai reconhecer um pipeline de dados e um orçamento de máquinas para dividir: se já limpou grandes bases e tirou as duplicatas, passe depressa por essa parte do capítulo sobre dados e vá ao artigo do Chinchilla.",
  lessons: [],
  items: [
    {
      title: "Processamento de Linguagem Natural, capítulo 2: O papel dos dados no pré-treinamento de Grandes Modelos de Linguagem", author: "Miguel de Mello Carpi, Felipe Ribas Serras, Mariana Lourenço Sturzeneker e outros", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-dados/cap-modelos-dados.html", checkedOn: "2026-12-23",
      id: "brasileiras-training-data", type: "article", language: "pt", level: "beginner", minutes: 50, access: "free", essential: true,
      why: "Em português: por que o texto da internet precisa de limpeza antes do [pré-treino](glossary:pre-training), com repetições, viés, direitos autorais e dados pessoais. Estuda um exemplo brasileiro, o corpus Carolina, com cerca de 1,3 bilhão de tokens.",
    },
    {
      title: "Training Compute-Optimal Large Language Models", author: "Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch e outros", url: "https://arxiv.org/abs/2203.15556", checkedOn: "2026-12-23",
      id: "chinchilla", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: true,
      why: "O artigo do Chinchilla corrige a ideia de que maior é sempre melhor: ao dobrar o modelo, dobre também o texto. Com a mesma computação, um modelo de 70 bilhões de parâmetros venceu um de 280 bilhões. Para esta etapa, basta o resumo.",
    },
    {
      title: "Deep Dive into LLMs like ChatGPT", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", checkedOn: "2026-12-23",
      id: "karpathy-deep-dive-training", type: "video", language: "en", level: "intermediate", minutes: 211, access: "free", essential: false,
      why: "O mesmo vídeo longo da etapa [O mapa](stage:map), para ver em partes: aqui interessam os dados, os tokens e o modelo base. As partes sobre ajuste e reforço servem à etapa [De autocompletar a assistente](stage:assistant).",
    },
    {
      title: "Language Models are Few-Shot Learners", author: "Tom B. Brown, Benjamin Mann, Nick Ryder e outros", url: "https://arxiv.org/abs/2005.14165", checkedOn: "2026-12-22",
      id: "gpt-3", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo do GPT-3, para a parte das habilidades: um modelo de 175 bilhões de parâmetros recebe a tarefa só por texto, sem nenhum ajuste nos parâmetros. O resumo já basta.",
    },
    {
      title: "Scaling Laws for Neural Language Models", author: "Jared Kaplan, Sam McCandlish, Tom Henighan e outros", url: "https://arxiv.org/abs/2001.08361", checkedOn: "2026-12-23",
      id: "scaling-laws", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo das leis de escala: o erro cai de forma regular quando crescem o modelo, os dados e a computação. Recomenda modelos muito grandes com relativamente poucos dados; compare com o Chinchilla, que chega a outra conclusão.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
