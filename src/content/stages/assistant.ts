import type { Stage } from "../types";

export const assistant: Stage = {
  id: "assistant",
  number: 7,
  title: "De autocompletar a assistente",
  question: "O que mudam o fine-tuning, o RLHF, a IA constitucional e o treino de raciocínio?",
  why: "Saber prever o próximo token não basta para atender um pedido: é o treino que vem depois do [pré-treino](glossary:pre-training) que ensina o modelo a seguir instruções, a evitar respostas que fazem mal e a resolver problemas passo a passo. Antes, é preciso saber o que é o pré-treino, da etapa [O treino em escala](stage:training), e como um treino ajusta os [parâmetros](glossary:parameter), da etapa [Como a máquina aprende](stage:learning). Se você já trabalha com backend, é o que separa um modelo que só continua o texto do que atende à instrução que você manda pela API: se já fez fine-tuning, pule essa parte do capítulo em português e comece pelo artigo do InstructGPT.",
  lessons: [],
  items: [
    {
      title: "Processamento de Linguagem Natural, capítulo 3: Treinamento de Grandes Modelos de Linguagem na prática", author: "João Vitor Mariano Correia, João Renato Ribeiro Manesco, Danilo Samuel Jodas e outros", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-pratica/cap-modelos-pratica.html", checkedOn: "2026-12-23",
      id: "brasileiras-training-practice", type: "article", language: "pt", level: "intermediate", minutes: 50, access: "free", essential: true,
      why: "Em português: o fine-tuning, que continua o treino com exemplos escolhidos, e o RLHF, o ajuste pela preferência de pessoas. No caso prático, o acerto só vai de 21,60% para 25,06%, e os autores discutem isso abertamente. Comece por aqui.",
    },
    {
      title: "Training language models to follow instructions with human feedback", author: "Long Ouyang, Jeff Wu, Xu Jiang, Diogo Almeida e outros", url: "https://arxiv.org/abs/2203.02155", checkedOn: "2026-12-23",
      id: "instructgpt", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: true,
      why: "O artigo do InstructGPT, sobre o RLHF: pessoas escrevem respostas e depois ordenam as do modelo. Avaliadores preferiram um modelo de 1,3 bilhão de parâmetros treinado assim ao GPT-3, de 175 bilhões. Para esta etapa, basta o resumo.",
    },
    {
      title: "Constitutional AI: Harmlessness from AI Feedback", author: "Yuntao Bai, Saurav Kadavath, Jared Kaplan e outros", url: "https://arxiv.org/abs/2212.08073", checkedOn: "2026-12-23",
      id: "constitutional-ai", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: true,
      why: "A origem da IA constitucional: o modelo critica e reescreve as próprias respostas seguindo uma lista de princípios, e depois é uma IA, e não uma pessoa, que compara as respostas. Para esta etapa, basta o resumo.",
    },
    {
      title: "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning", author: "DeepSeek-AI, Daya Guo, Dejian Yang, Haowei Zhang e outros", url: "https://arxiv.org/abs/2501.12948", checkedOn: "2026-12-23",
      id: "deepseek-r1", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O treino de raciocínio, por quem o fez: defende que o raciocínio pode surgir só do aprendizado por reforço, sem exemplos humanos dos passos. Os ganhos aparecem onde dá para conferir a resposta, como em matemática e código. O resumo já basta.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
