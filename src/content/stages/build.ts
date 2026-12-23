import type { Stage } from "../types";

export const build: Stage = {
  id: "build",
  number: 13,
  title: "Construir",
  question: "Como fazer um GPT pequeno do zero, um RAG e um agente com avaliações?",
  why: "Construir uma versão pequena é um jeito direto de ver como as partes se encaixam e onde elas quebram: aqui são um GPT, para ver o modelo aprender, um RAG, para ele responder com base em um documento, e um agente com avaliações, para saber se ele funciona mesmo. Antes, o RAG pede um pouco de programação e a etapa [Memória e conhecimento](stage:memory); o agente, um pouco de programação e as etapas [Agentes e código](stage:agents) e [Confiança](stage:trust); e o GPT, Python com segurança, um pouco de matemática e a etapa [Transformers](stage:transformers). Se você já trabalha com backend, o RAG e o agente são programas comuns em volta da chamada a um modelo, e as avaliações fazem o papel dos testes de regressão: se já escreveu o ciclo de um agente, pule o tutorial e vá ao artigo sobre avaliações.",
  lessons: [],
  items: [
    {
      title: "Code a simple RAG from scratch", author: "Xuan-Son Nguyen", url: "https://huggingface.co/blog/ngxson/make-your-own-rag", checkedOn: "2026-12-23",
      id: "simple-rag", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "Um RAG pequeno e completo em um só programa em Python: cada linha de um arquivo com fatos sobre gatos vira um [vetor](glossary:vector), a [semelhança de cosseno](glossary:cosine-similarity) acha as mais próximas da pergunta, e um modelo pequeno responde com base nelas. Tudo roda no seu computador, com o programa ollama, sem chave de API. Comece por aqui.",
    },
    {
      title: "Let's build GPT: from scratch, in code, spelled out.", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", checkedOn: "2026-12-23",
      id: "karpathy-build-gpt", type: "video", language: "en", level: "intermediate", minutes: 116, access: "free", essential: true,
      why: "O GPT pequeno, escrito e treinado do zero em cerca de duas horas: parte de um modelo bem simples, o bigrama, que só olha o caractere anterior, e chega a um Transformer que aprende com textos de Shakespeare, um caractere por vez. Pede Python com segurança e um pouco de matemática. Veja em partes, escrevendo o código junto.",
    },
    {
      title: "Tutorial: Construa um agente que usa ferramentas", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/build-a-tool-using-agent", checkedOn: "2026-12-23",
      id: "claude-build-agent", type: "article", language: "pt", level: "intermediate", minutes: 30, access: "free", essential: true,
      why: "Em português, um agente de calendário em cinco passos, e cada passo é um programa que roda sozinho: uma ferramenta, o ciclo, várias ferramentas, os erros e, no fim, a biblioteca que faz o ciclo por você. Ler é grátis; para rodar, é preciso uma chave da API da empresa. Se você está começando a programar e não acompanha inglês, comece por ele.",
    },
    {
      title: "Demystifying evals for AI agents", author: "Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares e Jiri De Jonghe (Anthropic)", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", checkedOn: "2026-12-23",
      id: "agent-evals", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "Como avaliar o agente que você fez: comece com 20 a 50 tarefas tiradas de falhas reais e leia o que ele fez antes de confiar na nota. Mostra também que acertar uma vez é diferente de acertar sempre. Com números inventados, um agente que acerta metade das vezes, em duas tentativas independentes, acerta ao menos uma em 75% dos casos e as duas em só 25%.",
    },
    {
      title: "Lecture 6 - CS50's Introduction to Artificial Intelligence with Python", author: "Brian Yu e David J. Malan (Harvard)", url: "https://cs50.harvard.edu/ai/notes/6/", checkedOn: "2026-12-23",
      id: "cs50-language", type: "class", language: "en", level: "beginner", minutes: 30, access: "free", essential: false,
      why: "Para ler antes do GPT, se ainda faltam as palavras: notas escritas de uma aula de Harvard sobre linguagem, dos [tokens](glossary:token) à atenção e ao Transformer. O curso pede cerca de um ano de Python.",
    },
    {
      title: "microgpt", author: "Andrej Karpathy", url: "https://karpathy.github.io/2026/02/12/microgpt/", checkedOn: "2026-12-23",
      id: "karpathy-microgpt", type: "article", language: "en", level: "intermediate", minutes: 40, access: "free", essential: false,
      why: "O GPT inteiro em cerca de 200 linhas de Python, sem instalar nenhum pacote, para ler de cima a baixo e rodar: no computador do autor, leva cerca de um minuto. O modelo tem só 4.192 [parâmetros](glossary:parameter), e o fim o compara com os de verdade. Uma parte supõe que você conhece a [regra da cadeia](glossary:chain-rule).",
    },
    {
      title: "Embeddings+Sabia-4+RAG", author: "Maritaca AI", url: "https://docs.maritaca.ai/pt/embeddings+Sabia-4+RAG", checkedOn: "2026-12-23",
      id: "maritaca-rag", type: "article", language: "pt", level: "intermediate", minutes: 15, access: "free", essential: false,
      why: "Outro RAG, em português, da empresa brasileira que faz os modelos Sabiá: corta em trechos um PDF sobre o vestibular da Unicamp, guarda os [embeddings](glossary:embedding) em um índice e responde com base no que achou. Ler é grátis; para rodar, são precisas chaves de dois serviços. Confira as versões das bibliotecas, porque o código pode ter envelhecido.",
    },
    {
      title: "Bonus Unit 2: Observability and Evaluation of Agents", author: "Hugging Face", url: "https://huggingface.co/learn/agents-course/bonus-unit2/monitoring-and-evaluating-agents-notebook", checkedOn: "2026-12-23",
      id: "hf-agent-evaluation", type: "class", language: "en", level: "advanced", minutes: 40, access: "partly_free", essential: false,
      why: "O passo depois do artigo sobre avaliações, com código: registra cada passo de um agente, acompanha o custo e a demora, usa um modelo como juiz e compara versões com um conjunto de perguntas de matemática. Pede antes a unidade do mesmo curso sobre a biblioteca smolagents; para rodar, são precisas contas no Langfuse e no Hugging Face.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
