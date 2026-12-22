import type { Term } from "./types";

export const glossary: readonly Term[] = [
  { id: "ai", term: "Inteligência artificial (IA)", definition: "Área que faz programas executarem tarefas que costumamos associar à inteligência, com ou sem aprendizado." },
  { id: "machine-learning", term: "Aprendizado de máquina", definition: "Parte da IA em que o programa ajusta o próprio comportamento a partir de exemplos, em vez de seguir só regras escritas à mão." },
  { id: "deep-learning", term: "Deep learning", definition: "[Aprendizado de máquina](glossary:machine-learning) feito com redes neurais de muitas camadas." },
  { id: "llm", term: "LLM (modelo de linguagem grande)", definition: "Rede neural grande, treinada com muito texto, em geral para prever o próximo [token](glossary:token)." },
  { id: "parameter", term: "Parâmetro", definition: "Número dentro do modelo que o treino ajusta e que, junto com os outros, define o comportamento dele." },
  { id: "token", term: "Token", definition: "Pedaço de texto, como uma palavra ou parte dela, que o modelo lê e escreve como uma unidade." },
];
