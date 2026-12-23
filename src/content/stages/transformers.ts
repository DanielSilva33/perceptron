import type { Stage } from "../types";

export const transformers: Stage = {
  id: "transformers",
  number: 5,
  title: "Transformers",
  question: "O que é atenção, e o que há dentro de um GPT?",
  why: "Para entender uma frase, um GPT precisa saber quais palavras mudam o sentido de quais: a atenção é a conta que faz isso, e o Transformer é a rede montada em volta dela. Antes, é preciso saber o que são um [token](glossary:token) e um [embedding](glossary:embedding), da etapa [O texto vira números](stage:text-to-numbers), e o que é uma [camada](glossary:layer), da etapa [Redes neurais](stage:neural-networks). Se você já trabalha com backend, pense em uma busca por chave que devolve uma mistura de vários valores, e não um só registro: se já sabe o que são consulta, chave e valor na atenção, pule os dois textos essenciais e leia o artigo original, no conteúdo extra.",
  lessons: [],
  items: [
    {
      title: "Transformers, the tech behind LLMs", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Justin Sun", url: "https://www.3blue1brown.com/lessons/gpt", checkedOn: "2026-12-23",
      id: "3b1b-gpt", type: "article", language: "en", level: "beginner", minutes: 25, access: "free", essential: true,
      why: "O mapa antes dos detalhes: segue um texto por dentro de um GPT, dos tokens às probabilidades do próximo, com os tamanhos reais do GPT-3. Comece por aqui.",
    },
    {
      title: "Attention in transformers, step-by-step", author: "Grant Sanderson (3Blue1Brown)", url: "https://www.3blue1brown.com/lessons/attention", checkedOn: "2026-12-23",
      id: "3b1b-attention", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "A atenção passo a passo: como os adjetivos de uma frase mudam o substantivo, e o que são consulta, chave e valor. Depois dele, volte ao Transformer Explainer, da etapa [O mapa](stage:map), e abra os blocos que lá podiam esperar.",
    },
    {
      title: "Como os Transformers trabalham?", author: "Hugging Face", url: "https://huggingface.co/learn/llm-course/pt/chapter1/4", checkedOn: "2026-12-23",
      id: "hugging-face-transformers", type: "class", language: "pt", level: "beginner", minutes: 20, access: "free", essential: false,
      why: "Em português, um capítulo de um curso gratuito: uma história curta de 2017 ao GPT-3, as camadas de atenção e a diferença entre pré-treinar e ajustar um modelo. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "How Transformer LLMs Work", author: "Jay Alammar e Maarten Grootendorst", url: "https://www.deeplearning.ai/courses/how-transformer-llms-work", checkedOn: "2026-12-23",
      id: "deeplearning-transformers", type: "class", language: "en", level: "beginner", minutes: 104, access: "partly_free", essential: false,
      why: "Um curso com 13 aulas em vídeo, dos tokens e embeddings à atenção e aos blocos do Transformer; a parte do KV cache adianta a etapa [Como ele responde](stage:answering). Pede uma conta: a matrícula é grátis por tempo limitado, e a tarefa com nota é paga.",
    },
    {
      title: "Processamento de Linguagem Natural, capítulo 1: Modelos de linguagem", author: "Aline Paes, Daniela Vianna e Jessica Rodrigues", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-linguagem/cap-modelos-linguagem.html", checkedOn: "2026-12-23",
      id: "brasileiras-language-models", type: "article", language: "pt", level: "intermediate", minutes: 60, access: "free", essential: false,
      why: "Em português: dos modelos de probabilidade até a atenção, o BERT e o GPT. É longo: deixe para depois do capítulo da Hugging Face.",
    },
    {
      title: "Attention Is All You Need", author: "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit e outros", url: "https://arxiv.org/abs/1706.03762", checkedOn: "2026-12-23",
      id: "attention-is-all-you-need", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "O artigo de 2017 que propôs o Transformer, uma rede que troca a recorrência e a convolução pela atenção. O teste foi em tradução, não em chat: o resumo já mostra isso.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
