import type { Stage } from "../types";

export const answering: Stage = {
  id: "answering",
  number: 8,
  title: "Como ele responde",
  question: "O que são a amostragem, a janela de contexto, o KV cache e a alucinação?",
  why: "O modelo não tira uma resposta pronta de um banco: a cada passo ele dá uma chance a cada [token](glossary:token) possível, um deles é escolhido, e ele só enxerga o texto que cabe na janela de contexto. Antes, é preciso saber o que é uma [distribuição de probabilidade](glossary:distribution), da etapa [A matemática necessária](stage:maths), e, para o KV cache, o que é a atenção, da etapa [Transformers](stage:transformers). Se você já trabalha com backend, são os parâmetros, os limites e o cache por trás da API de um modelo: se já ajustou temperatura e top-p, pule o texto sobre a escolha da palavra e comece pela janela de contexto.",
  lessons: [],
  items: [
    {
      title: "How to generate text: using different decoding methods for language generation with Transformers", author: "Patrick von Platen (Hugging Face)", url: "https://huggingface.co/blog/how-to-generate", checkedOn: "2026-12-23",
      id: "hugging-face-generate", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Compara os jeitos de escolher a próxima palavra, com uma conta que dá para refazer: pegar sempre a mais provável dá 0,5 × 0,4 = 0,2, e outro caminho chega a 0,4 × 0,9 = 0,36. Mostra também a [temperatura](glossary:temperature). O código, você pode pular.",
    },
    {
      title: "Janelas de contexto", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows", checkedOn: "2026-12-23",
      id: "claude-context-windows", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Em português, com desenhos: a janela é a memória de trabalho do modelo, que enche a cada turno da conversa. Avisa que mais contexto não é sempre melhor. Os detalhes da API podem esperar.",
    },
    {
      title: "Por que os modelos de linguagem alucinam?", author: "OpenAI", url: "https://openai.com/pt-BR/index/why-language-models-hallucinate/", checkedOn: "2026-12-23",
      id: "openai-hallucination", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Em português: defende que o modelo [alucina](glossary:hallucination) porque o treino e os testes premiam o chute mais do que o “não sei”. É a tese de uma empresa que faz modelos, não um consenso.",
    },
    {
      title: "KV Caching Explained: Optimizing Transformer Inference Efficiency", author: "Hafedh Hichri (not-lain)", url: "https://huggingface.co/blog/not-lain/kv-caching", checkedOn: "2026-12-23",
      id: "hugging-face-kv-cache", type: "article", language: "en", level: "intermediate", minutes: 10, access: "free", essential: false,
      why: "Guardar as chaves e os valores dos tokens já lidos evita refazer a conta a cada passo, em troca de memória. No teste do autor, com um modelo pequeno, 61 segundos viraram 11,7.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
