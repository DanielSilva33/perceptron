import type { Stage } from "../types";

export const map: Stage = {
  id: "map",
  number: 0,
  title: "O mapa",
  question: "O que são IA, aprendizado de máquina, deep learning e um LLM, e o que acontece entre a minha mensagem e a resposta?",
  why: "Para um backend, um modelo parece mais um serviço: entra texto, sai texto. Sem um mapa do que há atrás dessa API, é difícil saber o que esperar dela, por que ela erra e onde procurar o problema. Esta etapa dá nome às partes; as próximas abrem uma de cada vez.",
  lessons: [
    {
      id: "four-names",
      title: "Quatro nomes, um dentro do outro",
      minutes: 4,
      body: [
        { kind: "text", text: "IA, aprendizado de máquina, deep learning e LLM aparecem como sinônimos, mas não são. São conjuntos, um dentro do outro: cada nome é um jeito mais específico de fazer o anterior." },
        {
          kind: "table",
          head: ["Nome", "O que é", "Exemplo"],
          rows: [
            ["[IA](glossary:ai)", "Um programa que faz uma tarefa que associamos à inteligência", "Um motor de regras, escritas à mão, que barra compras suspeitas"],
            ["[Aprendizado de máquina](glossary:machine-learning)", "IA que tira a regra de exemplos", "Um classificador treinado com compras já marcadas como fraude ou não"],
            ["[Deep learning](glossary:deep-learning)", "Aprendizado de máquina com redes neurais de muitas camadas", "Um modelo que lê a foto de um documento"],
            ["[LLM](glossary:llm)", "Deep learning treinado com muito texto para prever o próximo [token](glossary:token)", "O modelo por trás de um chat"],
          ],
        },
        { kind: "text", text: "O salto maior está entre a primeira linha e a segunda. Em um sistema comum, você escreve a regra e o programa a aplica. No aprendizado de máquina, você dá exemplos e uma medida de erro, e o treino procura os números que fazem o erro cair. Esses números são os [parâmetros](glossary:parameter)." },
        {
          kind: "diagram",
          caption: "De onde vem o comportamento de um modelo",
          steps: [
            { title: "Exemplos", text: "Entradas e, muitas vezes, a resposta esperada para cada uma." },
            { title: "Treino", text: "Mede o erro e ajusta os números, muitas vezes seguidas." },
            { title: "Parâmetros", text: "O resultado do treino: um arquivo de números." },
            { title: "Uso", text: "Uma entrada nova passa pelos números, e sai uma resposta." },
          ],
        },
        { kind: "text", text: "Isso muda como se conserta um erro. Não há uma linha com a regra errada para corrigir: o comportamento está espalhado pelos parâmetros. O que se muda são os dados, o treino, o texto que entra ou o sistema em volta do modelo." },
        { kind: "text", text: "Como o treino encontra esses números é o assunto da etapa [Como a máquina aprende](stage:learning). O que é uma camada fica para [Redes neurais](stage:neural-networks)." },
      ],
      standing: {
        known: "Que esses conjuntos ficam um dentro do outro é o uso comum dos termos na área.",
        simplified: "A última linha da tabela descreve o LLM mais comum. Há modelos de linguagem treinados com outros objetivos, e muitos também recebem imagem ou áudio. Também não há um número exato de camadas a partir do qual uma rede é profunda.",
        debated: "Não há uma definição única de inteligência, e pesquisadores discordam sobre quanto um modelo que prevê texto compreende do que escreve.",
      },
      sources: [],
    },
  ],
  items: [],
  exercise: null,
  questions: [],
  complete: false,
};
