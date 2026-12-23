import type { Stage } from "../types";

export const everyday: Stage = {
  id: "everyday",
  number: 10,
  title: "Usar bem no dia a dia",
  question: "Como pedir, que contexto dar, qual modelo escolher, e como medir qualidade, custo e tempo?",
  why: "O mesmo modelo pode ajudar muito ou pouco conforme o que você pede e o que dá para ele ler: usar bem é pedir com clareza, dar o contexto certo, escolher o modelo e conferir se a qualidade, o custo e o tempo valem a pena. Antes, é preciso saber o que é um [token](glossary:token), da etapa [O texto vira números](stage:text-to-numbers), e o que é a janela de contexto, da etapa [Como ele responde](stage:answering). Se você já trabalha com backend, trate o modelo como um serviço externo, com custo por uso, tempo de resposta e uma qualidade que precisa ser medida: se já usa um chat de IA todo dia, pule o vídeo e comece pelo artigo sobre contexto.",
  lessons: [],
  items: [
    {
      title: "How I use LLMs", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=EWvNQjAaOHw", checkedOn: "2026-12-23",
      id: "karpathy-daily-use", type: "video", language: "en", level: "beginner", minutes: 131, access: "free", essential: true,
      why: "O mesmo vídeo da etapa [Como ele responde](stage:answering), agora inteiro, com pouco mais de duas horas, para ver em partes: um passeio pelo uso no dia a dia, para um público geral, da escolha do modelo aos arquivos, à voz e às imagens. É de fevereiro de 2025: os menus e os preços podem ter mudado. Comece por aqui.",
    },
    {
      title: "Melhores práticas de prompting", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices", checkedOn: "2026-12-23",
      id: "claude-prompting", type: "article", language: "pt", level: "beginner", minutes: 30, access: "free", essential: true,
      why: "Em português, sobre como pedir: ser claro, dar exemplos e separar as partes do pedido. É uma referência longa, feita para os modelos de uma empresa: leia primeiro as técnicas gerais e deixe as notas de cada modelo para quando precisar. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "Choosing the right model", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/models/choosing-a-model", checkedOn: "2026-12-23",
      id: "claude-choosing-model", type: "article", language: "en", level: "beginner", minutes: 5, access: "free", essential: true,
      why: "Dois jeitos de escolher: começar por um modelo rápido e barato e subir só quando ele não der conta, ou começar por um forte e depois cortar o custo. Só cita os modelos da própria empresa, mas a ideia vale para outros. O passo mais importante, diz a página, é testar com casos seus; como montar esse teste está na etapa [Confiança](stage:trust).",
    },
    {
      title: "Effective context engineering for AI agents", author: "Prithvi Rajasekaran, Ethan Dixon, Carly Ryan e Jeremy Hadfield (Anthropic)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", checkedOn: "2026-12-23",
      id: "context-engineering", type: "article", language: "en", level: "intermediate", minutes: 15, access: "free", essential: true,
      why: "Que contexto dar, e por que mais nem sempre é melhor: quanto mais cheia a janela, pior o modelo lembra o que está nela, então procure o menor texto que ainda resolve. A parte sobre tarefas longas prepara a etapa [Agentes e código](stage:agents).",
    },
    {
      title: "Optimizing for cost and intelligence", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence", checkedOn: "2026-12-23",
      id: "claude-cost", type: "article", language: "en", level: "advanced", minutes: 30, access: "free", essential: false,
      why: "Para quem usa um modelo pela API: compare o custo por tarefa pronta, não por token. Com números inventados, se cada tentativa custa R$ 1 e só uma em quatro dá certo, a tarefa pronta sai por R$ 4; um modelo de R$ 2 que acerta sempre sai mais barato. As medições são da própria empresa, que as trata só como uma indicação.",
    },
  ],
  exercise: null,
  questions: [],
  complete: false,
};
