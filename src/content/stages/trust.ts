import type { Stage } from "../types";

export const trust: Stage = {
  id: "trust",
  number: 12,
  title: "Confiança",
  question: "Como avaliar um modelo, protegê-lo e olhar dentro dele?",
  why: "Um modelo pode errar com toda a segurança, pode obedecer a uma ordem escondida em um texto que leu e pode explicar a própria resposta de um jeito que não bate com o que fez: para confiar nele, é preciso testar, proteger e tentar olhar por dentro. Antes, é preciso saber o que é uma [alucinação](glossary:hallucination), da etapa [Como ele responde](stage:answering), e como um modelo usa ferramentas, da etapa [Agentes e código](stage:agents). Se você já trabalha com backend, a avaliação lembra uma suíte de testes, e a injeção de prompt lembra a injeção de SQL, em que um dado é lido como ordem: se já escreve testes com critérios claros e casos de borda, passe depressa pelo guia de avaliação e vá ao artigo de Simon Willison sobre agentes.",
  lessons: [],
  items: [
    {
      title: "Defina critérios de sucesso e crie avaliações", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/develop-tests", checkedOn: "2026-12-23",
      id: "claude-develop-tests", type: "article", language: "pt", level: "beginner", minutes: 15, access: "free", essential: true,
      why: "Em português: antes de testar, decida o que é uma resposta boa, com critérios que dá para medir, incluindo tempo e custo. Depois, monte testes parecidos com o uso real. Os exemplos em Python são curtos, e você pode pular. Comece por aqui.",
    },
    {
      title: "The lethal trifecta for AI agents: private data, untrusted content, and external communication", author: "Simon Willison", url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/", checkedOn: "2026-12-23",
      id: "lethal-trifecta", type: "article", language: "en", level: "beginner", minutes: 6, access: "free", essential: true,
      why: "Uma ideia em três partes: um agente que vê dados privados, lê textos de estranhos e consegue enviar algo para fora pode ser enganado e vazar esses dados. Traz casos reais e explica por que misturar ferramentas por MCP aumenta o risco.",
    },
    {
      title: "Tracing the thoughts of a large language model", author: "Anthropic (equipe de Interpretability)", url: "https://www.anthropic.com/research/tracing-thoughts-language-model", checkedOn: "2026-12-23",
      id: "tracing-thoughts-trust", type: "article", language: "en", level: "intermediate", minutes: 15, access: "free", essential: true,
      why: "O mesmo artigo do conteúdo extra da etapa [O mapa](stage:map), agora pela interpretabilidade, que é tentar ver o que acontece dentro do modelo: ele faz uma soma por dois caminhos ao mesmo tempo, e a explicação que dá nem sempre é o que fez. Diz os limites: o método só enxerga uma parte da conta.",
    },
    {
      title: "The Dark Matter of AI [Mechanistic Interpretability]", author: "Welch Labs", url: "https://www.youtube.com/watch?v=UGO_Ehywuxc", checkedOn: "2026-12-23",
      id: "welch-dark-matter", type: "video", language: "en", level: "intermediate", minutes: 24, access: "free", essential: false,
      why: "A interpretabilidade em um vídeo de cerca de 24 minutos: começa com um chat que diz ter esquecido uma frase que ainda está no contexto, e apresenta os autoencoders esparsos, uma técnica para achar dentro do modelo características que uma pessoa consegue ler. Fica melhor depois da etapa [Transformers](stage:transformers).",
    },
    {
      title: "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection", author: "Kai Greshake, Sahar Abdelnabi, Shailesh Mishra e outros", url: "https://arxiv.org/abs/2302.12173", checkedOn: "2026-12-23",
      id: "indirect-prompt-injection", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "A pesquisa sobre a injeção de prompt indireta: o atacante não fala com o modelo, só esconde a ordem em um conteúdo que ele vai ler depois. Os autores mostram ataques ao Bing Chat e ao preenchimento automático de código. O resumo já basta.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
