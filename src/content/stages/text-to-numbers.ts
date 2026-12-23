import type { OutsideLink, Stage } from "../types";

const BPE: OutsideLink = { title: "Byte-Pair Encoding tokenization", author: "Hugging Face (LLM Course)", url: "https://huggingface.co/learn/llm-course/chapter6/5", checkedOn: "2026-12-22" };
const TOKENIZER: OutsideLink = { title: "Let's build the GPT Tokenizer", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=zduSFxRajkE", checkedOn: "2026-12-22" };
const WORDS: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 4: Sequência de caracteres e palavras", author: "Maria José Bocorny Finatto, Helena de Medeiros Caseli, Lucelene Lopes e Amanda Rassi", url: "https://brasileiraspln.com/livro-pln/3a-edicao/parte-palavras/cap-caracteres-palavras/cap-caracteres-palavras.html", checkedOn: "2026-12-22" };
const MEANING: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 10: Semântica distribucional", author: "Eloize Rossi Marques Seno, Daniela Claro, Laila Mota e Jessica Rodrigues", url: "https://brasileiraspln.com/livro-pln/3a-edicao/parte-significado/cap-semantica-distribucional/cap-semantica-distribucional.html", checkedOn: "2026-12-22" };
const WORD2VEC: OutsideLink = { title: "The Illustrated Word2vec", author: "Jay Alammar", url: "https://jalammar.github.io/illustrated-word2vec/", checkedOn: "2026-12-22" };
const UNIVESP: OutsideLink = { title: "Processamento de Linguagem Natural - Embeddings", author: "UNIVESP", url: "https://www.youtube.com/watch?v=oMT1ohKN238", checkedOn: "2026-12-23" };
const EXPLAINER: OutsideLink = { title: "Transformer Explainer: LLM Transformer Model Visually Explained", author: "Aeree Cho, Grace C. Kim, Alexander Karpekov e outros (Georgia Tech)", url: "https://poloclub.github.io/transformer-explainer/", checkedOn: "2026-12-22" };
const UNFAIRNESS: OutsideLink = { title: "Language Model Tokenizers Introduce Unfairness Between Languages", author: "Aleksandar Petrov, Emanuele La Malfa, Philip H.S. Torr e Adel Bibi", url: "https://arxiv.org/abs/2305.15425", checkedOn: "2026-12-22" };
const GPT4O: OutsideLink = { title: "Hello GPT-4o", author: "OpenAI", url: "https://openai.com/index/hello-gpt-4o/", checkedOn: "2026-12-22" };
const PRICING: OutsideLink = { title: "Pricing", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/pricing", checkedOn: "2026-12-22" };

export const textToNumbers: Stage = {
  id: "text-to-numbers",
  number: 4,
  title: "O texto vira números",
  question: "O que são tokens e embeddings, e por que os tokens custam o que custam?",
  why: "Um modelo só faz contas, então todo texto precisa virar números antes de entrar: o jeito de cortar decide quanto você paga, e os números que saem dali são o começo do que o modelo sabe sobre cada palavra. Antes, basta saber o que é um token, da etapa [O mapa](stage:map), e o que é um vetor, da etapa [A matemática necessária](stage:maths). Se você já trabalha com backend, é a parte que aparece na fatura e no limite da API: se já conhece o BPE, comece por [Embedding](lesson:embedding).",
  lessons: [
    {
      id: "where-to-cut",
      title: "Onde cortar: letra, palavra ou pedaço?",
      minutes: 3,
      body: [
        { kind: "text", text: "Para virar número, o texto precisa ser cortado em unidades de uma lista fixa, o [vocabulário](glossary:vocabulary). O corte mais óbvio é por palavra. O mais simples é por letra. Os dois têm um problema:" },
        {
          kind: "table",
          head: ["Corte", "“felizmente” vira", "O problema"],
          rows: [
            ["Por palavra", "felizmente", "A lista nunca termina, e uma palavra nova fica de fora"],
            ["Por letra", "f · e · l · i · z · m · e · n · t · e", "A lista é curta, mas o texto fica muito longo"],
            ["Por pedaço", "feliz · mente", "Um meio-termo: é preciso decidir quais pedaços"],
          ],
        },
        { kind: "text", text: "O desenho conta os pedaços de cada corte. Quanto mais longa a barra, mais longo fica o texto para o modelo:" },
        {
          kind: "bars",
          caption: "Em quantas partes fica “felizmente”",
          groups: [{
            title: "Partes", most: 10,
            bars: [{ label: "Por palavra: felizmente", value: 1, text: "1" }, { label: "Por letra: f · e · l · i · z · m · e · n · t · e", value: 10, text: "10" }, { label: "Por pedaço: feliz · mente", value: 2, text: "2" }],
          }],
        },
        { kind: "text", text: "O português tem mais de 800 mil palavras, conta o livro aberto “Processamento de Linguagem Natural”, que também dá o exemplo de “felizmente”. É demais para dar um lugar a cada uma. E ainda há nomes, gírias, erros de digitação e código." },
        { kind: "text", text: "Os modelos de linguagem ficam com o meio-termo, chamado [subpalavra](glossary:subword). O que é comum ganha um pedaço só; o que é raro se monta com pedaços menores. Assim, nada fica de fora. A peça que corta é o [tokenizador](glossary:tokenizer)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é o problema de um dicionário de compressão. Entradas demais custam memória, entradas de menos deixam a saída longa." },
      ],
      standing: {
        known: "Pedaços permitem escrever qualquer palavra com uma lista de tamanho fixo, desde que as unidades mais básicas estejam nela.",
        simplified: "O corte “feliz · mente” respeita o sentido. Um tokenizador real corta pelo que é frequente e pode separar em um lugar que nenhum professor aprovaria.",
        debated: "Se cortar é mesmo necessário. Há pesquisa com modelos que leem caracteres ou bytes diretamente.",
      },
      sources: [WORDS, UNFAIRNESS],
    },
    {
      id: "bpe",
      title: "BPE: juntar o par que mais aparece",
      minutes: 5,
      body: [
        { kind: "text", text: "Quem decide os pedaços? Uma contagem. O método mais conhecido é o [BPE](glossary:bpe): comece com letras soltas, ache o par de vizinhos que mais aparece, junte-o em um pedaço novo e repita." },
        { kind: "text", text: "Imagine que o texto de treino tem só quatro palavras: “pato” 6 vezes, “gato” 5, “gata” 4 e “rato” 3." },
        {
          kind: "table",
          head: ["Rodada", "Par que mais aparece", "Quantas vezes", "Como ficam as palavras"],
          rows: [
            ["1", "a + t", "18", "p·at·o, g·at·o, g·at·a, r·at·o"],
            ["2", "at + o", "14", "p·ato, g·ato, g·at·a, r·ato"],
            ["3", "p + ato", "6", "pato, g·ato, g·at·a, r·ato"],
          ],
        },
        { kind: "text", text: "Confira a primeira linha: “at” está nas quatro palavras, então são 6 + 5 + 4 + 3 = 18. Quem treina o tokenizador escolhe quando parar, e isso define o tamanho do vocabulário." },
        { kind: "text", text: "Para cortar um texto novo, aplique as mesmas junções, na mesma ordem. “Rata” não estava no treino, mas não é problema: vira r·at·a, três tokens. “Pato”, que era comum, é um token só." },
        {
          kind: "diagram",
          caption: "O tokenizador tem o seu próprio treino, antes do treino do modelo",
          steps: [
            { title: "Contar", text: "Muito texto, e o par mais comum a cada rodada." },
            { title: "Guardar", text: "A lista de junções, na ordem, e o vocabulário." },
            { title: "Codificar", text: "Texto vira uma lista de tokens, cada um com um número." },
            { title: "Decodificar", text: "Os números voltam a ser texto." },
          ],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): o BPE nasceu como algoritmo de compressão. O resultado é um arquivo de configuração versionado: trocar o tokenizador de um modelo pronto é como trocar o esquema sem migrar os dados." },
      ],
      standing: {
        known: "O BPE é uma contagem com regras fixas: o mesmo texto de treino e as mesmas regras dão o mesmo vocabulário.",
        simplified: "Tokenizadores reais costumam começar por bytes, e não por letras, e tratam espaços, maiúsculas e pontuação com regras próprias. Existem outros métodos, como o WordPiece e o Unigram.",
        debated: "Quanto dos tropeços de um LLM vem do corte. Karpathy atribui a ele vários comportamentos estranhos dos modelos.",
      },
      sources: [BPE, TOKENIZER, WORDS],
    },
    {
      id: "embedding",
      title: "Embedding: cada token ganha um vetor",
      minutes: 3,
      body: [
        { kind: "text", text: "Depois do corte, cada token é um número de identificação, a posição dele no [vocabulário](glossary:vocabulary). Mas esse número não quer dizer nada: o token 500 não é o dobro do 250, nem parecido com o 501. Fazer contas com ele seria como somar CEPs." },
        { kind: "text", text: "Por isso, o modelo tem uma tabela com uma linha para cada token. A linha é uma lista de números, o [embedding](glossary:embedding) daquele token. O número de identificação só serve para achar a linha." },
        {
          kind: "table",
          head: ["Token", "Número", "Embedding (inventado, com 4 números)"],
          rows: [["gato", "17", "(0,9, 0,1, −0,3, 0,4)"], ["cachorro", "842", "(0,8, 0,2, −0,2, 0,5)"], ["imposto", "18", "(−0,6, 0,7, 0,9, −0,1)"]],
        },
        { kind: "text", text: "No desenho, a cor é mais forte quanto mais longe o número está de zero, e muda quando ele é negativo. Compare as linhas: “gato” e “cachorro” têm quase o mesmo padrão, e “imposto”, outro." },
        {
          kind: "grid",
          caption: "Os três embeddings da tabela, lado a lado",
          corner: "Token", most: 1, columns: ["nº 1", "nº 2", "nº 3", "nº 4"],
          rows: [
            { label: "gato", cells: [{ value: 0.9, text: "0,9" }, { value: 0.1, text: "0,1" }, { value: -0.3, text: "−0,3" }, { value: 0.4, text: "0,4" }] },
            { label: "cachorro", cells: [{ value: 0.8, text: "0,8" }, { value: 0.2, text: "0,2" }, { value: -0.2, text: "−0,2" }, { value: 0.5, text: "0,5" }] },
            { label: "imposto", cells: [{ value: -0.6, text: "−0,6" }, { value: 0.7, text: "0,7" }, { value: 0.9, text: "0,9" }, { value: -0.1, text: "−0,1" }] },
          ],
        },
        { kind: "text", text: "“Gato” e “imposto” são vizinhos no número, por acaso. No embedding, quem fica perto de “gato” é “cachorro”. É essa lista que entra na rede." },
        { kind: "text", text: "No GPT-2 small, a tabela tem 50.257 linhas de 768 números: mais de 38 milhões de [parâmetros](glossary:parameter). Ninguém os preenche. Começam ao acaso, e o treino os ajusta como quaisquer outros pesos." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um array indexado pelo id, uma consulta por chave primária. O que surpreende é que o conteúdo das linhas é aprendido." },
      ],
      standing: {
        known: "A entrada de um LLM é uma lista de vetores, um para cada token, tirados de uma tabela aprendida.",
        simplified: "Falta dizer ao modelo a ordem dos tokens, e isso fica para a etapa [Transformers](stage:transformers).",
        debated: "O que cada número do embedding representa. Sozinho, em geral, ele não tem um significado que se possa ler.",
      },
      sources: [EXPLAINER, MEANING],
    },
    {
      id: "closeness",
      title: "Perto no espaço, parecido no uso",
      minutes: 4,
      body: [
        { kind: "text", text: "Complete: “dei ração para o meu ___”. Servem “gato” e “cachorro”, não “imposto”. Palavras que cabem nos mesmos lugares costumam ter algo em comum. É dessa pista que o treino tira os vetores: quem aparece com vizinhos parecidos acaba com números parecidos." },
        {
          kind: "plot",
          caption: "Três palavras em um mapa inventado, de dois números",
          description: "Três setas saem do mesmo ponto. As de gato e cachorro apontam quase para o mesmo lado, para a direita. A de imposto aponta quase toda para cima.",
          x: "nº 1", y: "nº 2", sameScale: true, points: [], lines: [],
          arrows: [{ label: "gato", from: [0, 0], to: [4, 1] }, { label: "cachorro", from: [0, 0], to: [3, 2] }, { label: "imposto", from: [0, 0], to: [1, 4] }],
        },
        { kind: "text", text: "Para medir, usa-se a [semelhança de cosseno](glossary:cosine-similarity): o [produto escalar](lesson:dot-product), dividido pelo tamanho das duas setas. Dá 1 quando apontam para o mesmo lado e 0 quando formam um ângulo reto." },
        {
          kind: "table",
          head: ["Par", "Conta", "Semelhança"],
          rows: [["gato e cachorro", "(4×3 + 1×2) ÷ (4,12 × 3,61)", "0,94"], ["gato e imposto", "(4×1 + 1×4) ÷ (4,12 × 4,12)", "0,47"]],
        },
        { kind: "text", text: "As direções também podem guardar relações. No exemplo mais famoso, rei − homem + mulher cai perto de rainha. Ninguém ensinou isso: saiu dos textos. Pelo mesmo caminho entram os preconceitos que os textos têm." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a base da busca por sentido. Guarda-se o vetor de cada documento e procuram-se os mais próximos do vetor da pergunta, em vez de comparar palavras. Isso volta na etapa [Memória e conhecimento](stage:memory)." },
      ],
      standing: {
        known: "Vetores aprendidos com texto põem perto palavras usadas de modo parecido.",
        simplified: "Usado de modo parecido não é o mesmo que ter o mesmo sentido: “quente” e “frio” cabem nas mesmas frases e podem ficar perto. E a conta do rei cai perto de rainha, não exatamente nela.",
        debated: "Quanto essas contas com palavras mostram do sentido. Elas funcionam bem em alguns exemplos e mal em outros.",
      },
      sources: [WORD2VEC, MEANING],
    },
    {
      id: "context-changes-meaning",
      title: "Um vetor por palavra não basta",
      minutes: 3,
      body: [
        { kind: "text", text: "“Sentei no banco da praça.” “O banco aprovou o empréstimo.” A tabela de embeddings tem uma linha só para “banco”. Que vetor ela guarda? Um meio-termo entre os dois sentidos, que não serve bem para nenhum." },
        { kind: "text", text: "Esse é o limite dos [embeddings estáticos](glossary:static-embedding), em que cada palavra tem sempre o mesmo vetor. Em modelos como o BERT e o GPT, a tabela é só o começo: as camadas seguintes mudam o vetor de cada token conforme os que estão em volta." },
        {
          kind: "diagram",
          caption: "O que acontece com “banco” dentro do modelo",
          steps: [
            { title: "Tabela", text: "O mesmo vetor, na praça e no empréstimo." },
            { title: "Camadas", text: "O vetor é ajustado com a informação das outras palavras." },
            { title: "Resultado", text: "Dois vetores diferentes, um para cada frase." },
          ],
        },
        { kind: "text", text: "Como uma palavra recebe informação das outras é o assunto da etapa [Transformers](stage:transformers). O nome do mecanismo é atenção." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a tabela dá o valor padrão, e o contexto o sobrescreve. Se você guarda vetores para busca, eles só se comparam com outros do mesmo modelo: ao trocar de modelo, é preciso gerar todos de novo." },
      ],
      standing: {
        known: "Com um vetor fixo, os sentidos de uma palavra se misturam. Modelos que usam o contexto conseguem separá-los.",
        simplified: "A palavra “embedding” é usada para três coisas: a linha da tabela, o vetor de um token depois das camadas e o vetor de um texto inteiro. O contexto da conversa costuma dizer qual.",
        debated: "Se separar bem os sentidos de uma palavra é o mesmo que compreendê-la.",
      },
      sources: [MEANING],
    },
    {
      id: "why-tokens-cost",
      title: "Por que se paga por token",
      minutes: 4,
      body: [
        { kind: "text", text: "Uma mensagem de três linhas e um contrato de cem páginas não dão o mesmo trabalho. Cada token de entrada passa pelas contas do modelo, e cada token de saída pede uma nova volta do [laço que escreve a resposta](lesson:one-token-at-a-time). O token é a unidade do trabalho, e por isso virou a unidade do preço." },
        { kind: "text", text: "O preço é dado por milhão de tokens, com um valor para o que entra e outro para o que sai. Dois exemplos, lidos na página da Anthropic em 22 de dezembro de 2026:" },
        {
          kind: "table",
          head: ["Modelo", "Entrada, por milhão", "Saída, por milhão", "2.000 de entrada e 500 de saída"],
          rows: [["Claude Sonnet 5.6", "US$ 2", "US$ 10", "0,004 + 0,005 = US$ 0,009"], ["Claude Opus 5.6", "US$ 4", "US$ 20", "0,008 + 0,010 = US$ 0,018"]],
        },
        { kind: "text", text: "O desenho separa a chamada do Sonnet. No primeiro grupo, a barra da saída é a mais curta; no segundo, é a mais longa:" },
        {
          kind: "bars",
          caption: "Uma chamada ao Claude Sonnet 5.6: quantos tokens, e quanto custam. Cada grupo tem a sua escala",
          groups: [
            { title: "Tokens", most: 2000, bars: [{ label: "Entrada", value: 2000, text: "2.000" }, { label: "Saída", value: 500, text: "500" }] },
            { title: "Preço", most: 0.005, bars: [{ label: "Entrada", value: 0.004, text: "US$ 0,004" }, { label: "Saída", value: 0.005, text: "US$ 0,005" }] },
          ],
        },
        { kind: "text", text: "Uma chamada parece de graça. Dez mil por dia, no primeiro modelo, são US$ 90 por dia. Repare também que 500 tokens de saída custaram mais do que 2.000 de entrada: nos dois, a saída custa cinco vezes a entrada." },
        { kind: "text", text: "E uma conversa cresce. Como o modelo lê tudo de novo a cada mensagem, o histórico conta outra vez como entrada. A décima pergunta custa mais do que a primeira, mesmo que seja igual." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): trate token como trata tráfego ou tempo de CPU. Registre entrada e saída por chamada, ponha um limite na saída e olhe a média por recurso do produto, não só a fatura." },
      ],
      standing: {
        known: "A cobrança separa entrada e saída, e a contagem depende do tokenizador, da língua e do tipo de conteúdo.",
        simplified: "Os preços mudam: confira a página antes de decidir. As contas daqui também não incluem descontos, como os que um serviço pode dar quando parte do texto se repete.",
        debated: "Quanto do preço é custo e quanto é escolha comercial. A página diz quanto se paga, e não por quê.",
      },
      sources: [PRICING],
    },
    {
      id: "tokens-in-portuguese",
      title: "A mesma frase, outra língua, outra conta",
      minutes: 4,
      body: [
        { kind: "text", text: "Se o vocabulário vem do que é frequente no texto de treino, a língua que aparece mais ganha pedaços maiores. As outras são montadas com pedaços menores, e mais deles. A mesma ideia, dita em duas línguas, pode ter preços diferentes." },
        { kind: "text", text: "Um estudo de 2023 mediu isso: o mesmo texto pode pedir até 15 vezes mais tokens em uma língua do que em outra. O efeito aparece no preço, na demora e em quanto texto cabe de uma vez. Isso é o pior caso entre as línguas comparadas, não o do português: o resumo do estudo não dá um número para ele." },
        { kind: "text", text: "O desenho põe esse pior caso lado a lado. As duas barras são o mesmo texto:" },
        {
          kind: "bars",
          caption: "O mesmo texto em duas línguas, no pior caso do estudo",
          groups: [{ title: "Quantas vezes mais tokens", most: 15, bars: [{ label: "Na língua que pede menos", value: 1, text: "1" }, { label: "Na língua que pede mais", value: 15, text: "até 15" }] }],
        },
        { kind: "text", text: "E o português? A OpenAI publicou frases de exemplo em 20 línguas, ao trocar o seu tokenizador:" },
        {
          kind: "table",
          head: ["Língua da frase", "Tokens com o novo, em relação ao antigo"],
          rows: [["Português", "De 30 para 27: 1,1 vez menos"], ["Inglês", "1,1 vez menos"], ["Guzerate", "4,4 vezes menos"]],
        },
        { kind: "text", text: "São frases únicas, escolhidas pela empresa, e não uma média. Mas mostram o que importa: a conta depende da língua e também do tokenizador. Mudar de modelo pode mudar o número de tokens com o mesmo texto. A Anthropic avisa que o tokenizador do Claude 4.7 em diante gera cerca de 30% mais tokens para o mesmo texto." },
        { kind: "text", text: "Então não confie em regras como “um token são tantas letras”, que costumam vir do inglês. Meça com os seus textos, no modelo que vai usar." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): ao comparar dois modelos, compare o custo por tarefa, e não o preço por milhão. Um preço 20% menor com 30% mais tokens sai mais caro: 0,8 × 1,3 = 1,04." },
      ],
      standing: {
        known: "O número de tokens do mesmo texto muda com a língua e com o tokenizador, e isso muda o custo.",
        simplified: "A explicação pela frequência é a principal, não a única. A escrita de cada língua e o tamanho das palavras também contam.",
        debated: "Como tornar isso mais justo. O mesmo estudo viu que ler caracteres ou bytes não acaba com a diferença: em alguns pares de línguas, ela ainda passa de 4 vezes.",
      },
      sources: [UNFAIRNESS, GPT4O, PRICING],
    },
  ],
  items: [
    {
      ...WORDS, id: "brasileiras-words", type: "article", language: "pt", level: "beginner", minutes: 35, access: "free", essential: true,
      why: "Em português, por especialistas: o que é uma palavra, o que é um token e por que cortar em [subpalavras](glossary:subword). Para esta etapa, basta a seção 4.2.",
    },
    {
      ...BPE, id: "hugging-face-bpe", type: "class", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "O [BPE](glossary:bpe) com outro exemplo pequeno, contado passo a passo, e uma versão simples em Python no fim.",
    },
    {
      ...WORD2VEC, id: "illustrated-word2vec", type: "article", language: "en", level: "beginner", minutes: 30, access: "free", essential: true,
      why: "Mostra um [embedding](glossary:embedding) com cores e desenhos, e como o treino o tira das palavras vizinhas.",
    },
    {
      ...UNIVESP, id: "univesp-embeddings", type: "video", language: "pt", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Aula em português, de uma universidade pública, só sobre [embeddings](glossary:embedding), a representação das palavras em números. Se você não acompanha inglês, é a aula para essa parte da etapa.",
    },
    {
      ...TOKENIZER, id: "karpathy-tokenizer", type: "video", language: "en", level: "intermediate", minutes: 133, access: "free", essential: false,
      why: "Para quem programa: o tokenizador do GPT escrito do zero, do treino à decodificação. Longo, bom para ver em partes.",
    },
    {
      ...MEANING, id: "brasileiras-meaning", type: "article", language: "pt", level: "intermediate", minutes: 45, access: "free", essential: false,
      why: "Em português: de onde vem a ideia de tirar o sentido do uso, e o exemplo do “banco” em detalhe.",
    },
    {
      ...PRICING, id: "claude-pricing", type: "article", language: "en", level: "beginner", minutes: 10, access: "free", essential: false,
      why: "Uma tabela de preços de verdade, com exemplos de cálculo. Serve para refazer as contas da lição com os valores de hoje.",
    },
    {
      ...UNFAIRNESS, id: "tokenizer-unfairness", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "A pesquisa por trás da frase “a língua muda o preço”, com o que isso causa em custo, demora e espaço.",
    },
  ],
  exercise: {
    id: "be-the-tokenizer",
    title: "Seja o tokenizador e faça a conta",
    minutes: 25,
    task: [
      { kind: "text", text: "Treine um [BPE](glossary:bpe) no papel. O texto de treino tem quatro palavras: “mala” 7 vezes, “bala” 5, “bola” 4 e “mola” 2. Comece com letras soltas." },
      {
        kind: "list",
        items: [
          "Conte cada par de vizinhos, somando as vezes que a palavra aparece, e junte o par mais comum. Escreva como ficam as quatro palavras.",
          "Repita mais duas vezes, contando de novo a cada rodada. São três junções ao todo.",
          "Com as três junções, na ordem, corte “mala”, “bola” e “lama”. A última não estava no treino. Conte os tokens de cada uma.",
          "Faça de conta que cada palavra é uma mensagem, enviada 1 milhão de vezes, a US$ 2 por milhão de tokens de entrada. Quanto custa cada uma?",
        ],
      },
      { kind: "text", text: "Um par só conta quando os dois pedaços estão lado a lado na mesma palavra." },
    ],
    doneWhen: "as junções são l + a (18 vezes), a + la (12) e m + ala (7); “mala” dá 1 token, e “bola” e “lama” dão 3 cada uma; os custos são US$ 2, US$ 6 e US$ 6; e você explicou em uma frase por que palavras do mesmo tamanho têm preços diferentes.",
  },
  questions: [
    {
      id: "word-not-in-training",
      question: "Uma palavra que não estava no texto de treino do tokenizador chega ao modelo. O que acontece?",
      answer: "Ela é montada com pedaços menores que estão no [vocabulário](glossary:vocabulary), até letras ou bytes, se for preciso. Não dá erro, mas gasta mais tokens. Veja [BPE](lesson:bpe).",
    },
    {
      id: "id-is-not-embedding",
      question: "O token 17 e o token 18 são parecidos?",
      answer: "O número não diz. Ele é só a posição na lista. O que mostra semelhança é o [embedding](glossary:embedding), a lista de números que fica naquela linha da tabela.",
    },
    {
      id: "hot-and-cold",
      question: "“Quente” e “frio” são opostos. Por que podem ter vetores próximos?",
      answer: "Porque o treino olha o uso, e as duas cabem nas mesmas frases: “o café está ___”. Perto quer dizer usado de modo parecido, não com o mesmo sentido. Veja [Perto no espaço](lesson:closeness).",
    },
    {
      id: "cost-of-a-call",
      question: "Um modelo cobra US$ 2 por milhão de tokens de entrada e US$ 10 por milhão de saída. Quanto custam 1.000 chamadas, cada uma com 3.000 de entrada e 400 de saída?",
      answer: "US$ 10. São 3 milhões de tokens de entrada, US$ 6, e 400 mil de saída, US$ 4. Para gastar menos, vale olhar os dois lados: o texto que você envia e o tamanho da resposta.",
    },
    {
      id: "cheaper-per-million",
      question: "Você trocou de modelo, o preço por milhão é o mesmo, e a fatura subiu com os mesmos textos. O que pode ter acontecido?",
      answer: "O tokenizador novo pode cortar os seus textos em mais pedaços. Também vale ver se as respostas ficaram mais longas. Compare o custo por tarefa, medido com os seus textos em português.",
    },
  ],
  complete: true,
};
