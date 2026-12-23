import type { OutsideLink, Stage } from "../types";

const TERMS: OutsideLink = { title: "Brief Definitions of Key Terms in AI", author: "Stanford HAI", url: "https://hai.stanford.edu/policy/brief-definitions-of-key-terms-in-ai", checkedOn: "2026-12-22" };
const GOOGLE: OutsideLink = { title: "LLMs: What's a large language model?", author: "Google (Machine Learning Crash Course)", url: "https://developers.google.com/machine-learning/crash-course/llm/transformers", checkedOn: "2026-12-22" };
const BRIEFLY: OutsideLink = { title: "Large Language Models explained briefly", author: "3Blue1Brown", url: "https://www.youtube.com/watch?v=LPZh9BOjkQs", checkedOn: "2026-12-22" };
const USP: OutsideLink = { title: "Os desafios do ChatGPT ao ensino e à pesquisa", author: "Mauro Bellesa (IEA-USP)", url: "https://www.iea.usp.br/noticias/os-desafios-do-chatgpt-para-a-universidade", checkedOn: "2026-12-22" };
const UNIVESP: OutsideLink = { title: "Inteligência Artificial - Introdução à Inteligência Artificial - Visão Geral da área", author: "UNIVESP", url: "https://www.youtube.com/watch?v=Bcw5YZA-Avw", checkedOn: "2026-12-23" };
const EXPLAINER: OutsideLink = { title: "Transformer Explainer: LLM Transformer Model Visually Explained", author: "Aeree Cho, Grace C. Kim, Alexander Karpekov e outros (Georgia Tech)", url: "https://poloclub.github.io/transformer-explainer/", checkedOn: "2026-12-22" };
const TRACING: OutsideLink = { title: "Tracing the thoughts of a large language model", author: "Anthropic (equipe de Interpretability)", url: "https://www.anthropic.com/research/tracing-thoughts-language-model", checkedOn: "2026-12-22" };
const DEBATE: OutsideLink = { title: "The Debate Over Understanding in AI's Large Language Models", author: "Melanie Mitchell e David C. Krakauer", url: "https://arxiv.org/abs/2210.13966", checkedOn: "2026-12-22" };
const GPT3: OutsideLink = { title: "Language Models are Few-Shot Learners", author: "Tom B. Brown, Benjamin Mann, Nick Ryder e outros", url: "https://arxiv.org/abs/2005.14165", checkedOn: "2026-12-22" };

export const map: Stage = {
  id: "map",
  number: 0,
  title: "O mapa",
  question: "O que são IA, aprendizado de máquina, deep learning e um LLM, e o que acontece entre a minha mensagem e a resposta?",
  why: "Um chat com IA pode parecer uma pessoa ou um buscador, e não é nenhum dos dois: saber o que ele faz por dentro ajuda a entender por que acerta tanto e por que erra com tanta segurança. Esta etapa dá nome às partes e segue uma mensagem até a resposta; não é preciso saber nada antes. Se você já trabalha com backend, é o que há atrás de uma API que recebe texto e devolve texto: se já conhece os quatro nomes, comece pela [segunda lição](lesson:text-in-pieces).",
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
            ["[Deep learning](glossary:deep-learning)", "Aprendizado de máquina com [redes neurais](glossary:neural-network) de muitas camadas", "Um modelo que lê a foto de um documento"],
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
      sources: [TERMS, GOOGLE, DEBATE],
    },
    {
      id: "text-in-pieces",
      title: "O modelo lê pedaços, não palavras",
      minutes: 3,
      body: [
        { kind: "text", text: "Você digita uma frase. Antes de chegar ao modelo, ela é cortada em pedaços chamados [tokens](glossary:token). Um token pode ser uma palavra inteira, uma parte de palavra ou um único caractere." },
        {
          kind: "table",
          head: ["Texto", "Como poderia ser cortado", "Tokens"],
          rows: [
            ["o gato", "o · gato", "2"],
            ["recomeçar", "re · começar", "2"],
            ["oi!", "oi · !", "2"],
          ],
        },
        { kind: "text", text: "Os cortes da tabela são inventados para mostrar a ideia. Cada modelo tem a sua lista fixa de pedaços possíveis, o [vocabulário](glossary:vocabulary), e o mesmo texto pode ser cortado de outro jeito em outro modelo. O do GPT-2 small, um modelo pequeno e aberto, tem 50.257 tokens." },
        {
          kind: "diagram",
          caption: "O que acontece com a sua mensagem na entrada",
          steps: [
            { title: "Mensagem", text: "O texto como você escreveu." },
            { title: "Tokens", text: "O texto cortado em pedaços do vocabulário." },
            { title: "Números", text: "Cada pedaço vira uma lista de números." },
            { title: "Modelo", text: "Só faz contas com essas listas. Ele nunca vê as letras." },
          ],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o corte é um passo separado do modelo, como um parser antes da regra de negócio. O vocabulário funciona como uma tabela fixa que liga cada pedaço a um número inteiro." },
        { kind: "text", text: "Como se escolhem os pedaços, e o que eles têm a ver com o preço, fica para a etapa [O texto vira números](stage:text-to-numbers)." },
      ],
      standing: {
        known: "Os LLMs de hoje, em geral, leem e escrevem em tokens, e um token pode ser menor do que uma palavra.",
        simplified: "“Nunca vê as letras” quer dizer que as contas usam só as listas de números. Quando um token é um caractere só, o pedaço e a letra coincidem.",
        debated: "Qual é a melhor forma de cortar o texto. É uma escolha de quem constrói o modelo, e não há um corte certo para todos.",
      },
      sources: [GOOGLE, EXPLAINER],
    },
    {
      id: "one-token-at-a-time",
      title: "A resposta sai um token de cada vez",
      minutes: 4,
      body: [
        { kind: "text", text: "O modelo não monta a resposta inteira para depois entregá-la. Ele repete um passo só: olha todo o texto até ali e dá uma probabilidade a cada token que poderia vir em seguida." },
        { kind: "text", text: "Imagine que o texto até agora é “O café está muito”. O modelo poderia dar isto, com números inventados:" },
        {
          kind: "table",
          head: ["Próximo token", "Probabilidade"],
          rows: [["quente", "70%"], ["bom", "20%"], ["frio", "10%"]],
        },
        { kind: "text", text: "Na prática a lista tem todos os tokens do [vocabulário](glossary:vocabulary), quase todos com uma chance mínima. Um deles é escolhido e colado no fim do texto. Aí o passo recomeça, agora com um token a mais para ler." },
        {
          kind: "diagram",
          caption: "O laço que escreve a resposta",
          steps: [
            { title: "Ler", text: "Toda a conversa até aqui, com o que o modelo já escreveu." },
            { title: "Prever", text: "Uma probabilidade para cada token possível." },
            { title: "Escolher", text: "Um token da lista." },
            { title: "Juntar", text: "O token vai para o fim do texto, e tudo volta ao primeiro passo." },
          ],
        },
        { kind: "text", text: "Por isso, em muitos chats, a resposta aparece aos poucos na tela: ela é mostrada enquanto está sendo escrita." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): pense em uma função sem estado, chamada em um laço. A entrada é o texto todo, a saída é uma distribuição sobre o próximo token, e quem guarda o texto entre uma chamada e outra é o programa em volta." },
      ],
      standing: {
        known: "Modelos como o GPT geram um token por vez, e cada um depende dos que vieram antes.",
        simplified: "Um sistema real guarda contas já feitas para não refazer tudo a cada token. Como ele sabe a hora de parar também ficou de fora.",
        debated: "Escrever um token por vez não quer dizer que não haja plano. Em um estudo da Anthropic, o Claude já tinha escolhido a rima antes de escrever o verso. Os próprios autores avisam que o método só vê uma fração do que o modelo calcula.",
      },
      sources: [BRIEFLY, USP, GOOGLE, TRACING],
    },
    {
      id: "same-question-another-answer",
      title: "Por que a mesma pergunta tem respostas diferentes",
      minutes: 3,
      body: [
        { kind: "text", text: "O modelo entrega probabilidades. Escolher é outro passo, e em geral ele é um sorteio com pesos: “quente”, com 70%, sai na maioria das vezes, mas não em todas. Esse sorteio se chama [amostragem](glossary:sampling)." },
        { kind: "text", text: "Um token diferente no começo muda o texto que será lido no passo seguinte. Assim, duas respostas podem começar quase iguais e terminar longe uma da outra, sem que nada no modelo tenha mudado." },
        { kind: "text", text: "Dá para deixar o sorteio mais previsível ou mais solto. O ajuste se chama [temperatura](glossary:temperature). Veja o que ele faz com a mesma lista da [lição anterior](lesson:one-token-at-a-time):" },
        {
          kind: "table",
          head: ["Próximo token", "Temperatura 0,5", "Temperatura 1", "Temperatura 2"],
          rows: [["quente", "91%", "70%", "52%"], ["bom", "7%", "20%", "28%"], ["frio", "2%", "10%", "20%"]],
        },
        { kind: "text", text: "No desenho, compare a barra de “quente” com as outras duas, de uma temperatura para a outra:" },
        {
          kind: "bars",
          caption: "Os mesmos três candidatos, em três temperaturas",
          groups: [
            { title: "Temperatura 0,5", most: 100, bars: [{ label: "quente", value: 91, text: "91%" }, { label: "bom", value: 7, text: "7%" }, { label: "frio", value: 2, text: "2%" }] },
            { title: "Temperatura 1", most: 100, bars: [{ label: "quente", value: 70, text: "70%" }, { label: "bom", value: 20, text: "20%" }, { label: "frio", value: 10, text: "10%" }] },
            { title: "Temperatura 2", most: 100, bars: [{ label: "quente", value: 52, text: "52%" }, { label: "bom", value: 28, text: "28%" }, { label: "frio", value: 20, text: "20%" }] },
          ],
        },
        { kind: "text", text: "Abaixo de 1, o favorito ganha ainda mais espaço. Acima de 1, os outros têm mais chance. A ordem da lista não muda, só a distância entre os candidatos." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): em um teste automático, não compare a resposta com um texto fixo, letra por letra. Confira o que precisa ser verdade nela, como o formato ou um valor." },
      ],
      standing: {
        known: "A escolha do token pode ter sorteio, e a temperatura muda o quanto as probabilidades se concentram no favorito.",
        simplified: "Os números são inventados, e a conta da temperatura foi feita sobre eles. Há outros ajustes além dela, que ficam para a etapa [Como ele responde](stage:answering).",
        debated: "Qual ajuste é melhor depende da tarefa, e não há um valor certo para todas.",
      },
      sources: [BRIEFLY, EXPLAINER],
    },
    {
      id: "training-and-answering",
      title: "Treinar é uma coisa, responder é outra",
      minutes: 3,
      body: [
        { kind: "text", text: "A vida de um LLM tem duas fases. No treino, os [parâmetros](glossary:parameter) mudam. No uso, eles ficam parados: a sua mensagem passa por eles e não os altera." },
        {
          kind: "diagram",
          caption: "Do modelo vazio até a sua conversa",
          steps: [
            { title: "Pré-treino", text: "O modelo lê muito texto e se ajusta para prever o próximo token." },
            { title: "Retorno de pessoas", text: "Pessoas avaliam respostas, e o modelo é ajustado para dar as que elas preferem." },
            { title: "Uso", text: "Os números estão fixos. Só o texto da conversa muda." },
          ],
        },
        { kind: "text", text: "O primeiro passo é o [pré-treino](glossary:pre-training). Ele dá ao modelo o jeito da língua e muito do que parece conhecimento. O segundo é parte do que faz dele um assistente, e não só um completador de texto." },
        { kind: "text", text: "Como o modelo segue uma instrução que nunca viu, se nada nele muda? A instrução faz parte do texto que ele lê. O artigo do GPT-3, um modelo de 175 bilhões de parâmetros, mostrou isso: ele recebia a tarefa só por texto, sem nenhum ajuste nos parâmetros." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o treino é como o build, e o uso é como rodar o binário pronto. Corrigir o modelo em uma conversa não muda o binário, só a entrada daquela execução." },
      ],
      standing: {
        known: "No uso comum, a conversa não altera os parâmetros. O que você disse antes conta porque está no texto que o modelo lê.",
        simplified: "O treino de um assistente tem mais etapas do que estas. E o produto em volta do modelo pode guardar notas suas, ou usar conversas em um treino futuro: isso depende de cada serviço.",
        debated: "Quanto do que o modelo faz é lembrança do treino e quanto é capacidade nova. Pesquisadores discordam sobre como ele lida com o que não viu no treino.",
      },
      sources: [BRIEFLY, USP, GPT3, GOOGLE],
    },
    {
      id: "likely-is-not-true",
      title: "Provável não é o mesmo que verdadeiro",
      minutes: 3,
      body: [
        { kind: "text", text: "Tudo o que você viu até aqui trata do que é provável. Em nenhum passo do laço há uma consulta que confirme se a frase é verdadeira." },
        { kind: "text", text: "Muitas vezes as duas coisas andam juntas: o que aparece muito em bons textos costuma ser certo. Quando elas se separam, o modelo pode inventar um livro, uma data ou uma função que não existe, com a mesma fluência de sempre. Isso se chama [alucinação](glossary:hallucination)." },
        { kind: "text", text: "Siga no desenho uma pergunta sobre um detalhe raro, e veja em que passo alguém confere:" },
        {
          kind: "diagram",
          caption: "O que é verdadeiro só entra no último passo, e ele é seu",
          steps: [
            { title: "Pergunta", text: "Um detalhe raro, como a página de uma citação." },
            { title: "Provável", text: "O laço escolhe o que costuma vir em seguida. Nenhum passo consulta uma fonte." },
            { title: "Resposta", text: "Tem a forma certa e o tom seguro. O conteúdo pode estar errado." },
            { title: "Verdadeiro?", text: "Só se sabe quando você confere na fonte." },
          ],
        },
        {
          kind: "table",
          head: ["Pergunta", "O que esperar", "O que fazer"],
          rows: [
            ["Algo muito escrito, como a capital de um país", "Provável e verdadeiro costumam coincidir", "Conferir se for importante"],
            ["Um detalhe raro, como a página de uma citação", "Pode sair algo com a forma certa e o conteúdo errado", "Sempre conferir na fonte"],
            ["Algo que está no texto que você enviou", "O modelo tem a informação diante dele, mas ainda pode errar", "Pedir o trecho e comparar"],
          ],
        },
        { kind: "text", text: "O tom seguro não é sinal de certeza: uma frase inventada pode sair com o mesmo tom de uma verdadeira." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): trate a resposta como entrada de um usuário. Valide antes de gravar, executar ou mostrar como fato." },
      ],
      standing: {
        known: "LLMs alucinam, e quem os constrói lista isso entre os problemas deles.",
        simplified: "A tabela é uma regra prática, não uma medida. Alguns produtos ligam o modelo a uma busca ou a outras ferramentas. Isso ajuda a conferir, mas acontece em volta do laço, e não dentro dele.",
        debated: "Se o modelo compreende o que escreve. Há argumentos sérios dos dois lados, e o artigo de Mitchell e Krakauer reúne os dois.",
      },
      sources: [GOOGLE, USP, DEBATE],
    },
  ],
  items: [
    {
      ...BRIEFLY, id: "llms-explained-briefly", type: "video", language: "en", level: "beginner", minutes: 7, access: "free", essential: true,
      why: "O caminho mais curto até a imagem certa: prever, escolher, juntar e repetir. Veja antes de qualquer outro. Em inglês, com legendas em português que não são automáticas.",
    },
    {
      ...USP, id: "usp-chatgpt", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Em português: um professor da USP explica como o ChatGPT calcula a próxima palavra. É de março de 2023, então leia pelo mecanismo, não pelos números.",
    },
    {
      ...EXPLAINER, id: "transformer-explainer", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Um modelo pequeno para mexer no navegador: mude o texto ou a [temperatura](glossary:temperature) e veja as probabilidades. É a base do exercício; o que há dentro dos blocos pode esperar.",
    },
    {
      ...UNIVESP, id: "univesp-ai-overview", type: "video", language: "pt", level: "beginner", minutes: 22, access: "free", essential: false,
      why: "Aula em português, de uma universidade pública: uma visão geral da inteligência artificial, a área maior em que os LLMs estão. É de cerca de 2018, antes do ChatGPT: veja pelo mapa da área, não pelas novidades.",
    },
    {
      ...GOOGLE, id: "google-llm", type: "class", language: "en", level: "beginner", minutes: 15, access: "free", essential: false,
      why: "A aula de quem constrói modelos: define [token](glossary:token), mostra a geração passo a passo e fala dos problemas, como a alucinação e o viés.",
    },
    {
      ...TRACING, id: "tracing-thoughts", type: "article", language: "en", level: "intermediate", minutes: 15, access: "free", essential: false,
      why: "Mostra um modelo que planeja a rima antes de escrever o verso, e diz com clareza o que o método não consegue ver.",
    },
    {
      ...{ title: "Deep Dive into LLMs like ChatGPT", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", checkedOn: "2026-12-22" },
      id: "karpathy-deep-dive", type: "video", language: "en", level: "intermediate", minutes: 211, access: "free", essential: false,
      why: "O passeio longo, para um público geral: como se treina um modelo como o do ChatGPT, do começo ao fim. Bom para ver em partes.",
    },
    {
      ...DEBATE, id: "understanding-debate", type: "paper", language: "en", level: "advanced", minutes: 40, access: "free", essential: false,
      why: "Reúne os argumentos dos dois lados sobre a pergunta que todos fazem: o modelo entende o que escreve?",
    },
  ],
  exercise: {
    id: "watch-the-probabilities",
    title: "Veja as probabilidades mudarem",
    minutes: 20,
    task: [
      { kind: "text", text: "Use o Transformer Explainer, que está no conteúdo essencial desta etapa. Ele roda um modelo pequeno e mostra os candidatos a próximo [token](glossary:token). Escreva em inglês. Não é preciso instalar nada nem programar." },
      {
        kind: "list",
        items: [
          "Escreva o começo de uma frase com um final quase óbvio, como “The sun rises in the”. Com a temperatura em 1, anote os três primeiros candidatos e a probabilidade de cada um.",
          "Antes de mexer, escreva o que você acha que vai acontecer com o primeiro candidato se a [temperatura](glossary:temperature) cair e se ela subir.",
          "Baixe a temperatura para menos de 1 e anote os mesmos três. Depois suba para mais de 1 e anote de novo.",
          "Volte para 1 e troque a frase por uma com muitos finais possíveis, como “My favorite thing is”. Anote os três primeiros.",
        ],
      },
      { kind: "text", text: "Compare as listas de candidatos, não a palavra que foi escolhida: ela pode vir de um sorteio." },
    ],
    doneWhen: "você tem as quatro anotações, com três candidatos em cada uma, e escreveu duas frases: o que a temperatura mudou e o que ela não mudou; e em qual das duas frases o modelo tinha um favorito mais claro.",
  },
  questions: [
    {
      id: "rules-are-ai",
      question: "Um programa barra compras com regras que uma pessoa escreveu à mão. Ele é IA? É aprendizado de máquina?",
      answer: "Pode ser chamado de IA, porque faz uma tarefa que associamos à inteligência. Não é [aprendizado de máquina](glossary:machine-learning): nenhuma regra foi tirada de exemplos.",
    },
    {
      id: "what-is-read-each-time",
      question: "O modelo já escreveu 99 tokens da resposta. O que ele lê para escrever o de número 100?",
      answer: "A conversa toda: a sua mensagem e os 99 tokens que ele mesmo já escreveu. É assim que cada token depende dos anteriores. Veja [o laço](lesson:one-token-at-a-time).",
    },
    {
      id: "two-answers",
      question: "Você fez a mesma pergunta duas vezes, em conversas novas, e recebeu respostas diferentes. O modelo mudou entre uma e outra?",
      answer: "Não é preciso que tenha mudado. As probabilidades podem ser as mesmas, e o sorteio dar outro token. Um token diferente no começo já leva o resto do texto por outro caminho.",
    },
    {
      id: "did-it-learn",
      question: "Você corrigiu o modelo, e ele passou a acertar até o fim da conversa. Ele aprendeu?",
      answer: "Não no sentido do treino: os [parâmetros](glossary:parameter) são os mesmos. A sua correção está no texto que ele lê a cada passo. Em uma conversa nova, sem esse texto, o erro pode voltar, a não ser que o produto guarde notas e as inclua de novo.",
    },
    {
      id: "invented-book",
      question: "O modelo citou, com toda a segurança, um livro que não existe. Como isso acontece, se ele leu tanto?",
      answer: "Ele escreve o que é provável, e um título e um autor com a forma certa são prováveis. Nenhum passo do laço confere se o livro existe. É uma [alucinação](glossary:hallucination), e o tom seguro não diz nada sobre ela.",
    },
  ],
  complete: true,
};
