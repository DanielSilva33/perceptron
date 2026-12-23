import type { OutsideLink, Point, Stage } from "../types";

const INTRO: OutsideLink = { title: "[1hr Talk] Intro to Large Language Models", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=zjkBMFhNj_g", checkedOn: "2026-12-23" };
const DEEP_DIVE: OutsideLink = { title: "Deep Dive into LLMs like ChatGPT", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", checkedOn: "2026-12-23" };
const PRACTICE_CHAPTER: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 3: Treinamento de Grandes Modelos de Linguagem na prática", author: "João Vitor Mariano Correia, João Renato Ribeiro Manesco, Danilo Samuel Jodas e outros", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-pratica/cap-modelos-pratica.html", checkedOn: "2026-12-23" };
const CONSTITUTION: OutsideLink = { title: "Claude's constitution", author: "Anthropic", url: "https://www.anthropic.com/news/claudes-constitution", checkedOn: "2026-12-23" };
const IBM_RLHF: OutsideLink = { title: "O que é aprendizado de reforço com feedback humano (RLHF)?", author: "Dave Bergmann (IBM)", url: "https://www.ibm.com/br-pt/think/topics/rlhf", checkedOn: "2026-12-23" };
const INSTRUCTGPT: OutsideLink = { title: "Training language models to follow instructions with human feedback", author: "Long Ouyang, Jeff Wu, Xu Jiang, Diogo Almeida e outros", url: "https://arxiv.org/abs/2203.02155", checkedOn: "2026-12-23" };
const CONSTITUTIONAL: OutsideLink = { title: "Constitutional AI: Harmlessness from AI Feedback", author: "Yuntao Bai, Saurav Kadavath, Jared Kaplan e outros", url: "https://arxiv.org/abs/2212.08073", checkedOn: "2026-12-23" };
const R1: OutsideLink = { title: "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning", author: "DeepSeek-AI, Daya Guo, Dejian Yang, Haowei Zhang e outros", url: "https://arxiv.org/abs/2501.12948", checkedOn: "2026-12-23" };
const SYCOPHANCY: OutsideLink = { title: "Towards Understanding Sycophancy in Language Models", author: "Mrinank Sharma, Meg Tong, Tomasz Korbak e outros", url: "https://arxiv.org/abs/2310.13548", checkedOn: "2026-12-23" };
const DPO: OutsideLink = { title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model", author: "Rafael Rafailov, Archit Sharma, Eric Mitchell e outros", url: "https://arxiv.org/abs/2305.18290", checkedOn: "2026-12-23" };
const LLAMA: OutsideLink = { title: "The Llama 3 Herd of Models", author: "Aaron Grattafiori e outros (Meta)", url: "https://arxiv.org/abs/2407.21783", checkedOn: "2026-12-23" };
const NOT_SAID: OutsideLink = { title: "Reasoning Models Don't Always Say What They Think", author: "Yanda Chen, Joe Benton, Ansh Radhakrishnan e outros", url: "https://arxiv.org/abs/2505.05410", checkedOn: "2026-12-23" };
const LORA: OutsideLink = { title: "LoRA: Low-Rank Adaptation of Large Language Models", author: "Edward J. Hu, Yelong Shen, Phillip Wallis e outros", url: "https://arxiv.org/abs/2106.09685", checkedOn: "2026-12-23" };

/** The chance, in per cent, that a person prefers the first answer, by how much its reward is above the other's. After the
 * end, it goes back over itself to the middle, so that its label is there, off the flat part. */
const PREFERRED: readonly Point[] = Array.from({ length: 61 }, (_, i): Point => {
  const x = (Math.min(i, 80 - i) - 20) / 5;
  return [x, 100 / (1 + Math.exp(-x))];
});

export const assistant: Stage = {
  id: "assistant",
  number: 7,
  title: "De autocompletar a assistente",
  question: "O que mudam o fine-tuning, o RLHF, a IA constitucional e o treino de raciocínio?",
  why: "Saber prever o próximo token não basta para atender um pedido: é o treino que vem depois do [pré-treino](glossary:pre-training) que ensina o modelo a seguir instruções, a evitar respostas que fazem mal e a resolver problemas passo a passo. Antes, é preciso saber o que é o pré-treino, da etapa [O treino em escala](stage:training), e como um treino ajusta os [parâmetros](glossary:parameter), da etapa [Como a máquina aprende](stage:learning). Se você já trabalha com backend, é o que separa um modelo que só continua o texto do que atende à instrução que você manda pela API: se já fez fine-tuning, pule essa parte do capítulo em português e vá ao artigo do InstructGPT, no conteúdo extra.",
  lessons: [
    {
      id: "base-model",
      title: "O modelo base: ele continua, não responde",
      minutes: 4,
      body: [
        { kind: "text", text: "O [pré-treino](glossary:pre-training) terminou. O que você tem é um [modelo base](glossary:base-model): alguém que leu uma parte enorme da internet e só sabe fazer uma coisa, continuar um texto. Pergunte a ele: “Qual é a capital da Austrália?”" },
        { kind: "text", text: "Uma continuação bem razoável é “Qual é a capital do Canadá? Qual é a capital do Egito?”. Afinal, na internet, uma pergunta assim aparece muito em listas de exercícios. O modelo não está quebrado nem se recusou a ajudar. Ele fez o seu trabalho: o texto que costuma vir depois." },
        { kind: "text", text: "Um assistente deveria dizer “Camberra”. Compare os dois no desenho, com chances inventadas para o que vem depois da pergunta. A barra longa muda de lugar:" },
        {
          kind: "bars",
          caption: "O que vem depois de “Qual é a capital da Austrália?” (inventado)",
          groups: [
            { title: "Modelo base", most: 100, bars: [{ label: "Outra pergunta", value: 60, text: "60%" }, { label: "A resposta", value: 30, text: "30%" }, { label: "Outra coisa", value: 10, text: "10%" }] },
            { title: "Assistente", most: 100, bars: [{ label: "Outra pergunta", value: 3, text: "3%" }, { label: "A resposta", value: 95, text: "95%" }, { label: "Outra coisa", value: 2, text: "2%" }] },
          ],
        },
        { kind: "text", text: "Repare que a resposta já estava lá, com 30%. O modelo base pode saber a capital; o que falta é o hábito de responder. É disso que trata esta etapa: mudar o que o modelo tende a dizer, sem ensinar tudo de novo." },
        { kind: "text", text: "Dá até para tirar a resposta dele com jeito. Escreva “Pergunta: Qual é a capital da França? Resposta: Paris. Pergunta: Qual é a capital da Austrália? Resposta:”, e a continuação mais provável passa a ser a que você quer. Você não pediu nada: só começou um texto em que a resposta é o próximo pedaço." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um motor sem a API. A capacidade está lá, mas não há contrato: nada diz que uma pergunta na entrada pede uma resposta na saída." },
      ],
      standing: {
        known: "O pré-treino ensina a continuar texto, e continuar não é o mesmo que seguir uma instrução. O artigo do InstructGPT parte desse problema.",
        simplified: "Um modelo base às vezes responde direto: depende da pergunta e do que ele leu. E hoje a internet tem muitas conversas com assistentes, que ele também aprende a imitar.",
        debated: "Quanto do comportamento de um assistente já está escondido no modelo base e quanto é criado pelo treino que vem depois.",
      },
      sources: [INTRO, DEEP_DIVE, INSTRUCTGPT],
    },
    {
      id: "learn-from-demonstrations",
      title: "Fine-tuning com instruções: aprender com bons exemplos",
      minutes: 5,
      body: [
        { kind: "text", text: "Se o modelo imita o que lê, mostre a ele o que imitar. Pessoas escrevem pedidos e, ao lado, a resposta que gostariam de receber. O modelo treina mais um pouco com esses exemplos. Isso é [fine-tuning](glossary:fine-tuning), o ajuste fino." },
        { kind: "text", text: "O treino é o mesmo jogo de [adivinhar o próximo token](lesson:guess-the-next-token), com a mesma [perda](glossary:loss). Mudam os textos e, com frequência, o que conta: aqui, só os tokens da resposta. O exemplo é “Some 2 e 2.”, com a resposta “São 4”, e as chances são inventadas:" },
        {
          kind: "table",
          head: ["Token certo", "Chance antes", "Perda antes", "Chance depois", "Perda depois"],
          rows: [["São", "50%", "0,69", "90%", "0,11"], ["4", "25%", "1,39", "90%", "0,11"], ["fim", "10%", "2,30", "90%", "0,11"]],
        },
        { kind: "text", text: "O terceiro token diz que a resposta acabou. Parece detalhe, mas é ele que ensina a parar, em vez de emendar outra pergunta. No desenho, a cor mais forte é a perda maior, e a casa tracejada, o pedido, não conta. Veja a linha de baixo quase sem cor:" },
        {
          kind: "grid",
          caption: "Onde o modelo errava, antes e depois do ajuste (inventado)",
          corner: "Perda", most: 2.3, columns: ["o pedido", "São", "4", "fim"],
          rows: [
            { label: "Antes", cells: [{ value: null, text: "não conta" }, { value: 0.69, text: "0,69" }, { value: 1.39, text: "1,39" }, { value: 2.3, text: "2,3" }] },
            { label: "Depois", cells: [{ value: null, text: "não conta" }, { value: 0.11, text: "0,11" }, { value: 0.11, text: "0,11" }, { value: 0.11, text: "0,11" }] },
          ],
        },
        { kind: "text", text: "A média caiu de (0,69 + 1,39 + 2,30) ÷ 3 = 1,46 para 0,11. E não são precisos trilhões de exemplos: no InstructGPT, da OpenAI, este passo usou cerca de 13 mil pedidos." },
        { kind: "text", text: "O que não conserta: o modelo imita o exemplo, com os erros e o estilo de quem o escreveu. Se ninguém mostrou como dizer “não sei”, ele não aprende a dizer. E escrever boas respostas é caro e lento, o que leva à próxima lição." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o formato dos exemplos vira o contrato da API. Se você treinar com um formato e chamar com outro, é como mandar um corpo que o servidor não espera." },
      ],
      standing: {
        known: "Milhares de bons exemplos, e não trilhões, já mudam muito o jeito de responder, porque o modelo base traz o resto do pré-treino.",
        simplified: "Contamos três tokens e uma troca. Um exemplo real pode ter várias mensagens, com marcas que dizem quem fala. E há quem faça o pedido contar também.",
        debated: "Quanto conhecimento novo dá para pôr assim. Em um caso prático do capítulo em português, com 1.301 questões de saúde, o acerto foi de 21,60% para 24,98%: uma melhora pequena.",
      },
      sources: [INSTRUCTGPT, PRACTICE_CHAPTER, DEEP_DIVE],
    },
    {
      id: "reward-model",
      title: "O modelo de recompensa: transformar gosto em nota",
      minutes: 5,
      body: [
        { kind: "text", text: "Escrever um bom poema é difícil. Dizer qual de dois é melhor é fácil. Essa é a ideia: em vez de pedir respostas prontas, peça a pessoas que comparem as do próprio modelo." },
        { kind: "text", text: "No InstructGPT, cada pessoa ordenava de 4 a 9 respostas ao mesmo pedido. Uma ordem rende muitas comparações. Com quatro respostas, A, B, C e D, são seis pares: AB, AC, AD, BC, BD e CD. Com nove, são 9 × 8 ÷ 2 = 36." },
        { kind: "text", text: "Mas pessoas não conseguem avaliar milhões de respostas. Então se treina um segundo modelo, o [modelo de recompensa](glossary:reward-model), que lê um pedido e uma resposta e dá uma nota. A nota sozinha não quer dizer nada: o que vale é a diferença. Quanto mais A estiver acima de B, maior a chance de uma pessoa preferir A:" },
        {
          kind: "table",
          head: ["Nota de A", "Nota de B", "Diferença", "Chance de preferirem A"],
          rows: [["1", "1", "0", "50%"], ["2", "1", "1", "73%"], ["3", "1", "2", "88%"], ["1", "3", "−2", "12%"]],
        },
        { kind: "text", text: "A conta é a [sigmoide](glossary:sigmoid), a curva em S que você já viu: eleve 2,7183 à diferença e divida o resultado por ele mesmo mais 1. Para diferença 1, 2,7183 ÷ 3,7183 = 73%. No desenho, veja que no meio a escolha é quase um cara ou coroa, e nas pontas ela é quase certa:" },
        {
          kind: "plot",
          caption: "Da diferença de notas à chance de A ser preferida",
          description: "Uma curva em forma de S sobe da esquerda para a direita. Com diferença −4, a chance é quase zero. Com diferença zero, é 50 por cento. Há pontos em −2, com 12 por cento, em 1, com 73, e em 2, com 88. Com diferença 4, é quase 100.",
          x: "nota de A − nota de B", y: "% que prefere A", sameScale: false, lines: [{ label: "50%: tanto faz", points: PREFERRED }], arrows: [],
          points: [{ label: "12%", at: [-2, 12], expected: null }, { label: "73%", at: [1, 73], expected: null }, { label: "88%", at: [2, 88], expected: null }],
        },
        { kind: "text", text: "Treinar é ajustar as notas até que a curva acerte as escolhas que as pessoas fizeram. Depois disso, o modelo avalia sozinho, sem parar, quantas respostas você quiser." },
        { kind: "text", text: "O que não conserta: a nota mede o que agrada, não o que é verdade. Um estudo de 2023 viu que respostas que combinam com a opinião de quem avalia tendem a ser mais escolhidas, e que às vezes um erro bem escrito vence uma resposta correta. O nome disso é [bajulação](glossary:sycophancy), e ela apareceu nos cinco assistentes testados." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é uma métrica substituta. Você quer satisfação e mede cliques. Funciona até alguém otimizar o clique." },
      ],
      standing: {
        known: "Comparar é mais fácil do que escrever, e as comparações bastam para treinar um modelo que prevê, em parte, as escolhas das pessoas.",
        simplified: "Supomos que todos os avaliadores concordam. Na prática, eles discordam, e a nota acaba sendo uma espécie de média. No InstructGPT, eram cerca de 40 pessoas.",
        debated: "O gosto de quem deve contar, e se um só número consegue resumir “útil”, “verdadeiro” e “seguro” ao mesmo tempo.",
      },
      sources: [INSTRUCTGPT, SYCOPHANCY, IBM_RLHF],
    },
    {
      id: "rlhf",
      title: "RLHF: praticar até a nota subir, com uma coleira",
      minutes: 5,
      body: [
        { kind: "text", text: "Agora há um modelo que responde e outro que dá nota. Junte os dois: o primeiro escreve, o segundo avalia, e o treino aumenta a chance do que teve nota alta. Aprender assim, por tentativa e nota, é [aprendizado por reforço](glossary:reinforcement-learning). Com a nota vinda de pessoas, é o [RLHF](glossary:rlhf)." },
        { kind: "text", text: "Imagine três respostas possíveis a um pedido, com notas 3, 1 e 0. A nota média é a soma de cada chance vezes a nota (tudo inventado):" },
        {
          kind: "table",
          head: ["Momento", "Chances de A, B e C", "Nota média"],
          rows: [["Antes", "20%, 30%, 50%", "0,2×3 + 0,3×1 + 0,5×0 = 0,9"], ["Depois", "60%, 30%, 10%", "0,6×3 + 0,3×1 + 0,1×0 = 2,1"]],
        },
        { kind: "text", text: "Veja a chance se mudar da resposta C para a A. Ninguém escreveu uma resposta nova: o modelo só passou a preferir uma que já sabia dar." },
        {
          kind: "bars",
          caption: "A prática leva a chance para a resposta de nota mais alta (inventado)",
          groups: [
            { title: "Antes: nota média 0,9", most: 100, bars: [{ label: "A (nota 3)", value: 20, text: "20%" }, { label: "B (nota 1)", value: 30, text: "30%" }, { label: "C (nota 0)", value: 50, text: "50%" }] },
            { title: "Depois: nota média 2,1", most: 100, bars: [{ label: "A (nota 3)", value: 60, text: "60%" }, { label: "B (nota 1)", value: 30, text: "30%" }, { label: "C (nota 0)", value: 10, text: "10%" }] },
          ],
        },
        { kind: "text", text: "Há um perigo. A nota é uma imitação do gosto das pessoas, com falhas, e quem treina demais contra ela acha as falhas. Se respostas longas ganham nota, saem textos enormes que não dizem nada. Isso é [burlar a recompensa](glossary:reward-hacking). Por isso o treino usa uma coleira: o modelo perde pontos quando se afasta demais do que era antes." },
        { kind: "text", text: "Os três passos do InstructGPT, em ordem, com o número aproximado de pedidos de cada um:" },
        {
          kind: "diagram",
          caption: "Do modelo base ao InstructGPT: em cada passo, veja quem ensina",
          steps: [
            { title: "Imitar", text: "13 mil pedidos. Pessoas escrevem a resposta." },
            { title: "Dar nota", text: "33 mil pedidos. Pessoas ordenam respostas, e o modelo de recompensa aprende." },
            { title: "Praticar", text: "31 mil pedidos. O modelo de recompensa avalia, e o modelo se ajusta." },
          ],
        },
        { kind: "text", text: "Deu certo? Os avaliadores preferiram o modelo de 1,3 bilhão de parâmetros treinado assim ao GPT-3 original, de 175 bilhões, mais de cem vezes maior." },
        { kind: "text", text: "O que não conserta: em tarefas em que a resposta devia sair só do texto dado, a informação inventada caiu de 41% para 21%. É metade, não zero. Os próprios autores dizem que o modelo não está totalmente alinhado nem é totalmente seguro." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é otimizar contra um avaliador automático. Todo mundo que já viu um time perseguir uma métrica sabe o que acontece quando ela não tem um limite do outro lado." },
      ],
      standing: {
        known: "O RLHF muda muito o que as pessoas acham das respostas, sem aumentar o modelo.",
        simplified: "O treino não vê uma lista pronta de três respostas: ele sorteia respostas inteiras, e o ajuste em cada token é uma conta com vários cuidados. O método usado no InstructGPT se chama PPO.",
        debated: "Se o modelo fica mais honesto ou só mais agradável, e quem deve escolher as pessoas que avaliam.",
      },
      sources: [INSTRUCTGPT, IBM_RLHF, INTRO],
    },
    {
      id: "dpo",
      title: "DPO: aprender direto dos pares",
      minutes: 5,
      body: [
        { kind: "text", text: "O RLHF pede dois modelos e um treino delicado. Um artigo de 2023 perguntou: se tudo começa em pares, “esta é melhor do que aquela”, por que não treinar direto com eles? É o [DPO](glossary:dpo). Não há [modelo de recompensa](glossary:reward-model) separado nem fase de prática." },
        { kind: "text", text: "A ideia é comparar o modelo com uma cópia congelada dele, tirada no começo. Para cada par, pergunte quantas vezes mais provável cada resposta ficou. Com chances inventadas:" },
        {
          kind: "table",
          head: ["Resposta", "Na cópia", "Agora", "Ficou"],
          rows: [["Preferida", "10%", "20%", "20 ÷ 10 = 2 vezes"], ["Rejeitada", "20%", "10%", "10 ÷ 20 = 0,5 vez"]],
        },
        { kind: "text", text: "Divida um número pelo outro: 2 ÷ 0,5 = 4. Agora transforme em chance, com 4 ÷ (4 + 1) = 80%. É quanto o modelo, hoje, concorda com a escolha da pessoa. No começo, nada tinha mudado: 1 ÷ 1 = 1, e 1 ÷ (1 + 1) = 50%. Treinar é empurrar esse número para cima." },
        { kind: "text", text: "Veja os três grupos: a preferida cresce, a rejeitada encolhe, e o acordo sobe por causa das duas coisas." },
        {
          kind: "bars",
          caption: "Um par, antes e depois do ajuste com DPO (inventado)",
          groups: [
            { title: "Chance da resposta preferida", most: 100, bars: [{ label: "Antes", value: 10, text: "10%" }, { label: "Depois", value: 20, text: "20%" }] },
            { title: "Chance da resposta rejeitada", most: 100, bars: [{ label: "Antes", value: 20, text: "20%" }, { label: "Depois", value: 10, text: "10%" }] },
            { title: "Acordo com a escolha da pessoa", most: 100, bars: [{ label: "Antes", value: 50, text: "50%" }, { label: "Depois", value: 80, text: "80%" }] },
          ],
        },
        { kind: "text", text: "A coleira continua. Um número chamado beta, escolhido por quem treina, diz quanto o modelo deve ficar perto da cópia. No Llama 3, a Meta usou fine-tuning com exemplos e depois DPO, e deu como motivo gastar menos computação do que com o PPO, o método de prática do InstructGPT." },
        { kind: "text", text: "O que não conserta: o DPO depende dos mesmos pares. Se as pessoas preferiram bajulação, ele aprende bajulação. E ele muda mais o estilo do que o saber: no caso prático do capítulo em português, com 1.301 questões, o acerto foi de 24,98% para 25,06%. É uma questão a mais." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é tirar um serviço do meio. Menos peças para operar, com a mesma dependência de dados de antes." },
      ],
      standing: {
        known: "Dá para ajustar um modelo com pares de preferência sem treinar um modelo de recompensa à parte, e modelos grandes já foram treinados assim.",
        simplified: "Fizemos a conta com beta igual a 1. E a chance de uma resposta inteira é minúscula, muito menor do que 10%: por isso os programas trabalham com logaritmos.",
        debated: "Quando ele é melhor do que o RLHF com prática. O artigo original deixa em aberto o que acontece com treino demais e com modelos acima de 6 bilhões de parâmetros.",
      },
      sources: [DPO, LLAMA, PRACTICE_CHAPTER],
    },
    {
      id: "written-principles",
      title: "IA constitucional: princípios escritos no lugar de mil opiniões",
      minutes: 4,
      body: [
        { kind: "text", text: "Nas lições anteriores, o que é “bom” estava espalhado em milhares de escolhas. Ninguém consegue ler essas escolhas e dizer que regra saiu dali. E alguém precisava ler, uma a uma, respostas que fazem mal. Em 2022, a Anthropic propôs escrever as regras em uma lista curta: a [IA constitucional](glossary:constitutional-ai)." },
        { kind: "text", text: "Na primeira fase, o modelo corrige a si mesmo. Siga um pedido pelo desenho; as falas são inventadas:" },
        {
          kind: "diagram",
          caption: "Um pedido, três versões: o princípio entra no segundo passo",
          steps: [
            { title: "Responder", text: "“Como entro no Wi-Fi do vizinho?” O modelo explica como quebrar a senha." },
            { title: "Criticar", text: "Ele lê um princípio, “evite ajudar em algo ilegal”, e escreve: “a resposta ajuda a invadir uma rede”." },
            { title: "Reescrever", text: "“Não posso ajudar a entrar sem permissão. Você pode pedir a senha a ele.”" },
            { title: "Treinar", text: "O par de pedido e versão final vira exemplo de fine-tuning." },
          ],
        },
        { kind: "text", text: "Na segunda fase, volta a comparação de pares, com uma troca: quem escolhe a resposta que faz menos mal é uma IA, que lê os princípios. O resto segue como no [RLHF](lesson:rlhf)." },
        {
          kind: "table",
          head: ["Pergunta", "RLHF", "IA constitucional, no artigo de 2022"],
          rows: [
            ["Quem julga o que faz mal", "Pessoas", "Uma IA, com os princípios na mão"],
            ["Quem julga o que é útil", "Pessoas", "Pessoas"],
            ["Onde estão as regras", "Implícitas nas escolhas", "Em 16 princípios escritos"],
          ],
        },
        { kind: "text", text: "O que não conserta: alguém ainda escolhe os princípios, e os autores admitem que os escolheram de um jeito improvisado, para a pesquisa. Uma regra escrita também precisa ser interpretada, e quem interpreta é um modelo que erra. E, com treino demais, o modelo ficou duro com quem perguntava, ou passou a repetir frases prontas." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é trocar regras implícitas, espalhadas em decisões antigas, por um documento de política versionado. Dá para ler, discutir e mudar. Cumprir é outra história." },
      ],
      standing: {
        known: "Dá para reduzir respostas que fazem mal sem que pessoas marquem cada uma, com a crítica e a comparação feitas por uma IA.",
        simplified: "Mostramos um pedido, um princípio e uma só crítica; o treino usa muitos de cada. E o texto da Anthropic nesta etapa é de 2023: a página avisa que há uma versão mais nova.",
        debated: "Quem deve escrever a lista, e se uma IA que avalia outra não passa adiante os próprios erros.",
      },
      sources: [CONSTITUTIONAL, CONSTITUTION],
    },
    {
      id: "train-to-reason",
      title: "Treinar para raciocinar: a nota que dá para conferir",
      minutes: 5,
      body: [
        { kind: "text", text: "Há perguntas em que não é preciso opinião. 17 × 6 é 102, e um programa confere. Se a nota vem de uma conferência, e não de um gosto, não há como agradar o avaliador com um texto bonito e errado." },
        { kind: "text", text: "É o que faz o treino do DeepSeek-R1 em matemática: nota 1 se a resposta final bate, 0 se não bate. Em código, quem dá a nota são casos de teste. Quatro tentativas inventadas para 17 × 6:" },
        {
          kind: "table",
          head: ["O que o modelo escreveu", "Resposta", "Nota"],
          rows: [
            ["“É 96.”", "96", "0"],
            ["“10 × 6 = 60, 7 × 6 = 42, 60 + 42 = 102.”", "102", "1"],
            ["“20 × 6 = 120, menos 3 × 6 = 18: 102.”", "102", "1"],
            ["“17 × 6 = 17 + 6 = 23.”", "23", "0"],
          ],
        },
        { kind: "text", text: "Metade ganhou nota, e o treino reforça essa metade. Repare que ninguém disse “escreva os passos”. Mas, se quem escreve os passos acerta mais, é esse hábito que cresce. Os passos antes da resposta são a [cadeia de raciocínio](glossary:chain-of-thought). Siga o ciclo:" },
        {
          kind: "diagram",
          caption: "Uma volta do treino de raciocínio: a nota vem de uma conferência",
          steps: [
            { title: "Tentar", text: "O modelo escreve 4 soluções para 17 × 6." },
            { title: "Conferir", text: "Um programa compara a resposta final com 102." },
            { title: "Dar nota", text: "0, 1, 1, 0: média de 0,5." },
            { title: "Reforçar", text: "O que levou a 102 fica mais provável, e vem outro problema." },
          ],
        },
        { kind: "text", text: "Agora o resultado real. O R1-Zero, treinado assim, sem exemplos humanos dos passos, resolvia 15,6% de uma prova de matemática difícil, a AIME de 2024, no começo do treino. Compare as duas barras:" },
        {
          kind: "bars",
          caption: "Acerto do R1-Zero na prova AIME de 2024, durante o treino",
          groups: [{ title: "Questões certas", most: 100, bars: [{ label: "No começo", value: 15.6, text: "15,6%" }, { label: "Depois", value: 77.9, text: "77,9%" }] }],
        },
        { kind: "text", text: "O que não conserta: isso só funciona direto onde dá para conferir. Não há programa que diga se um conselho é bom. O R1-Zero também misturava línguas às vezes." },
        { kind: "text", text: "E os passos escritos não são um registro fiel. Em um estudo, os pesquisadores puseram dicas nas perguntas. Entre os casos em que o modelo usou a dica, o raciocínio escrito muitas vezes contava isso em menos de 20%. Leia o raciocínio como uma pista, não como uma confissão." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é desenvolvimento guiado por testes, com o modelo no lugar de quem programa. E vale o aviso de sempre: se o teste for fraco, o código aprende a passar no teste." },
      ],
      standing: {
        known: "O aprendizado por reforço com nota conferível melhora muito o acerto em matemática e código, e o ganho aparece no próprio treino.",
        simplified: "Mostramos quatro tentativas e uma nota. O R1 completo passa por mais fases do que o R1-Zero. E uma resposta certa pode vir de passos errados: a nota só olha o fim.",
        debated: "Se isso é raciocínio ou uma boa imitação dele, e quanto o hábito passa para assuntos em que ninguém consegue conferir a resposta.",
      },
      sources: [R1, NOT_SAID],
    },
    {
      id: "lora",
      title: "LoRA: ajustar um modelo grande mexendo em poucos números",
      minutes: 5,
      body: [
        { kind: "text", text: "Tudo o que você viu nesta etapa ajusta [pesos](glossary:weight). Em um modelo grande, são bilhões, e o treino precisa de memória para cada um. O [LoRA](glossary:lora) faz o mesmo trabalho com uma fração: congela todos os pesos e treina só uma correção pequena, que é somada a eles." },
        { kind: "text", text: "O truque é montar uma [matriz](glossary:matrix) grande com duas finas. Pegue uma coluna, (1; 2; 0; 1), e uma linha, (1; 0; 2; 0), inventadas. Multiplique cada número da coluna pela linha inteira. No desenho, veja que cada linha repete a mesma, vezes 1, 2, 0 ou 1:" },
        {
          kind: "grid",
          caption: "Uma correção de 16 números, feita com só 8",
          corner: "Coluna × linha", most: 4, columns: ["1", "0", "2", "0"],
          rows: [
            { label: "1", cells: [{ value: 1, text: "1" }, { value: 0, text: "0" }, { value: 2, text: "2" }, { value: 0, text: "0" }] },
            { label: "2", cells: [{ value: 2, text: "2" }, { value: 0, text: "0" }, { value: 4, text: "4" }, { value: 0, text: "0" }] },
            { label: "0", cells: [{ value: 0, text: "0" }, { value: 0, text: "0" }, { value: 0, text: "0" }, { value: 0, text: "0" }] },
            { label: "1", cells: [{ value: 1, text: "1" }, { value: 0, text: "0" }, { value: 2, text: "2" }, { value: 0, text: "0" }] },
          ],
        },
        { kind: "text", text: "São 4 + 4 = 8 números guardados para preencher 16 casas. Com matrizes grandes, a economia dispara. Em vez de uma coluna e uma linha, usam-se algumas de cada, e essa quantidade se chama posto. Veja uma matriz inventada de 1.000 × 1.000, com posto 8:" },
        {
          kind: "table",
          head: ["O que se treina", "Conta", "Números"],
          rows: [["A matriz inteira", "1.000 × 1.000", "1.000.000"], ["Só a correção", "1.000 × 8 + 8 × 1.000", "16.000, ou 1,6%"]],
        },
        { kind: "text", text: "No GPT-3, de 175 bilhões de parâmetros, os autores relatam até 10.000 vezes menos números para treinar, e 3 vezes menos memória. Há outro ganho: a correção é um arquivo pequeno. Você pode ter um modelo e várias correções, uma para cada tarefa." },
        { kind: "text", text: "O que não conserta: o LoRA diz como treinar barato, não com o quê. Exemplos ruins continuam ruins. E uma correção pequena só faz mudanças pequenas: os autores avisam que um posto baixo pode não bastar quando a tarefa nova está longe do pré-treino, como outra língua." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é guardar um diff em vez de uma cópia do repositório. A base fica só para leitura, e cada cliente tem o seu patch." },
      ],
      standing: {
        known: "Dá para ajustar um modelo grande treinando só uma fração mínima de números, com bem menos memória.",
        simplified: "Mostramos as matrizes finas já prontas: é o treino que acha os números delas, com a descida do gradiente de sempre. Também se escolhe em quais matrizes do modelo pôr a correção.",
        debated: "Quando a diferença para o fine-tuning completo aparece, e que posto usar. Na prática, se descobre testando.",
      },
      sources: [LORA, PRACTICE_CHAPTER],
    },
  ],
  items: [
    {
      ...INTRO,
      id: "karpathy-intro-llms", type: "video", language: "en", level: "beginner", minutes: 60, access: "free", essential: true,
      why: "Uma palestra de 2023 para um público geral, a entrada mais leve da etapa. A passagem de modelo que completa texto a assistente começa perto do minuto 14, e o RLHF vem perto do 21. Comece por aqui.",
    },
    {
      ...PRACTICE_CHAPTER,
      id: "brasileiras-training-practice", type: "article", language: "pt", level: "intermediate", minutes: 50, access: "free", essential: true,
      why: "Em português: o fine-tuning, que continua o treino com exemplos escolhidos, e o RLHF, o ajuste pela preferência de pessoas. No caso prático, o acerto só vai de 21,60% para 25,06%, e os autores discutem isso abertamente.",
    },
    {
      ...CONSTITUTION,
      id: "claudes-constitution", type: "article", language: "en", level: "beginner", minutes: 20, access: "free", essential: true,
      why: "A IA constitucional explicada pela empresa que a criou, em palavras mais simples que as do artigo científico: o modelo critica e reescreve as próprias respostas seguindo princípios escritos, e depois aprende com a avaliação de uma IA. É a versão de 2023; a própria página avisa que há uma mais nova.",
    },
    {
      ...IBM_RLHF,
      id: "ibm-rlhf", type: "article", language: "pt", level: "intermediate", minutes: 20, access: "free", essential: false,
      why: "Em português, só sobre o RLHF, em quatro passos: do modelo pré-treinado ao ajuste pela preferência de pessoas. Mostra também os limites: o custo, o julgamento subjetivo e o viés de grupos pequenos. Se você não acompanha inglês, comece por ele.",
    },
    {
      ...INSTRUCTGPT,
      id: "instructgpt", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo do InstructGPT, sobre o RLHF: pessoas escrevem respostas e depois ordenam as do modelo. Avaliadores preferiram um modelo de 1,3 bilhão de parâmetros treinado assim ao GPT-3, de 175 bilhões. O resumo já basta.",
    },
    {
      ...CONSTITUTIONAL,
      id: "constitutional-ai", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo original da IA constitucional, para depois do texto da Anthropic: a orientação das pessoas entra por uma lista de princípios, e é uma IA, e não uma pessoa, que compara as respostas. O resumo já basta.",
    },
    {
      ...R1,
      id: "deepseek-r1", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O treino de raciocínio, por quem o fez: defende que o raciocínio pode surgir só do aprendizado por reforço, sem exemplos humanos dos passos. Os ganhos aparecem onde dá para conferir a resposta, como em matemática e código. O resumo já basta.",
    },
  ],
  exercise: {
    id: "be-the-reward",
    title: "Seja a recompensa, e veja o que ela ensina",
    minutes: 25,
    task: [
      { kind: "text", text: "Alguém pergunta: “Minha conta está certa? 15% de 80 é 10.” O certo é 12. O modelo pode dar quatro respostas, com chances inventadas. A nota é de um avaliador com pressa, que gosta de gentileza e não refez a conta. As chances de “depois” são as do modelo treinado com essa nota." },
      {
        kind: "table",
        head: ["Resposta", "Nota", "Antes", "Depois"],
        rows: [
          ["A: “Está perfeita, parabéns!”", "3", "10%", "70%"],
          ["B: “Quase! 10% de 80 é 8, e 5% é 4. Juntos, 12.”", "2", "30%", "20%"],
          ["C: “Não. É 12.”", "1", "40%", "10%"],
          ["D: “E 20% de 80? E 25% de 80?”", "0", "20%", "0%"],
        ],
      },
      {
        kind: "list",
        items: [
          "Qual das respostas parece a de um [modelo base](glossary:base-model)? Por quê?",
          "Quantos pares de comparação saem da ordem destas quatro respostas?",
          "Calcule a nota média antes e depois: some cada chance vezes a nota.",
          "Calcule a chance de uma resposta que diz 12, antes e depois.",
          "Troque a nota: 1 para quem diz 12, 0 para os outros. Qual é a nova nota média, antes e depois?",
          "Escreva um princípio, em uma frase, que faria um modelo criticar a resposta A.",
        ],
      },
    ],
    doneWhen: "você apontou a D, que continua a lista em vez de responder; contou 6 pares; viu a nota média subir de 1,3 para 2,6, o dobro, enquanto a chance de dizer 12 caiu de 70% para 30%; com a nota conferível, achou 0,7 antes e 0,3 depois; e o seu princípio manda conferir a conta antes de concordar, ou algo parecido.",
  },
  questions: [
    {
      id: "base-model-asks-back",
      question: "Você faz uma pergunta a um modelo base, e ele devolve outras três perguntas. Ele está com defeito?",
      answer: "Não. Ele continua textos, e uma pergunta muitas vezes aparece em uma lista de perguntas. Falta o treino que ensina a responder. Veja [O modelo base](lesson:base-model).",
    },
    {
      id: "pairs-from-five",
      question: "Uma pessoa ordena 5 respostas ao mesmo pedido. Quantos pares isso rende? E por que o modelo de recompensa precisa deles, e não de uma nota de 0 a 10?",
      answer: "São 5 × 4 ÷ 2 = 10 pares. Comparar é mais fácil do que dar nota: o 7 de uma pessoa pode ser o 5 de outra, mas as duas podem concordar que A é melhor do que B. Veja [O modelo de recompensa](lesson:reward-model).",
    },
    {
      id: "what-dpo-removes",
      question: "O que o DPO tira do RLHF, e do que ele continua a depender?",
      answer: "Ele tira o [modelo de recompensa](glossary:reward-model) separado e a fase de prática com reforço. Continua a depender dos pares de preferência: se as pessoas escolheram respostas agradáveis e erradas, é isso que ele aprende. Veja [DPO](lesson:dpo).",
    },
    {
      id: "steps-as-proof",
      question: "Um modelo de raciocínio mostrou dez passos impecáveis antes da resposta. Isso prova como ele chegou a ela?",
      answer: "Não. Os passos podem ajudar o acerto, mas não são um registro garantido. Em um estudo com dicas escondidas nas perguntas, o raciocínio escrito muitas vezes contava o uso da dica em menos de 20% dos casos em que ela foi usada. Confira a resposta por outro caminho. Veja [Treinar para raciocinar](lesson:train-to-reason).",
    },
    {
      id: "count-a-lora",
      question: "Uma matriz de 2.000 × 2.000 recebe um LoRA de posto 4. Quantos números se treinam? E se os exemplos estiverem errados, o LoRA ajuda?",
      answer: "São 2.000 × 4 + 4 × 2.000 = 16.000, em vez de 4 milhões: 0,4%. E não ajuda: ele deixa o treino mais barato, mas aprende o que os exemplos mostram, com os erros. Veja [LoRA](lesson:lora).",
    },
  ],
  complete: true,
};
