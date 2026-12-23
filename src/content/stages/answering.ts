import type { OutsideLink, Point, Stage } from "../types";

const GENERATE: OutsideLink = { title: "How to generate text: using different decoding methods for language generation with Transformers", author: "Patrick von Platen (Hugging Face)", url: "https://huggingface.co/blog/how-to-generate", checkedOn: "2026-12-23" };
const LONG_CONTEXTS: OutsideLink = { title: "Lost in the Middle: How Language Models Use Long Contexts", author: "Nelson F. Liu, Kevin Lin, John Hewitt e outros", url: "https://arxiv.org/abs/2307.03172", checkedOn: "2026-12-23" };
const KV_CACHING: OutsideLink = { title: "KV Caching Explained: Optimizing Transformer Inference Efficiency", author: "Hafedh Hichri (not-lain)", url: "https://huggingface.co/blog/not-lain/kv-caching", checkedOn: "2026-12-23" };
const GPT: OutsideLink = { title: "Transformers, the tech behind LLMs", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Justin Sun", url: "https://www.3blue1brown.com/lessons/gpt", checkedOn: "2026-12-23" };
const NANOGPT: OutsideLink = { title: "nanoGPT/model.py", author: "Andrej Karpathy", url: "https://github.com/karpathy/nanoGPT/blob/master/model.py", checkedOn: "2026-12-23" };
const NUCLEUS: OutsideLink = { title: "The Curious Case of Neural Text Degeneration", author: "Ari Holtzman, Jan Buys, Li Du, Maxwell Forbes e Yejin Choi", url: "https://arxiv.org/abs/1904.09751", checkedOn: "2026-12-23" };
const INFERENCE: OutsideLink = { title: "Mastering LLM Techniques: Inference Optimization", author: "Shashank Verma e Neal Vaidya (NVIDIA)", url: "https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/", checkedOn: "2026-12-23" };
const EIGHT_BITS: OutsideLink = { title: "A Gentle Introduction to 8-bit Matrix Multiplication for transformers at scale using transformers, accelerate and bitsandbytes", author: "Younes Belkada e Tim Dettmers (Hugging Face)", url: "https://huggingface.co/blog/hf-bitsandbytes-integration", checkedOn: "2026-12-23" };
const HALLUCINATE: OutsideLink = { title: "Why language models hallucinate", author: "OpenAI", url: "https://openai.com/index/why-language-models-hallucinate/", checkedOn: "2026-12-23" };
const HALLUCINATE_PAPER: OutsideLink = { title: "Why Language Models Hallucinate", author: "Adam Tauman Kalai, Ofir Nachum, Santosh S. Vempala e Edwin Zhang", url: "https://arxiv.org/abs/2509.04664", checkedOn: "2026-12-23" };
const STEP_BY_STEP: OutsideLink = { title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", author: "Jason Wei, Xuezhi Wang, Dale Schuurmans e outros", url: "https://arxiv.org/abs/2201.11903", checkedOn: "2026-12-23" };
const NOT_SAID: OutsideLink = { title: "Reasoning Models Don't Always Say What They Think", author: "Yanda Chen, Joe Benton, Ansh Radhakrishnan e outros", url: "https://arxiv.org/abs/2505.05410", checkedOn: "2026-12-23" };
const CONTEXT_BUDGET: OutsideLink = { title: "Effective context engineering for AI agents", author: "Prithvi Rajasekaran, Ethan Dixon, Carly Ryan e Jeremy Hadfield (Anthropic)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", checkedOn: "2026-12-23" };

/** The chance, in per cent, of the candidate with the score `mine` among the scores 2, 1 and 0, at temperatures from 0.1
 * to 4. After the end it goes back over itself to 2.5 and out to `name`, so that its label is off the curve. */
function heated(mine: number, name: Point): readonly Point[] {
  const curve = Array.from({ length: 40 }, (_, i): Point => {
    const t = (i + 1) / 10;
    return [t, (100 * Math.exp(mine / t)) / (Math.exp(2 / t) + Math.exp(1 / t) + 1)];
  });
  return [...curve, ...curve.slice(24, 39).reverse(), name];
}

export const answering: Stage = {
  id: "answering",
  number: 8,
  title: "Como ele responde",
  question: "O que são a amostragem, a janela de contexto, o KV cache e a alucinação?",
  why: "O modelo não tira uma resposta pronta de um banco: a cada passo ele dá uma chance a cada [token](glossary:token) possível, um deles é escolhido, e ele só enxerga o texto que cabe na janela de contexto. Antes, é preciso saber o que é uma [distribuição de probabilidade](glossary:distribution), da etapa [A matemática necessária](stage:maths), e, para o KV cache, o que é a atenção, da etapa [Transformers](stage:transformers). Se você já trabalha com backend, são os parâmetros, os limites e o cache por trás da API de um modelo: se já ajustou temperatura e top-p, pule o texto sobre a escolha da palavra e comece pela janela de contexto.",
  lessons: [
    {
      id: "scores-to-choice",
      title: "Das notas à escolha: o mais provável ou um sorteio?",
      minutes: 5,
      body: [
        { kind: "text", text: "O modelo leu o seu texto e fez todas as contas. O que sai dele não é uma palavra: é uma nota para cada [token](glossary:token) do vocabulário, o [logit](glossary:logit). O [softmax](glossary:softmax) troca as notas por probabilidades. Aqui o modelo termina, e começa outro programa, bem menor, que só faz uma coisa: escolher." },
        { kind: "text", text: "O jeito mais simples é pegar sempre o favorito. É a [escolha gulosa](glossary:greedy-choice). Parece perfeita, mas veja o começo “Era uma”, com chances inventadas. O favorito é “casa”, com 60%; “vez” tem 40%. Em cada círculo do desenho está a chance do caminho até ali:" },
        {
          kind: "network",
          caption: "O favorito do primeiro passo leva ao caminho menos provável (inventado)",
          description: "Do começo Era uma, marcado como início, saem duas setas. A de 60% leva a casa, com 60%, e dali uma seta de 30% leva a velha, com 18% no total. A de 40% leva a vez, com 40%, e dali uma seta de 80% leva a um, com 32% no total.",
          layers: [[{ label: "Era uma", value: "início" }], [{ label: "casa", value: "60%" }, { label: "vez", value: "40%" }], [{ label: "velha", value: "18%" }, { label: "um", value: "32%" }]],
          links: [{ from: "Era uma", to: "casa", label: "60%" }, { from: "Era uma", to: "vez", label: "40%" }, { from: "casa", to: "velha", label: "30%" }, { from: "vez", to: "um", label: "80%" }],
        },
        { kind: "text", text: "Siga os dois caminhos até o fim e multiplique. “Era uma casa velha”: 0,6 × 0,3 = 0,18. “Era uma vez um”: 0,4 × 0,8 = 0,32. Quem olha só o próximo passo perde o caminho melhor, que começava com o segundo colocado." },
        { kind: "text", text: "E há um problema maior. Um artigo de 2019 mostrou que buscar sempre o texto mais provável produz textos sem graça, que se repetem. Por isso, é comum sortear, e não pegar o favorito. É a [amostragem](glossary:sampling). Dá para fazer com um número de 1 a 100:" },
        {
          kind: "table",
          head: ["Token", "Chance", "Números que o escolhem", "Se sair 73"],
          rows: [["casa", "60%", "1 a 60", "não"], ["vez", "40%", "61 a 100", "sim"]],
        },
        { kind: "text", text: "O sorteio respeita as chances: em muitas tentativas, “casa” ganha cerca de 60 em cada 100. As próximas duas lições mudam esse sorteio, sem tocar no modelo." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o modelo é uma função que devolve uma lista de pesos, e a escolha é um passo separado, com os seus próprios parâmetros. É por isso que um só modelo aceita vários valores de temperatura e de top-p." },
      ],
      standing: {
        known: "O modelo dá probabilidades, e a escolha é outro passo. O mesmo modelo pode escrever textos muito diferentes só porque mudou o jeito de escolher.",
        simplified: "Mostramos dois candidatos por passo; em um modelo real, são dezenas de milhares. E existe um meio-termo, que segue vários caminhos ao mesmo tempo: está no artigo da Hugging Face, no conteúdo essencial.",
        debated: "Por que o texto mais provável é tão repetitivo. Que isso acontece está bem medido; a causa é discutida.",
      },
      sources: [GENERATE, NUCLEUS, GPT],
    },
    {
      id: "temperature-by-hand",
      title: "Temperatura: dividir as notas antes do sorteio",
      minutes: 5,
      body: [
        { kind: "text", text: "Você já viu, na etapa O mapa, que a [temperatura](lesson:same-question-another-answer) deixa o sorteio mais previsível ou mais solto. Agora veja como. A conta tem um passo só: divida cada nota pela [temperatura](glossary:temperature), e depois faça o softmax de sempre." },
        { kind: "text", text: "Pegue as notas inventadas da lição [Probabilidade](lesson:probability): “quente” 2, “bom” 1 e “frio” 0. O softmax eleva 2,7183 a cada nota e divide cada resultado pela soma deles:" },
        {
          kind: "table",
          head: ["Temperatura", "Notas divididas", "2,7183 elevado a cada uma", "Soma", "quente, bom, frio"],
          rows: [
            ["0,5", "4; 2; 0", "54,60; 7,39; 1", "62,99", "87%, 12%, 2%"],
            ["1", "2; 1; 0", "7,39; 2,72; 1", "11,11", "67%, 24%, 9%"],
            ["2", "1; 0,5; 0", "2,72; 1,65; 1", "5,37", "51%, 31%, 19%"],
          ],
        },
        { kind: "text", text: "Confira a primeira linha: 54,60 ÷ 62,99 = 87%. Dividir por 0,5 é o mesmo que dobrar: a distância entre as notas cresce, e o favorito dispara. Dividir por 2 encolhe a distância, e os outros se aproximam. O arredondamento faz duas linhas somarem 101%." },
        { kind: "text", text: "No desenho, ande da esquerda para a direita. O favorito começa com quase tudo e desce; o último começa com quase nada e sobe. Eles se aproximam, mas nunca trocam de lugar:" },
        {
          kind: "plot",
          caption: "Quanto mais alta a temperatura, mais perto ficam o primeiro e o último",
          description: "Duas curvas. A de quente começa perto de 100 por cento, com temperatura quase zero, e desce até 42 por cento na temperatura 4. A de frio começa em zero e sobe até 25 por cento. Há pontos na curva de frio: 2 por cento na temperatura 0,5, 9 por cento na 1 e 19 por cento na 2.",
          x: "temperatura", y: "% de chance", sameScale: false, arrows: [],
          lines: [{ label: "quente", points: heated(2, [2.6, 70]) }, { label: "frio", points: heated(0, [2.6, 7]) }],
          points: [{ label: "2%", at: [0.5, 1.6], expected: null }, { label: "9%", at: [1, 9], expected: null }, { label: "19%", at: [2, 18.6], expected: null }],
        },
        { kind: "text", text: "E a temperatura zero? Não dá para dividir por zero. Na prática, ela quer dizer “fique com o favorito”, a [escolha gulosa](glossary:greedy-choice) da lição anterior." },
        { kind: "text", text: "Repare no que a temperatura não faz: ela não dá ao modelo uma informação nova. Se a nota mais alta está no token errado, uma temperatura baixa só faz o erro sair com mais regularidade." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): para extrair campos de um documento, comece baixo; para gerar ideias, suba. E meça com os seus casos, porque o mesmo valor pode ter outro efeito em outro modelo." },
      ],
      standing: {
        known: "A temperatura divide as notas antes do softmax. Ela muda a distância entre as chances, não a ordem.",
        simplified: "Usamos três candidatos. Com dezenas de milhares, uma temperatura alta também dá chance a muitos tokens ruins de uma vez, e isso leva à [próxima lição](lesson:top-k-and-top-p).",
        debated: "Que valor usar. Não há um certo para todas as tarefas: é um ajuste que se acha testando.",
      },
      sources: [GPT, GENERATE],
    },
    {
      id: "top-k-and-top-p",
      title: "Top-k e top-p: cortar a cauda antes do sorteio",
      minutes: 5,
      body: [
        { kind: "text", text: "Um token absurdo tem uma chance minúscula. Mas há milhares deles, e um texto longo faz centenas de sorteios. Mais cedo ou mais tarde, um absurdo sai. A solução é cortar o fim da lista, a cauda, e sortear só entre os que ficam." },
        { kind: "text", text: "Há dois cortes comuns. O [top-k](glossary:top-k) fica com um número fixo de candidatos, como os 3 primeiros. O [top-p](glossary:top-p) soma as chances, da maior para a menor, e para quando chega a um total, como 90%. Compare os dois em duas frases, com chances inventadas:" },
        {
          kind: "bars",
          caption: "Quem entra no sorteio: o top-k conta 3 candidatos, o top-p soma até 90% (inventado)",
          groups: [
            { title: "“O céu está…”: há um favorito claro", most: 100, bars: [{ label: "azul: fica nos dois", value: 88, text: "88%" }, { label: "nublado: fica nos dois", value: 5, text: "5%" }, { label: "roxo: só fica no top-k", value: 3, text: "3%" }, { label: "caro: cortado", value: 2, text: "2%" }, { label: "outros dois, juntos: cortados", value: 2, text: "2%" }] },
            { title: "“Comprei um…”: muita coisa serve", most: 100, bars: [{ label: "livro: fica nos dois", value: 25, text: "25%" }, { label: "carro: fica nos dois", value: 20, text: "20%" }, { label: "celular: fica nos dois", value: 18, text: "18%" }, { label: "presente: só fica no top-p", value: 15, text: "15%" }, { label: "bolo: só fica no top-p", value: 12, text: "12%" }, { label: "cavalo: cortado", value: 10, text: "10%" }] },
          ],
        },
        { kind: "text", text: "Refaça a soma do top-p. Na primeira frase, 88 + 5 = 93: passou de 90, e bastam 2 candidatos. Na segunda, 25 + 20 + 18 + 15 + 12 = 90: são precisos 5. O top-k deixou 3 nas duas. Na primeira, deixou entrar “roxo”; na segunda, cortou “presente” e “bolo”, que serviam bem." },
        { kind: "text", text: "Essa é a diferença: o top-k tem sempre o mesmo tamanho, e o top-p cresce e encolhe com a dúvida do modelo. No artigo da Hugging Face, com p de 92%, um passo ficou com nove palavras, e o seguinte, com três." },
        { kind: "text", text: "Depois do corte, as chances que sobraram precisam voltar a somar 100%. Na primeira frase, com top-p, “azul” passa a ter 88 ÷ 93 = 95%, e “nublado”, 5 ÷ 93 = 5%. Aí, sim, vem o sorteio." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): top-k é um LIMIT 3. Top-p é parar de ler as linhas quando a soma acumulada chega a um valor. Se for mexer, mude um ajuste de cada vez: com temperatura, k e p juntos, você não sabe qual deles fez efeito." },
      ],
      standing: {
        known: "Os dois cortes tiram a cauda. O top-p foi proposto no artigo de 2019 sobre textos repetitivos, com o nome de “nucleus sampling”, amostragem por núcleo.",
        simplified: "A temperatura costuma entrar no mesmo sorteio, e o resultado depende da ordem em que o programa aplica cada ajuste.",
        debated: "Qual corte é melhor, e quanto ele ainda ajuda um modelo que já dá quase nada à cauda. A resposta muda com a tarefa.",
      },
      sources: [GENERATE, NUCLEUS],
    },
    {
      id: "context-window",
      title: "A janela de contexto: tudo o que ele vê cabe aqui",
      minutes: 5,
      body: [
        { kind: "text", text: "A cada token, a resposta depende da conversa inteira até ali. Mas há um limite de quantos tokens o modelo aceita de uma vez: a [janela de contexto](glossary:context-window). No GPT-2, eram 1.024 tokens; no GPT-3, 2.048. Hoje há janelas muito maiores, e a regra é a mesma: o que está fora dela não existe para ele." },
        { kind: "text", text: "O que ocupa a janela? As instruções do sistema, os documentos que você colou, todas as mensagens, as respostas que ele deu e a que ele está escrevendo. Imagine uma janela de 1.000 tokens, com instruções de 200. Cada pergunta usa 50, e cada resposta, 100 (tudo inventado):" },
        {
          kind: "bars",
          caption: "Quanto da janela já está ocupado: a largura toda são os 1.000 tokens (inventado)",
          groups: [{
            title: "Tokens na janela", most: 1000,
            bars: [{ label: "Depois da 1ª resposta", value: 350, text: "350" }, { label: "Depois da 2ª", value: 500, text: "500" }, { label: "Depois da 3ª", value: 650, text: "650" }, { label: "Depois da 4ª", value: 800, text: "800" }, { label: "Depois da 5ª", value: 950, text: "950" }],
          }],
        },
        { kind: "text", text: "A conta é 200 + 150 por volta. A sexta pediria 200 + 6 × 150 = 1.100, e a barra sairia do desenho. O que acontece depende do produto: ele pode recusar, jogar fora o começo ou trocar a parte antiga por um resumo. Por isso, um chat longo pode “esquecer” o que você disse no início." },
        { kind: "text", text: "Então basta uma janela enorme? Ajuda, mas caber não é o mesmo que ser usado. Um estudo de 2023 pôs a informação certa em lugares diferentes de um texto longo. Os modelos testados iam melhor quando ela estava perto do começo ou do fim, e pior quando estava no meio." },
        {
          kind: "table",
          head: ["Se você…", "Então"],
          rows: [
            ["Muda de assunto", "Abra uma conversa nova: a antiga só ocupa espaço"],
            ["Tem um texto longo", "Mande a parte que importa, se souber qual é"],
            ["Quer que uma regra valha até o fim", "Repita-a perto da pergunta"],
          ],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um buffer de tamanho fixo que você paga para reenviar a cada chamada. Conte os tokens antes de chamar, reserve espaço para a resposta e decida você o que sai, em vez de deixar para o acaso." },
      ],
      standing: {
        known: "A janela tem um tamanho máximo, dividido entre o que entra e o que sai, e o modelo não vê nada fora dela.",
        simplified: "Os conselhos da tabela são regras práticas, e não o resultado de um teste. E o estudo é de 2023: o tamanho do efeito pode ser outro nos modelos de hoje.",
        debated: "Quanto uma janela longa rende de verdade. A Anthropic descreve uma perda gradual: quanto mais cheia a janela, pior o modelo recupera o que está nela.",
      },
      sources: [GPT, NANOGPT, LONG_CONTEXTS, CONTEXT_BUDGET],
    },
    {
      id: "kv-cache",
      title: "O KV cache: por que o primeiro token demora",
      minutes: 6,
      body: [
        { kind: "text", text: "Você envia um texto longo. Por um instante, nada. Depois, a resposta começa e segue em um ritmo constante. Por que a espera fica quase toda no começo?" },
        { kind: "text", text: "Na [atenção](lesson:attention-by-hand), cada token tem uma [chave](glossary:key) e um [valor](glossary:value). E, com a [máscara](lesson:causal-mask), um token nunca depende dos que vêm depois. Então a chave e o valor de um token antigo não mudam quando chega um novo. Calcular de novo seria desperdício: basta guardar. Isso é o [KV cache](glossary:kv-cache), de “key” e “value”." },
        { kind: "text", text: "O pedido é “O céu está”, com três tokens. O modelo escreve “azul”, “e” e “lindo”. No desenho, 1 é um token calculado agora, e 0 é um que já estava guardado. A borda tracejada é o que ainda não existe:" },
        {
          kind: "grid",
          caption: "Com o cache: três contas no primeiro passo, uma em cada passo seguinte",
          corner: "Para escrever", most: 1, columns: ["O", "céu", "está", "azul", "e"],
          rows: [
            { label: "azul", cells: [{ value: 1, text: "1" }, { value: 1, text: "1" }, { value: 1, text: "1" }, { value: null, text: "—" }, { value: null, text: "—" }] },
            { label: "e", cells: [{ value: 0, text: "0" }, { value: 0, text: "0" }, { value: 0, text: "0" }, { value: 1, text: "1" }, { value: null, text: "—" }] },
            { label: "lindo", cells: [{ value: 0, text: "0" }, { value: 0, text: "0" }, { value: 0, text: "0" }, { value: 0, text: "0" }, { value: 1, text: "1" }] },
          ],
        },
        { kind: "text", text: "Conte: 3 + 1 + 1 = 5 tokens calculados. Sem o cache, todas as casas com 0 seriam 1: 3 + 4 + 5 = 12. Com um pedido de 1.000 tokens e uma resposta de 100, são 1.099 em vez de 104.950, cerca de 95 vezes menos." },
        { kind: "text", text: "A primeira linha explica a espera. Antes do primeiro token, o modelo precisa ler o pedido inteiro. Essa fase é a [leitura do pedido](glossary:prefill), ou prefill. Depois vem a escrita, um token por vez. Com velocidades inventadas, de 5.000 tokens lidos por segundo e 0,02 segundo por token escrito:" },
        {
          kind: "table",
          head: ["Pedido", "Até o primeiro token", "Os outros 99", "Total"],
          rows: [["2.000 tokens", "2.000 ÷ 5.000 = 0,4 s", "99 × 0,02 = 1,98 s", "2,38 s"], ["20.000 tokens", "20.000 ÷ 5.000 = 4 s", "99 × 0,02 = 1,98 s", "5,98 s"]],
        },
        { kind: "text", text: "O preço é memória. O cache guarda, para cada token e em cada [camada](glossary:layer), uma chave e um valor. Em um modelo inventado, com 10 camadas, vetores de 500 números e 2 bytes por número, 1.000 tokens pedem 1.000 × 2 × 10 × 500 × 2 = 20 milhões de bytes, ou 20 MB. Em um real, o Llama 2 de 7 bilhões de parâmetros, a NVIDIA calcula cerca de 2 GB para 4.096 tokens. E isso é para uma conversa só." },
        { kind: "text", text: "Vale a pena? No teste do artigo sobre KV cache do conteúdo extra, com um modelo pequeno, 61 segundos viraram 11,7." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): são duas métricas, o [tempo até o primeiro token](glossary:time-to-first-token) e o tempo por token. A primeira piora com o tamanho da entrada, e a segunda manda no resto. E o que foi guardado só serve enquanto o começo do texto é idêntico: se mudar a primeira linha, tudo depois dela precisa ser calculado de novo." },
      ],
      standing: {
        known: "Guardar as chaves e os valores evita refazer a mesma conta, em troca de memória. A leitura do pedido e a escrita são duas fases, com ritmos diferentes.",
        simplified: "Com o cache, um token novo ainda é comparado com todos os guardados, então o ritmo pode cair um pouco em textos muito longos. E, em um serviço real, a espera também tem rede e fila.",
        debated: "Como gastar menos memória com ele. Há várias propostas, e a melhor depende do modelo e de quantas conversas a máquina atende ao mesmo tempo.",
      },
      sources: [INFERENCE, KV_CACHING],
    },
    {
      id: "quantization",
      title: "Quantização: guardar os pesos com menos casas",
      minutes: 5,
      body: [
        { kind: "text", text: "Um modelo de 7 bilhões de parâmetros, com 2 bytes por número, ocupa 14 GB só com os [pesos](glossary:weight). Pode não caber na sua máquina. E se cada peso for guardado com menos detalhe? É a [quantização](glossary:quantization): trocar números com muitas casas por números inteiros pequenos e um multiplicador que vale para muitos deles." },
        { kind: "text", text: "Faça com quatro pesos inventados: 2,1, −1,4, 0,8 e 0,1. Com 4 bits, há 16 combinações; vamos usar os inteiros de −7 a 7. O maior peso, 2,1, deve virar 7, então cada degrau vale 2,1 ÷ 7 = 0,3. Divida cada peso por 0,3 e arredonde:" },
        {
          kind: "table",
          head: ["Peso", "Dividido por 0,3", "Inteiro guardado", "De volta: inteiro × 0,3", "Erro"],
          rows: [["2,1", "7", "7", "2,1", "0"], ["−1,4", "−4,67", "−5", "−1,5", "0,1"], ["0,8", "2,67", "3", "0,9", "0,1"], ["0,1", "0,33", "0", "0", "0,1"]],
        },
        { kind: "text", text: "No desenho, compare as duas primeiras linhas: o padrão de cores é quase o mesmo. A terceira, o erro, quase não tem cor. Mas olhe o último peso: 0,1 sumiu." },
        {
          kind: "grid",
          caption: "Quatro pesos, antes e depois de passar por 4 bits (inventado)",
          corner: "Pesos", most: 2.1, columns: ["nº 1", "nº 2", "nº 3", "nº 4"],
          rows: [
            { label: "Original", cells: [{ value: 2.1, text: "2,1" }, { value: -1.4, text: "−1,4" }, { value: 0.8, text: "0,8" }, { value: 0.1, text: "0,1" }] },
            { label: "De volta", cells: [{ value: 2.1, text: "2,1" }, { value: -1.5, text: "−1,5" }, { value: 0.9, text: "0,9" }, { value: 0, text: "0" }] },
            { label: "Erro", cells: [{ value: 0, text: "0" }, { value: 0.1, text: "0,1" }, { value: 0.1, text: "0,1" }, { value: 0.1, text: "0,1" }] },
          ],
        },
        { kind: "text", text: "O ganho é grande. Veja o tamanho dos mesmos 7 bilhões de pesos:" },
        {
          kind: "bars",
          caption: "Memória só para os pesos de um modelo de 7 bilhões de parâmetros",
          groups: [{ title: "GB", most: 28, bars: [{ label: "32 bits (4 bytes)", value: 28, text: "28 GB" }, { label: "16 bits (2 bytes)", value: 14, text: "14 GB" }, { label: "8 bits (1 byte)", value: 7, text: "7 GB" }, { label: "4 bits (meio byte)", value: 3.5, text: "3,5 GB" }] }],
        },
        { kind: "text", text: "Menor quer dizer mais rápido? Nem sempre. Em um teste publicado pela Hugging Face, o BLOOM, de 176 bilhões de parâmetros, rodou em 8 bits de 15% a 23% mais devagar do que em 16. Ali, o ganho era pedir metade da memória para os pesos, e não correr mais." },
        { kind: "text", text: "Não confunda com a [precisão mista](lesson:fewer-bits) do treino. Lá, uma cópia exata guarda os passos pequenos. Aqui o treino já acabou: ninguém vai somar passos minúsculos, e dá para arredondar com menos medo." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é compressão com perda, como um JPEG dos pesos. Ao escolher um modelo aberto para rodar em casa, o número de bits importa tanto quanto o de parâmetros. Teste a versão menor nas suas tarefas antes de confiar nela." },
      ],
      standing: {
        known: "Trocar 16 bits por 8 ou por 4 corta a memória dos pesos para a metade ou para um quarto, com um erro de arredondamento em cada um.",
        simplified: "Quatro pesos usaram um multiplicador só. Em um modelo há muitos grupos, cada um com o seu, e eles também ocupam um pouco de memória. E os números que passam pela rede durante a conta são mais difíceis de encurtar do que os pesos.",
        debated: "Quanto se perde com poucos bits. Depende do modelo, do método e da tarefa, e uma média boa pode esconder um caso em que ele piorou.",
      },
      sources: [EIGHT_BITS, INFERENCE],
    },
    {
      id: "why-it-makes-things-up",
      title: "Por que ele inventa: a prova que premia o chute",
      minutes: 5,
      body: [
        { kind: "text", text: "Você já sabe que [provável não é o mesmo que verdadeiro](lesson:likely-is-not-true). Falta uma pergunta: por que ele não diz “não sei”? Duas explicações para a [alucinação](glossary:hallucination) cabem no papel." },
        { kind: "text", text: "A primeira vem do que se pode aprender. A escrita de uma palavra segue padrões, que ele vê milhares de vezes. O aniversário de uma pessoa pouco conhecida não segue padrão nenhum. Se nada no texto lido diz a data, o melhor chute acerta 1 dia em 365, cerca de 0,3%. Mas a forma de uma data, “7 de março”, é fácil. Sai a forma certa com o dia errado." },
        { kind: "text", text: "A segunda vem da nota. Pense em uma prova que dá 1 ponto por acerto e 0 para erro ou para “não sei”. Você tem 20% de chance de acertar no chute:" },
        {
          kind: "table",
          head: ["Regra da prova", "Chutar", "Dizer “não sei”", "O que compensa"],
          rows: [["Erro vale 0", "0,2 × 1 + 0,8 × 0 = 0,2", "0", "Chutar"], ["Erro tira 1 ponto", "0,2 × 1 − 0,8 × 1 = −0,6", "0", "Dizer “não sei”"]],
        },
        { kind: "text", text: "Com a primeira regra, chutar nunca é pior. Um artigo de 2025, base de um texto da OpenAI, defende que a maioria dos testes de modelos pune quem admite dúvida, e que por isso o chute sobrevive. Agora números reais, publicados pela empresa, de dois modelos no mesmo teste de fatos. Compare primeiro os acertos e depois os erros:" },
        {
          kind: "bars",
          caption: "Acertos quase iguais, erros muito diferentes: o teste SimpleQA, segundo a OpenAI",
          groups: [
            { title: "gpt-5-thinking-mini", most: 100, bars: [{ label: "Acertou", value: 22, text: "22%" }, { label: "Errou", value: 26, text: "26%" }, { label: "Não respondeu", value: 52, text: "52%" }] },
            { title: "o4-mini", most: 100, bars: [{ label: "Acertou", value: 24, text: "24%" }, { label: "Errou", value: 75, text: "75%" }, { label: "Não respondeu", value: 1, text: "1%" }] },
          ],
        },
        { kind: "text", text: "Se o placar só conta acertos, o o4-mini vence, 24 a 22. Mas ele erra quase três vezes mais: 75 ÷ 26 = 2,9. Em cada 100 perguntas, o primeiro respondeu 48 e acertou 22, ou 46%; o segundo respondeu 99 e acertou 24, ou 24%." },
        { kind: "text", text: "O que fazer com isso? Dê a ele uma saída: escreva no pedido que “não sei” é uma boa resposta. Entregue o texto que tem o fato, em vez de contar com a memória dele. E confira o que for raro: nomes, datas, citações. Nada disso zera o problema." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um serviço que devolve 200 com um corpo inventado, em vez de um 404. Se você mede só a taxa de acerto, premia esse comportamento. Meça três coisas: acertos, erros e recusas." },
      ],
      standing: {
        known: "Modelos alucinam, e um placar que só conta acertos não separa quem erra de quem admite que não sabe.",
        simplified: "Demos duas causas. Há outras, como um texto de treino que já estava errado, um pedido confuso ou o próprio sorteio.",
        debated: "Quanto pesa cada causa. A prova que premia o chute é a tese desses autores e de uma empresa que faz modelos, não um consenso. Eles propõem mudar a nota dos testes que já existem.",
      },
      sources: [HALLUCINATE, HALLUCINATE_PAPER],
    },
    {
      id: "think-before-answering",
      title: "Pensar antes de responder: escrever para poder ler",
      minutes: 5,
      body: [
        { kind: "text", text: "Quanto é 17 × 24? De cabeça e em um segundo, é difícil. Com papel, é fácil. Para o modelo é parecido. Cada token sai de uma passada pela rede, que tem um número fixo de camadas. Se a primeira coisa que ele escreve é a resposta, só teve essa passada para achá-la." },
        { kind: "text", text: "A saída é usar o próprio texto como rascunho. Ele escreve um passo, e no passo seguinte já pode ler o que escreveu. É a [cadeia de raciocínio](glossary:chain-of-thought). Siga no desenho o que ele lê e o que ele escreve em cada momento:" },
        {
          kind: "diagram",
          caption: "17 × 24 com rascunho: cada passo lê o que os anteriores escreveram",
          steps: [
            { title: "Dividir", text: "Lê “17 × 24”. Escreve “24 = 20 + 4”." },
            { title: "Primeira parte", text: "Lê a divisão. Escreve “17 × 20 = 340”." },
            { title: "Segunda parte", text: "Escreve “17 × 4 = 68”. O 340 continua no texto." },
            { title: "Responder", text: "Lê 340 e 68. Escreve “408”." },
          ],
        },
        { kind: "text", text: "Um artigo de 2022 mediu esse efeito. Bastou mostrar a um modelo de 540 bilhões de parâmetros oito exemplos resolvidos passo a passo para ele alcançar o melhor resultado da época em um conjunto de problemas de matemática. O ganho aparecia nos modelos grandes o bastante. Hoje há modelos [treinados para raciocinar](lesson:train-to-reason) sem que ninguém peça." },
        { kind: "text", text: "Pensar custa. Os passos são tokens como os outros: levam tempo e ocupam a [janela](lesson:context-window). Com 0,02 segundo por token, a velocidade inventada de antes, e sem contar a leitura do pedido:" },
        {
          kind: "table",
          head: ["Resposta", "Tokens escritos", "Tempo de escrita"],
          rows: [["Direta", "50", "50 × 0,02 = 1 s"], ["Com 450 tokens de raciocínio", "450 + 50 = 500", "500 × 0,02 = 10 s"]],
        },
        { kind: "text", text: "É dez vezes mais, para uma resposta final do mesmo tamanho. Pode valer para uma conta, um plano ou um erro difícil no código. Para traduzir uma palavra, é desperdício." },
        { kind: "text", text: "E um aviso: os passos escritos não são uma gravação do que houve lá dentro. Em um estudo, entre os casos em que o modelo usou uma dica posta no pedido, o raciocínio muitas vezes contava isso em menos de 20%. Leia os passos para achar problemas, não como prova de que está tudo certo." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é trocar tempo por qualidade. Limite o raciocínio por tipo de tarefa e registre quantos tokens ele usou. Se a conta tem de estar certa, dê ao modelo uma ferramenta que calcula, o assunto da etapa [Agentes e código](stage:agents)." },
      ],
      standing: {
        known: "Escrever os passos melhora o acerto em tarefas de várias etapas, como as de matemática, em modelos grandes.",
        simplified: "Uma conta pequena como 17 × 24 muitos modelos podem acertar direto: ela serve só para ver a ideia. E um produto pode esconder os passos ou mostrar apenas um resumo.",
        debated: "Se o texto dos passos é a causa da resposta ou uma história contada ao lado dela, e quando pensar mais deixa de ajudar.",
      },
      sources: [STEP_BY_STEP, NOT_SAID],
    },
  ],
  items: [
    {
      ...GENERATE,
      id: "hugging-face-generate", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Compara os jeitos de escolher a próxima palavra, com uma conta que dá para refazer: pegar sempre a mais provável dá 0,5 × 0,4 = 0,2, e outro caminho chega a 0,4 × 0,9 = 0,36. Mostra também a [temperatura](glossary:temperature). O código, você pode pular.",
    },
    {
      title: "Janelas de contexto", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows", checkedOn: "2026-12-23",
      id: "claude-context-windows", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Em português, com desenhos: a janela é a memória de trabalho do modelo, que enche a cada turno da conversa. Avisa que mais contexto não é sempre melhor. Os detalhes da API podem esperar.",
    },
    {
      title: "Por que os modelos de linguagem alucinam?", author: "OpenAI", url: "https://openai.com/pt-BR/index/why-language-models-hallucinate/", checkedOn: "2026-12-23",
      id: "openai-hallucination", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: true,
      why: "Em português: defende que o modelo [alucina](glossary:hallucination) porque o treino e os testes premiam o chute mais do que o “não sei”. É a tese de uma empresa que faz modelos, não um consenso.",
    },
    {
      title: "How I use LLMs", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=EWvNQjAaOHw", checkedOn: "2026-12-23",
      id: "karpathy-how-i-use-llms", type: "video", language: "en", level: "beginner", minutes: 131, access: "free", essential: false,
      why: "A janela de contexto no uso de todo dia: por que tratar esse espaço como escasso e abrir uma conversa nova quando o assunto muda. Para esta etapa, bastam mais ou menos os 13 primeiros minutos.",
    },
    {
      ...KV_CACHING,
      id: "hugging-face-kv-cache", type: "article", language: "en", level: "intermediate", minutes: 10, access: "free", essential: false,
      why: "Guardar as chaves e os valores dos tokens já lidos evita refazer a conta a cada passo, em troca de memória. No teste do autor, com um modelo pequeno, 61 segundos viraram 11,7.",
    },
    {
      ...LONG_CONTEXTS,
      id: "lost-in-the-middle", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "Caber na janela não garante ser bem usado: nos testes, os modelos acertam mais quando a informação está no começo ou no fim do texto, e menos quando está no meio. O resumo já basta.",
    },
  ],
  exercise: {
    id: "be-the-sampler",
    title: "Seja o sorteio, e mude os botões",
    minutes: 25,
    task: [
      { kind: "text", text: "O texto é “A reunião foi”, e o modelo dá nota a quatro tokens. Tudo é inventado. A tabela já traz 2,7183 elevado a cada nota, com temperatura 1 e com temperatura 0,5. Serve papel com calculadora ou uma planilha." },
      {
        kind: "table",
        head: ["Token", "Nota", "Com temperatura 1", "Com temperatura 0,5"],
        rows: [["adiada", "2", "7,39", "54,60"], ["cancelada", "1", "2,72", "7,39"], ["longa", "0", "1", "1"], ["azul", "−1", "0,37", "0,14"]],
      },
      {
        kind: "list",
        items: [
          "Calcule as chances com temperatura 1: divida cada número da coluna pela soma dela. Arredonde para inteiros.",
          "Faça o mesmo com temperatura 0,5. O que aconteceu com “adiada”?",
          "Aplique um [top-p](glossary:top-p) de 90% a cada lista: some da maior chance para a menor e pare quando chegar a 90. Quantos tokens ficam em cada uma?",
          "Volte às listas sem corte. Dê a cada token uma faixa de números de 1 a 100, na ordem da tabela. Saiu 90: que token é escolhido em cada temperatura?",
          "“A reunião foi” tem 3 tokens. Com o [KV cache](glossary:kv-cache), quantos tokens são calculados para escrever 4? E sem ele?",
        ],
      },
    ],
    doneWhen: "com temperatura 1, você achou 64%, 24%, 9% e 3%; com 0,5, achou 86%, 12%, 2% e 0%, e “adiada” cresceu; o top-p deixou 3 tokens na primeira lista e 2 na segunda; o número 90 deu “longa” na primeira e “cancelada” na segunda; e você contou 3 + 1 + 1 + 1 = 6 tokens com o cache e 3 + 4 + 5 + 6 = 18 sem ele.",
  },
  questions: [
    {
      id: "zero-is-not-true",
      question: "Um colega pôs a temperatura em zero “para o modelo parar de inventar”. Funciona?",
      answer: "Não. A temperatura zero faz sair sempre o favorito, e o favorito pode ser falso. O erro só fica mais constante. O que ajuda é dar o texto com o fato e aceitar “não sei”. Veja [Temperatura](lesson:temperature-by-hand) e [Por que ele inventa](lesson:why-it-makes-things-up).",
    },
    {
      id: "fixed-or-elastic",
      question: "As chances são 50%, 30%, 15%, 4% e 1%. Quantos candidatos ficam com top-k de 2? E com top-p de 90%?",
      answer: "Com top-k de 2, ficam 2. Com top-p, 50 + 30 = 80 ainda não chega; com mais 15, são 95: ficam 3. Se o favorito tivesse 95%, o top-k ainda deixaria 2, e o top-p, só 1. Veja [Top-k e top-p](lesson:top-k-and-top-p).",
    },
    {
      id: "forgot-the-rule",
      question: "Em uma conversa muito longa, o modelo passou a ignorar uma regra que você deu na primeira mensagem. Cite duas causas possíveis.",
      answer: "A regra pode ter saído da [janela](glossary:context-window), porque o produto cortou ou resumiu o começo. Ou ela continua lá e é menos usada, porque a janela está cheia. Nos dois casos, repita a regra ou comece uma conversa nova com ela. Veja [A janela de contexto](lesson:context-window).",
    },
    {
      id: "where-is-the-wait",
      question: "Você troca um pedido de 1.000 tokens por um de 30.000, e a resposta tem o mesmo tamanho. O que fica mais lento: o começo ou o ritmo da escrita?",
      answer: "Sobretudo o começo: o modelo precisa ler o pedido inteiro antes do primeiro token. Depois, com o [KV cache](glossary:kv-cache), só o token novo é calculado a cada passo. O cache também fica maior e ocupa mais memória. Veja [O KV cache](lesson:kv-cache).",
    },
    {
      id: "small-enough",
      question: "Um modelo tem 13 bilhões de parâmetros, e a sua máquina tem 8 GB livres. Com 16, 8 ou 4 bits, os pesos cabem? O que falta contar?",
      answer: "Com 16 bits, são 26 GB; com 8, 13 GB; com 4, 6,5 GB. Só o último cabe. Falta o KV cache, que cresce com a conversa, e falta testar se a versão de 4 bits ainda serve para a sua tarefa. Veja [Quantização](lesson:quantization).",
    },
  ],
  complete: true,
};
