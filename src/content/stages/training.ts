import type { OutsideLink, Point, Stage } from "../types";

const FINEWEB: OutsideLink = { title: "The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale", author: "Guilherme Penedo, Hynek Kydlíček e outros (Hugging Face)", url: "https://arxiv.org/abs/2406.17557", checkedOn: "2026-12-23" };
const DATA_CHAPTER: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 2: O papel dos dados no pré-treinamento de Grandes Modelos de Linguagem", author: "Miguel de Mello Carpi, Felipe Ribas Serras, Mariana Lourenço Sturzeneker e outros", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-dados/cap-modelos-dados.html", checkedOn: "2026-12-23" };
const LLAMA: OutsideLink = { title: "The Llama 3 Herd of Models", author: "Aaron Grattafiori e outros (Meta)", url: "https://arxiv.org/abs/2407.21783", checkedOn: "2026-12-23" };
const DEEP_DIVE: OutsideLink = { title: "Deep Dive into LLMs like ChatGPT", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", checkedOn: "2026-12-23" };
const CHINCHILLA: OutsideLink = { title: "Training Compute-Optimal Large Language Models", author: "Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch e outros", url: "https://arxiv.org/abs/2203.15556", checkedOn: "2026-12-23" };
const DEEPSEEK: OutsideLink = { title: "DeepSeek-V3 Technical Report", author: "DeepSeek-AI", url: "https://arxiv.org/abs/2412.19437", checkedOn: "2026-12-23" };
const COSTS: OutsideLink = { title: "The rising costs of training frontier AI models", author: "Ben Cottier, Robi Rahman, Loredana Fattorini e outros", url: "https://arxiv.org/abs/2405.21015", checkedOn: "2026-12-23" };
const SCALING: OutsideLink = { title: "Scaling Laws for Neural Language Models", author: "Jared Kaplan, Sam McCandlish, Tom Henighan e outros", url: "https://arxiv.org/abs/2001.08361", checkedOn: "2026-12-23" };
const MIXED: OutsideLink = { title: "Mixed Precision Training", author: "Paulius Micikevicius, Sharan Narang e outros", url: "https://arxiv.org/abs/1710.03740", checkedOn: "2026-12-23" };
const EMERGENT: OutsideLink = { title: "Emergent Abilities of Large Language Models", author: "Jason Wei, Yi Tay, Rishi Bommasani e outros", url: "https://arxiv.org/abs/2206.07682", checkedOn: "2026-12-23" };
const MIRAGE: OutsideLink = { title: "Are Emergent Abilities of Large Language Models a Mirage?", author: "Rylan Schaeffer, Brando Miranda e Sanmi Koyejo", url: "https://arxiv.org/abs/2304.15004", checkedOn: "2026-12-23" };
const GPT3: OutsideLink = { title: "Language Models are Few-Shot Learners", author: "Tom B. Brown, Benjamin Mann, Nick Ryder e outros", url: "https://arxiv.org/abs/2005.14165", checkedOn: "2026-12-22" };
const CS336: OutsideLink = { title: "Stanford CS336 | Language Modeling from Scratch", author: "Tatsunori Hashimoto e Percy Liang (Stanford)", url: "https://cs336.stanford.edu/", checkedOn: "2026-12-23" };

/** The loss of one guess, by the probability in per cent given to the right token. From the end to the start, so that its
 * label is at the top, off the axis. */
const GUESS_LOSS: readonly Point[] = Array.from({ length: 96 }, (_, i): Point => [100 - i, -Math.log((100 - i) / 100)]);

/** Made-up chances, in per cent, of getting one token right, for five models from the smallest to the largest. */
const ONE_RIGHT: readonly Point[] = [[1, 50], [2, 60], [3, 70], [4, 80], [5, 90]];
/** The same models, when all of ten tokens must be right. */
const ALL_TEN_RIGHT: readonly Point[] = ONE_RIGHT.map(([size, p]): Point => [size, 100 * (p / 100) ** 10]);

export const training: Stage = {
  id: "training",
  number: 6,
  title: "O treino em escala",
  question: "De onde vêm os dados, a computação e as habilidades de um modelo grande?",
  why: "O que um modelo grande sabe fazer vem do treino: muito texto, muita computação e muitos [parâmetros](glossary:parameter); as leis de escala medem quanto o erro cai quando cada um deles cresce. Antes, é preciso saber o que são a [perda](glossary:loss) e o treino, da etapa [Como a máquina aprende](stage:learning), e ter uma ideia do que há em um GPT, da etapa [Transformers](stage:transformers). Se você já trabalha com backend, vai reconhecer um pipeline de dados e um orçamento de máquinas para dividir: se já limpou grandes bases e tirou as duplicatas, passe depressa por essa parte do capítulo sobre dados e vá ao artigo do Chinchilla.",
  lessons: [
    {
      id: "where-text-comes-from",
      title: "De onde vem o texto, e o que se joga fora",
      minutes: 5,
      body: [
        { kind: "text", text: "Um modelo grande aprende com texto, e precisa de muito. Uma das maiores fontes é a internet: o Common Crawl, um projeto que copia páginas públicas de tempos em tempos e deixa as cópias abertas a todos. Uma coleção preparada para treinar um modelo se chama [corpus](glossary:corpus)." },
        { kind: "text", text: "A internet crua não serve. Há menus, anúncios, páginas vazias e o mesmo texto copiado em cem lugares. Imagine dez páginas, todas com 1.000 tokens (os números são inventados), e passe três peneiras:" },
        {
          kind: "table",
          head: ["Peneira", "O que sai", "O que resta"],
          rows: [
            ["Antes de começar", "—", "10 páginas, 10.000 tokens"],
            ["Endereço e língua", "1 site de golpe e 1 página em outra língua", "8 páginas, 8.000 tokens"],
            ["Qualidade", "2 páginas que são só menu e anúncio", "6 páginas, 6.000 tokens"],
            ["[Deduplicação](glossary:deduplication)", "2 cópias de uma notícia que já está lá", "4 páginas, 4.000 tokens"],
          ],
        },
        { kind: "text", text: "Sobraram 40%. Agora um caso real, o FineWeb, um corpus aberto em inglês feito com 96 cópias do Common Crawl. Veja como as barras encolhem: entre a primeira e a segunda, quase metade do texto saiu só por ser repetido." },
        {
          kind: "bars",
          caption: "Quanto texto resta em cada fase do FineWeb",
          groups: [{
            title: "Trilhões de tokens", most: 36,
            bars: [
              { label: "Depois dos primeiros filtros", value: 36, text: "36" },
              { label: "Sem as repetições dentro de cada cópia", value: 20, text: "20" },
              { label: "No fim do processo", value: 15, text: "15" },
            ],
          }],
        },
        { kind: "text", text: "Como saber se um filtro ajuda? Os autores não decidiram só no olho: treinaram modelos pequenos para comparar, e o resultado deles dizia se o filtro ficava ou saía." },
        { kind: "text", text: "E em português? O corpus Carolina, um exemplo brasileiro, tem cerca de 1,3 bilhão de tokens, e o FineWeb é mais de 11 mil vezes maior. O capítulo em português do conteúdo essencial conta essa história." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um pipeline de ETL. A diferença é o teste: não há um esquema que diga se a linha está certa, e a prova de um filtro é treinar um modelo e medir." },
      ],
      standing: {
        known: "Escolher o texto muda o resultado do treino. Um recorte educativo do FineWeb, com 1,3 trilhão de tokens, foi bem melhor em testes de conhecimento.",
        simplified: "As peneiras reais são muitas, e erram: um filtro pode jogar fora um poema, ou um texto jurídico ou médico legítimo. E a internet não é a única fonte: há também livros, código e artigos.",
        debated: "Quanto cortar. No FineWeb, tirar as repetições das 96 cópias de uma só vez deixou só uns 4 trilhões de tokens, e mal foi melhor do que não tirar nenhuma. Também se discute de quem é esse texto, e se o autor deveria autorizar ou receber por ele.",
      },
      sources: [FINEWEB, DATA_CHAPTER],
    },
    {
      id: "guess-the-next-token",
      title: "Pré-treino: adivinhar o próximo token, trilhões de vezes",
      minutes: 5,
      body: [
        { kind: "text", text: "Na etapa [Como a máquina aprende](stage:learning), cada exemplo tinha um [rótulo](glossary:label), a resposta certa. Quem escreve o rótulo de trilhões de exemplos? Ninguém. No [pré-treino](glossary:pre-training), esconde-se o próximo token, e a resposta certa é o que o texto já trazia." },
        { kind: "text", text: "Pegue “O gato dorme no sofá” e conte cada palavra como um token. Uma frase dá quatro exercícios. A coluna “Chance” é a probabilidade, inventada, que o modelo deu ao token certo:" },
        {
          kind: "table",
          head: ["O modelo lê", "O certo é", "Chance", "Perda"],
          rows: [
            ["O", "gato", "10%", "2,30"],
            ["O gato", "dorme", "25%", "1,39"],
            ["O gato dorme", "no", "50%", "0,69"],
            ["O gato dorme no", "sofá", "10%", "2,30"],
          ],
        },
        { kind: "text", text: "A [perda](glossary:loss) aqui mede a surpresa. Em uma calculadora, digite a chance de “gato” como 0,10, aperte a tecla “ln” e troque o sinal: dá 2,30. A média das quatro é (2,30 + 1,39 + 0,69 + 2,30) ÷ 4 = 1,67, e é esse número que o treino tenta baixar." },
        { kind: "text", text: "Na curva, siga da direita para a esquerda. Quem deu 100% ao token certo não perde nada; quanto menor a chance, mais depressa a perda sobe. A altura de cada seta é a perda daquele token. “Sofá” fica no mesmo ponto que “gato”." },
        {
          kind: "plot",
          caption: "A perda de um palpite: quanto menos o modelo esperava o token certo, mais ele perde",
          description: "Uma curva desce da esquerda para a direita, e três setas sobem do eixo até ela. Com 5 por cento de chance para o token certo, a perda é quase 3. Em gato, com 10 por cento, é 2,30; em dorme, com 25 por cento, é 1,39; em no, com 50 por cento, é 0,69. Com 100 por cento, é zero.",
          x: "chance dada ao token certo (%)", y: "perda", sameScale: false, points: [],
          lines: [{ label: "perda", points: GUESS_LOSS }],
          arrows: [{ label: "gato: 2,30", from: [10, 0], to: [10, 2.3] }, { label: "dorme: 1,39", from: [25, 0], to: [25, 1.39] }, { label: "no: 0,69", from: [50, 0], to: [50, 0.69] }],
        },
        { kind: "text", text: "Por que um jogo tão simples ensina tanto? Porque, para acertar “A capital da França é…”, ajuda ter guardado a resposta. Para fechar um parêntese em um código, ajuda seguir a regra. Ninguém pediu geografia nem programação: elas servem para errar menos." },
        { kind: "text", text: "E é preciso jogar muito. O maior modelo Llama 3 leu 15,6 trilhões de tokens. Uma pessoa que lesse 5 tokens por segundo, um ritmo inventado, sem dormir, levaria 3,12 trilhões de segundos: quase 99 mil anos." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um teste gerado a partir dos próprios dados. Cada posição do texto é um caso, com a entrada antes do cursor e a saída esperada logo depois." },
      ],
      standing: {
        known: "O pré-treino de um GPT usa o próprio texto como resposta, e uma passada treina todas as posições ao mesmo tempo, graças à [máscara](lesson:causal-mask).",
        simplified: "Contamos uma palavra como um token, e um token pode ser só um pedaço dela. A receita também tem outras peças, como mudar a [taxa de aprendizado](glossary:learning-rate) ao longo do treino.",
        debated: "Se prever bem o texto é o mesmo que entender o mundo de que ele fala. Pesquisadores discordam, e a resposta depende também do que se chama de entender.",
      },
      sources: [LLAMA, DEEP_DIVE, DATA_CHAPTER],
    },
    {
      id: "what-compute-costs",
      title: "Computação: quantas contas, e quanto elas custam",
      minutes: 6,
      body: [
        { kind: "text", text: "Treinar é fazer somas e multiplicações. Cada uma é uma [operação](glossary:flop), e “computação” é o nome que se dá ao total delas. Há uma regra curta para estimar esse total:" },
        { kind: "text", text: "operações ≈ 6 × [parâmetros](glossary:parameter) × tokens do treino" },
        { kind: "text", text: "De onde vem o 6? Para cada token, cada parâmetro entra em cerca de duas contas na ida, uma multiplicação e uma soma. A volta, que acha o [gradiente](glossary:gradient), custa mais ou menos o dobro: quatro. Um modelo inventado de 1.000 parâmetros que lê 10.000 tokens pede 6 × 1.000 × 10.000 = 60 milhões de operações." },
        { kind: "text", text: "Agora o maior Llama 3, com números reais: 6 × 405 bilhões × 15,6 trilhões dá cerca de 38 seguido de 24 zeros. É, arredondado, o valor que o artigo da Meta informa." },
        { kind: "text", text: "Quem faz essas contas são as [GPUs](glossary:gpu), alugadas ou compradas. O desenho segue a conta que a DeepSeek publicou para o modelo V3, treinado com 2.048 delas. Da esquerda para a direita, máquinas viram horas, e horas viram dinheiro:" },
        {
          kind: "diagram",
          caption: "Das máquinas ao preço, no DeepSeek-V3: siga as duas multiplicações",
          steps: [
            { title: "Máquinas", text: "2.048 GPUs trabalham juntas." },
            { title: "Tempo", text: "São cerca de 1.361 horas cada uma, perto de 57 dias." },
            { title: "Horas de GPU", text: "2.048 × 1.361 dá cerca de 2.788.000." },
            { title: "Preço", text: "2.788.000 × US$ 2 por hora = US$ 5.576.000." },
          ],
        },
        { kind: "text", text: "Leia a letra miúda. Os US$ 2 por hora são um aluguel suposto pelos autores, e o próprio relatório avisa que a conta deixa de fora a pesquisa e os testes que vieram antes. É o preço da última viagem, não o do carro." },
        { kind: "text", text: "Outro estudo olhou os maiores treinos desde 2016 e estimou que o custo cresce cerca de 2,4 vezes por ano. Suponha um treino de US$ 1 milhão, valor inventado. Em três anos, 1 × 2,4 × 2,4 × 2,4 dá quase US$ 14 milhões. Veja que cada degrau é maior do que o anterior:" },
        {
          kind: "bars",
          caption: "Um custo que se multiplica por 2,4 a cada ano",
          groups: [{
            title: "Milhões de dólares, a partir de um valor inventado", most: 13.824,
            bars: [{ label: "Hoje", value: 1, text: "1" }, { label: "Em 1 ano", value: 2.4, text: "2,4" }, { label: "Em 2 anos", value: 5.76, text: "5,76" }, { label: "Em 3 anos", value: 13.824, text: "13,824" }],
          }],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): horas de GPU são como horas de instância na fatura da nuvem. Dobrar as máquinas e reduzir o tempo à metade dá a mesma fatura, se nada se perder no caminho." },
      ],
      standing: {
        known: "A regra do 6 dá uma boa estimativa, e com ela qualquer pessoa confere o número da Meta. No estudo de custos, os chips e as pessoas são as maiores partes, e a energia fica entre 2% e 6%.",
        simplified: "A regra conta os parâmetros que trabalham em cada token. No DeepSeek-V3 são 37 bilhões de um total de 671 bilhões, porque só uma parte do modelo é usada de cada vez. E as 1.361 horas são uma divisão nossa: supõem todas as GPUs ocupadas do começo ao fim.",
        debated: "Quanto custa de verdade. As contas publicadas incluem coisas diferentes, e a estimativa de 2,4 vezes por ano tem margem, de 2,0 a 2,9. Se o ritmo continua, ninguém sabe.",
      },
      sources: [CHINCHILLA, LLAMA, DEEPSEEK, COSTS],
    },
    {
      id: "scaling-laws",
      title: "Leis de escala: cada melhora custa muito mais que a anterior",
      minutes: 4,
      body: [
        { kind: "text", text: "Você vai gastar milhões em um único treino. Dá para saber antes o que vai sair? Em parte, sim. Um estudo da OpenAI, de 2020, mediu modelos de muitos tamanhos e viu que a [perda](glossary:loss) cai de forma muito regular quando crescem o modelo, os dados e a computação. Isso é uma [lei de escala](glossary:scaling-law)." },
        { kind: "text", text: "A forma da lei é esta: cada vez que você multiplica a computação por dez, a perda cai na mesma proporção. Digamos que caia 20%, um valor inventado. Então basta multiplicar por 0,8 a cada linha:" },
        {
          kind: "table",
          head: ["Modelo", "Computação", "Perda", "Quanto melhorou"],
          rows: [["A", "1", "5", "—"], ["B", "10", "5 × 0,8 = 4", "1"], ["C", "100", "4 × 0,8 = 3,2", "0,8"], ["D", "1.000", "3,2 × 0,8 = 2,56", "0,64"]],
        },
        { kind: "text", text: "Compare os dois grupos do desenho. No primeiro, o gasto explode. No segundo, a perda desce um degrau pequeno de cada vez, e cada degrau é menor do que o anterior:" },
        {
          kind: "bars",
          caption: "Dez vezes mais computação, 20% menos perda (inventado). Cada grupo tem a sua escala",
          groups: [
            { title: "Computação gasta", most: 1000, bars: [{ label: "Modelo A", value: 1, text: "1" }, { label: "Modelo B", value: 10, text: "10" }, { label: "Modelo C", value: 100, text: "100" }, { label: "Modelo D", value: 1000, text: "1.000" }] },
            { title: "Perda", most: 5, bars: [{ label: "Modelo A", value: 5, text: "5" }, { label: "Modelo B", value: 4, text: "4" }, { label: "Modelo C", value: 3.2, text: "3,2" }, { label: "Modelo D", value: 2.56, text: "2,56" }] },
          ],
        },
        { kind: "text", text: "Por que isso é útil? Porque dá para treinar os modelos A, B e C, que são baratos, achar a regra e prever a perda do D antes de pagar por ele. A lei troca uma aposta por uma estimativa." },
        { kind: "text", text: "Mas repare no que ela prevê: a perda, isto é, quão bem o modelo adivinha o próximo token. Ela não diz se ele vai saber resumir um contrato." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um teste de carga em escala pequena, com uma curva que se prolonga até o tamanho de produção. Como em todo teste de carga, a curva só vale enquanto o comportamento não muda." },
      ],
      standing: {
        known: "No estudo de 2020, a tendência com a computação se manteve por mais de sete ordens de grandeza, isto é, enquanto ela crescia mais de dez milhões de vezes.",
        simplified: "Usamos uma queda de 20%, fácil de conferir; a real depende do modelo e dos dados. Também ignoramos que há um piso: nenhum modelo adivinha tudo, porque quem escreve faz escolhas que ninguém pode prever.",
        debated: "Até onde a regra vai, e por que ela existe. Também se discute se vai faltar texto bom antes de faltar computação.",
      },
      sources: [SCALING, CS336],
    },
    {
      id: "data-or-size",
      title: "Mais texto ou um modelo maior?",
      minutes: 4,
      body: [
        { kind: "text", text: "Agora o orçamento está fechado: a computação é fixa. Pela [regra do 6](lesson:what-compute-costs), ela é gasta em duas coisas que se multiplicam, parâmetros e tokens. Se um cresce, o outro encolhe. Onde pôr mais?" },
        { kind: "text", text: "O estudo de 2020 aconselhava modelos muito grandes, com relativamente pouco texto. Em 2022, a DeepMind treinou mais de 400 modelos e chegou a outra resposta: quando o modelo dobra, o texto deve dobrar também. A prova foi um duelo entre dois modelos dela:" },
        {
          kind: "table",
          head: ["Modelo", "6 × parâmetros × tokens", "Tokens por parâmetro"],
          rows: [
            ["Gopher", "6 × 280 bilhões × 300 bilhões", "300 ÷ 280 ≈ 1"],
            ["Chinchilla", "6 × 70 bilhões × 1.400 bilhões", "1.400 ÷ 70 = 20"],
          ],
        },
        { kind: "text", text: "No desenho, veja a barra longa mudar de dono nos dois primeiros grupos: o Gopher é maior, o Chinchilla leu mais. No terceiro, a computação é parecida. Quem venceu foi o menor, o Chinchilla." },
        {
          kind: "bars",
          caption: "Quase a mesma computação, gasta de dois jeitos. Cada grupo tem a sua escala",
          groups: [
            { title: "Parâmetros, em bilhões", most: 280, bars: [{ label: "Gopher", value: 280, text: "280" }, { label: "Chinchilla", value: 70, text: "70" }] },
            { title: "Tokens lidos, em bilhões", most: 1400, bars: [{ label: "Gopher", value: 300, text: "300" }, { label: "Chinchilla", value: 1400, text: "1.400" }] },
            { title: "Computação pela regra do 6 (uma unidade é 1 seguido de 23 zeros)", most: 5.88, bars: [{ label: "Gopher", value: 5.04, text: "5,04" }, { label: "Chinchilla", value: 5.88, text: "5,88" }] },
          ],
        },
        { kind: "text", text: "Daí vem uma regra de bolso: cerca de 20 tokens para cada parâmetro. Uma tabela do artigo casa 1 bilhão de parâmetros com 20,2 bilhões de tokens, e 10 bilhões com 205,1 bilhões." },
        { kind: "text", text: "Só que essa é a melhor divisão para o treino. O maior Llama 3 leu 15,6 trilhões ÷ 405 bilhões, quase 39 tokens por parâmetro. Pode fazer sentido passar do ponto: o treino se paga uma vez, e um modelo menor custa menos em cada resposta que der depois." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é como dividir um orçamento fixo entre memória e CPU. O gargalo pode estar do lado que ninguém olhava, e só a medição mostra." },
      ],
      standing: {
        known: "Com computação parecida, o modelo de 70 bilhões venceu o de 280 bilhões. O número de parâmetros, sozinho, não diz qual modelo é melhor.",
        simplified: "O 20 não é uma constante da natureza: pode mudar com os dados e com o desenho do modelo. E a frase sobre o custo de cada resposta é um raciocínio nosso, não uma medida do artigo.",
        debated: "O que fazer quando o texto bom acaba: repetir o mesmo, usar mais línguas ou treinar com texto escrito por outro modelo.",
      },
      sources: [CHINCHILLA, SCALING, LLAMA],
    },
    {
      id: "fewer-bits",
      title: "Precisão: números mais curtos, com uma cópia exata",
      minutes: 5,
      body: [
        { kind: "text", text: "Quantas casas depois da vírgula um [peso](glossary:weight) precisa ter? Mais casas pedem mais bits, e isso é a [precisão](glossary:precision). Um número de 32 bits ocupa 4 bytes; um de 16 bits, 2 bytes, metade da memória. Só para guardar os 405 bilhões de parâmetros do maior Llama 3, são 1.620 GB com 4 bytes e 810 GB com 2." },
        { kind: "text", text: "O perigo é o arredondamento. O treino anda em passos minúsculos, e um passo menor do que a última casa desaparece. Faça de conta que o número curto só tem duas casas. O peso vale 0,10, e cada passo soma 0,004 (tudo inventado):" },
        {
          kind: "table",
          head: ["Passo", "Só com o número curto", "Cópia exata", "A cópia, arredondada para a conta"],
          rows: [
            ["1", "0,10 + 0,004 = 0,104 → 0,10", "0,104", "0,10"],
            ["2", "0,10 + 0,004 = 0,104 → 0,10", "0,108", "0,11"],
            ["3", "0,10 + 0,004 = 0,104 → 0,10", "0,112", "0,11"],
            ["4", "0,10 + 0,004 = 0,104 → 0,10", "0,116", "0,12"],
          ],
        },
        { kind: "text", text: "Na segunda coluna, o peso nunca sai do lugar. Na terceira, os passos se juntam até fazer diferença. Depois de 25 passos, são 25 × 0,004 = 0,10 a mais, e o peso com a cópia chega a 0,20. Compare os dois grupos do desenho: as barras de cima crescem, e as de baixo não saem do lugar." },
        {
          kind: "bars",
          caption: "O mesmo peso e os mesmos passos: sem a cópia exata, ele não aprende (inventado)",
          groups: [
            { title: "Peso, com a cópia exata", most: 0.2, bars: [{ label: "Passo 5", value: 0.12, text: "0,12" }, { label: "Passo 15", value: 0.16, text: "0,16" }, { label: "Passo 25", value: 0.2, text: "0,2" }] },
            { title: "Peso, só com o número curto", most: 0.2, bars: [{ label: "Passo 5", value: 0.1, text: "0,1" }, { label: "Passo 15", value: 0.1, text: "0,1" }, { label: "Passo 25", value: 0.1, text: "0,1" }] },
          ],
        },
        { kind: "text", text: "Essa é a [precisão mista](glossary:mixed-precision): contas com números curtos, e uma cópia longa dos pesos para somar os passos. Um segundo truque cuida dos [gradientes](glossary:gradient) minúsculos. Com duas casas, 0,0004 vira 0,00. Multiplique por 1.000 antes, e 0,4 cabe; depois, divida pelos mesmos 1.000." },
        { kind: "text", text: "O artigo de 2017 que descreve essa receita relata quase metade da memória total, sem perder acerto. Em GPUs da época, as operações ficaram de 2 a 6 vezes mais rápidas quando o limite era a memória ou a conta." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é o erro de somar centavos em um campo que só guarda reais. A solução é a mesma: some no campo exato e arredonde só na hora de usar." },
      ],
      standing: {
        known: "Dá para treinar com 16 bits na maior parte das contas, desde que o que é sensível fique com mais precisão. O Llama 3 usou um formato de 16 bits e somou os gradientes em 32.",
        simplified: "Um número de 16 bits não tem duas casas fixas: a vírgula se move, e ele guarda números grandes e pequenos com poucos algarismos. O efeito é o mesmo: um passo pequeno demais some.",
        debated: "Até onde dá para encurtar os números no treino sem que o modelo piore. A resposta depende do modelo, da máquina e da parte da conta.",
      },
      sources: [MIXED, LLAMA],
    },
    {
      id: "many-machines",
      title: "Muitas máquinas: dividir, combinar e recomeçar",
      minutes: 5,
      body: [
        { kind: "text", text: "Só os pesos do maior Llama 3 ocupam 810 GB com 2 bytes por número, a conta da [lição anterior](lesson:fewer-bits). Se uma GPU tiver 80 GB, um valor de exemplo, eles não cabem: 810 ÷ 80 dá pouco mais de 10, então são precisas 11. É preciso dividir, e há duas ideias:" },
        {
          kind: "table",
          head: ["Jeito de dividir", "O que cada máquina tem", "O que elas precisam trocar"],
          rows: [
            ["[Paralelismo de dados](glossary:data-parallelism)", "O modelo inteiro e uma parte do lote", "Os gradientes, no fim de cada passo"],
            ["[Paralelismo de modelo](glossary:model-parallelism)", "Só um pedaço do modelo: parte das matrizes ou algumas camadas", "Os resultados do meio da conta"],
          ],
        },
        { kind: "text", text: "Veja a primeira ideia com quatro GPUs. Cada uma lê textos diferentes e acha um [gradiente](glossary:gradient) para o mesmo peso: 2, 4, 3 e 7, inventados. A média, 16 ÷ 4 = 4, volta para todas. Assim, todas dão o mesmo passo, e as cópias continuam iguais." },
        {
          kind: "network",
          caption: "Quatro GPUs leem textos diferentes, e todas andam com a mesma média",
          description: "Quatro círculos à esquerda: GPU 1 com 2, GPU 2 com 4, GPU 3 com 3 e GPU 4 com 7. De cada um sai uma seta, marcada ÷4, para o círculo média, com 4. Dele sai uma seta, marcada volta, para o círculo todas, também com 4.",
          layers: [
            [{ label: "GPU 1", value: "2" }, { label: "GPU 2", value: "4" }, { label: "GPU 3", value: "3" }, { label: "GPU 4", value: "7" }],
            [{ label: "média", value: "4" }],
            [{ label: "todas", value: "4" }],
          ],
          links: [
            { from: "GPU 1", to: "média", label: "÷4" }, { from: "GPU 2", to: "média", label: "÷4" }, { from: "GPU 3", to: "média", label: "÷4" }, { from: "GPU 4", to: "média", label: "÷4" },
            { from: "média", to: "todas", label: "volta" },
          ],
        },
        { kind: "text", text: "Conversar leva tempo. Digamos que um passo leve 100 segundos em uma máquina. Em dez, seriam 10 segundos de conta, mais 2 de conversa: 12. O ganho foi de 100 ÷ 12, cerca de 8,3 vezes, e não 10. Por isso a rede que liga as GPUs importa tanto." },
        { kind: "text", text: "E máquinas quebram. O treino do maior Llama 3 usou até 16 mil GPUs. Em um período de 54 dias, foram 466 interrupções: mais de 8 por dia, ou uma a cada 2,8 horas. Dessas, 419 não eram esperadas, e cerca de 78% das inesperadas tinham a ver com o hardware. Por isso um treino longo salva o seu estado de tempos em tempos, em um [checkpoint](glossary:checkpoint), e recomeça dali." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): dados em paralelo são réplicas, e o modelo dividido é sharding. A novidade é a barreira: neste desenho, todas esperam a mais lenta a cada passo, então uma máquina ruim segura as outras." },
      ],
      standing: {
        known: "Um modelo desse tamanho não cabe em uma GPU só. O Llama 3 combinou quatro divisões: por dados, por pedaços de matriz, por grupos de camadas e por partes do texto.",
        simplified: "Os 100, 10 e 2 segundos são inventados, e parte da conversa pode acontecer enquanto as contas rodam. Além dos pesos, a memória do treino guarda gradientes e outros números: 11 GPUs não bastariam.",
        debated: "Qual é a melhor combinação de divisões, que muda com o modelo e com a rede entre as máquinas, e se dá para treinar bem com máquinas distantes, que conversam pouco.",
      },
      sources: [LLAMA, CS336],
    },
    {
      id: "sudden-abilities",
      title: "O que emerge: um salto no modelo ou na régua?",
      minutes: 5,
      body: [
        { kind: "text", text: "A perda cai de forma regular, sem sustos. Mas, em alguns testes, os modelos pequenos acertam quase nada, e a partir de certo tamanho o acerto dispara. Um artigo de 2022 define: uma [habilidade emergente](glossary:emergent-ability) é a que os menores não têm, os maiores têm, e que não dava para prever olhando os menores." },
        { kind: "text", text: "Em 2023, outro artigo perguntou: e se o salto estiver na régua? Imagine um teste em que a resposta tem 10 tokens e só vale se todos estiverem certos. Se a chance de acertar cada um é 80%, a de acertar os dez é 0,8 multiplicado por ele mesmo, com dez fatores: 10,7%. Veja cinco modelos inventados, do menor ao maior:" },
        {
          kind: "table",
          head: ["Modelo", "Acerta um token", "Acerta os dez"],
          rows: [["1", "50%", "0,1%"], ["2", "60%", "0,6%"], ["3", "70%", "2,8%"], ["4", "80%", "10,7%"], ["5", "90%", "34,9%"]],
        },
        { kind: "text", text: "As duas linhas do desenho são os mesmos cinco modelos. A de cima sobe em passos iguais. A de baixo, tracejada, parece dormir e, de repente, acordar:" },
        {
          kind: "plot",
          caption: "Os mesmos modelos, medidos com duas réguas (inventado)",
          description: "A linha de quem precisa acertar um token sobe reta, de 50 por cento no modelo 1 a 90 por cento no modelo 5. A linha tracejada, de quem precisa acertar os dez, fica colada no zero até o modelo 3 e depois sobe depressa, até 34,9 por cento.",
          x: "modelo", y: "% de acerto", sameScale: false, points: [], arrows: [],
          lines: [{ label: "um token", points: ONE_RIGHT }, { label: "os dez", points: ALL_TEN_RIGHT }],
        },
        { kind: "text", text: "Nenhum modelo mudou de natureza entre o 3 e o 5: a régua “tudo ou nada” escondia o progresso. Mas isso não encerra a conversa. Para quem usa, a régua dura às vezes é a que importa: um código com um só token errado pode não rodar." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a disponibilidade de serviços em cadeia. Dez serviços com 90% cada um dão 34,9% no total. Melhore cada um um pouco, e o sistema “de repente” funciona." },
      ],
      standing: {
        known: "A escolha da medida pode, sozinha, fazer uma melhora constante parecer um salto. E modelos muito grandes mostraram capacidades úteis: o GPT-3 recebia a tarefa só por texto, sem nenhum ajuste nos parâmetros.",
        simplified: "A conta supõe que acertar um token não depende dos outros. Os autores do artigo de 2023 admitem que isso não é verdade na prática.",
        debated: "Se todos os saltos são efeito da régua ou se alguns são reais, e se dá para prever quais habilidades vêm com o próximo tamanho.",
      },
      sources: [EMERGENT, MIRAGE, GPT3],
    },
  ],
  items: [
    {
      ...DATA_CHAPTER,
      id: "brasileiras-training-data", type: "article", language: "pt", level: "beginner", minutes: 50, access: "free", essential: true,
      why: "Em português: por que o texto da internet precisa de limpeza antes do [pré-treino](glossary:pre-training), com repetições, viés, direitos autorais e dados pessoais. Estuda um exemplo brasileiro, o corpus Carolina, com cerca de 1,3 bilhão de tokens.",
    },
    {
      ...CHINCHILLA,
      id: "chinchilla", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: true,
      why: "O artigo do Chinchilla corrige a ideia de que maior é sempre melhor: ao dobrar o modelo, dobre também o texto. Com a mesma computação, um modelo de 70 bilhões de parâmetros venceu um de 280 bilhões. Para esta etapa, basta o resumo.",
    },
    {
      ...DEEP_DIVE,
      id: "karpathy-deep-dive-training", type: "video", language: "en", level: "intermediate", minutes: 211, access: "free", essential: false,
      why: "O mesmo vídeo longo da etapa [O mapa](stage:map), para ver em partes: aqui interessam os dados, os tokens e o modelo base. As partes sobre ajuste e reforço servem à etapa [De autocompletar a assistente](stage:assistant).",
    },
    {
      ...GPT3,
      id: "gpt-3", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo do GPT-3, para a parte das habilidades: um modelo de 175 bilhões de parâmetros recebe a tarefa só por texto, sem nenhum ajuste nos parâmetros. O resumo já basta.",
    },
    {
      ...SCALING,
      id: "scaling-laws", type: "paper", language: "en", level: "advanced", minutes: 60, access: "free", essential: false,
      why: "O artigo das leis de escala: o erro cai de forma regular quando crescem o modelo, os dados e a computação. Recomenda modelos muito grandes com relativamente poucos dados; compare com o Chinchilla, que chega a outra conclusão.",
    },
  ],
  exercise: {
    id: "plan-a-training-run",
    title: "Planeje um treino pequeno, no papel",
    minutes: 25,
    task: [
      { kind: "text", text: "Você tem um orçamento de computação de 120 bilhões de bilhões de operações (12 seguido de 19 zeros) e três planos. Todos os números são inventados. Serve papel com calculadora ou uma planilha." },
      {
        kind: "table",
        head: ["Plano", "Parâmetros", "Tokens do treino"],
        rows: [["A", "4 bilhões", "5 bilhões"], ["B", "1 bilhão", "20 bilhões"], ["C", "0,5 bilhão", "40 bilhões"]],
      },
      {
        kind: "list",
        items: [
          "Com a [regra do 6](lesson:what-compute-costs), mostre que os três planos gastam o orçamento inteiro.",
          "Calcule os tokens por parâmetro de cada um. Qual segue a [regra de bolso do Chinchilla](lesson:data-or-size)?",
          "Para o plano B, a limpeza deixa só 40% do texto coletado. Quantos tokens é preciso coletar?",
          "Uma GPU faz 100 trilhões de operações por segundo. Quantas horas de GPU são? E quanto custam, a US$ 2 por hora?",
          "Com 10 GPUs, quantas horas passam no relógio, se nada se perder na conversa entre elas? O preço muda?",
          "Quanta memória ocupam os parâmetros do plano B com 4 bytes por número? E com 2?",
          "Escreva em uma frase por que alguém poderia escolher o plano C.",
        ],
      },
    ],
    doneWhen: "os três planos dão 120 bilhões de bilhões; os tokens por parâmetro são 1,25, 20 e 80, e o plano B é o da regra; é preciso coletar 50 bilhões de tokens; são 1,2 milhão de segundos, cerca de 333 horas de GPU e US$ 667; com 10 GPUs, cerca de 33 horas no relógio, pelo mesmo preço; a memória é de 4 GB ou 2 GB; e a sua frase sobre o plano C fala do custo de usar o modelo, e não só do de treinar.",
  },
  questions: [
    {
      id: "who-wrote-the-answers",
      question: "O pré-treino usa trilhões de exemplos com resposta certa. Quem escreveu as respostas?",
      answer: "Os autores dos textos, sem saber. A resposta certa de cada posição é o token que já vinha a seguir, então não é preciso contratar ninguém para marcar nada. Veja [Pré-treino](lesson:guess-the-next-token).",
    },
    {
      id: "price-in-the-news",
      question: "Uma notícia diz: “treinaram o modelo com só US$ 5,6 milhões”. O que você pergunta antes de comparar com outro?",
      answer: "O que entra na conta. No caso do DeepSeek-V3, são as horas de GPU a um aluguel suposto de US$ 2 cada uma. A pesquisa e os testes anteriores ficaram de fora, e o relatório diz isso. Veja [Computação](lesson:what-compute-costs).",
    },
    {
      id: "same-compute-two-plans",
      question: "Uma equipe treinou um modelo de 80 bilhões de parâmetros com 100 bilhões de tokens. Com a mesma computação, o que a regra do Chinchilla sugere: 160 bilhões de parâmetros com 50 bilhões de tokens, ou 20 bilhões com 400 bilhões?",
      answer: "O segundo. Os três planos gastam o mesmo, porque o produto de parâmetros e tokens é igual. Mas 400 ÷ 20 dá 20 tokens por parâmetro, e o plano da equipe tem só 1,25. O outro, com cerca de 0,3, vai ainda mais longe da regra. Veja [Mais texto ou um modelo maior?](lesson:data-or-size).",
    },
    {
      id: "twice-the-machines",
      question: "Você dobrou o número de GPUs de um treino. O tempo cai pela metade?",
      answer: "Em geral, não chega lá. As contas se dividem, mas as máquinas também precisam trocar resultados e esperar a mais lenta, e isso não cai pela metade. Com mais máquinas, também há mais falhas, e cada uma pode custar a volta ao último [checkpoint](glossary:checkpoint). Veja [Muitas máquinas](lesson:many-machines).",
    },
    {
      id: "woke-up-or-not",
      question: "Em um teste que exige 5 tokens certos seguidos, o modelo novo passou de 33% para 59%. A chance de acertar cada token foi de 80% para 90%. Ele ganhou uma habilidade nova?",
      answer: "Este número não prova isso. Com cinco fatores, 0,8 × 0,8 × … dá 33%, e 0,9 × 0,9 × … dá 59%: uma melhora menor em cada token já explica o salto. Pode haver algo novo, mas é preciso medir com outra régua para saber. Veja [O que emerge](lesson:sudden-abilities).",
    },
  ],
  complete: true,
};
