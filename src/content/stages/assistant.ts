import type { Stage } from "../types";

export const assistant: Stage = {
  id: "assistant",
  number: 7,
  title: "De autocompletar a assistente",
  question: "O que mudam o fine-tuning, o RLHF, a IA constitucional e o treino de raciocínio?",
  why: "Saber prever o próximo token não basta para atender um pedido: é o treino que vem depois do [pré-treino](glossary:pre-training) que ensina o modelo a seguir instruções, a evitar respostas que fazem mal e a resolver problemas passo a passo. Antes, é preciso saber o que é o pré-treino, da etapa [O treino em escala](stage:training), e como um treino ajusta os [parâmetros](glossary:parameter), da etapa [Como a máquina aprende](stage:learning). Se você já trabalha com backend, é o que separa um modelo que só continua o texto do que atende à instrução que você manda pela API: se já fez fine-tuning, pule essa parte do capítulo em português e vá ao artigo do InstructGPT, no conteúdo extra.",
  lessons: [],
  items: [
    {
      title: "[1hr Talk] Intro to Large Language Models", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=zjkBMFhNj_g", checkedOn: "2026-12-23",
      id: "karpathy-intro-llms", type: "video", language: "en", level: "beginner", minutes: 60, access: "free", essential: true,
      why: "Uma palestra de 2023 para um público geral, a entrada mais leve da etapa. A passagem de modelo que completa texto a assistente começa perto do minuto 14, e o RLHF vem perto do 21. Comece por aqui.",
    },
    {
      title: "Processamento de Linguagem Natural, capítulo 3: Treinamento de Grandes Modelos de Linguagem na prática", author: "João Vitor Mariano Correia, João Renato Ribeiro Manesco, Danilo Samuel Jodas e outros", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-pratica/cap-modelos-pratica.html", checkedOn: "2026-12-23",
      id: "brasileiras-training-practice", type: "article", language: "pt", level: "intermediate", minutes: 50, access: "free", essential: true,
      why: "Em português: o fine-tuning, que continua o treino com exemplos escolhidos, e o RLHF, o ajuste pela preferência de pessoas. No caso prático, o acerto só vai de 21,60% para 25,06%, e os autores discutem isso abertamente.",
    },
    {
      title: "Claude's constitution", author: "Anthropic", url: "https://www.anthropic.com/news/claudes-constitution", checkedOn: "2026-12-23",
      id: "claudes-constitution", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "A IA constitucional explicada pela empresa que a criou, em palavras mais simples que as do artigo científico: o modelo critica e reescreve as próprias respostas seguindo princípios escritos, e depois aprende com a avaliação de uma IA. É a versão de 2023; a própria página avisa que há uma mais nova.",
    },
    {
      title: "O que é aprendizado de reforço com feedback humano (RLHF)?", author: "Dave Bergmann (IBM)", url: "https://www.ibm.com/br-pt/think/topics/rlhf", checkedOn: "2026-12-23",
      id: "ibm-rlhf", type: "article", language: "pt", level: "intermediate", minutes: 20, access: "free", essential: false,
      why: "Em português, só sobre o RLHF, em quatro passos: do modelo pré-treinado ao ajuste pela preferência de pessoas. Mostra também os limites: o custo, o julgamento subjetivo e o viés de grupos pequenos. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "Training language models to follow instructions with human feedback", author: "Long Ouyang, Jeff Wu, Xu Jiang, Diogo Almeida e outros", url: "https://arxiv.org/abs/2203.02155", checkedOn: "2026-12-23",
      id: "instructgpt", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo do InstructGPT, sobre o RLHF: pessoas escrevem respostas e depois ordenam as do modelo. Avaliadores preferiram um modelo de 1,3 bilhão de parâmetros treinado assim ao GPT-3, de 175 bilhões. O resumo já basta.",
    },
    {
      title: "Constitutional AI: Harmlessness from AI Feedback", author: "Yuntao Bai, Saurav Kadavath, Jared Kaplan e outros", url: "https://arxiv.org/abs/2212.08073", checkedOn: "2026-12-23",
      id: "constitutional-ai", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo original da IA constitucional, para depois do texto da Anthropic: a orientação das pessoas entra por uma lista de princípios, e é uma IA, e não uma pessoa, que compara as respostas. O resumo já basta.",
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
