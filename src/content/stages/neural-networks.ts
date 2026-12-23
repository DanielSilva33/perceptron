import type { OutsideLink, Point, Stage } from "../types";

const NETWORK: OutsideLink = { title: "But what is a neural network? | Deep learning chapter 1", author: "3Blue1Brown", url: "https://www.youtube.com/watch?v=aircAruvnKk", checkedOn: "2026-12-22" };
const BACKPROPAGATION: OutsideLink = { title: "Backpropagation, intuitively", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Josh Pullen", url: "https://www.3blue1brown.com/lessons/backpropagation", checkedOn: "2026-12-22" };
const D2L_BACKPROPAGATION: OutsideLink = { title: "4.3 Retropropagação", author: "Dive into Deep Learning (Smola, Zhang, Lipton e Li)", url: "https://pt.d2l.ai/chapter_multilayer-perceptrons/backprop.html", checkedOn: "2026-12-22" };
const CS231N: OutsideLink = { title: "CS231n Deep Learning for Computer Vision", author: "Stanford (CS231n)", url: "https://cs231n.github.io/neural-networks-1/", checkedOn: "2026-12-22" };
const UNIVESP_BACKPROPAGATION: OutsideLink = { title: "Redes Neurais - Fundamentos e derivação do algoritmo de retropropagação", author: "UNIVESP", url: "https://www.youtube.com/watch?v=_Lj4DOv-4wQ", checkedOn: "2026-12-23" };
const UNIVESP_TRAINING: OutsideLink = { title: "Redes Neurais - Métodos otimizados para treinamento das redes MLP e regularização", author: "UNIVESP", url: "https://www.youtube.com/watch?v=p26ivZRwyRM", checkedOn: "2026-12-23" };
const DEPTH: OutsideLink = { title: "Benefits of depth in neural networks", author: "Matus Telgarsky", url: "https://arxiv.org/abs/1602.04485", checkedOn: "2026-12-22" };

/** The fold of the depth lesson, applied three times: zero at the even eighths, one at the odd ones. It ends one step
 * back, on the last peak, where its label is off the line. */
const FOLDED: readonly Point[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 7].map((i): Point => [i / 8, i % 2]);

export const neuralNetworks: Stage = {
  id: "neural-networks",
  number: 3,
  title: "Redes neurais",
  question: "O que são um neurônio, uma camada e a retropropagação, e por que a profundidade funciona?",
  why: "Quase toda a IA de que se fala hoje, do leitor de dígitos ao chat, é feita da mesma peça pequena, repetida muitas vezes: aqui você monta uma, liga várias e vê como o erro ensina todas ao mesmo tempo. Antes, é preciso saber o que são perda e descida do gradiente, da etapa [Como a máquina aprende](stage:learning), e o produto escalar, da etapa [A matemática necessária](stage:maths). Se você já trabalha com backend, pense em funções pequenas, compostas em sequência: se já sabe o que é um neurônio, comece por [Por que uma camada no meio](lesson:hidden-layer).",
  lessons: [
    {
      id: "neuron",
      title: "Um neurônio: pesar, somar e comparar",
      minutes: 3,
      body: [
        { kind: "text", text: "Você decide se vai de bicicleta. O sol conta a favor, a distância conta contra, e você já tem uma vontade de ir, com sol ou sem. Um [neurônio](glossary:neuron) artificial decide assim: dá um [peso](glossary:weight) a cada entrada, soma tudo e acrescenta um número fixo, o [viés](glossary:bias)." },
        {
          kind: "table",
          head: ["Parte", "Valor", "Peso", "Conta"],
          rows: [["Sol, de 0 a 1", "1", "3", "1 × 3 = 3"], ["Distância, em km", "4", "−1", "4 × (−1) = −4"], ["Viés (a vontade)", "sempre", "2", "+2"], ["Soma", "—", "—", "3 − 4 + 2 = 1"]],
        },
        { kind: "text", text: "No desenho, as entradas estão à esquerda e o peso está em cada seta. Siga as três setas até a soma:" },
        {
          kind: "network",
          caption: "O neurônio da bicicleta, com sol e a 4 km",
          description: "Três setas chegam a um círculo só. Sol, com valor 1, chega com peso 3. Distância, com valor 4, chega com peso −1. Viés, que é fixo, chega com 2. O círculo da Soma tem 1.",
          layers: [[{ label: "Sol", value: "1" }, { label: "Distância", value: "4" }, { label: "Viés", value: "fixo" }], [{ label: "Soma", value: "1" }]],
          links: [{ from: "Sol", to: "Soma", label: "3" }, { from: "Distância", to: "Soma", label: "−1" }, { from: "Viés", to: "Soma", label: "2" }],
        },
        { kind: "text", text: "Deu 1, acima de zero: vá. A 6 km, daria −1: fique. O peso positivo empurra para o sim, o negativo, para o não, e o viés diz quão fácil é convencer o neurônio." },
        { kind: "text", text: "Pesos e viés são o que o treino ajusta. Aqui eles são inventados; em uma rede, eles saem da [descida do gradiente](lesson:descent-on-data)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é uma função pura, um [produto escalar](lesson:dot-product) mais uma constante. Parece um cálculo de pontuação de risco, só que ninguém escolhe os pesos à mão." },
      ],
      standing: {
        known: "O neurônio artificial faz uma soma com pesos, junta um viés e passa o resultado por uma função simples, que é o assunto da próxima lição.",
        simplified: "O nome vem do cérebro, mas a semelhança é pouca. Um neurônio de verdade é muito mais complicado do que esta conta.",
        debated: "Até onde vale comparar redes artificiais com o cérebro. Para entender esta etapa, a comparação não é necessária.",
      },
      sources: [NETWORK, CS231N],
    },
    {
      id: "activation",
      title: "Ativação: a dobra que faz a diferença",
      minutes: 4,
      body: [
        { kind: "text", text: "Ligue dois neurônios em sequência. O primeiro multiplica por 2, e o segundo, por 3. O resultado é multiplicar por 6, e um neurônio só faria isso. Empilhar contas assim não acrescenta nada: cem delas valem por uma." },
        { kind: "text", text: "A saída é pôr, depois de cada soma, uma função que não seja uma reta. Ela se chama [função de ativação](glossary:activation). Duas são famosas:" },
        {
          kind: "table",
          head: ["Soma que chega", "Com a ReLU", "Com a sigmoide"],
          rows: [["−4", "0", "0,02"], ["−2", "0", "0,12"], ["0", "0", "0,50"], ["2", "2", "0,88"], ["4", "4", "0,98"]],
        },
        { kind: "text", text: "A [ReLU](glossary:relu) é a mais simples possível: se a soma é negativa, vira zero; se não, passa como está. A [sigmoide](glossary:sigmoid) espreme qualquer número entre 0 e 1, em uma curva em forma de S." },
        {
          kind: "plot",
          caption: "A ReLU, desenhada: uma reta com uma dobra",
          description: "A ReLU fica em zero até o meio do desenho, dobra e sobe em linha reta.",
          x: "soma", y: "saída", sameScale: false, points: [], arrows: [],
          lines: [{ label: "ReLU", points: [[-4, 0], [0, 0], [4, 4]] }],
        },
        { kind: "text", text: "Uma dobra só parece pouco. Mas muitas dobras, em lugares diferentes, desenham quase qualquer forma, como uma curva feita de pedaços de reta." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a ReLU é Math.max(0, x). Quase nada de código, e é ela que impede a rede inteira de ser simplificada para uma única multiplicação de matriz." },
      ],
      standing: {
        known: "Sem uma ativação que não seja uma reta, uma rede de muitas camadas equivale a uma de uma camada só.",
        simplified: "Há outras ativações, e várias são versões mais suaves da ReLU. As notas de Stanford indicam a ReLU como a escolha usual.",
        debated: "Qual é a melhor ativação. A resposta vem de experimentos, e não de uma teoria que a preveja.",
      },
      sources: [CS231N, NETWORK],
    },
    {
      id: "layers",
      title: "Camadas: neurônios lado a lado, e em fila",
      minutes: 3,
      body: [
        { kind: "text", text: "Um neurônio dá um número. Ponha vários lado a lado, todos olhando a mesma entrada, cada um com os seus pesos: é uma [camada](glossary:layer), e ela dá uma lista de números. A lista entra na camada seguinte. As que ficam entre a entrada e a saída se chamam [camadas ocultas](glossary:hidden-layer)." },
        { kind: "text", text: "O exemplo mais conhecido é a rede que o 3Blue1Brown usa para ler um dígito escrito à mão, em uma imagem de 28 por 28 pontos:" },
        {
          kind: "diagram",
          caption: "Da imagem ao dígito",
          steps: [
            { title: "Entrada: 784", text: "Um número para cada ponto da imagem." },
            { title: "Oculta: 16", text: "Dezesseis neurônios, e cada um olha os 784 pontos." },
            { title: "Oculta: 16", text: "Olham os 16 resultados anteriores." },
            { title: "Saída: 10", text: "Um número para cada dígito, de 0 a 9. O maior é a resposta." },
          ],
        },
        { kind: "text", text: "Quantos números o treino precisa ajustar? Cada neurônio tem um peso por entrada e um viés:" },
        {
          kind: "table",
          head: ["Camada", "Pesos", "Vieses", "Total"],
          rows: [["Primeira oculta", "784 × 16 = 12.544", "16", "12.560"], ["Segunda oculta", "16 × 16 = 256", "16", "272"], ["Saída", "16 × 10 = 160", "10", "170"], ["Rede toda", "12.960", "42", "13.002"]],
        },
        { kind: "text", text: "Usar a rede é ir da esquerda para a direita, uma camada de cada vez. Esse caminho se chama [passagem para a frente](glossary:forward-pass)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um pipeline em que a saída de um estágio é a entrada do próximo. Cada estágio é uma [multiplicação de matriz](lesson:matrices), e o formato do vetor é o contrato entre eles." },
      ],
      standing: {
        known: "Em uma rede deste tipo, o número de parâmetros se calcula só com o tamanho das camadas.",
        simplified: "Aqui todo neurônio olha todas as saídas da camada anterior. Há redes com outras ligações; a mais importante para nós vem na etapa [Transformers](stage:transformers).",
        debated: "O que cada camada passa a representar. É tentador dizer “esta vê bordas, aquela vê formas”, mas o que uma rede aprende nem sempre combina com a história que contamos.",
      },
      sources: [NETWORK, CS231N],
    },
    {
      id: "hidden-layer",
      title: "Por que uma camada no meio",
      minutes: 4,
      body: [
        { kind: "text", text: "Uma luz tem dois interruptores e acende quando só um deles está ligado. Parece fácil, mas um neurônio sozinho não consegue: se ligar o primeiro ajuda e ligar o segundo ajuda, ligar os dois ajuda ainda mais. Somar não sabe dizer “um ou outro, mas não os dois”." },
        { kind: "text", text: "Ponha dois neurônios com [ReLU](glossary:relu) no meio. O A soma os interruptores. O B também soma, mas tira 1, então só acorda quando os dois estão ligados. A saída é A − 2 × B:" },
        {
          kind: "table",
          head: ["Interruptores", "A = ReLU(soma)", "B = ReLU(soma − 1)", "Saída = A − 2 × B"],
          rows: [["0 e 0", "0", "0", "0"], ["1 e 0", "1", "0", "1"], ["0 e 1", "1", "0", "1"], ["1 e 1", "2", "1", "0"]],
        },
        { kind: "text", text: "O desenho é a última linha da tabela, com os dois ligados. Siga as setas: A chega à saída com 2, B tira 2 × 1, e sobra 0." },
        {
          kind: "network",
          caption: "A rede com os dois interruptores ligados: a luz não acende",
          description: "Três colunas de círculos. À esquerda, os interruptores, Primeiro e Segundo, os dois com valor 1. No meio, A, com valor 2, e B, com valor 1. À direita, a Saída, com 0. De cada interruptor sai uma seta de peso 1 para A e outra de peso 1 para B. De A sai uma seta de peso 1 para a saída, e de B, uma de peso −2.",
          layers: [[{ label: "Primeiro", value: "1" }, { label: "Segundo", value: "1" }], [{ label: "A", value: "2" }, { label: "B", value: "1" }], [{ label: "Saída", value: "0" }]],
          links: [
            { from: "Primeiro", to: "A", label: "1" }, { from: "Primeiro", to: "B", label: "1" },
            { from: "Segundo", to: "A", label: "1" }, { from: "Segundo", to: "B", label: "1" },
            { from: "A", to: "Saída", label: "1" }, { from: "B", to: "Saída", label: "−2" },
          ],
        },
        { kind: "text", text: "A camada do meio não deu a resposta. Ela trocou a pergunta: em vez de “como estão os interruptores?”, a saída recebeu “há algum ligado?” e “estão os dois?”. Com essas duas informações, uma soma simples resolve." },
        { kind: "text", text: "É para isso que serve uma camada oculta: criar uma descrição nova da entrada, em que o problema fica mais fácil. E quem escolhe a descrição é o treino, não o programador." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a luz é um XOR. A camada do meio faz o papel dos campos derivados que você calcularia antes de aplicar uma regra, mas eles são aprendidos." },
      ],
      standing: {
        known: "Um neurônio sozinho não calcula o XOR, e uma camada oculta basta para isso.",
        simplified: "Os pesos foram escolhidos à mão para a conta ficar limpa. O treino pode achar outros, que dão o mesmo resultado e são mais difíceis de ler.",
        debated: "Na conta, nada. O que se pesquisa é como ler as descrições que uma rede grande cria. Isso volta na etapa [Confiança](stage:trust).",
      },
      sources: [CS231N],
    },
    {
      id: "backpropagation",
      title: "Retropropagação: dividir a culpa, de trás para a frente",
      minutes: 5,
      body: [
        { kind: "text", text: "A rede errou, e tem 13.002 números. Quanto cada um contribuiu? Mexer em um de cada vez e medir de novo funcionaria, mas seriam 13.002 medições para um único passo. A [retropropagação](glossary:backpropagation) acha tudo de uma vez, começando pelo erro e voltando." },
        { kind: "text", text: "Veja na menor rede possível, com um neurônio em cada camada e sem viés. A entrada é x = 2, os pesos são w₁ = 1 e w₂ = 3, e a resposta certa é 4." },
        {
          kind: "table",
          head: ["Para a frente", "Conta", "Valor"],
          rows: [["Neurônio do meio, h", "ReLU(w₁ × x) = 1 × 2", "2"], ["Saída, y", "w₂ × h = 3 × 2", "6"], ["Perda", "(y − 4)²", "4"]],
        },
        { kind: "text", text: "No desenho, a mesma conta vai da esquerda para a direita:" },
        {
          kind: "network",
          caption: "Para a frente: cada círculo tem o seu valor",
          description: "Quatro círculos em fila, com setas da esquerda para a direita. x vale 2. A seta w₁ = 1 leva a h, que vale 2. A seta w₂ = 3 leva a y, que vale 6. A seta (y − 4)² leva à Perda, que vale 4.",
          layers: [[{ label: "x", value: "2" }], [{ label: "h", value: "2" }], [{ label: "y", value: "6" }], [{ label: "Perda", value: "4" }]],
          links: [{ from: "x", to: "h", label: "w₁ = 1" }, { from: "h", to: "y", label: "w₂ = 3" }, { from: "y", to: "Perda", label: "(y − 4)²" }],
        },
        { kind: "text", text: "Agora volte. Em cada linha, pergunte: se isto subir um pouquinho, quanto a perda sobe? Cada resposta usa uma que já foi achada em uma linha acima." },
        {
          kind: "table",
          head: ["Para trás", "Conta", "Inclinação"],
          rows: [
            ["Saída, y", "2 × (6 − 4)", "4"],
            ["Peso w₂", "a de y, vezes h: 4 × 2", "8"],
            ["Neurônio do meio, h", "a de y, vezes w₂: 4 × 3", "12"],
            ["Peso w₁", "a de h, vezes x: 12 × 2", "24"],
          ],
        },
        { kind: "text", text: "Agora as setas do desenho apontam para trás. Comece pela direita, em y, e multiplique pelo que está em cada seta:" },
        {
          kind: "network",
          caption: "Para trás: cada círculo tem a sua inclinação",
          description: "As setas vão da direita para a esquerda. À direita está y, com inclinação 4. Uma seta ×3 leva a h, com 12, e outra, ×2, leva a w₂, com 8. De h sai mais uma seta ×2, que leva a w₁, com 24.",
          layers: [[{ label: "w₁", value: "24" }], [{ label: "h", value: "12" }, { label: "w₂", value: "8" }], [{ label: "y", value: "4" }]],
          links: [{ from: "y", to: "h", label: "×3" }, { from: "y", to: "w₂", label: "×2" }, { from: "h", to: "w₁", label: "×2" }],
        },
        { kind: "text", text: "Todas são positivas, então os dois pesos devem descer. Com taxa 0,01, w₁ vira 0,76 e w₂ vira 2,92. Calcule a saída de novo: cerca de 4,44, e a perda cai de 4 para cerca de 0,19." },
        { kind: "text", text: "Multiplicar os efeitos ao longo do caminho é a [regra da cadeia](glossary:chain-rule). É toda a matemática que há aqui. A retropropagação calcula as inclinações; quem anda é a [descida do gradiente](glossary:gradient-descent)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é percorrer um grafo de dependências na ordem inversa, guardando resultados para não refazer contas. Para ver isso virar código, há o vídeo de Andrej Karpathy sobre o micrograd, no conteúdo extra desta etapa." },
      ],
      standing: {
        known: "A retropropagação dá o gradiente exato da perda, e reaproveita as contas de uma camada na anterior.",
        simplified: "Quando um neurônio alimenta vários outros, a sua inclinação é a soma do que volta de cada um. E, se a ReLU deu zero, nada volta por ali: a inclinação daquele caminho é zero.",
        debated: "Se o cérebro aprende de um jeito parecido. Para as redes artificiais, não há dúvida de que funciona.",
      },
      sources: [BACKPROPAGATION],
    },
    {
      id: "depth",
      title: "Por que a profundidade funciona",
      minutes: 5,
      body: [
        { kind: "text", text: "Dobre uma folha ao meio e fure: ficam dois furos. Dobre três vezes, e o mesmo furo vira oito. Cada dobra multiplica o que as anteriores fizeram. Camadas também podem fazer isso." },
        { kind: "text", text: "Pegue uma camada de dois neurônios que faz uma dobra: a saída sobe de 0 a 1 e volta a 0. Agora passe a saída por outra camada igual, e por mais uma. O desenho ganha dentes:" },
        {
          kind: "plot",
          caption: "A mesma dobra, aplicada três vezes",
          description: "Uma linha em zigue-zague, com quatro dentes iguais, que sobe de zero a um e volta a zero quatro vezes.",
          x: "entrada", y: "saída", sameScale: false, points: [], arrows: [],
          lines: [{ label: "3 camadas", points: FOLDED }],
        },
        {
          kind: "table",
          head: ["Dobras em fila", "Neurônios usados", "Pedaços de reta", "Neurônios em uma camada só"],
          rows: [["1", "2", "2", "2"], ["3", "6", "8", "pelo menos 7"], ["10", "20", "1.024", "pelo menos 1.023"]],
        },
        { kind: "text", text: "Em uma camada só, cada neurônio com ReLU acrescenta no máximo uma dobra ao desenho, então os pedaços se somam. Em fila, eles se multiplicam. Vinte neurônios em fila fazem o que uma camada única só faz com mais de mil." },
        { kind: "text", text: "Há uma prova geral dessa ideia: Matus Telgarsky mostrou que existem redes profundas que redes bem mais rasas não conseguem imitar, a não ser que fiquem exponencialmente maiores." },
        { kind: "text", text: "Isso explica por que a profundidade pode ajudar, não por que ajuda em fotos ou textos. Uma explicação comum é que o mundo também é feito em camadas: traços formam letras, letras formam palavras. É uma boa intuição, não uma prova." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a diferença entre compor funções e enumerar casos. A composição reaproveita o que já foi feito; a lista de casos cresce sem parar." },
      ],
      standing: {
        known: "Uma única camada oculta, larga o bastante, já aproxima qualquer função contínua. E há funções que uma rede profunda faz com muito menos neurônios do que uma rasa.",
        simplified: "O zigue-zague foi escolhido para favorecer a profundidade. Uma rede pode ser capaz de algo e, mesmo assim, o treino não achar os pesos.",
        debated: "Por que redes profundas vão melhor em tarefas reais. As notas de Stanford tratam isso como algo que se observa na prática. Também não vale “quanto mais fundo, melhor” para tudo.",
      },
      sources: [CS231N, DEPTH],
    },
  ],
  items: [
    {
      ...NETWORK, id: "3b1b-network-video", type: "video", language: "en", level: "beginner", minutes: 19, access: "free", essential: true,
      why: "A melhor primeira imagem de neurônio, camada e ativação. É a versão em vídeo do texto que está na etapa [A matemática necessária](stage:maths): se já o leu, use para revisar. Em inglês, com legendas em português que não são automáticas.",
    },
    {
      ...BACKPROPAGATION, id: "3b1b-backpropagation", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Explica a [retropropagação](glossary:backpropagation) sem fórmulas: o que a imagem de um 2 pede que mude em cada camada.",
    },
    {
      ...UNIVESP_BACKPROPAGATION, id: "univesp-backpropagation", type: "video", language: "pt", level: "intermediate", minutes: 21, access: "free", essential: true,
      why: "Aula em português, de uma universidade pública: dos fundamentos da rede até a dedução da [retropropagação](glossary:backpropagation). Se você não acompanha inglês, comece por ela.",
    },
    {
      ...UNIVESP_TRAINING, id: "univesp-training", type: "video", language: "pt", level: "intermediate", minutes: 21, access: "free", essential: false,
      why: "Aula em português, para depois da retropropagação: jeitos melhores de treinar uma rede com camadas ocultas, e a regularização contra o [overfitting](glossary:overfitting).",
    },
    {
      ...CS231N, id: "cs231n-neural-networks", type: "class", language: "en", level: "intermediate", minutes: 40, access: "free", essential: false,
      why: "As notas de aula de Stanford: ativações, camadas e tamanho da rede, com o que se sabe e o que só se observa sobre profundidade.",
    },
    {
      ...D2L_BACKPROPAGATION, id: "d2l-backpropagation", type: "class", language: "pt", level: "advanced", minutes: 20, access: "free", essential: false,
      why: "Em português: a [retropropagação](glossary:backpropagation) em uma rede com uma camada oculta, um exemplo com números e por que treinar gasta mais memória quando a rede é mais funda.",
    },
    {
      ...{ title: "The spelled-out intro to neural networks and backpropagation: building micrograd", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=VMj-3S1tku0", checkedOn: "2026-12-22" },
      id: "karpathy-micrograd", type: "video", language: "en", level: "advanced", minutes: 146, access: "free", essential: false,
      why: "Para quem programa em Python: derivadas e [retropropagação](glossary:backpropagation) viram código, escrito do zero. Longo: deixe para depois das lições e veja em partes.",
    },
    {
      ...DEPTH, id: "benefits-of-depth", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "A prova de que certas redes profundas não cabem em redes rasas. Leia o resumo; o resto pede matemática de graduação.",
    },
  ],
  exercise: {
    id: "backpropagate-by-hand",
    title: "Faça uma volta da retropropagação e confira",
    minutes: 25,
    task: [
      { kind: "text", text: "Use a mesma rede da lição [Retropropagação](lesson:backpropagation), com outros números: x = 3, w₁ = 1, w₂ = 2, e a resposta certa é 9. Serve papel com calculadora, planilha ou um programa curto." },
      {
        kind: "list",
        items: [
          "Vá para a frente: calcule h, que é ReLU(w₁ × x), depois y, que é w₂ × h, e a perda, que é (y − 9)².",
          "Volte: calcule as inclinações de y, w₂, h e w₁, nessa ordem.",
          "Confira a de w₁ sem a retropropagação: troque w₁ por 1,001, calcule a perda de novo e divida a mudança por 0,001. O resultado deve ficar bem perto do seu.",
          "Dê um passo com taxa 0,01 nos dois pesos ao mesmo tempo e calcule a nova perda.",
        ],
      },
      { kind: "text", text: "A perda aqui é medida contra 9, e não contra 4. Uma inclinação negativa quer dizer que o peso deve subir." },
    ],
    doneWhen: "a perda inicial é 9; as inclinações são −18 para w₂ e −36 para w₁; a conferência dá cerca de −35,96; e, com os pesos novos, 1,36 e 2,18, a perda fica perto de 0,01.",
  },
  questions: [
    {
      id: "neuron-output",
      question: "Um neurônio com ReLU tem pesos 2 e −1 e viés −3. Qual é a saída para as entradas 1 e 4? E para 4 e 1?",
      answer: "Para 1 e 4: 2 − 4 − 3 = −5, e a [ReLU](glossary:relu) transforma em 0. Para 4 e 1: 8 − 1 − 3 = 4, e passa como está.",
    },
    {
      id: "without-activation",
      question: "Alguém tirou a ativação de uma rede de 50 camadas e disse que ela continua profunda. O que você responde?",
      answer: "Que ela vale por uma camada só. Sem uma função que não seja reta entre elas, as 50 multiplicações se juntam em uma. Veja [Ativação](lesson:activation).",
    },
    {
      id: "count-parameters",
      question: "Uma rede tem 10 entradas, uma camada oculta de 5 neurônios e 2 saídas. Quantos parâmetros ela tem?",
      answer: "67. A camada oculta tem 10 × 5 = 50 pesos e 5 vieses. A saída tem 5 × 2 = 10 pesos e 2 vieses. 55 + 12 = 67.",
    },
    {
      id: "backpropagation-or-descent",
      question: "Qual é a diferença entre retropropagação e descida do gradiente?",
      answer: "A [retropropagação](glossary:backpropagation) calcula quanto cada peso afeta a perda. A [descida do gradiente](glossary:gradient-descent) usa essas inclinações para mudar os pesos. Uma mede, a outra anda.",
    },
    {
      id: "one-wide-layer",
      question: "Se uma camada oculta já aproxima qualquer função contínua, por que usar muitas?",
      answer: "Porque “aproxima” não diz com quantos neurônios. Para certas funções, uma camada só precisa de um número enorme, e várias em fila, de poucos. Que isso ajude em fotos e textos é o que se vê na prática, não algo provado para toda tarefa.",
    },
  ],
  complete: true,
};
