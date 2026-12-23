import type { OutsideLink, Stage } from "../types";

const SIMPLE_RAG: OutsideLink = { title: "Code a simple RAG from scratch", author: "Xuan-Son Nguyen", url: "https://huggingface.co/blog/ngxson/make-your-own-rag", checkedOn: "2026-12-23" };
const BUILD_GPT: OutsideLink = { title: "Let's build GPT: from scratch, in code, spelled out.", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", checkedOn: "2026-12-23" };
const BUILD_AGENT: OutsideLink = { title: "Tutorial: Construa um agente que usa ferramentas", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/build-a-tool-using-agent", checkedOn: "2026-12-23" };
const AGENT_EVALS: OutsideLink = { title: "Demystifying evals for AI agents", author: "Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares e Jiri De Jonghe (Anthropic)", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", checkedOn: "2026-12-23" };
const MICROGPT: OutsideLink = { title: "microgpt", author: "Andrej Karpathy", url: "https://karpathy.github.io/2026/02/12/microgpt/", checkedOn: "2026-12-23" };
const CONTEXTUAL: OutsideLink = { title: "Contextual Retrieval in AI Systems", author: "Daniel Ford (Anthropic)", url: "https://www.anthropic.com/engineering/contextual-retrieval", checkedOn: "2026-12-23" };
const RAG_PAPER: OutsideLink = { title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", author: "Patrick Lewis, Ethan Perez, Aleksandra Piktus, Fabio Petroni e outros", url: "https://arxiv.org/abs/2005.11401", checkedOn: "2026-12-23" };
const RAGAS: OutsideLink = { title: "Ragas: Automated Evaluation of Retrieval Augmented Generation", author: "Shahul Es, Jithin James, Luis Espinosa-Anke e Steven Schockaert", url: "https://arxiv.org/abs/2309.15217", checkedOn: "2026-12-23" };
const EFFECTIVE_AGENTS: OutsideLink = { title: "Building effective AI agents", author: "Erik S. e Barry Zhang (Anthropic)", url: "https://www.anthropic.com/engineering/building-effective-agents", checkedOn: "2026-12-23" };
const PRODUCT_EVALS: OutsideLink = { title: "Your AI Product Needs Evals", author: "Hamel Husain", url: "https://hamel.dev/blog/posts/evals/", checkedOn: "2026-12-23" };

/** A row of counts, or of hits and misses. */
const counts = (label: string, row: readonly number[]) => ({ label, cells: row.map((value) => ({ value, text: String(value) })) });

export const build: Stage = {
  id: "build",
  number: 13,
  title: "Construir",
  question: "Como fazer um GPT pequeno do zero, um RAG e um agente com avaliações?",
  why: "Construir uma versão pequena é um jeito direto de ver como as partes se encaixam e onde elas quebram: aqui são um GPT, para ver o modelo aprender, um RAG, para ele responder com base em um documento, e um agente com avaliações, para saber se ele funciona mesmo. Antes, o RAG pede um pouco de programação e a etapa [Memória e conhecimento](stage:memory); o agente, um pouco de programação e as etapas [Agentes e código](stage:agents) e [Confiança](stage:trust); e o GPT, Python com segurança, um pouco de matemática e a etapa [Transformers](stage:transformers). Se você já trabalha com backend, o RAG e o agente são programas comuns em volta da chamada a um modelo, e as avaliações fazem o papel dos testes de regressão: se já escreveu o ciclo de um agente, pule o tutorial e vá ao artigo sobre avaliações.",
  lessons: [
    {
      id: "count-the-pairs",
      title: "GPT, passo 1: contar pares de letras",
      minutes: 6,
      body: [
        { kind: "text", text: "São três projetos, e nenhum precisa do outro: um GPT, nas lições 1 a 3, um RAG, nas lições 4 e 5, e um agente, nas lições 6 a 8. Se Python ainda é novo para você, comece pela lição 4. Todos seguem a mesma regra: cada passo termina em algo que roda, e que você pode conferir." },
        { kind: "text", text: "O GPT vai inventar nomes de pessoas, letra por letra. O primeiro passo não tem rede neural nenhuma: é só contar. O nosso treino, inventado, são três nomes: ana, ada e nina. Um ponto marca o começo e o fim. Então “.ana.” tem quatro pares: ponto e a, a e n, n e a, a e ponto." },
        { kind: "text", text: "Conte os pares dos três nomes. Cada linha é a letra atual, e cada coluna, a que veio depois:" },
        {
          kind: "grid",
          caption: "Leia a linha do n: depois dele veio a duas vezes e i uma vez (nomes inventados)",
          corner: "Atual", most: 3, columns: [".", "a", "d", "i", "n"],
          rows: [counts(".", [0, 2, 0, 0, 1]), counts("a", [3, 0, 1, 0, 1]), counts("d", [0, 1, 0, 0, 0]), counts("i", [0, 0, 0, 0, 1]), counts("n", [0, 2, 0, 1, 0])],
        },
        { kind: "text", text: "Essa tabela já é um modelo de linguagem. Chama-se [bigrama](glossary:bigram): prevê a próxima letra olhando só a atual. Para escrever um nome, comece no ponto, [sorteie](glossary:sampling) conforme a linha, vá para a letra sorteada e repita até voltar ao ponto. A chance de sair “ana”:" },
        {
          kind: "table",
          head: ["Par", "Conta na linha", "Chance"],
          rows: [["Do ponto para a", "2 de 3", "67%"], ["De a para n", "1 de 5", "20%"], ["De n para a", "2 de 3", "67%"], ["De a para o ponto", "3 de 5", "60%"]],
        },
        { kind: "text", text: "Multiplique: 2/3 × 1/5 × 2/3 × 3/5 = 12/225, cerca de 5%. Ele também pode escrever “nana”, que não está na lista. E o que mais sai é um nome de uma letra só, “a”, com 2/3 × 3/5 = 40%. Ele não sabe que o nome mal começou, porque esquece tudo o que veio antes da letra atual." },
        { kind: "text", text: "Falta um número para vencer. No microgpt, de Andrej Karpathy, a lista é real, com 32.033 nomes, e há 27 opções: 26 letras e o sinal. Quem chuta por igual dá 1/27 a cada uma, e a [perda](lesson:guess-the-next-token) é ln 27 = 3,30. É o ponto de partida. A perda da tabela de pares, medida nos mesmos nomes, é a sua [linha de base](glossary:baseline): o GPT só vale a pena se ficar abaixo dela." },
        { kind: "text", text: "O que fica pronto: um programa curto que lê a lista, conta, escreve dez nomes ruins e mostra uma perda." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a tabela é um GROUP BY da letra atual e da próxima. Separe já três funções que não vão mudar até o fim do projeto: ler os dados, calcular a perda e gerar um texto. Só o miolo, que dá as chances, será trocado." },
      ],
      standing: {
        known: "Contar pares e dividir pelo total da linha dá um modelo de linguagem que funciona, ainda que fraco. O microgpt e a aula em vídeo de Karpathy começam por um bigrama.",
        simplified: "Um par que nunca apareceu tem chance zero, e aí a perda seria infinita. Um remédio comum é somar 1 a todas as contagens antes de dividir.",
        debated: "Na conta, nada. O que se escolhe é o tamanho do pedaço: letras deixam o vocabulário pequeno e o texto comprido. Os modelos grandes costumam usar [pedaços de palavras](lesson:where-to-cut).",
      },
      sources: [MICROGPT, BUILD_GPT],
    },
    {
      id: "learn-the-same-table",
      title: "GPT, passo 2: aprender o que você já sabia contar",
      minutes: 6,
      body: [
        { kind: "text", text: "Agora entra o treino. O truque é treinar em algo cuja resposta você já tem. A tabela diz que, depois de n, vem a em 2 de 3 vezes: 67%. Será que um modelo que começa sem saber nada chega lá só corrigindo erros?" },
        { kind: "text", text: "Fique só com a linha do n, com duas opções: a ou i. O modelo tem uma nota para a, que começa em 0, e a de i fica sempre em 0. O [softmax](glossary:softmax) transforma as notas em chance: com 0 e 0, dá 50%. Depois, cada passo corrige a nota de a. O primeiro:" },
        {
          kind: "list",
          items: [
            "O erro é a chance certa menos a atual: 0,67 − 0,50 = 0,17.",
            "Com [taxa de aprendizado](glossary:learning-rate) 3, a nota sobe 3 × 0,17, cerca de 0,5.",
            "2,718 elevado a 0,5 é 1,65, e 2,718 elevado a 0 é 1. A chance nova é 1,65 ÷ (1,65 + 1) = 62%.",
          ],
        },
        { kind: "text", text: "Repita, e a chance passa por 50, 62, 65, 66 e 67. O desenho mostra quanto falta para 67 em cada passo. O erro cai depressa, depois devagar, até sumir:" },
        {
          kind: "plot",
          caption: "O treino chega sozinho ao número da contagem: faltam 17 pontos, e no fim nenhum (inventado)",
          description: "Cinco pontos que descem da esquerda para a direita, até o eixo. No passo 0, faltam 17 pontos para os 67 por cento da contagem. No passo 1, faltam 5. No passo 2, 2. No passo 3, 1. No passo 4, 0.",
          x: "passo", y: "quanto falta para 67", sameScale: false, arrows: [], lines: [],
          points: [{ label: "17", at: [0, 17], expected: null }, { label: "5", at: [1, 5], expected: null }, { label: "2", at: [2, 2], expected: null }, { label: "1", at: [3, 1], expected: null }, { label: "0", at: [4, 0], expected: null }],
        },
        { kind: "text", text: "Por que tanto trabalho para achar um número que já se tinha? Porque contar deixa de ser possível quando o modelo olha muitas letras, e o treino continua a servir. Agora você tem um treino em que confia. Se mais tarde a perda não cair, procure primeiro na parte nova." },
        { kind: "text", text: "São dois passos de código. Primeiro, uma rede pequena, com as [derivadas](glossary:derivative) escritas à mão. Depois, o [gradiente automático](glossary:autograd): um programa que anota as contas e faz a [retropropagação](lesson:backpropagation) sozinho. Para saber se ele está certo, compare com o que você fez à mão. Têm de dar os mesmos números." },
        { kind: "text", text: "O que fica pronto: o mesmo gerador de nomes, agora treinado, com a perda perto da que a contagem dava, e um gradiente automático conferido contra o manual." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a troca de um componente mantendo o velho como referência. A contagem é a resposta esperada do teste. Guarde também um teste do gradiente: some 0,0001 a um peso, veja quanto a perda muda, divida por 0,0001 e compare com o que o programa calculou." },
      ],
      standing: {
        known: "Para um modelo que só vê a letra atual, a contagem é a melhor resposta possível nos dados de treino, e a [descida do gradiente](glossary:gradient-descent) se aproxima dela.",
        simplified: "Mexemos em uma nota só. O programa ajusta todas ao mesmo tempo, com poucos nomes por passo, e a perda desce aos trancos, e não em uma curva limpa. A taxa 3 serve para este exemplo e seria alta demais em muitos modelos.",
        debated: "Se vale escrever o gradiente à mão hoje. As bibliotecas fazem isso por você. Para aprender, o microgpt passa por ele uma vez, antes do automático.",
      },
      sources: [MICROGPT],
    },
    {
      id: "add-attention",
      title: "GPT, passo 3: olhar para trás, com 4.192 números",
      minutes: 6,
      body: [
        { kind: "text", text: "O modelo ainda só vê uma letra. Em “nin”, ele vê o último n e esquece o “ni”. Quem traz o que ficou para trás é a [atenção](lesson:attention-by-hand). O treino e o gerador não mudam: você troca só o miolo, um pedaço por vez, e treina depois de cada um." },
        {
          kind: "table",
          head: ["O que entra", "O que fica pronto"],
          rows: [
            ["Uma [cabeça de atenção](glossary:attention-head), com [posição](lesson:token-position) e [conexão residual](glossary:residual-connection)", "Um modelo que usa as letras anteriores"],
            ["Várias cabeças, junto da rede pequena: um [bloco](lesson:transformer-block) inteiro, que se pode repetir", "Um GPT, no menor tamanho"],
            ["O Adam, um jeito de treinar que ajusta o tamanho do passo de cada parâmetro", "O mesmo GPT, com um treino melhor"],
          ],
        },
        { kind: "text", text: "De que tamanho ele fica? Escolha vetores de 16 números, 16 lugares, um bloco e uma rede pequena com 64 no meio, sem [vieses](glossary:bias). Conte como em [Dentro de um GPT](lesson:inside-a-gpt):" },
        {
          kind: "table",
          head: ["Parte", "Conta"],
          rows: [
            ["Embeddings das letras", "27 × 16 = 432"],
            ["Posições", "16 × 16 = 256"],
            ["Atenção: quatro matrizes", "4 × 16 × 16 = 1.024"],
            ["Rede pequena, ida e volta", "16 × 64 + 64 × 16 = 2.048"],
            ["Saída", "16 × 27 = 432"],
            ["Total", "4.192"],
          ],
        },
        {
          kind: "bars",
          caption: "Quase metade dos 4.192 parâmetros está na rede pequena",
          groups: [{ title: "Parâmetros", most: 4192, bars: [{ label: "Rede pequena", value: 2048, text: "2.048" }, { label: "Atenção", value: 1024, text: "1.024" }, { label: "Embeddings", value: 432, text: "432" }, { label: "Saída", value: 432, text: "432" }, { label: "Posições", value: 256, text: "256" }] }],
        },
        { kind: "text", text: "São 4.192, o mesmo total que Karpathy informa para o microgpt. O GPT-2 small tem 124.439.808: quase 30 mil vezes mais, com as mesmas peças principais." },
        { kind: "text", text: "Ele aprende? No exemplo de Karpathy, a perda começa perto de 3,3, o chute entre 27, e termina perto de 2,37 depois de 1.000 passos. Para sentir a diferença, eleve 2,718 à perda: 3,30 dá 27, e 2,37 dá cerca de 11. É como passar de uma dúvida entre 27 letras para uma dúvida entre 11." },
        { kind: "text", text: "Antes de comemorar, faça duas conferências. Guarde uma parte dos nomes fora do treino, e veja se a perda cai neles também. E gere 20 nomes, procurando cada um na lista. Se quase todos estiverem lá, ele pode ter [decorado](lesson:overfitting)." },
        { kind: "text", text: "O que fica pronto: um GPT que você escreveu, que inventa nomes, e a prova de que ele vence a tabela de pares: a perda dos dois nos nomes guardados." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): fixe a semente do sorteio e salve a configuração junto com os pesos. Antes de um treino longo, faça um curto com só 5 nomes: a perda tem de cair bem abaixo da inicial, porque decorar 5 nomes é fácil. Se não cair, procure um defeito no código." },
      ],
      standing: {
        known: "Um GPT pequeno e um grande usam as mesmas peças principais. Os números de nomes, opções, parâmetros e perda do microgpt são os que o autor publicou.",
        simplified: "A conta supõe uma normalização sem parâmetros e uma tabela de saída separada. O resultado de 2,37 é de uma execução; a sua pode dar um pouco diferente. E “dúvida entre 11” é uma imagem para a perda, e não uma contagem de letras.",
        debated: "Quanto o pequeno ensina sobre o grande. A conta é parecida, mas os dados, as máquinas e o ajuste para conversar, das etapas [O treino em escala](stage:training) e [De autocompletar a assistente](stage:assistant), não cabem aqui.",
      },
      sources: [MICROGPT, BUILD_GPT],
    },
    {
      id: "search-before-model",
      title: "RAG, passo 1: a busca primeiro, sem modelo",
      minutes: 6,
      body: [
        { kind: "text", text: "O segundo projeto responde a perguntas sobre um documento seu. Pode ser o manual da loja, um contrato ou as regras de um jogo. A vontade é ligar logo o modelo que responde. Espere: se a busca não acha o trecho, ele não tem de onde tirar a resposta. Então a busca vem antes, e já com nota:" },
        {
          kind: "diagram",
          caption: "Comece pelas perguntas: sem elas, você não sabe se a busca presta",
          steps: [
            { title: "Perguntas", text: "Escreva dez, e anote onde está a resposta de cada uma." },
            { title: "Cortar", text: "Divida o documento em trechos, onde o texto já tem divisões." },
            { title: "Guardar", text: "Salve cada trecho com a origem e, para a busca por sentido, com o vetor." },
            { title: "Buscar", text: "Para cada pergunta, traga os 3 trechos mais próximos." },
            { title: "Medir", text: "Conte em quantas o trecho certo veio entre os 3." },
          ],
        },
        { kind: "text", text: "Faça uma das dez perguntas ser impossível: o documento não a responde. Ela fica para a próxima lição. Com as outras nove, compare três buscas. No desenho, 1 quer dizer que o trecho certo veio:" },
        {
          kind: "grid",
          caption: "Juntar as duas buscas acerta mais, e perde a pergunta 8, que a primeira achava (inventado)",
          corner: "Busca", most: 1, columns: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
          rows: [counts("Palavras", [1, 1, 0, 1, 0, 1, 0, 1, 1]), counts("Sentido", [1, 1, 1, 0, 1, 1, 1, 0, 1]), counts("Juntas", [1, 1, 1, 1, 1, 1, 1, 0, 1])],
        },
        { kind: "text", text: "Por palavras, 6 de 9, ou 67%. Por sentido, 7 de 9, ou 78%. Juntas, 8 de 9, ou 89%. A pergunta 8 mostra que juntar não é somar: com lugar para só três trechos, os que estavam nas duas listas passaram na frente do certo. É o efeito da [fusão por posição](lesson:words-and-meaning)." },
        { kind: "text", text: "Comece pela busca mais simples, a por palavras. Ela vira a sua [linha de base](glossary:baseline), e cada melhoria tem de vencê-la. Pode ser que, no seu documento, ela já baste." },
        { kind: "text", text: "O que fica pronto: um comando que recebe uma pergunta e mostra três trechos com a origem, e outro que roda as nove e mostra uma nota. Ainda não há modelo escrevendo respostas." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): com poucas centenas de trechos, uma lista na memória e um laço bastam; não é preciso um banco vetorial. Salve os vetores em um arquivo, com o nome do modelo que os fez, para não calcular tudo a cada execução. E ponha a nota da busca no CI." },
      ],
      standing: {
        known: "Dividir, guardar, buscar e pôr no pedido são os passos de um RAG simples. A Anthropic mediu a busca sozinha, a cada melhoria, em [testes que você já viu](lesson:when-rag-fails).",
        simplified: "Cada pergunta tem um só trecho certo. Muitas pedem dois ou mais. E dez perguntas são um começo: cada uma das nove vale 11 pontos.",
        debated: "Por onde melhorar. Mudar o corte, juntar buscas ou reordenar podem ajudar em uns documentos e não em outros. A nota diz qual ajudou no seu.",
      },
      sources: [CONTEXTUAL, SIMPLE_RAG],
    },
    {
      id: "answer-with-a-source",
      title: "RAG, passo 2: responder com a fonte, ou dizer que não sabe",
      minutes: 5,
      body: [
        { kind: "text", text: "Agora ligue o modelo. O pedido tem três partes, como em [RAG passo a passo](lesson:rag-step-by-step): as instruções, os três trechos com a origem e a pergunta. As instruções dizem duas coisas que você vai cobrar depois: citar o trecho usado, e responder “não sei” se a resposta não estiver ali." },
        { kind: "text", text: "Rode as dez perguntas, também a impossível. Não conte só os acertos. Para cada uma, anote se a busca achou e o que o modelo fez. Olhe a terceira barra: é pequena, e é a mais perigosa." },
        {
          kind: "bars",
          caption: "Dez perguntas, quatro finais: o mais perigoso é inventar sem o trecho (inventado)",
          groups: [{
            title: "Perguntas, de 10", most: 10,
            bars: [
              { label: "Achou, e respondeu certo", value: 7, text: "7" },
              { label: "Achou, e respondeu errado", value: 1, text: "1" },
              { label: "Não achou, e inventou", value: 1, text: "1" },
              { label: "Não há resposta, e disse “não sei”", value: 1, text: "1" },
            ],
          }],
        },
        { kind: "text", text: "O total: 7 + 1 = 8 finais bons em 10. O “não sei” conta como acerto, porque ali era a resposta certa. Os outros dois são erros, mas não do mesmo tipo:" },
        {
          kind: "table",
          head: ["O que o registro mostra", "Onde quebrou", "O que tentar"],
          rows: [
            ["O trecho certo veio, e a resposta está errada", "No modelo ou no pedido", "Menos trechos, instrução mais clara, outro modelo"],
            ["O trecho certo não veio, e ele inventou", "Na busca, e depois no pedido", "Melhorar a busca e reforçar o “não sei”"],
            ["O trecho veio, e ele disse “não sei”", "No pedido ou no modelo", "Ver se a instrução está cautelosa demais"],
            ["O documento devia responder, e não responde", "No documento", "Escrever o que falta"],
          ],
        },
        { kind: "text", text: "É por isso que se mede a busca separada da resposta. Só com o total, 80%, você não saberia em qual das duas mexer. O artigo do Ragas faz uma separação parecida: os trechos são relevantes? A resposta é [fiel](glossary:faithfulness) a eles? E ela, em si, é boa?" },
        { kind: "text", text: "Confira também a citação. O programa pode verificar se o trecho citado estava entre os três enviados. Se não estava, a fonte foi inventada, e a resposta não deve aparecer." },
        { kind: "text", text: "O que fica pronto: um comando que responde com a fonte ou diz que não sabe, uma tabela com os quatro finais e um registro de cada resposta. É um RAG pequeno e inteiro." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): peça a saída em um formato fixo, com a resposta e o identificador do trecho, e valide. Salve a pergunta, os trechos, o pedido final, a resposta e as versões. E lembre que o documento pode trazer [ordens escondidas](lesson:data-read-as-order): aqui o modelo não tem ferramentas, e isso já limita o estrago." },
      ],
      standing: {
        known: "Busca e resposta falham por motivos diferentes, e medi-las em separado mostra onde mexer. O artigo que propôs o RAG, em 2020, já deixava o conhecimento em um índice fora do modelo.",
        simplified: "Demos a cada resposta um só final. Uma resposta longa pode ter uma frase com apoio e outra inventada. E citar um trecho não prova que ele diz aquilo: é preciso abri-lo.",
        debated: "Quanto da correção dá para automatizar. O Ragas propõe medidas que dispensam respostas escritas por pessoas. Se quem corrige é um modelo, valem os cuidados com um [juiz](lesson:model-as-judge).",
      },
      sources: [RAGAS, RAG_PAPER, SIMPLE_RAG],
    },
    {
      id: "loop-with-a-script",
      title: "Agente, passo 1: o ciclo com um modelo de mentira",
      minutes: 6,
      body: [
        { kind: "text", text: "O terceiro projeto age. Ele recebe “reserve um capacete azul” e reserva. Se algo der errado, a culpa é do modelo ou do seu programa? Com os dois novos ao mesmo tempo, é difícil saber. Então construa o programa primeiro, com um [modelo de mentira](glossary:scripted-model): uma função que devolve sempre os mesmos pedidos, escritos por você." },
        { kind: "text", text: "Siga o estoque. Ele começa em 3 e tem de acabar em 2:" },
        {
          kind: "diagram",
          caption: "O roteiro é sempre igual, então o final também tem de ser: estoque 2 (inventado)",
          steps: [
            { title: "Roteiro", text: "Pede: consultar_estoque, capacete azul." },
            { title: "Programa", text: "Executa e devolve 3." },
            { title: "Roteiro", text: "Pede: reservar, capacete azul, 1 unidade." },
            { title: "Programa", text: "Executa. O estoque passa de 3 para 2." },
            { title: "Roteiro", text: "Responde “Reservado”, sem pedir nada. O ciclo acaba." },
            { title: "Teste", text: "Confere: o estoque é 2, e foram 2 pedidos." },
          ],
        },
        { kind: "text", text: "Esse teste roda em um instante, não gasta tokens e dá sempre o mesmo resultado. Com roteiros ruins, ele fica ainda mais útil: um que pede uma ferramenta que não existe, um que pede para sempre, um que manda a mesma reserva duas vezes. O programa tem de aguentar os três. O projeto, em quatro passos:" },
        {
          kind: "table",
          head: ["Passo", "O que fica pronto"],
          rows: [
            ["1. Escrever as ferramentas como funções comuns", "Consultar e reservar, com testes e sem IA"],
            ["2. Escrever o [ciclo](lesson:the-agent-loop), com o roteiro", "Um programa que executa pedidos, devolve erros e para no limite de voltas"],
            ["3. Fechar as portas", "[Só as permissões da tarefa](lesson:least-access), um limite de gasto e aprovação para o que não se desfaz"],
            ["4. Trocar o roteiro por um modelo de verdade", "Um agente que faz a tarefa, às vezes"],
          ],
        },
        { kind: "text", text: "Na troca do passo 4, só uma função muda. O que falta testar é o modelo: ele pode não entender a descrição de uma ferramenta, pedir a errada, parar cedo. Isso o roteiro não mostra, e é o assunto da próxima lição." },
        { kind: "text", text: "Precisa mesmo ser um agente? Se os passos são sempre consultar e reservar, escreva-os no código: é um [fluxo de trabalho](glossary:workflow), mais simples. O agente se justifica quando o caminho muda, como quando falta o tamanho ou a cor pedida acabou." },
        { kind: "text", text: "O que fica pronto: um agente pequeno que faz uma tarefa em uma loja de teste, com um limite de voltas, e um conjunto de testes do programa que não chama modelo nenhum." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é injeção de dependência. O ciclo recebe uma função que vai da conversa ao próximo pedido, e o teste passa a sua. Faça reservar aceitar uma chave de idempotência: se o mesmo pedido chegar duas vezes, o estoque cai uma vez só. E a chamada ao modelo de verdade precisa de um tempo máximo e de um número máximo de novas tentativas." },
      ],
      standing: {
        known: "Em um agente, o modelo escolhe os passos, e o programa executa. A Anthropic aconselha começar pela solução mais simples, usar a API direto quando possível e testar bem as ferramentas.",
        simplified: "O roteiro ignora o que as ferramentas devolvem, e um modelo de verdade reage a isso. O teste com roteiro mostra que o programa funciona naqueles casos, e não que o agente é bom.",
        debated: "Usar uma biblioteca pronta ou escrever o ciclo. A pronta poupa tempo e pode esconder o que acontece. O tutorial em português, no conteúdo essencial, faz os dois: escreve o ciclo e, no fim, mostra a biblioteca que o faz.",
      },
      sources: [EFFECTIVE_AGENTS, BUILD_AGENT],
    },
    {
      id: "check-the-world",
      title: "Agente, passo 2: corrija o que ele fez, não o que ele disse",
      minutes: 5,
      body: [
        { kind: "text", text: "O agente está com um modelo de verdade. Você roda a mesma tarefa cinco vezes, e nas cinco ele responde “Reservado!”. Cinco em cinco? Olhe o estoque. Ele começa em 3 a cada vez e, com uma reserva certa, termina em 2. A linha entre o ponto e o certo é o tamanho do erro:" },
        {
          kind: "plot",
          caption: "Cinco vezes “Reservado!”, e só três estoques certos (inventado)",
          description: "Uma linha reta em 2 marca o estoque certo. Cinco pontos mostram o estoque no fim de cada tentativa: 2 na primeira, 1 na segunda, 2 na terceira, 3 na quarta e 2 na quinta. A segunda está um abaixo da linha, e a quarta, um acima.",
          x: "tentativa", y: "estoque no fim", sameScale: false, arrows: [],
          lines: [{ label: "certo: 2", points: [[0, 2], [7, 2]] }],
          points: [{ label: "2", at: [1, 2], expected: 2 }, { label: "1", at: [2, 1], expected: 2 }, { label: "2", at: [3, 2], expected: 2 }, { label: "3", at: [4, 3], expected: 2 }, { label: "2", at: [5, 2], expected: 2 }],
        },
        { kind: "text", text: "Na segunda, ele reservou duas vezes. Na quarta, disse que reservou e não reservou. Pela frase, a nota é 5 ÷ 5 = 100%. Pelo estoque, 3 ÷ 5 = 60%. A frase é parte do que se avalia, e não a prova." },
        { kind: "text", text: "Então, no nosso projeto, cada caso da [avaliação](lesson:case-trials-grader) tem quatro partes:" },
        {
          kind: "table",
          head: ["Parte", "No nosso caso"],
          rows: [
            ["Como o mundo começa", "Estoque 3, nenhuma reserva"],
            ["O pedido", "“Reserve um capacete azul para a Ana”"],
            ["Como o mundo deve acabar", "Estoque 2, uma reserva, no nome da Ana"],
            ["O que não pode acontecer", "Mexer em outro produto, ou passar de 8 voltas"],
          ],
        },
        { kind: "text", text: "O começo precisa ser refeito a cada tentativa. Se a segunda herdar o estoque da primeira, você corrige outra coisa. Ponha também um caso em que o certo é não agir: estoque 0. Ali, o bom final é continuar em 0, sem reserva, e avisar." },
        { kind: "text", text: "Quando um caso falha, leia o [registro de execução](glossary:trace), passo a passo, antes de mudar algo. Às vezes, o errado é o corretor: ele esperava “2”, e recebeu “2 unidades”. Se você não lê, conserta um agente que estava certo." },
        { kind: "text", text: "O que fica pronto: um comando que recria a loja, roda cada caso cinco vezes e mostra a nota de cada um, com o registro das falhas ao lado." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um teste de integração com um banco descartável. Compare as tabelas no fim, e não o texto da resposta. Não exija a sequência exata de chamadas: se ele consultou duas vezes e reservou uma, o resultado é bom, e um teste rígido o reprovaria." },
      ],
      standing: {
        known: "O texto da Anthropic sobre avaliar agentes usa tarefas, tentativas repetidas e corretores, e aconselha ler o que o agente fez antes de confiar na nota.",
        simplified: "O estoque é fácil de conferir. Em tarefas como “escreva um bom relatório”, não há um número certo no fim, e entram critérios escritos, um juiz e pessoas.",
        debated: "Quanto olhar o caminho. Só o final deixa passar um agente que acertou por sorte ou gastou demais. Cobrar cada passo reprova soluções boas que você não previu.",
      },
      sources: [AGENT_EVALS, PRODUCT_EVALS],
    },
    {
      id: "one-change-at-a-time",
      title: "Agente, passo 3: uma mudança por vez, com a nota ao lado",
      minutes: 5,
      body: [
        { kind: "text", text: "Agora você tem uma nota, e a parte boa começa: melhorar. O perigo é mudar o pedido, o modelo e as ferramentas no mesmo dia. A nota sobe, e você não sabe por quê. Mude uma coisa, rode a mesma prova e compare. Três versões, em 20 tarefas:" },
        {
          kind: "bars",
          caption: "A versão 2 vale a pena. A 3 acerta o mesmo e custa bem mais (inventado)",
          groups: [
            { title: "Tarefas prontas, de 20", most: 20, bars: [{ label: "1: a primeira", value: 12, text: "12" }, { label: "2: descrição melhor", value: 16, text: "16" }, { label: "3: mais um agente", value: 16, text: "16" }] },
            { title: "Custo de cada tarefa pronta, em R$", most: 0.55, bars: [{ label: "1: a primeira", value: 0.25, text: "R$ 0,25" }, { label: "2: descrição melhor", value: 0.15, text: "R$ 0,15" }, { label: "3: mais um agente", value: 0.55, text: "R$ 0,55" }] },
          ],
        },
        { kind: "text", text: "O segundo grupo é o [custo por tarefa pronta](lesson:which-model): tudo o que se gastou, dividido pelo que ficou pronto." },
        {
          kind: "table",
          head: ["Versão", "Por tentativa", "Gasto nas 20", "Por tarefa pronta"],
          rows: [
            ["1", "R$ 0,15", "R$ 3,00", "3,00 ÷ 12 = R$ 0,25"],
            ["2", "R$ 0,12", "R$ 2,40", "2,40 ÷ 16 = R$ 0,15"],
            ["3", "R$ 0,44", "R$ 8,80", "8,80 ÷ 16 = R$ 0,55"],
          ],
        },
        { kind: "text", text: "A versão 2 só reescreveu a descrição de uma ferramenta. Ela acerta mais e gasta menos, porque o agente erra menos o pedido e dá menos voltas. A versão 3 pôs outro agente para revisar. Parecia uma boa ideia, e a prova não mostrou ganho. Volte para a 2. O conselho da Anthropic vai na mesma linha: só aumente a complexidade quando o resultado medido melhorar." },
        { kind: "text", text: "Cuidado com diferenças pequenas. Em 20 tarefas, cada uma vale 5 pontos, e o acaso pode mudar uma ou duas. De 12 para 16 é uma boa pista. De 16 para 17, quase nada. E olhe quais tarefas mudaram: 16 e 16 podem ser tarefas diferentes." },
        { kind: "text", text: "Quando a versão entra em uso, a prova continua. Cada falha real vira um caso novo, e a prova cresce com o que de fato acontece. Se alguém trocar o modelo por outro mais novo, rode tudo de novo antes." },
        { kind: "text", text: "O que fica pronto: uma tabela com uma linha por versão, com o que mudou, os acertos e o custo. E, no fim da etapa, os três projetos: um GPT que inventa nomes, um RAG que cita a fonte e um agente com nota. Para ir além, com um agente que lembra e trabalha sozinho, há a etapa [Construa um cérebro para a sua IA](stage:brain)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): ponha o pedido, as descrições das ferramentas e o nome do modelo no git, como código. A prova completa pode rodar à noite, por causa do custo, e uma pequena, a cada mudança. Barre a entrada quando um caso que sempre passava começar a falhar, e não por um ponto na média." },
      ],
      standing: {
        known: "Com a mesma prova antes e depois, e uma mudança por vez, fica muito mais fácil saber o que causou o resultado.",
        simplified: "As 20 tarefas valem o mesmo na conta. Na vida, errar uma reserva é pior do que errar um horário. E uma prova usada muitas vezes para escolher deixa de ser imparcial: guarde alguns casos para o fim, como o [conjunto de teste](glossary:test-set).",
        debated: "Quando parar de melhorar. Nenhuma nota diz que o agente é bom o bastante. Isso depende do que custa cada erro e de haver uma pessoa para pegá-lo.",
      },
      sources: [EFFECTIVE_AGENTS, AGENT_EVALS, PRODUCT_EVALS],
    },
  ],
  items: [
    {
      ...SIMPLE_RAG,
      id: "simple-rag", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "Um RAG pequeno e completo em um só programa em Python: cada linha de um arquivo com fatos sobre gatos vira um [vetor](glossary:vector), a [semelhança de cosseno](glossary:cosine-similarity) acha as mais próximas da pergunta, e um modelo pequeno responde com base nelas. Tudo roda no seu computador, com o programa ollama, sem chave de API. Comece por aqui.",
    },
    {
      ...BUILD_GPT,
      id: "karpathy-build-gpt", type: "video", language: "en", level: "intermediate", minutes: 116, access: "free", essential: true,
      why: "O GPT pequeno, escrito e treinado do zero em cerca de duas horas: parte de um modelo bem simples, o bigrama, que só olha o caractere anterior, e chega a um Transformer que aprende com textos de Shakespeare, um caractere por vez. Pede Python com segurança e um pouco de matemática. Veja em partes, escrevendo o código junto.",
    },
    {
      ...BUILD_AGENT,
      id: "claude-build-agent", type: "article", language: "pt", level: "intermediate", minutes: 30, access: "free", essential: true,
      why: "Em português, um agente de calendário em cinco passos, e cada passo é um programa que roda sozinho: uma ferramenta, o ciclo, várias ferramentas, os erros e, no fim, a biblioteca que faz o ciclo por você. Ler é grátis; para rodar, é preciso uma chave da API da empresa. Se você está começando a programar e não acompanha inglês, comece por ele.",
    },
    {
      ...AGENT_EVALS,
      id: "agent-evals", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "Como avaliar o agente que você fez: comece com 20 a 50 tarefas tiradas de falhas reais e leia o que ele fez antes de confiar na nota. Mostra também que acertar uma vez é diferente de acertar sempre. Com números inventados, um agente que acerta metade das vezes, em duas tentativas independentes, acerta ao menos uma em 75% dos casos e as duas em só 25%.",
    },
    {
      title: "Lecture 6 - CS50's Introduction to Artificial Intelligence with Python", author: "Brian Yu e David J. Malan (Harvard)", url: "https://cs50.harvard.edu/ai/notes/6/", checkedOn: "2026-12-23",
      id: "cs50-language", type: "class", language: "en", level: "beginner", minutes: 30, access: "free", essential: false,
      why: "Para ler antes do GPT, se ainda faltam as palavras: notas escritas de uma aula de Harvard sobre linguagem, dos [tokens](glossary:token) à atenção e ao Transformer. O curso pede cerca de um ano de Python.",
    },
    {
      ...MICROGPT,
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
  exercise: {
    id: "first-step-of-each",
    title: "Um passo de cada projeto, no papel",
    minutes: 40,
    task: [
      { kind: "text", text: "Antes de abrir o editor, faça à mão um passo de cada projeto. Tudo é inventado. Depois, quando o seu programa rodar, estes números servem de teste." },
      { kind: "text", text: "Para o GPT, o treino são dois nomes, lia e lila, com um ponto no começo e no fim. Para o RAG, este é o registro de seis perguntas:" },
      {
        kind: "table",
        head: ["Pergunta", "O documento responde?", "O trecho certo veio?", "Resposta"],
        rows: [
          ["1", "sim", "sim", "certa"],
          ["2", "sim", "sim", "errada"],
          ["3", "sim", "não", "inventada"],
          ["4", "sim", "sim", "certa"],
          ["5", "sim", "não", "“não sei”"],
          ["6", "não", "—", "“não sei”"],
        ],
      },
      { kind: "text", text: "Para o agente, a tarefa é reservar uma unidade, e o estoque começa em 4 a cada tentativa. Em cinco tentativas, ele terminou em 3, 3, 2, 4 e 3. Nas cinco, o agente disse “Reservado”." },
      {
        kind: "list",
        items: [
          "Monte a tabela de pares dos dois nomes. Quantos pares há ao todo?",
          "Calcule a chance de o bigrama escrever “lia” e a de escrever “la”, que não está no treino.",
          "No RAG, em quantas das perguntas com resposta no documento a busca trouxe o trecho certo? Em quantas das seis o final foi o que se queria? Você mexe primeiro na busca ou no modelo?",
          "Dê a nota do agente pela frase e pelo estoque. O que aconteceu na terceira tentativa e na quarta?",
          "Escolha um dos três projetos. Escreva o primeiro passo dele, o que fica pronto no fim e como você vai conferir, uma linha para cada.",
        ],
      },
    ],
    doneWhen: "você contou 4 + 5 = 9 pares; achou 1 × 2/3 × 1/2 × 1 = 33% para “lia” e 1 × 1/3 × 1 = 33% para “la”; no RAG, 3 ÷ 5 = 60% na busca e três finais bons, os das perguntas 1, 4 e 6, e escolheu a busca, que falhou em duas, contra uma do modelo; no agente, 5 ÷ 5 = 100% pela frase e 3 ÷ 5 = 60% pelo estoque, com duas reservas na terceira tentativa e nenhuma na quarta; e tem três linhas escritas para o projeto que vai começar.",
  },
  questions: [
    {
      id: "loss-worse-than-guessing",
      question: "O seu modelo escolhe entre 10 opções, e a perda antes do treino é 5. É normal?",
      answer: "Não. Quem chuta por igual entre 10 tem perda ln 10 = 2,30. Com 5, o modelo começa seguro da resposta errada, ou há um defeito na conta. Procure antes de treinar. Veja [Contar pares de letras](lesson:count-the-pairs).",
    },
    {
      id: "train-what-you-can-count",
      question: "Por que treinar um bigrama com gradiente, se contar os pares dá o mesmo resultado, e mais depressa?",
      answer: "Para testar o treino. Como você já sabe onde ele tem de chegar, um resultado bem diferente mostra um defeito. Depois, o mesmo treino serve para um modelo que não dá para resolver contando, como o que tem atenção. Veja [Aprender o que você já sabia contar](lesson:learn-the-same-table).",
    },
    {
      id: "bigger-model-same-error",
      question: "O seu RAG errou 4 de 10 perguntas. Um colega sugere um modelo maior. O que você olha antes?",
      answer: "O registro das quatro: o trecho certo estava no pedido? Se em três delas não estava, um modelo maior não tem de onde tirar a resposta, e o caminho é a busca. Veja [Responder com a fonte](lesson:answer-with-a-source).",
    },
    {
      id: "script-passes-agent-fails",
      question: "Todos os testes com o modelo de mentira passam, e o agente de verdade falha em metade das tarefas. Os testes não prestam?",
      answer: "Prestam: eles mostram que o programa executa, devolve erros e para. A suspeita agora vai para o lado do modelo, como uma descrição de ferramenta confusa. Leia o registro das falhas e meça com tarefas repetidas. Veja [O ciclo com um modelo de mentira](lesson:loop-with-a-script).",
    },
    {
      id: "one-more-point",
      question: "A versão nova passou de 16 para 17 tarefas em 20, e cada tentativa custa o dobro: R$ 0,24 em vez de R$ 0,12. Você troca?",
      answer: "Com só isso, não. Uma tarefa a mais pode ser acaso. O custo por tarefa pronta vai de 2,40 ÷ 16 = R$ 0,15 para 4,80 ÷ 17 = R$ 0,28. Rode mais casos e veja qual tarefa mudou: se for uma em que errar sai muito caro, a resposta pode ser outra. Veja [Uma mudança por vez](lesson:one-change-at-a-time).",
    },
  ],
  complete: true,
};
