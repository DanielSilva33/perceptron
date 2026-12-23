import type { Stage } from "../types";

export const agents: Stage = {
  id: "agents",
  number: 11,
  title: "Agentes e código",
  question: "Como funcionam o uso de ferramentas, o MCP, os loops de agente e os agentes de código?",
  why: "Sozinho, um modelo só escreve texto; um agente é um modelo que também pede para usar ferramentas, como ler um arquivo ou rodar um teste, vê o resultado e escolhe o próximo passo, em um ciclo que se repete até a tarefa acabar. Antes, é preciso saber o que é a janela de contexto, da etapa [Como ele responde](stage:answering), porque cada passo do ciclo ocupa espaço nela, e como fazer um bom pedido, da etapa [Usar bem no dia a dia](stage:everyday). Se você já trabalha com backend, é o seu programa que recebe o pedido do modelo, executa a chamada e devolve o resultado: se já escreveu esse ciclo, pule o texto sobre uso de ferramentas e comece pelo artigo sobre como construir agentes.",
  lessons: [],
  items: [
    {
      title: "Uso de ferramentas com Claude", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/overview", checkedOn: "2026-12-23",
      id: "claude-tool-use", type: "article", language: "pt", level: "beginner", minutes: 15, access: "free", essential: true,
      why: "Em português, a ideia que sustenta a etapa: o modelo só pede a chamada; quem executa é o seu programa, que devolve o resultado. O exemplo consulta a previsão do tempo. Se você ainda não programa, siga o ciclo e pule o código. Comece por aqui.",
    },
    {
      title: "Building effective AI agents", author: "Erik S. e Barry Zhang (Anthropic)", url: "https://www.anthropic.com/engineering/building-effective-agents", checkedOn: "2026-12-23",
      id: "building-effective-agents", type: "article", language: "en", level: "intermediate", minutes: 15, access: "free", essential: true,
      why: "O vocabulário da etapa: em um fluxo de trabalho, o código decide o caminho; em um agente, é o modelo que escolhe os passos. Mostra cinco padrões e aconselha a começar pelo mais simples. É de dezembro de 2024, e a própria página avisa que muitas das ferramentas de que fala mudaram.",
    },
    {
      title: "Agentic Coding", author: "The Missing Semester of Your CS Education (MIT)", url: "https://missing.csail.mit.edu/2026/agentic-coding/", checkedOn: "2026-12-23",
      id: "mit-agentic-coding", type: "class", language: "en", level: "intermediate", minutes: 30, access: "free", essential: true,
      why: "Notas de uma aula de 2026 sobre agentes de código: um modelo com ferramentas, que recebe o histórico de novo a cada passo. Mostra usos, como escrever os testes primeiro, e avisa sobre os erros e a confiança demais. Tem seis exercícios, fora do tempo de leitura.",
    },
    {
      title: "What is the Model Context Protocol (MCP)?", author: "Model Context Protocol", url: "https://modelcontextprotocol.io/docs/getting-started/intro", checkedOn: "2026-12-23",
      id: "mcp-intro", type: "article", language: "en", level: "beginner", minutes: 5, access: "free", essential: false,
      why: "O que é o MCP, na página oficial: um padrão aberto para ligar aplicações de IA a dados e ferramentas. Compara com uma porta USB-C, um encaixe só para muitos aparelhos, e tem um desenho.",
    },
    {
      title: "ReAct: Synergizing Reasoning and Acting in Language Models", author: "Shunyu Yao, Jeffrey Zhao, Dian Yu e outros", url: "https://arxiv.org/abs/2210.03629", checkedOn: "2026-12-23",
      id: "react-paper", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "O ciclo de pensar, agir e observar, por quem o testou: o modelo alterna o raciocínio com ações, como consultar a Wikipédia, e usa o que volta. Em perguntas e checagem de fatos, inventou menos do que só raciocinando. O resumo já basta.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
