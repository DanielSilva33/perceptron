import type { OutsideLink, Point, Stage } from "../types";

const DESCENT: OutsideLink = { title: "Linear regression: Gradient descent", author: "Google (Machine Learning Crash Course)", url: "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent", checkedOn: "2026-12-22" };
const OVERFITTING: OutsideLink = { title: "Overfitting", author: "Google (Machine Learning Crash Course)", url: "https://developers.google.com/machine-learning/crash-course/overfitting/overfitting", checkedOn: "2026-12-22" };
const THREE_SETS: OutsideLink = { title: "Train, Test, and Validation Sets", author: "Jared Wilber, com Brent Werness (MLU-Explain)", url: "https://mlu-explain.github.io/train-test-validation/", checkedOn: "2026-12-22" };
const DOUBLE_DESCENT: OutsideLink = { title: "Deep Double Descent: Where Bigger Models and More Data Hurt", author: "Preetum Nakkiran, Gal Kaplun, Yamini Bansal e outros", url: "https://arxiv.org/abs/1912.02292", checkedOn: "2026-12-22" };
const UNIVESP: OutsideLink = { title: "Aprendizado de Máquinas - Conceitos Básicos de Aprendizado de Máquina", author: "UNIVESP", url: "https://www.youtube.com/watch?v=sLZeBzFPi10", checkedOn: "2026-12-23" };
const D2L_GENERALISATION: OutsideLink = { title: "2.6 Generalização", author: "Dive into Deep Learning (Smola, Zhang, Lipton e Li)", url: "https://pt.d2l.ai/chapter_linear-regression/generalization.html", checkedOn: "2026-12-22" };
const NETWORK_DESCENT: OutsideLink = { title: "Gradient descent, how neural networks learn", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Josh Pullen", url: "https://www.3blue1brown.com/lessons/gradient-descent", checkedOn: "2026-12-22" };
const BACKPROPAGATION: OutsideLink = { title: "Backpropagation, intuitively", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Josh Pullen", url: "https://www.3blue1brown.com/lessons/backpropagation", checkedOn: "2026-12-22" };

/** The cubic through the four deliveries of the lessons: (1, 7), (2, 9), (3, 15) and (4, 17). */
const memorised = (x: number) => 7 + 2 * (x - 1) + 2 * (x - 1) * (x - 2) - (4 / 3) * (x - 1) * (x - 2) * (x - 3);
const MEMORISED: readonly Point[] = Array.from({ length: 46 }, (_, i): Point => [0.5 + i / 10, memorised(0.5 + i / 10)]);

/** Made-up losses by epoch, from the same start: one keeps falling, the other turns up at epoch 8. */
const TRAINING_LOSS: readonly Point[] = Array.from({ length: 21 }, (_, i): Point => [i, 0.5 + 8.5 * Math.exp(-i / 4)]);
const VALIDATION_LOSS: readonly Point[] = TRAINING_LOSS.map(([x, y]): Point => [x, y + 0.05 * x + 0.112 * Math.max(0, x - 6) ** 1.5]);

export const learning: Stage = {
  id: "learning",
  number: 2,
  title: "Como a máquina aprende",
  question: "O que são dados, perda, descida do gradiente, generalização e overfitting?",
  why: "Aprender, para uma máquina, é ajustar números até errar menos nos exemplos, e a parte difícil é acertar também no que ela nunca viu. Aqui você acompanha isso com quatro entregas e uma reta; antes, basta ter a ideia de inclinação e de passo da etapa [A matemática necessária](stage:maths). Se você já trabalha com backend, vai reconhecer o cuidado de não testar com os dados que usou para construir: se já treinou um modelo, leia só [Generalizar ou decorar](lesson:overfitting) e faça o exercício.",
  lessons: [
    {
      id: "examples",
      title: "Dados: exemplos com a resposta ao lado",
      minutes: 3,
      body: [
        { kind: "text", text: "Você quer prever quanto demora uma entrega. Em vez de escrever uma regra, junta entregas que já aconteceram e anota o que sabia antes e o que aconteceu depois:" },
        { kind: "table", head: ["Distância (km)", "Tempo (min)"], rows: [["1", "7"], ["2", "9"], ["3", "15"], ["4", "17"]] },
        { kind: "text", text: "No desenho, cada entrega é um ponto. Veja como eles sobem para a direita: mais longe, mais tempo. É essa relação que o modelo vai procurar." },
        {
          kind: "plot",
          caption: "As quatro entregas da tabela",
          description: "Quatro pontos sobem da esquerda para a direita: 1 quilômetro, 7 minutos; 2 quilômetros, 9 minutos; 3 quilômetros, 15 minutos; 4 quilômetros, 17 minutos.",
          x: "km", y: "minutos", sameScale: false, lines: [], arrows: [],
          points: [{ label: "1 km, 7 min", at: [1, 7], expected: null }, { label: "2 km, 9 min", at: [2, 9], expected: null }, { label: "3 km, 15 min", at: [3, 15], expected: null }, { label: "4 km, 17 min", at: [4, 17], expected: null }],
        },
        { kind: "text", text: "Cada linha é um exemplo. O que se sabe antes, a distância, é o [atributo](glossary:feature). O que se quer prever, o tempo, é o [rótulo](glossary:label). Aprender com exemplos que trazem a resposta se chama [aprendizado supervisionado](glossary:supervised-learning)." },
        { kind: "text", text: "Os quatro exemplos são inventados e vão acompanhar você pela etapa toda. Eles são poucos de propósito: dá para refazer cada conta à mão." },
        { kind: "text", text: "O modelo só conhece o que está na tabela. Se todas as entregas foram de manhã, nada ali fala do trânsito da noite. Se alguém anotou um tempo errado, ele aprende o erro também." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é uma tabela em que uma coluna é a saída esperada, como os casos de um teste parametrizado. A diferença é que aqui os casos não conferem o código: eles o produzem." },
      ],
      standing: {
        known: "Um modelo treinado com dados que não representam a realidade erra quando a encontra, mesmo que vá bem nos exemplos.",
        simplified: "Um problema real tem muitos atributos e milhares de exemplos ou mais. E o rótulo nem sempre vem de uma pessoa: ao treinar com texto, a resposta certa pode ser o próprio pedaço que vem a seguir.",
        debated: "Quais dados é justo e legal usar para treinar, e quem decide o que é um rótulo certo quando as pessoas discordam.",
      },
      sources: [OVERFITTING, THREE_SETS],
    },
    {
      id: "loss",
      title: "Perda: um número para o tamanho do erro",
      minutes: 4,
      body: [
        { kind: "text", text: "Nosso modelo é uma conta: tempo = w × distância + b. O w diz quantos minutos cada quilômetro acrescenta, e o b, quanto se gasta antes de sair do lugar. São os dois [parâmetros](glossary:parameter), e aprender é achar bons valores para eles." },
        { kind: "text", text: "Para dizer se um valor é bom, é preciso medir. Pegue cada previsão, veja a distância até o tempo real, eleve ao quadrado e tire a média. Essa medida é uma [perda](glossary:loss), chamada [erro quadrático médio](glossary:mean-squared-error)." },
        {
          kind: "table",
          head: ["Modelo", "Erros nos quatro exemplos", "Perda"],
          rows: [
            ["Sempre 12 minutos (w = 0, b = 12)", "5, 3, −3, −5", "(25 + 9 + 9 + 25) ÷ 4 = 17"],
            ["w = 3, b = 3", "−1, 0, −3, −2", "(1 + 0 + 9 + 4) ÷ 4 = 3,5"],
            ["w = 3,6, b = 3", "−0,4, 1,2, −1,2, 0,4", "(0,16 + 1,44 + 1,44 + 0,16) ÷ 4 = 0,8"],
          ],
        },
        { kind: "text", text: "O desenho mostra a segunda linha da tabela. Cada ponto é uma entrega, e o traço em pé, do ponto até a reta, é o erro. A perda é a média dos quadrados desses traços:" },
        {
          kind: "plot",
          caption: "Os erros do modelo w = 3, b = 3, um traço para cada entrega",
          description: "Uma reta sobe da esquerda para a direita, e quatro pontos têm um traço até ela. Em 1 quilômetro, o ponto está um pouco acima da reta: erro −1. Em 2 quilômetros, está em cima dela: erro 0. Em 3 quilômetros, está bem acima: erro −3, o traço mais longo. Em 4 quilômetros, está acima: erro −2.",
          x: "km", y: "minutos", sameScale: false, arrows: [],
          lines: [{ label: "reta", points: [[0, 3], [5, 18]] }],
          points: [{ label: "−1", at: [1, 7], expected: 6 }, { label: "0", at: [2, 9], expected: 9 }, { label: "−3", at: [3, 15], expected: 12 }, { label: "−2", at: [4, 17], expected: 15 }],
        },
        { kind: "text", text: "O quadrado faz duas coisas: um erro para menos não cancela um erro para mais, e um erro grande pesa muito mais do que dois pequenos." },
        { kind: "text", text: "Repare que a perda não chega a zero. Nenhuma reta passa pelos quatro pontos, e isso não é um defeito: entregas de verdade variam por motivos que a distância não conta." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a métrica que o treino otimiza, e ele otimiza só ela. O que ficar fora da perda, como custo ou justiça, o treino não vê." },
      ],
      standing: {
        known: "Para estes quatro pontos e esta medida, w = 3,6 e b = 3 é a melhor reta que existe.",
        simplified: "Há muitas perdas. Quando a resposta é uma categoria, e não um número, é comum usar outra, que olha a probabilidade dada à resposta certa. O papel é o mesmo: um número que cai quando o modelo melhora.",
        debated: "Se a perda escolhida mede o que as pessoas querem de fato. Uma perda menor nem sempre é um produto melhor.",
      },
      sources: [DESCENT, NETWORK_DESCENT],
    },
    {
      id: "descent-on-data",
      title: "Descida do gradiente: achar os números sem adivinhar",
      minutes: 4,
      body: [
        { kind: "text", text: "Na lição anterior, os valores de w e b caíram do céu. Agora comece do zero, com w = 0 e b = 0, e deixe a [descida do gradiente](glossary:gradient-descent) procurar. A cada passo, meça para que lado a perda sobe e ande um pouco para o lado contrário." },
        {
          kind: "table",
          head: ["Passo", "w", "b", "Perda"],
          rows: [["0", "0", "0", "161"], ["1", "3,45", "1,20", "5,56"], ["2", "4,01", "1,42", "1,32"], ["10", "4,07", "1,63", "1,11"], ["100", "3,72", "2,65", "0,82"], ["500", "3,60", "3,00", "0,80"]],
        },
        { kind: "text", text: "Estes números saem das nossas quatro entregas, com [taxa de aprendizado](glossary:learning-rate) 0,05. O primeiro passo faz quase todo o trabalho; os outros acertam os detalhes. Veja que o w passa do valor final e volta: os dois números se ajustam juntos, e um compensa o outro." },
        {
          kind: "diagram",
          caption: "De onde vem o primeiro passo",
          steps: [
            { title: "Prever", text: "Com w = 0 e b = 0, a previsão é 0 para todas as entregas." },
            { title: "Medir", text: "A perda é 161. As inclinações são −69 para w e −24 para b." },
            { title: "Andar", text: "w = 0 + 0,05 × 69 = 3,45, e b = 0 + 0,05 × 24 = 1,2." },
            { title: "Repetir", text: "Prever de novo, agora com os valores novos." },
          ],
        },
        { kind: "text", text: "A aula do Google faz o mesmo com sete carros: a perda começa em 303,71 e, depois de seis rodadas, está em 42,17. Outros dados, a mesma receita." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o critério de parada é seu. Um número máximo de passos, ou “parou de melhorar”, como em qualquer laço de repetição que converge." },
      ],
      standing: {
        known: "Com uma reta e o erro quadrático médio, a perda tem um único ponto mais baixo, e a descida chega perto dele se a taxa for pequena o bastante.",
        simplified: "Para uma reta, existe uma fórmula que dá a resposta de uma vez. A descida importa porque funciona também quando não há fórmula, como em uma [rede neural](glossary:neural-network).",
        debated: "Em redes grandes, por que a descida acha soluções tão boas em um terreno tão complicado.",
      },
      sources: [DESCENT, NETWORK_DESCENT],
    },
    {
      id: "batches-and-epochs",
      title: "Lotes e épocas: o ritmo do treino",
      minutes: 3,
      body: [
        { kind: "text", text: "Com quatro exemplos, dá para olhar todos antes de cada passo. Com um milhão, um único passo custaria um milhão de previsões. A saída é olhar só um punhado, andar, e olhar o punhado seguinte." },
        { kind: "text", text: "Esse punhado é um [lote](glossary:batch). Quando todos os exemplos passaram uma vez, terminou uma [época](glossary:epoch). Com 1.000 exemplos:" },
        {
          kind: "table",
          head: ["Tamanho do lote", "Passos em uma época", "Como é cada passo"],
          rows: [["1.000", "1", "Direção exata, mas cara"], ["100", "10", "Direção aproximada, dez vezes mais barata"], ["1", "1.000", "Muito barata, e muito instável"]],
        },
        { kind: "text", text: "Compare os dois grupos do desenho: o que encolhe em um cresce no outro. Lotes menores deixam cada passo barato, e pedem mais passos." },
        {
          kind: "bars",
          caption: "Uma época com 1.000 exemplos, com três tamanhos de lote",
          groups: [
            { title: "Exemplos olhados em cada passo", most: 1000, bars: [{ label: "Lote de 1.000", value: 1000, text: "1.000" }, { label: "Lote de 100", value: 100, text: "100" }, { label: "Lote de 1", value: 1, text: "1" }] },
            { title: "Passos em uma época", most: 1000, bars: [{ label: "Lote de 1.000", value: 1, text: "1" }, { label: "Lote de 100", value: 10, text: "10" }, { label: "Lote de 1", value: 1000, text: "1.000" }] },
          ],
        },
        { kind: "text", text: "Um lote é uma amostra, então a direção que ele aponta é um palpite sobre a direção certa. Muitos passos aproximados costumam chegar antes de poucos passos exatos. É como descer o morro depressa, meio torto, em vez de parar para medir cada passo." },
        { kind: "text", text: "O 3Blue1Brown usa lotes de 100 exemplos ao explicar o treino de uma rede que lê dígitos." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é processamento em lotes, com a mesma troca de sempre entre memória e número de idas. A diferença é que o tamanho do lote muda também o resultado, não só o tempo." },
      ],
      standing: {
        known: "A direção de um lote sorteado é uma estimativa da direção do conjunto todo, e fazer a conta com menos exemplos é mais barato.",
        simplified: "Os exemplos costumam ser embaralhados a cada época, e os treinos reais usam versões da descida que ajustam o passo sozinhas.",
        debated: "Qual é o melhor tamanho de lote. Depende dos dados, do modelo e da máquina, e na prática se descobre testando.",
      },
      sources: [BACKPROPAGATION, NETWORK_DESCENT],
    },
    {
      id: "three-sets",
      title: "Treino, validação e teste: três grupos, três perguntas",
      minutes: 4,
      body: [
        { kind: "text", text: "Um aluno que recebe a prova com o gabarito tira dez e não prova nada. Com um modelo é igual: a nota nos exemplos que ele usou para aprender não diz como ele vai com exemplos novos. Por isso se separam os dados antes de começar." },
        {
          kind: "table",
          head: ["Grupo", "A pergunta que responde", "Quando se usa"],
          rows: [
            ["[Treino](glossary:training-set)", "Quais números fazem a perda cair?", "Em todos os passos"],
            ["[Validação](glossary:validation-set)", "Qual dos modelos que treinei é melhor?", "A cada escolha"],
            ["[Teste](glossary:test-set)", "Quanto ele deve acertar no mundo?", "Uma vez, no fim"],
          ],
        },
        { kind: "text", text: "Por que não bastam dois? Porque escolher também é aprender. Se você testa vinte versões e fica com a melhor, a nota dela tem um pouco de sorte. O grupo de validação paga por essa sorte, e o de teste continua limpo." },
        {
          kind: "diagram",
          caption: "O caminho dos dados",
          steps: [
            { title: "Separar", text: "Antes de tudo, e sem exemplos repetidos entre os grupos." },
            { title: "Treinar", text: "Várias versões, só com o grupo de treino." },
            { title: "Escolher", text: "A versão com a menor perda na validação." },
            { title: "Testar", text: "Uma medida só, que é a que se conta aos outros." },
          ],
        },
        { kind: "text", text: "Se você olhar o teste, não gostar e voltar para ajustar, ele vira mais um grupo de validação. Aí é preciso um teste novo." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): cuidado com o vazamento. O mesmo cliente nos dois grupos, ou um campo preenchido só depois do fato, dá uma nota ótima que desaparece em produção." },
      ],
      standing: {
        known: "Usar o teste para escolher o modelo deixa a nota otimista demais.",
        simplified: "Os grupos costumam ser sorteados. Quando o tempo importa, o certo é treinar com o passado e testar com o que veio depois.",
        debated: "Quanto vale a nota de um LLM em uma prova pública, se as perguntas podem ter aparecido no texto do treino. Isso volta na etapa [Confiança](stage:trust).",
      },
      sources: [THREE_SETS],
    },
    {
      id: "overfitting",
      title: "Generalizar ou decorar",
      minutes: 4,
      body: [
        { kind: "text", text: "A nossa reta erra um pouco em cada entrega, com perda 0,8. Uma curva com mais números para ajustar passa exatamente pelos quatro pontos, com perda zero. Ela é melhor?" },
        {
          kind: "plot",
          caption: "Dois modelos treinados com as mesmas quatro entregas",
          description: "Uma reta sobe devagar, da esquerda para a direita, até 21 minutos em 5 quilômetros. Uma curva tracejada cruza a reta várias vezes, sobe até perto de 17 minutos em 4 quilômetros e depois despenca para 7 minutos em 5 quilômetros.",
          x: "km", y: "minutos", sameScale: false, points: [], arrows: [],
          lines: [{ label: "reta", points: [[0, 3], [5, 21]] }, { label: "curva", points: MEMORISED }],
        },
        {
          kind: "table",
          head: ["Modelo", "Perda nas quatro entregas", "Previsão para 5 km"],
          rows: [["Reta", "0,8", "21 minutos"], ["Curva", "0", "7 minutos"]],
        },
        { kind: "text", text: "Uma entrega de 5 km não leva o mesmo tempo que uma de 1 km. A curva aprendeu os quatro pontos, com os acasos de cada um, e não a relação entre distância e tempo. Isso é [overfitting](glossary:overfitting): ir muito bem no treino e mal no que é novo." },
        { kind: "text", text: "O contrário é a [generalização](glossary:generalization), que é o objetivo de tudo isto: acertar no que não se viu. E há o outro extremo: responder sempre 12 minutos erra em todo lugar, até no treino. É o [underfitting](glossary:underfitting), um modelo simples demais para o que há nos dados." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é o código que passa nos testes porque tem um “if” para cada caso de teste. Tudo verde, e quebra na primeira entrada nova." },
      ],
      standing: {
        known: "Perda baixa no treino não garante perda baixa em dados novos. Um modelo complexo demais e dados que não representam a realidade são duas causas comuns.",
        simplified: "“Mais números para ajustar, mais overfitting” é uma boa primeira regra, mas não vale sempre.",
        debated: "Por que redes enormes generalizam tão bem. Um estudo de 2019 mostrou que, em muitas tarefas, ao aumentar o modelo o resultado em dados novos piora e depois volta a melhorar. O nome disso é [descida dupla](glossary:double-descent), e a causa ainda é estudada.",
      },
      sources: [OVERFITTING, DOUBLE_DESCENT],
    },
    {
      id: "loss-curves",
      title: "Ver o overfitting chegar, e o que fazer",
      minutes: 4,
      body: [
        { kind: "text", text: "Dá para flagrar o momento em que um modelo começa a decorar. Ao fim de cada [época](glossary:epoch), meça a perda nos dois grupos e desenhe as duas:" },
        {
          kind: "plot",
          caption: "A perda ao longo do treino, com números inventados",
          description: "Duas curvas caem juntas no começo. A do treino continua a cair até o fim. A da validação, tracejada, para de cair perto da época 8 e volta a subir.",
          x: "época", y: "perda", sameScale: false, points: [], arrows: [],
          // From the end to the start, so the label is at the start, off the other curve.
          lines: [{ label: "treino", points: [...TRAINING_LOSS].reverse() }, { label: "validação", points: VALIDATION_LOSS }],
        },
        { kind: "text", text: "Enquanto as duas caem, o modelo aprende algo que serve para os dois grupos. Quando a do treino cai e a da validação sobe, ele está aprendendo detalhes que só existem no treino." },
        {
          kind: "table",
          head: ["O que você vê", "O que costuma ser", "O que tentar"],
          rows: [
            ["As duas altas", "Underfitting", "Um modelo maior, atributos melhores ou mais treino"],
            ["Treino baixa, validação subindo", "Overfitting", "Mais dados, um modelo mais simples, [regularização](glossary:regularization), ou parar antes"],
            ["As duas baixas e próximas", "Bom sinal", "Medir no teste, uma vez"],
          ],
        },
        { kind: "text", text: "Parar antes é o que parece: guardar o modelo da época em que a validação foi melhor, aqui perto da 8, e jogar fora o que veio depois." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): são dois gráficos no mesmo painel, e o alerta é a distância entre eles, não o valor de um só." },
      ],
      standing: {
        known: "Curvas que se separam, com a da validação subindo, são o sinal clássico de overfitting.",
        simplified: "Curvas reais tremem, e uma subida pequena pode ser só ruído. Por isso se esperam algumas épocas antes de decidir parar.",
        debated: "A hora certa de parar. O mesmo estudo da descida dupla viu, em alguns casos, a perda em dados novos voltar a melhorar com um treino bem mais longo.",
      },
      sources: [OVERFITTING, DOUBLE_DESCENT],
    },
  ],
  items: [
    {
      ...DESCENT, id: "google-gradient-descent", type: "class", language: "en", level: "beginner", minutes: 15, access: "free", essential: true,
      why: "A descida feita com sete carros e números de verdade em cada passo. Compare com a nossa tabela das entregas.",
    },
    {
      ...THREE_SETS, id: "mlu-three-sets", type: "article", language: "en", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Separa cães de gatos com desenhos, e mostra por que o [teste](glossary:test-set) só se usa no fim.",
    },
    {
      ...OVERFITTING, id: "google-overfitting", type: "class", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "Define overfitting, mostra como ele aparece nas curvas de perda e termina com exercícios.",
    },
    {
      ...UNIVESP, id: "univesp-learning-basics", type: "video", language: "pt", level: "beginner", minutes: 22, access: "free", essential: true,
      why: "Aula em português, de uma universidade pública: os conceitos básicos, os tipos de aprendizado e onde eles são usados. Se você não acompanha inglês, comece por ela.",
    },
    {
      ...D2L_GENERALISATION, id: "d2l-generalisation", type: "class", language: "pt", level: "intermediate", minutes: 20, access: "free", essential: false,
      why: "Em português: curvas simples demais e complexas demais sobre os mesmos pontos, o efeito de ter mais dados e como separar exemplos para a [validação](glossary:validation-set).",
    },
    {
      ...DOUBLE_DESCENT, id: "deep-double-descent", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "Mostra onde a regra “maior decora mais” falha. O resumo já basta para saber o que foi descoberto.",
    },
  ],
  exercise: {
    id: "catch-the-memoriser",
    title: "Desmascare o modelo que decorou",
    minutes: 25,
    task: [
      { kind: "text", text: "Três modelos aprenderam com as quatro entregas das lições (1 km: 7 min; 2 km: 9; 3 km: 15; 4 km: 17). Descubra qual você usaria. Serve papel, planilha ou um programa curto." },
      {
        kind: "table",
        head: ["Modelo", "Como responde"],
        rows: [["Média", "Sempre 12 minutos"], ["Reta", "3,6 × distância + 3"], ["Decoreba", "O tempo da entrega conhecida com a distância mais próxima"]],
      },
      { kind: "text", text: "Entregas que nenhum deles viu:" },
      {
        kind: "table",
        head: ["Grupo", "Distância (km)", "Tempo (min)"],
        rows: [["Validação", "1,2", "9"], ["Validação", "2,4", "12"], ["Validação", "3,8", "15"], ["Teste", "1,4", "9"], ["Teste", "3,4", "14"]],
      },
      {
        kind: "list",
        items: [
          "Calcule a perda do Decoreba nas quatro entregas do treino. As da Média e da Reta estão na lição [Perda](lesson:loss): 17 e 0,8.",
          "Calcule a perda dos três na validação: a média dos erros ao quadrado, nas três entregas.",
          "Escolha um modelo só pela validação.",
          "Agora, e só agora, calcule no teste a perda do modelo que você escolheu.",
        ],
      },
    ],
    doneWhen: "a perda do Decoreba no treino é 0; na validação você tem 6 para a Média, cerca de 1,92 para a Reta e cerca de 5,67 para o Decoreba; a Reta fica com cerca de 1,23 no teste; e você explicou em uma frase por que o modelo com a melhor nota no treino não foi o escolhido.",
  },
  questions: [
    {
      id: "loss-of-two",
      question: "Um modelo prevê 10 e 20, e os valores reais são 12 e 16. Qual é o erro quadrático médio?",
      answer: "Os erros são −2 e 4, e os quadrados, 4 e 16. A média é 10. O erro maior responde por quase tudo: é o efeito do quadrado. Veja [Perda](lesson:loss).",
    },
    {
      id: "steps-per-epoch",
      question: "Você tem 6.000 exemplos e usa lotes de 50. Quantos passos o treino dá em 3 épocas?",
      answer: "360. Uma época tem 6.000 ÷ 50 = 120 passos, e são três. Veja [Lotes e épocas](lesson:batches-and-epochs).",
    },
    {
      id: "test-used-twice",
      question: "Alguém mediu dez versões no grupo de teste e anunciou a nota da melhor. O que há de errado?",
      answer: "O teste foi usado para escolher, então virou validação. A nota da melhor entre dez tem um pouco de sorte e tende a ser otimista. Faltam dados que não participaram de nenhuma escolha.",
    },
    {
      id: "read-the-curves",
      question: "A perda no treino cai a cada época, e a da validação sobe há cinco. O que está acontecendo, e o que você faria?",
      answer: "É [overfitting](glossary:overfitting): o modelo aprende detalhes que só existem no treino. Volte ao modelo da época em que a validação foi melhor. Depois tente mais dados, regularização ou um modelo mais simples.",
    },
    {
      id: "zero-loss",
      question: "Perda zero no treino é uma boa notícia?",
      answer: "Sozinha, não diz nada sobre dados novos. Pode ser um modelo que decorou, como a curva que prevê 7 minutos para 5 km. Também não prova que ele é ruim: só a medida em dados que ele não viu responde.",
    },
  ],
  complete: true,
};
