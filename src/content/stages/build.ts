import type { Stage } from "../types";

export const build: Stage = {
  id: "build",
  number: 13,
  title: "Construir",
  question: "Como fazer um GPT pequeno do zero, um RAG e um agente com avaliações?",
  why: "Construir uma versão pequena é um jeito direto de ver como as partes se encaixam e onde elas quebram. São três projetos: um GPT pequeno, para ver o modelo aprender; um RAG, para ele responder com base em um documento; e um agente com avaliações, para saber se ele funciona mesmo. Antes, é preciso programar um pouco em Python e ter passado pelas etapas [Transformers](stage:transformers), para o GPT, [Memória e conhecimento](stage:memory), para o RAG, e [Agentes e código](stage:agents) e [Confiança](stage:trust), para o agente. Um projeto não depende do outro: se você está começando a programar, leia primeiro o tutorial do agente, em português e em passos curtos. Se você já trabalha com backend, o RAG e o agente são programas comuns em volta de uma chamada de API, e as avaliações fazem o papel dos testes de regressão: se já escreveu o ciclo de um agente, pule o tutorial e vá ao artigo sobre avaliações.",
  lessons: [],
  items: [
    {
      title: "Let's build GPT: from scratch, in code, spelled out.", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", checkedOn: "2026-12-23",
      id: "karpathy-build-gpt", type: "video", language: "en", level: "intermediate", minutes: 116, access: "free", essential: true,
      why: "O GPT pequeno, escrito e treinado do zero em cerca de duas horas: parte de um modelo bem simples, o bigrama, que só olha o caractere anterior, e chega a um Transformer que aprende com textos de Shakespeare, um caractere por vez. Pede Python com segurança e um pouco de matemática. Veja em partes, escrevendo o código junto.",
    },
    {
      title: "Tutorial: Construa um agente que usa ferramentas", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/build-a-tool-using-agent", checkedOn: "2026-12-23",
      id: "claude-build-agent", type: "article", language: "pt", level: "intermediate", minutes: 30, access: "free", essential: true,
      why: "Em português, um agente de calendário em cinco passos, e cada passo é um programa que roda sozinho: uma ferramenta, o ciclo, várias ferramentas, os erros e, no fim, a biblioteca que faz o ciclo por você. Ler é grátis; para rodar, é preciso uma chave da API da empresa.",
    },
    {
      title: "Demystifying evals for AI agents", author: "Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares e Jiri De Jonghe (Anthropic)", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", checkedOn: "2026-12-23",
      id: "agent-evals", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "Como avaliar o agente que você fez: comece com 20 a 50 tarefas tiradas de falhas reais e leia o que ele fez antes de confiar na nota. Mostra também que acertar uma vez é diferente de acertar sempre. Com números inventados, um agente que acerta metade das vezes, em duas tentativas independentes, acerta ao menos uma em 75% dos casos e as duas em só 25%.",
    },
    {
      title: "Embeddings+Sabia-4+RAG", author: "Maritaca AI", url: "https://docs.maritaca.ai/pt/embeddings+Sabia-4+RAG", checkedOn: "2026-12-23",
      id: "maritaca-rag", type: "article", language: "pt", level: "intermediate", minutes: 15, access: "free", essential: false,
      why: "O projeto do RAG, em português, da empresa brasileira que faz os modelos Sabiá: corta em trechos um PDF sobre o vestibular da Unicamp, guarda os [embeddings](glossary:embedding) em um índice e responde com base no que achou. Ler é grátis; para rodar, são precisas chaves de dois serviços. Confira as versões das bibliotecas, porque o código pode ter envelhecido.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
