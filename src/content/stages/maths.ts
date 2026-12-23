import type { OutsideLink, Point, Stage } from "../types";

const VECTORS: OutsideLink = { title: "Vectors", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Kurt Bruns, James Schloss e River Way", url: "https://www.3blue1brown.com/lessons/vectors", checkedOn: "2026-12-22" };
const DOT_PRODUCTS: OutsideLink = { title: "Dot products and duality", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Kurt Bruns e James Schloss", url: "https://www.3blue1brown.com/lessons/dot-products", checkedOn: "2026-12-22" };
const NETWORK: OutsideLink = { title: "But what is a Neural Network?", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Josh Pullen", url: "https://www.3blue1brown.com/lessons/neural-networks", checkedOn: "2026-12-22" };
const DERIVATIVES: OutsideLink = { title: "The paradox of the derivative", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Kurt Bruns", url: "https://www.3blue1brown.com/lessons/derivatives", checkedOn: "2026-12-22" };
const DESCENT: OutsideLink = { title: "Gradient descent, how neural networks learn", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Josh Pullen", url: "https://www.3blue1brown.com/lessons/gradient-descent", checkedOn: "2026-12-22" };
const GPT: OutsideLink = { title: "Transformers, the tech behind LLMs | Deep Learning Chapter 5", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Justin Sun", url: "https://www.3blue1brown.com/lessons/gpt", checkedOn: "2026-12-22" };
const EXPLAINER: OutsideLink = { title: "Transformer Explainer: LLM Transformer Model Visually Explained", author: "Aeree Cho, Grace C. Kim, Alexander Karpekov e outros (Georgia Tech)", url: "https://poloclub.github.io/transformer-explainer/", checkedOn: "2026-12-22" };
const UNIVESP_VECTORS: OutsideLink = { title: "Geometria Analítica e Álgebra Linear - Aula 08 - Vetores no Plano e no Espaço", author: "UNIVESP", url: "https://www.youtube.com/watch?v=GzDLLoLljII", checkedOn: "2026-12-23" };
const UNIVESP_MATRICES: OutsideLink = { title: "Geometria Analítica e Álgebra Linear - Aula 02 - Matrizes I", author: "UNIVESP", url: "https://www.youtube.com/watch?v=0Xcz9IZzb7M", checkedOn: "2026-12-23" };
const D2L_ALGEBRA: OutsideLink = { title: "1.3 Álgebra Linear", author: "Dive into Deep Learning (Smola, Zhang, Lipton e Li)", url: "https://pt.d2l.ai/chapter_preliminaries/linear-algebra.html", checkedOn: "2026-12-22" };
const D2L_CALCULUS: OutsideLink = { title: "1.4 Cálculo", author: "Dive into Deep Learning (Smola, Zhang, Lipton e Li)", url: "https://pt.d2l.ai/chapter_preliminaries/calculus.html", checkedOn: "2026-12-22" };
const D2L_PROBABILITY: OutsideLink = { title: "1.6 Probabilidade e Estatística", author: "Dive into Deep Learning (Smola, Zhang, Lipton e Li)", url: "https://pt.d2l.ai/chapter_preliminaries/probability.html", checkedOn: "2026-12-22" };

/** The error of the examples, (w - 3)², from w = 0 to 6. */
const ERROR: readonly Point[] = Array.from({ length: 31 }, (_, i): Point => [i / 5, (i / 5 - 3) ** 2]);

export const maths: Stage = {
  id: "maths",
  number: 1,
  title: "A matemática necessária",
  question: "Para que servem, aqui, vetores, matrizes, derivadas e probabilidade?",
  why: "Uma rede neural é feita de poucas ideias de matemática, repetidas muitas vezes: listas de números que representam coisas, contas que as comparam e um jeito de saber para que lado corrigir o erro. Aqui você vê para que serve cada uma, primeiro com um desenho e só depois com a conta; basta saber somar, multiplicar e ler um gráfico, e ter passado pela etapa [O mapa](stage:map). Se você já trabalha com backend, vai reconhecer arrays e laços: se também lembra de álgebra linear e cálculo, leia só [a última lição](lesson:maths-together) e faça o exercício.",
  lessons: [
    {
      id: "vectors",
      title: "Vetor: uma lista de números que também é um lugar",
      minutes: 4,
      body: [
        { kind: "text", text: "Um computador não compara “maçã” com “limão”. Ele compara números. Então damos a cada coisa uma lista de números que a descreve. Aqui são duas notas inventadas, de 0 a 5: quanto é doce e quanto é ácida." },
        { kind: "table", head: ["Fruta", "Doce", "Ácida"], rows: [["Maçã", "3", "2"], ["Morango", "4", "2"], ["Limão", "1", "4"]] },
        { kind: "text", text: "Agora use as duas notas como um endereço em um mapa: a primeira diz quanto andar para a direita, e a segunda, quanto subir." },
        {
          kind: "plot",
          caption: "As mesmas três listas, desenhadas",
          description: "Três setas saem do mesmo ponto. As da maçã e do morango apontam quase para o mesmo lado, para a direita e um pouco para cima. A do limão aponta quase toda para cima.",
          x: "doce", y: "ácida", sameScale: true, points: [], lines: [],
          arrows: [{ label: "maçã", from: [0, 0], to: [3, 2] }, { label: "morango", from: [0, 0], to: [4, 2] }, { label: "limão", from: [0, 0], to: [1, 4] }],
        },
        { kind: "text", text: "Essa lista é um [vetor](glossary:vector). O desenho e a lista são a mesma coisa vista de dois jeitos, e a força está em trocar de um para o outro: parecido passa a ser perto, e isso dá para calcular." },
        { kind: "text", text: "Em uma [rede neural](glossary:neural-network), tudo o que entra vira vetor. No GPT-2 small, cada [token](glossary:token) é uma lista de 768 números; no GPT-3, de 12.288. Ninguém consegue desenhar um espaço assim, mas as contas são as mesmas de duas dimensões." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um array de números de tamanho fixo, em que a posição importa. A novidade não é a estrutura, e sim tratá-la como um ponto no espaço." },
      ],
      standing: {
        known: "Vetores podem ser somados e esticados, e as duas operações têm um sentido na lista e no desenho.",
        simplified: "Nas frutas, cada número tem um nome. Em um modelo, os números são ajustados pelo treino, e em geral um número sozinho não tem um significado que dê para ler.",
        debated: "O que cada direção representa dentro de um modelo grande ainda é assunto de pesquisa. Ele volta na etapa [Confiança](stage:trust).",
      },
      sources: [VECTORS, EXPLAINER, GPT],
    },
    {
      id: "dot-product",
      title: "Produto escalar: quanto dois vetores concordam",
      minutes: 4,
      body: [
        { kind: "text", text: "Se parecido é apontar para o mesmo lado, falta uma conta que diga quanto duas setas concordam. Compare a seta “a” com cada uma das outras:" },
        {
          kind: "plot",
          caption: "Três setas comparadas com a seta a",
          description: "A seta a aponta para a direita e um pouco para cima. A seta b aponta para um lado parecido, a seta c forma um ângulo reto com a, e a seta d aponta para o lado oposto.",
          x: "x", y: "y", sameScale: true, points: [], lines: [],
          arrows: [{ label: "a", from: [0, 0], to: [2, 1] }, { label: "b", from: [0, 0], to: [1, 2] }, { label: "c", from: [0, 0], to: [-1, 2] }, { label: "d", from: [0, 0], to: [-2, -1] }],
        },
        { kind: "text", text: "A conta é curta: multiplique os números que estão na mesma posição e some tudo. O resultado é um número só, o [produto escalar](glossary:dot-product)." },
        {
          kind: "table",
          head: ["Com a = (2, 1)", "A conta", "Resultado", "O que diz"],
          rows: [
            ["b = (1, 2)", "2×1 + 1×2", "4", "Positivo: apontam para lados parecidos"],
            ["c = (−1, 2)", "2×(−1) + 1×2", "0", "Zero: formam um ângulo reto, uma não diz nada da outra"],
            ["d = (−2, −1)", "2×(−2) + 1×(−1)", "−5", "Negativo: apontam para lados opostos"],
          ],
        },
        { kind: "text", text: "É a conta que uma rede neural mais repete. Ela serve para perguntar “quanto isto combina com aquilo?”: a entrada com o que um [neurônio](glossary:neuron) procura, ou um token com outro." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um laço que acumula a[i] * b[i]. Uma busca por semelhança em um banco de vetores costuma usar esta conta ou uma parente próxima." },
      ],
      standing: {
        known: "O sinal do resultado diz se os vetores apontam para lados parecidos, se formam um ângulo reto ou se são opostos.",
        simplified: "O resultado também cresce com o tamanho das setas, não só com a concordância. Para medir só a direção, divide-se pelos dois tamanhos.",
        debated: "Na conta, nada. O que se discute é quando “apontar para o mesmo lado” quer dizer mesmo “ter sentido parecido” para uma pessoa.",
      },
      sources: [DOT_PRODUCTS, D2L_ALGEBRA, GPT],
    },
    {
      id: "matrices",
      title: "Matriz: muitas perguntas ao mesmo vetor",
      minutes: 4,
      body: [
        { kind: "text", text: "Um produto escalar faz uma pergunta à entrada e recebe um número. Uma rede precisa fazer muitas perguntas de uma vez. Basta empilhar as listas, uma por linha: essa tabela de números é uma [matriz](glossary:matrix)." },
        { kind: "text", text: "Multiplicar a matriz por um vetor é fazer o [produto escalar](lesson:dot-product) de cada linha com ele. Com as listas da lição anterior e a entrada (2, 1):" },
        {
          kind: "table",
          head: ["Linha da matriz", "Vezes a entrada (2, 1)", "Saída"],
          rows: [["(1, 2)", "1×2 + 2×1", "4"], ["(−1, 2)", "(−1)×2 + 2×1", "0"], ["(−2, −1)", "(−2)×2 + (−1)×1", "−5"]],
        },
        { kind: "text", text: "Entrou uma lista de dois números e saiu uma de três: (4, 0, −5). É isto que uma [camada](glossary:layer) faz: transforma um vetor em outro. Cada linha pertence a um [neurônio](glossary:neuron), e os números da matriz são os [pesos](glossary:weight), que o treino ajusta." },
        {
          kind: "diagram",
          caption: "Uma camada, do começo ao fim",
          steps: [
            { title: "Vetor de entrada", text: "O que a camada recebe." },
            { title: "Vezes a matriz", text: "Um produto escalar por linha." },
            { title: "Mais o viés", text: "Um número por linha, o [viés](glossary:bias), somado ao resultado." },
            { title: "Vetor de saída", text: "A entrada da próxima camada." },
          ],
        },
        { kind: "text", text: "Os números crescem depressa. A rede que o 3Blue1Brown usa para ler dígitos escritos à mão tem 13.002 pesos e vieses. O GPT-3 tem 175 bilhões de pesos, em pouco menos de 28 mil matrizes." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): pense em aplicar a mesma função a todas as linhas de um lote. Uma linha não depende da outra, então as contas podem rodar em paralelo." },
      ],
      standing: {
        known: "A conta principal de uma camada comum é uma matriz vezes um vetor, mais um vetor de vieses.",
        simplified: "Falta um passo: depois da conta, cada saída passa por uma função que não é uma reta. Sem ela, várias camadas valeriam por uma só. Ela fica para a etapa [Redes neurais](stage:neural-networks).",
        debated: "Na conta, nada. O que cada linha de uma matriz aprendeu a procurar é, muitas vezes, difícil de dizer.",
      },
      sources: [NETWORK, D2L_ALGEBRA, GPT],
    },
    {
      id: "derivative",
      title: "Derivada: se eu mexer um pouco aqui, o que muda ali?",
      minutes: 4,
      body: [
        { kind: "text", text: "A rede errou. Ela tem um número que podemos ajustar, chamado w. Vale a pena aumentar ou diminuir? Antes de qualquer fórmula, olhe a curva: ela mostra o erro para cada valor de w." },
        {
          kind: "plot",
          caption: "O erro para cada valor de w, e a inclinação em w = 1",
          description: "Uma curva em forma de U com o ponto mais baixo em w igual a 3, onde o erro é zero. Uma reta tracejada encosta na curva em w igual a 1 e desce para a direita.",
          x: "w", y: "erro", sameScale: false, points: [], arrows: [],
          lines: [{ label: "erro", points: ERROR }, { label: "inclinação −4", points: [[0, 8], [2.25, -1]] }],
        },
        { kind: "text", text: "Em w = 1, a curva desce para a direita. Então aumentar w diminui o erro. A reta tracejada mostra quão íngreme é a descida naquele ponto, e essa inclinação é a [derivada](glossary:derivative)." },
        { kind: "text", text: "Dá para medir sem regra nenhuma: mexa um pouco e veja. O erro desta curva é (w − 3)²." },
        {
          kind: "table",
          head: ["w", "Erro", "Mudança no erro", "Mudança dividida pelo passo"],
          rows: [["1", "4", "ponto de partida", "ponto de partida"], ["1,1", "3,61", "−0,39", "−3,9"], ["1,01", "3,9601", "−0,0399", "−3,99"]],
        },
        { kind: "text", text: "Quanto menor o passo, mais perto de −4. O sinal diz o lado: negativo quer dizer que o erro cai quando w sobe. O tamanho diz a força: ali, o erro cai cerca de 4 vezes o quanto w andou." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um teste de sensibilidade. Você muda um parâmetro de configuração um pouquinho, mede de novo e divide a diferença no resultado pela diferença na configuração." },
      ],
      standing: {
        known: "A derivada é o valor de que essa divisão se aproxima quando o passo diminui, e é a inclinação da reta que encosta na curva.",
        simplified: "Só vale perto do ponto: longe dali, a inclinação é outra. No computador, um passo pequeno demais também estraga a medida, por causa do arredondamento.",
        debated: "Na matemática, nada. É um assunto resolvido há muito tempo.",
      },
      sources: [DERIVATIVES, D2L_CALCULUS],
    },
    {
      id: "gradient",
      title: "Gradiente: para que lado mexer em tudo ao mesmo tempo",
      minutes: 5,
      body: [
        { kind: "text", text: "Imagine que você está em um morro, com neblina, e quer chegar ao vale. Você não vê o caminho, mas sente com os pés para que lado o chão desce. Dá um passo para esse lado, sente de novo e repete." },
        {
          kind: "plot",
          caption: "Descer a curva do erro, um passo de cada vez",
          description: "A mesma curva em forma de U. Três setas descem por ela a partir de w igual a zero, cada uma mais curta do que a anterior, em direção ao ponto mais baixo, em w igual a 3.",
          x: "w", y: "erro", sameScale: false, points: [], lines: [{ label: "erro", points: ERROR }],
          arrows: [{ label: "1", from: [0, 9], to: [1.5, 2.25] }, { label: "2", from: [1.5, 2.25], to: [2.25, 0.5625] }, { label: "3", from: [2.25, 0.5625], to: [2.625, 0.140625] }],
        },
        { kind: "text", text: "Com um número só, a [derivada](lesson:derivative) diz o lado. Uma rede tem milhares ou bilhões de números, e cada um tem a sua derivada. A lista de todas elas é o [gradiente](glossary:gradient). É um vetor, e aponta para onde o erro mais sobe. Por isso andamos ao contrário." },
        { kind: "text", text: "O tamanho do passo é a derivada vezes um número que nós escolhemos, a [taxa de aprendizado](glossary:learning-rate). No desenho ela é 0,25:" },
        {
          kind: "table",
          head: ["Passo", "w antes", "Derivada", "w depois"],
          rows: [["1", "0", "−6", "0 − 0,25 × (−6) = 1,5"], ["2", "1,5", "−3", "1,5 − 0,25 × (−3) = 2,25"], ["3", "2,25", "−1,5", "2,25 − 0,25 × (−1,5) = 2,625"]],
        },
        { kind: "text", text: "Os passos ficam menores sozinhos, porque o chão fica menos inclinado perto do vale. Com uma taxa grande demais, o passo pula o vale e pode até subir do outro lado. Repetir isso até o erro parar de cair se chama [descida do gradiente](glossary:gradient-descent), e é assim que uma rede aprende." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um laço de controle. Mede o erro, corrige na direção contrária e repete; com um ganho alto demais, o sistema oscila em vez de se acertar." },
      ],
      standing: {
        known: "Perto de um ponto, andar contra o gradiente é o jeito de fazer o erro cair mais depressa.",
        simplified: "A curva tem um vale só. Em uma rede, o terreno tem muitas dimensões, e a descida pode parar em um vale que não é o mais fundo. Como se calculam todas as derivadas de uma vez fica para a etapa [Redes neurais](stage:neural-networks).",
        debated: "Quanto um vale que não é o mais fundo atrapalha, na prática, em redes muito grandes.",
      },
      sources: [DESCENT, D2L_CALCULUS],
    },
    {
      id: "probability",
      title: "Probabilidade: dizer quanto se espera de cada resposta",
      minutes: 4,
      body: [
        { kind: "text", text: "Jogue uma moeda dez vezes, e podem sair sete caras. Jogue dez mil vezes, e a parte de caras fica perto da metade. A probabilidade é isto: não diz o que vai sair agora, diz o que esperar no conjunto." },
        { kind: "text", text: "Um modelo de linguagem precisa dela porque quase nunca há uma única continuação certa. Em vez de uma resposta, ele dá uma [distribuição](glossary:distribution): um número para cada opção, nenhum negativo, com soma 1." },
        { kind: "text", text: "Mas as contas da rede terminam em notas soltas, que podem ser negativas e somar qualquer coisa. Uma função chamada [softmax](glossary:softmax) transforma as notas em probabilidades: quem tem nota maior fica com a parte maior." },
        {
          kind: "table",
          head: ["Próximo token", "Nota da rede", "Depois do softmax"],
          rows: [["quente", "2", "67%"], ["bom", "1", "24%"], ["frio", "0", "9%"]],
        },
        { kind: "text", text: "Desenhadas, as três probabilidades são partes de um todo. Junte as barras, uma no fim da outra, e elas enchem a largura inteira, que é 100%:" },
        {
          kind: "bars",
          caption: "A mesma lista, depois do softmax",
          groups: [{ title: "Probabilidade do próximo token", most: 100, bars: [{ label: "quente", value: 67, text: "67%" }, { label: "bom", value: 24, text: "24%" }, { label: "frio", value: 9, text: "9%" }] }],
        },
        { kind: "text", text: "Falta uma palavra: condicional. A chance de “quente” não é fixa; ela depende do que veio antes. Depois de “O café está” é alta; depois de “O sorvete está”, é baixa. O que um LLM calcula é a probabilidade do próximo token, dado o texto até ali." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é como normalizar pesos de um balanceador para que somem 100%. A diferença é que o softmax aceita notas negativas, e o que conta é a distância entre as notas, não a proporção entre elas." },
      ],
      standing: {
        known: "O softmax sempre devolve números entre 0 e 1 que somam 1, e mantém a ordem das notas.",
        simplified: "As notas são inventadas. E 67% é o que o modelo calcula, não uma garantia de que ele acerta 67% das vezes.",
        debated: "Até que ponto as probabilidades de um modelo servem como medida da confiança que ele merece.",
      },
      sources: [D2L_PROBABILITY, GPT, EXPLAINER],
    },
    {
      id: "maths-together",
      title: "As peças juntas, em uma volta do treino",
      minutes: 3,
      body: [
        { kind: "text", text: "Cada peça desta etapa responde a uma pergunta. Junte as respostas na ordem, e você tem uma volta do treino de uma rede." },
        {
          kind: "table",
          head: ["Peça", "Para que serve na rede"],
          rows: [
            ["[Vetor](lesson:vectors)", "Representar o que entra, e o que passa de uma camada para outra"],
            ["[Produto escalar](lesson:dot-product)", "Medir quanto a entrada combina com o que se procura"],
            ["[Matriz](lesson:matrices)", "Guardar os pesos e fazer muitos produtos escalares de uma vez"],
            ["[Probabilidade](lesson:probability)", "Dizer quanto o modelo espera de cada resposta"],
            ["[Derivada](lesson:derivative)", "Saber como o erro muda quando um peso muda"],
            ["[Gradiente](lesson:gradient)", "Saber para que lado mexer em todos os pesos"],
          ],
        },
        {
          kind: "diagram",
          caption: "Uma volta do treino",
          steps: [
            { title: "Calcular", text: "O vetor de entrada passa pelas matrizes, e saem notas." },
            { title: "Comparar", text: "As notas viram probabilidades, e o erro diz quão longe elas estão do certo." },
            { title: "Medir", text: "O gradiente diz como cada peso afeta o erro." },
            { title: "Ajustar", text: "Cada peso anda um pouco para o lado contrário, e tudo recomeça." },
          ],
        },
        { kind: "text", text: "Para responder, um modelo já treinado usa só o começo: vetores, matrizes e probabilidades. O gradiente é do treino. É a mesma divisão que você viu em [Treinar é uma coisa, responder é outra](lesson:training-and-answering)." },
        { kind: "text", text: "Se uma peça ainda parece solta, siga em frente mesmo assim. Todas voltam na etapa [Como a máquina aprende](stage:learning), com dados de verdade." },
      ],
      standing: {
        known: "Essas peças são a base do treino das redes neurais, das pequenas às de um LLM.",
        simplified: "Um treino real usa muitos exemplos por volta e versões melhores da descida. A ordem das peças é a mesma.",
        debated: "Quanto dessa matemática é preciso saber para usar bem um modelo. Para esta trilha, a ideia de cada peça basta.",
      },
      sources: [NETWORK, DESCENT, GPT],
    },
  ],
  items: [
    {
      ...VECTORS, id: "3b1b-vectors", type: "article", language: "en", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "O melhor lugar para ligar a lista de números ao desenho. Comece por aqui.",
    },
    {
      ...NETWORK, id: "3b1b-neural-network", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "Monta uma rede que lê dígitos e mostra onde entram os vetores, as [matrizes](glossary:matrix) e os pesos.",
    },
    {
      ...DESCENT, id: "3b1b-gradient-descent", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "Mostra para que serve o [gradiente](glossary:gradient) na mesma rede dos dígitos, e diz também onde o método falha.",
    },
    {
      ...D2L_PROBABILITY, id: "d2l-probability", type: "class", language: "pt", level: "intermediate", minutes: 30, access: "free", essential: true,
      why: "Em português, com código: começa com moedas e chega à probabilidade condicional. As primeiras seções bastam para esta etapa.",
    },
    {
      ...UNIVESP_VECTORS, id: "univesp-vectors", type: "video", language: "pt", level: "beginner", minutes: 21, access: "free", essential: false,
      why: "Aula em português, de um curso de engenharia de uma universidade pública: vetores no plano e no espaço. Se você não acompanha inglês, comece por ela.",
    },
    {
      ...UNIVESP_MATRICES, id: "univesp-matrices", type: "video", language: "pt", level: "beginner", minutes: 22, access: "free", essential: false,
      why: "Aula em português, do mesmo curso: o que é uma [matriz](glossary:matrix), como somar e como multiplicar, a conta que uma camada da rede faz. Não pede cálculo.",
    },
    {
      ...D2L_ALGEBRA, id: "d2l-linear-algebra", type: "class", language: "pt", level: "intermediate", minutes: 35, access: "free", essential: false,
      why: "Em português, com código para rodar: vetores, matrizes e produto escalar, com exercícios. Pode pular a parte de autovetores.",
    },
    {
      ...D2L_CALCULUS, id: "d2l-calculus", type: "class", language: "pt", level: "intermediate", minutes: 25, access: "free", essential: false,
      why: "Em português: da derivada ao [gradiente](glossary:gradient). Mostra também o que acontece ao medir uma derivada com passos cada vez menores.",
    },
  ],
  exercise: {
    id: "descend-by-hand",
    title: "Desça a curva você mesmo",
    minutes: 25,
    task: [
      { kind: "text", text: "Faça a descida do gradiente com um número só. O erro é (w − 3)², e a derivada dele é 2 × (w − 3). Use uma planilha ou um programa curto; os três primeiros passos podem ser no papel." },
      {
        kind: "list",
        items: [
          "Confira a derivada em w = 0. Calcule o erro em 0 e em 0,001, e divida a diferença por 0,001. O resultado deve ficar bem perto de −6.",
          "Comece em w = 0, com taxa de aprendizado 0,1. A cada passo, o novo w é w − 0,1 × 2 × (w − 3). Anote os três primeiros valores.",
          "Repita até w ficar a menos de 0,01 de 3, e conte os passos.",
          "Recomece em w = 0 com taxa 1,1 e faça quatro passos. Veja para onde w vai.",
        ],
      },
      { kind: "text", text: "Na planilha, ponha 0 na célula A1. Em A2, escreva =A1-0,1*2*(A1-3) e copie a fórmula para baixo. Se a sua planilha usa ponto nos decimais, troque a vírgula por ponto." },
    ],
    doneWhen: "os três primeiros valores são 0,6, 1,08 e 1,464; o passo 26 é o primeiro a menos de 0,01 de 3; e você explicou em uma frase por que, com taxa 1,1, w se afasta de 3 a cada passo.",
  },
  questions: [
    {
      id: "compute-dot-product",
      question: "Qual é o produto escalar de (1, 2) e (4, −2)? O que ele diz sobre as duas setas?",
      answer: "1×4 + 2×(−2) = 0. As setas formam um ângulo reto: uma não aponta nem a favor nem contra a outra. Veja [Produto escalar](lesson:dot-product).",
    },
    {
      id: "count-weights",
      question: "Uma camada recebe um vetor de 3 números e devolve um de 2. Quantos pesos e quantos vieses ela tem?",
      answer: "Seis pesos e dois vieses. A matriz tem uma linha para cada saída e um número para cada entrada: 2 × 3 = 6. O viés é um por saída.",
    },
    {
      id: "which-way",
      question: "A derivada do erro em relação a um peso é 4. Para o erro cair, o peso deve subir ou descer? E se ele andar 0,01 para esse lado, quanto o erro muda?",
      answer: "Deve descer: com derivada positiva, o erro sobe quando o peso sobe. Se o peso descer 0,01, o erro cai cerca de 0,04, que é 4 × 0,01. O valor é aproximado, porque a inclinação muda ao longo da curva.",
    },
    {
      id: "why-small-steps",
      question: "Se o gradiente já diz a direção, por que não dar logo um passo enorme?",
      answer: "Porque ele só vale perto de onde foi medido. Longe dali, a inclinação é outra, e um passo grande pode pular o vale e aumentar o erro. É o que acontece com a taxa 1,1 no exercício.",
    },
    {
      id: "what-percent-means",
      question: "Um modelo dá 67% para o próximo token. Isso garante que ele acerta 67% das vezes?",
      answer: "Não. O [softmax](glossary:softmax) garante só que os números ficam entre 0 e 1 e somam 1. Se eles combinam com a frequência real dos acertos é outra pergunta, que só se responde medindo.",
    },
  ],
  complete: true,
};
