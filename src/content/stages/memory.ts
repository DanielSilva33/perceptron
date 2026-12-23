import type { Stage } from "../types";

export const memory: Stage = {
  id: "memory",
  number: 9,
  title: "Memória e conhecimento",
  question: "O que um modelo lembra, e o que o RAG e a busca vetorial acrescentam?",
  why: "O que um modelo aprendeu no treino está nos [pesos](glossary:weight), e eles não mudam enquanto você conversa com ele: para responder sobre os seus documentos, alguém precisa achar o trecho certo, por exemplo pelo sentido, com a busca vetorial, e colocá-lo no texto que o modelo lê, que é o RAG. Antes, é preciso saber o que são um [embedding](glossary:embedding) e a [semelhança de cosseno](glossary:cosine-similarity), da etapa [O texto vira números](stage:text-to-numbers), e a janela de contexto, da etapa [Como ele responde](stage:answering). Se você já trabalha com backend, é um índice de busca na frente do modelo: se já conhece a busca por palavras e a busca vetorial, vá direto às partes de busca híbrida e reordenação do capítulo sobre RAG.",
  lessons: [],
  items: [
    {
      title: "What is Retrieval-Augmented Generation (RAG)?", author: "IBM Technology", url: "https://www.youtube.com/watch?v=T-D1OfcDW1M", checkedOn: "2026-12-23",
      id: "ibm-rag", type: "video", language: "en", level: "beginner", minutes: 7, access: "free", essential: true,
      why: "Em sete minutos, a ideia do RAG: um modelo que consulta uma fonte antes de responder pode dar uma resposta mais atual e mostrar de onde ela veio. Comece por aqui.",
    },
    {
      title: "How might LLMs store facts", author: "Grant Sanderson (3Blue1Brown)", url: "https://www.3blue1brown.com/lessons/mlp", checkedOn: "2026-12-23",
      id: "3b1b-facts", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "Mostra, com contas pequenas, como uma camada poderia guardar o fato de que Michael Jordan joga basquete. O “might” do título avisa: é uma explicação possível, não uma certeza.",
    },
    {
      title: "Processamento de Linguagem Natural, capítulo 5: Geração Aumentada por Recuperação (RAG)", author: "André Carvalho, Livy Real e Altigran Soares da Silva", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-rag/cap-rag.html", checkedOn: "2026-12-23",
      id: "brasileiras-rag", type: "article", language: "pt", level: "intermediate", minutes: 60, access: "free", essential: true,
      why: "Em português, sobre o RAG e a busca vetorial: compara o RAG a uma prova com consulta e explica o corte em trechos, a busca por sentido e a busca por palavras. Compara também com o fine-tuning e com uma janela longa.",
    },
    {
      title: "Contextual Retrieval in AI Systems", author: "Daniel Ford (Anthropic)", url: "https://www.anthropic.com/engineering/contextual-retrieval", checkedOn: "2026-12-23",
      id: "contextual-retrieval", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Onde o RAG falha na prática: um trecho cortado perde o contexto. Nos testes da própria empresa, as buscas que falham caem de 5,7% para 1,9% com três melhorias somadas. Diz também quando a base é pequena e cabe inteira no pedido.",
    },
    {
      title: "O que é geração aumentada via recuperação (RAG)?", author: "Amazon Web Services", url: "https://aws.amazon.com/pt/what-is/retrieval-augmented-generation/", checkedOn: "2026-12-23",
      id: "aws-rag", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: false,
      why: "Em português, para quem está começando: o que o RAG resolve, como respostas inventadas ou desatualizadas, sem treinar o modelo de novo. Fala também do controle de acesso aos dados. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "Vector Databases: from Embeddings to Applications", author: "Sebastian Witalec", url: "https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/", checkedOn: "2026-12-23",
      id: "deeplearning-vector-databases", type: "class", language: "en", level: "intermediate", minutes: 65, access: "partly_free", essential: false,
      why: "Para quem programa, um curso com 8 aulas em vídeo sobre a busca vetorial: dos embeddings à busca aproximada e à busca híbrida. O professor trabalha em uma empresa que faz um banco vetorial. Pede uma conta: é grátis por tempo limitado, e o certificado é pago.",
    },
    {
      title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", author: "Patrick Lewis, Ethan Perez, Aleksandra Piktus, Fabio Petroni e outros", url: "https://arxiv.org/abs/2005.11401", checkedOn: "2026-12-23",
      id: "rag-paper", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "O artigo de 2020 sobre o RAG: junta a memória que está nos pesos com um índice da Wikipédia em que se pode buscar. O resumo já basta.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
