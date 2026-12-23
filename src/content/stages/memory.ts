import type { OutsideLink, Stage } from "../types";

const FACTS: OutsideLink = { title: "How might LLMs store facts", author: "Grant Sanderson (3Blue1Brown)", url: "https://www.3blue1brown.com/lessons/mlp", checkedOn: "2026-12-23" };
const RAG_CHAPTER: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 5: Geração Aumentada por Recuperação (RAG)", author: "André Carvalho, Livy Real e Altigran Soares da Silva", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-rag/cap-rag.html", checkedOn: "2026-12-23" };
const CONTEXTUAL: OutsideLink = { title: "Contextual Retrieval in AI Systems", author: "Daniel Ford (Anthropic)", url: "https://www.anthropic.com/engineering/contextual-retrieval", checkedOn: "2026-12-23" };
const RAG_PAPER: OutsideLink = { title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", author: "Patrick Lewis, Ethan Perez, Aleksandra Piktus, Fabio Petroni e outros", url: "https://arxiv.org/abs/2005.11401", checkedOn: "2026-12-23" };
const DEEP_DIVE: OutsideLink = { title: "Deep Dive into LLMs like ChatGPT", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", checkedOn: "2026-12-23" };
const SEARCH_CHAPTER: OutsideLink = { title: "Processamento de Linguagem Natural, capítulo 19: Recuperação de Informação", author: "Viviane P. Moreira", url: "https://brasileiraspln.com/livro-pln/2a-edicao/parte-aplicacoes/cap-ir/cap-ir.html", checkedOn: "2026-12-23" };
const CHUNKING: OutsideLink = { title: "Evaluating Chunking Strategies for Retrieval", author: "Brandon Smith e Anton Troynikov (Chroma)", url: "https://www.trychroma.com/research/evaluating-chunking", checkedOn: "2026-12-23" };
const HNSW: OutsideLink = { title: "Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs", author: "Yu. A. Malkov e D. A. Yashunin", url: "https://arxiv.org/abs/1603.09320", checkedOn: "2026-12-23" };
const FUSION: OutsideLink = { title: "Reciprocal rank fusion", author: "Elastic", url: "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion", checkedOn: "2026-12-23" };
const SEVEN_FAILURES: OutsideLink = { title: "Seven Failure Points When Engineering a Retrieval Augmented Generation System", author: "Scott Barnett, Stefanus Kurniawan, Srikanth Thudumu e outros", url: "https://arxiv.org/abs/2401.05856", checkedOn: "2026-12-23" };
const LONG_CONTEXTS: OutsideLink = { title: "Lost in the Middle: How Language Models Use Long Contexts", author: "Nelson F. Liu, Kevin Lin, John Hewitt e outros", url: "https://arxiv.org/abs/2307.03172", checkedOn: "2026-12-23" };
const CONTEXT_BUDGET: OutsideLink = { title: "Effective context engineering for AI agents", author: "Prithvi Rajasekaran, Ethan Dixon, Carly Ryan e Jeremy Hadfield (Anthropic)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", checkedOn: "2026-12-23" };

/** The texts of one layer of the index, each a number, at the height of the layer. */
const layer = (height: number, texts: readonly number[]) => texts.map((n) => ({ label: String(n), at: [n, height] as const, expected: null }));

export const memory: Stage = {
  id: "memory",
  number: 9,
  title: "Memória e conhecimento",
  question: "O que um modelo lembra, e o que o RAG e a busca vetorial acrescentam?",
  why: "O que um modelo aprendeu no treino está nos [pesos](glossary:weight), e eles não mudam enquanto você conversa com ele: para responder sobre os seus documentos, alguém precisa achar o trecho certo, por exemplo pelo sentido, com a busca vetorial, e colocá-lo no texto que o modelo lê, que é o RAG. Antes, é preciso saber o que são um [embedding](glossary:embedding) e a [semelhança de cosseno](glossary:cosine-similarity), da etapa [O texto vira números](stage:text-to-numbers), e a janela de contexto, da etapa [Como ele responde](stage:answering). Se você já trabalha com backend, é um índice de busca na frente do modelo: se já conhece a busca por palavras e a busca vetorial, vá direto às partes de busca híbrida e reordenação do capítulo sobre RAG.",
  lessons: [
    {
      id: "three-places",
      title: "Três lugares: nos pesos, no contexto e fora",
      minutes: 5,
      body: [
        { kind: "text", text: "Imagine uma loja de bicicletas, inventada, que aceita trocas em até 45 dias. Você pergunta a um modelo: “Qual é o prazo de troca da loja?”. Ele responde “30 dias”, com toda a segurança. De onde veio o 30? E onde estava o 45?" },
        { kind: "text", text: "O 30 veio dos [pesos](glossary:weight): digamos que, no texto do treino, muitas lojas deem 30 dias, e esse seja um palpite provável. O 45 estava em um arquivo da loja, que o modelo nunca viu. Para um modelo, uma informação pode estar em três lugares:" },
        {
          kind: "table",
          head: ["Lugar", "Quando muda", "Como o modelo a usa"],
          rows: [
            ["Nos pesos", "Só com mais treino", "Como uma lembrança vaga do que leu"],
            ["No contexto", "A cada pedido", "Lê direto, enquanto ela está na [janela](glossary:context-window)"],
            ["Fora: arquivos, bancos, páginas", "Quando alguém edita", "Não usa, até alguém pôr no contexto"],
          ],
        },
        { kind: "text", text: "A comparação é de Andrej Karpathy: o que está nos pesos é uma lembrança vaga, e o que está no contexto é a memória de trabalho, o que você tem na cabeça agora. No desenho, siga o 45. Ele só chega à resposta porque alguém o levou ao contexto:" },
        {
          kind: "network",
          caption: "O que está fora só conta depois de entrar no contexto (inventado)",
          description: "Três colunas de círculos. À esquerda, a Regra da loja, com valor 45, e a Pergunta, com valor dias?. No meio, o Contexto, marcado como texto, e os Pesos, marcados como fixos. À direita, a Resposta, com valor 45. Uma seta buscar vai da Regra da loja ao Contexto, e uma seta enviar vai da Pergunta ao Contexto. Uma seta ler vai do Contexto à Resposta, e uma seta calcular vai dos Pesos à Resposta.",
          layers: [[{ label: "Regra da loja", value: "45" }, { label: "Pergunta", value: "dias?" }], [{ label: "Contexto", value: "texto" }, { label: "Pesos", value: "fixos" }], [{ label: "Resposta", value: "45" }]],
          links: [{ from: "Regra da loja", to: "Contexto", label: "buscar" }, { from: "Pergunta", to: "Contexto", label: "enviar" }, { from: "Contexto", to: "Resposta", label: "ler" }, { from: "Pesos", to: "Resposta", label: "calcular" }],
        },
        { kind: "text", text: "Os pesos não são inúteis aí: é deles que vem saber ler português, entender “prazo” e escrever a frase. Mas, para um fato que muda ou que é só seu, o caminho é o contexto. O resto da etapa trata da seta “buscar”: como achar o texto certo entre milhares." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): os pesos são dados compilados no binário, o contexto é o corpo do pedido, e o que está fora é o banco. O modelo não tem conexão com o banco: alguém faz a consulta e põe o resultado no pedido." },
      ],
      standing: {
        known: "No uso comum, a conversa não muda os pesos. O artigo que propôs o RAG, de 2020, já separava as duas memórias: uma nos pesos e outra em um índice, fora deles.",
        simplified: "“Lembrança vaga” é uma imagem: os pesos não guardam fatos em gavetas que se possam abrir. E alguns produtos fazem a busca sozinhos, sem que você veja o texto que entrou no contexto.",
        debated: "Como um fato fica guardado nos pesos. O artigo do 3Blue1Brown, no conteúdo essencial, mostra um jeito possível, e o título já avisa que não é uma certeza.",
      },
      sources: [DEEP_DIVE, RAG_PAPER, FACTS],
    },
    {
      id: "search-by-meaning",
      title: "Buscar pelo sentido: o cosseno à mão",
      minutes: 6,
      body: [
        { kind: "text", text: "Um cliente pergunta: “Posso devolver a bicicleta?”. A regra da loja diz: “Troca em até 45 dias”. As duas frases não têm nenhuma palavra importante em comum. Uma busca pela palavra “devolver” não acha a regra. Uma pessoa acha, porque entende que falam da mesma coisa." },
        { kind: "text", text: "A [busca por sentido](glossary:semantic-search) imita isso com números. Um modelo transforma cada texto inteiro em um [embedding](glossary:embedding), e textos sobre o mesmo assunto tendem a ficar [perto no espaço](lesson:closeness). O da pergunta é feito do mesmo jeito. Aí é só procurar a seta que aponta para o lado mais parecido:" },
        {
          kind: "plot",
          caption: "Qual seta aponta quase para o mesmo lado que a pergunta? (inventado)",
          description: "Quatro setas saem do mesmo ponto. A da pergunta, curta, vai até 3 para a direita e 4 para cima. A de troca, comprida, vai até 5 e 12, quase no mesmo rumo. A de garantia vai até 12 e 5, mais para a direita. A de vaga vai até 4 para a esquerda e 3 para cima, em ângulo reto com a pergunta.",
          x: "nº 1", y: "nº 2", sameScale: true, points: [], lines: [],
          arrows: [{ label: "pergunta", from: [0, 0], to: [3, 4] }, { label: "troca", from: [0, 0], to: [5, 12] }, { label: "garantia", from: [0, 0], to: [12, 5] }, { label: "vaga", from: [0, 0], to: [-4, 3] }],
        },
        { kind: "text", text: "Agora a conta, a [semelhança de cosseno](glossary:cosine-similarity). Primeiro, o tamanho de cada seta: eleve os números ao quadrado, some e tire a raiz. Para a pergunta, 3² + 4² = 25, e a raiz é 5. Depois, divida o [produto escalar](lesson:dot-product) pelos dois tamanhos:" },
        {
          kind: "table",
          head: ["Texto guardado", "Vetor", "Tamanho", "Produto com (3; 4)", "Cosseno"],
          rows: [
            ["Troca em até 45 dias", "(5; 12)", "13", "3×5 + 4×12 = 63", "63 ÷ (5 × 13) = 0,97"],
            ["Garantia de 2 anos", "(12; 5)", "13", "3×12 + 4×5 = 56", "56 ÷ (5 × 13) = 0,86"],
            ["Vaga de mecânico", "(−4; 3)", "5", "3×(−4) + 4×3 = 0", "0 ÷ (5 × 5) = 0"],
          ],
        },
        { kind: "text", text: "Ganha a troca, com 0,97. O cosseno não liga para o comprimento da seta, só para o rumo. E repare que a busca devolve uma ordem, não um “achei”. Se você perguntar por uma receita de bolo, algum texto da loja ainda vai ficar em primeiro lugar." },
        { kind: "text", text: "Há outro limite. “A loja aceita troca” e “A loja não aceita troca” falam do mesmo assunto, e podem ficar muito perto. A busca acha o que trata do tema. Entender o que o texto responde é trabalho de quem lê." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um ORDER BY semelhança DESC LIMIT 5. Guarde com cada vetor o nome e a versão do modelo que o fez: vetores de modelos diferentes não se comparam. E aplique as permissões do usuário na busca, antes de o texto chegar ao modelo." },
      ],
      standing: {
        known: "Dá para achar textos sobre o mesmo assunto sem que usem as mesmas palavras, comparando a direção dos vetores.",
        simplified: "Usamos dois números por texto; na prática são centenas ou milhares, e nenhum tem um nome. As notas também mudam de um modelo para outro: 0,8 pode ser muito em um e pouco em outro.",
        debated: "A partir de que nota se deve dizer “não achei nada”. Não há um número que sirva para todos: ele sai de testes com os seus textos.",
      },
      sources: [RAG_CHAPTER, SEARCH_CHAPTER],
    },
    {
      id: "cut-documents",
      title: "Cortar os documentos: nem o manual inteiro, nem a frase solta",
      minutes: 5,
      body: [
        { kind: "text", text: "Um manual de 200 páginas fala de tudo. Se ele virar um vetor só, esse vetor mistura todos os assuntos e não aponta bem para nenhum. Por isso, os documentos são cortados em [trechos](glossary:chunk), e cada trecho ganha o seu vetor. Onde cortar?" },
        { kind: "text", text: "A regra da loja tem cinco frases. O cliente pergunta: “Qual é o prazo para trocar uma bicicleta já usada?”. Para responder bem, são precisas a 2 e a 3 juntas:" },
        {
          kind: "table",
          head: ["Frase", "Texto (inventado)"],
          rows: [["1", "A loja aceita trocas."], ["2", "O prazo é de 45 dias."], ["3", "Esse prazo vale só para bicicletas sem uso."], ["4", "Leve a nota fiscal."], ["5", "O frete da troca é grátis."]],
        },
        { kind: "text", text: "Corte de duas em duas: 1 e 2, 3 e 4, 5. O prazo ficou em um trecho, e a condição, em outro. Se a busca trouxer só o primeiro, o modelo pode dizer “45 dias”, e estará errado. Uma saída é a [sobreposição](glossary:chunk-overlap): cada trecho repete o fim do anterior. No desenho, cada coluna é uma frase, e 1 quer dizer que ela está no trecho. Ache a linha que tem a 2 e a 3 juntas:" },
        {
          kind: "grid",
          caption: "Trechos de duas frases, com uma de sobreposição: o trecho B junta o prazo e a condição",
          corner: "Trecho", most: 1, columns: ["1", "2", "3", "4", "5"],
          rows: [
            { label: "A", cells: [{ value: 1, text: "1" }, { value: 1, text: "1" }, { value: null, text: "—" }, { value: null, text: "—" }, { value: null, text: "—" }] },
            { label: "B", cells: [{ value: null, text: "—" }, { value: 1, text: "1" }, { value: 1, text: "1" }, { value: null, text: "—" }, { value: null, text: "—" }] },
            { label: "C", cells: [{ value: null, text: "—" }, { value: null, text: "—" }, { value: 1, text: "1" }, { value: 1, text: "1" }, { value: null, text: "—" }] },
            { label: "D", cells: [{ value: null, text: "—" }, { value: null, text: "—" }, { value: null, text: "—" }, { value: 1, text: "1" }, { value: 1, text: "1" }] },
          ],
        },
        { kind: "text", text: "Não sai de graça: em vez de 5 frases guardadas, são 4 × 2 = 8. E trechos parecidos podem chegar juntos na busca, repetindo a mesma coisa." },
        { kind: "text", text: "Então, que tamanho usar? A Chroma, empresa que faz um banco de vetores, mediu. Buscando cinco trechos, estes foram dois dos resultados, com o mesmo método de corte:" },
        {
          kind: "table",
          head: ["Tamanho e sobreposição, em tokens", "Do que era preciso, quanto veio", "Do que veio, quanto era preciso"],
          rows: [["800, com 400", "85,4%", "1,5%"], ["200, sem nenhuma", "88,1%", "7,0%"]],
        },
        { kind: "text", text: "Aqui o trecho menor ganhou nas duas colunas, sem repetir nada. Mas, com um modelo de embedding menor, a sobreposição ajudou a trazer mais do que era preciso. A lição não é “use 200”: é medir com os seus documentos." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é escolher o tamanho do registro. Corte onde o texto já tem divisões, como títulos e parágrafos, e guarde com o trecho de que documento e de que seção ele veio. Se mudar o corte, é preciso gerar os vetores de novo." },
      ],
      standing: {
        known: "O corte muda o que a busca acha, e um corte no lugar errado separa uma regra da sua condição.",
        simplified: "Cortamos por frase, para caber no papel. É comum cortar por número de tokens, tentando respeitar os parágrafos.",
        debated: "O melhor corte. O teste é de uma empresa que faz um banco de vetores: é uma pista útil, não uma regra, e o resultado mudou com o modelo de embedding.",
      },
      sources: [CHUNKING, RAG_CHAPTER],
    },
    {
      id: "vector-index",
      title: "O índice vetorial: achar perto sem olhar tudo",
      minutes: 6,
      body: [
        { kind: "text", text: "Com três textos, você comparou todos. Com 1 milhão de trechos e vetores de 768 números, uma pergunta pede 1.000.000 × 768 = 768 milhões de multiplicações. Dá para fazer, mas fica caro com muita gente perguntando ao mesmo tempo. O [índice vetorial](glossary:vector-index) existe para olhar só uma pequena parte." },
        { kind: "text", text: "Pense em uma viagem: primeiro a estrada, depois a avenida, depois a rua. O [HNSW](glossary:hnsw), um método muito conhecido, faz isso com camadas. A de cima tem poucos pontos, bem separados. A de baixo tem todos. Em cada uma, ande para o vizinho mais próximo do alvo; quando nenhum vizinho melhorar, desça." },
        { kind: "text", text: "Para caber no papel, cada texto aqui é um número de 1 a 10, e a pergunta é 9. Siga a linha no desenho, a partir do alto à esquerda:" },
        {
          kind: "plot",
          caption: "Três camadas: passos longos em cima, passos curtos embaixo (inventado)",
          description: "Três fileiras de pontos. A de cima, na altura 3, tem 1 e 6. A do meio, na altura 2, tem 1, 3, 6 e 8. A de baixo, na altura 1, tem todos, de 1 a 10. Uma linha começa no 1 de cima, vai até o 6, desce para a camada do meio, vai até o 8, desce para a de baixo e termina no 9.",
          x: "número do texto", y: "camada", sameScale: false, arrows: [],
          lines: [{ label: "comece aqui", points: [[9, 1], [8, 1], [8, 2], [6, 2], [6, 3], [1, 3], [1, 3.4]] }],
          points: [...layer(3, [1, 6]), ...layer(2, [1, 3, 6, 8]), ...layer(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])],
        },
        { kind: "text", text: "Conte os textos comparados com o 9, sem repetir nenhum:" },
        {
          kind: "table",
          head: ["Camada", "Compara", "Mais perto do 9", "Decisão"],
          rows: [["De cima", "1 e 6", "6, a 3 de distância", "Desce no 6"], ["Do meio", "3 e 8", "8, a 1 de distância", "Desce no 8"], ["De baixo", "7, 9 e 10", "9, a 0 de distância", "Para no 9"]],
        },
        { kind: "text", text: "Foram 2 + 2 + 3 = 7, em vez de 10. É pouco, mas a vantagem cresce com a coleção. Se cada camada tiver metade dos textos da de baixo, 1.000 textos pedem umas 10 camadas. Com 2 ou 3 comparações em cada uma, são 30 no máximo, em vez de 1.000. No HNSW, o custo cresce mais ou menos com o logaritmo: dobrar a quantidade de textos soma um pouco de trabalho, em vez de dobrá-lo." },
        { kind: "text", text: "O preço é a certeza. Quem só anda para o vizinho melhor pode parar em um lugar bom que não é o melhor. Por isso a busca é chamada de aproximada: às vezes, o texto mais próximo de todos fica de fora." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): lembra uma skip list, e os próprios autores fazem essa comparação. O índice troca acerto por tempo e memória, com parâmetros para regular isso. Com poucos milhares de trechos, comparar todos pode bastar: meça antes de montar mais um serviço." },
      ],
      standing: {
        known: "O HNSW usa camadas de grafos, com poucos pontos em cima e todos embaixo, e o custo da busca cresce aproximadamente com o logaritmo da quantidade.",
        simplified: "Textos em uma fila têm no máximo dois vizinhos. Com vetores de verdade, cada ponto tem vários, e a busca guarda alguns candidatos em vez de um só. Quem sobe às camadas de cima é sorteado, e não escolhido a dedo.",
        debated: "Qual índice usar. Há outros métodos, e a escolha depende do tamanho da coleção, da memória e de quantas vezes ela muda.",
      },
      sources: [HNSW, RAG_CHAPTER],
    },
    {
      id: "rag-step-by-step",
      title: "RAG passo a passo: uma prova com consulta",
      minutes: 5,
      body: [
        { kind: "text", text: "Você já tem as peças. Falta montar. Buscar o texto certo e colocá-lo no pedido antes de o modelo responder se chama [RAG](glossary:rag), a geração aumentada por recuperação. O capítulo em português desta etapa compara com uma prova com consulta: o aluno é o mesmo, mas agora pode abrir o livro." },
        { kind: "text", text: "Os dois primeiros passos acontecem antes de qualquer pergunta. Os outros três, a cada pergunta:" },
        {
          kind: "diagram",
          caption: "Do documento à resposta: siga a regra da troca",
          steps: [
            { title: "Cortar", text: "Antes: a regra da loja vira trechos." },
            { title: "Guardar", text: "Antes: cada trecho vai para o índice, com o seu vetor e a sua origem." },
            { title: "Buscar", text: "A pergunta “Posso devolver a bicicleta?” vira vetor e traz os 3 trechos mais próximos." },
            { title: "Montar", text: "Um pedido novo junta instruções, trechos e pergunta." },
            { title: "Responder", text: "O modelo lê tudo e escreve: “Sim, em até 45 dias, se estiver sem uso (regra de troca)”." },
          ],
        },
        { kind: "text", text: "O quarto passo não tem mágica. O pedido que o modelo recebe é só texto, algo assim:" },
        {
          kind: "list",
          items: [
            "“Responda só com base nos trechos abaixo. Se a resposta não estiver neles, diga que não sabe. Cite o trecho usado.”",
            "“Trecho 1, regra de troca: O prazo é de 45 dias. Esse prazo vale só para bicicletas sem uso.” Depois vêm os outros dois.",
            "“Pergunta: Posso devolver a bicicleta?”",
          ],
        },
        { kind: "text", text: "Por que não mandar todos os documentos? Imagine 300 documentos de 1.000 tokens, a US$ 2 por milhão de tokens de entrada (tudo inventado):" },
        {
          kind: "table",
          head: ["O que vai no pedido", "Tokens", "Preço por pergunta"],
          rows: [["Tudo", "300 × 1.000 = 300.000", "US$ 0,60"], ["3 trechos de 200, mais 100 de instruções e pergunta", "3 × 200 + 100 = 700", "US$ 0,0014"]],
        },
        { kind: "text", text: "E o primeiro token [demora mais](lesson:kv-cache) com um pedido grande. Já uma coleção pequena, que cabe com folga na janela, pode ir inteira: sem busca, não há busca que falhe." },
        { kind: "text", text: "O RAG também permite atualizar sem treinar: mude o arquivo, refaça os vetores dele, e a próxima resposta já pode usar a regra nova. O que ele não faz é garantir a verdade. Ele diminui as respostas inventadas, mas não acaba com elas." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um job de indexação e um endpoint que consulta antes de chamar o modelo. Um documento apagado precisa sair do índice também. E trate o texto dos trechos como dado de fora: ele pode trazer uma ordem escondida, a [injeção de prompt](glossary:prompt-injection)." },
      ],
      standing: {
        known: "Pôr no pedido os trechos encontrados deixa o modelo usar fatos que não estavam no treino. O artigo de 2020 relatou textos mais específicos e factuais do que os do modelo sozinho.",
        simplified: "No artigo de 2020, a parte que busca também era treinada. O que se chama de RAG hoje muitas vezes é mais simples: uma busca pronta e um pedido montado.",
        debated: "Se janelas cada vez maiores vão dispensar a busca. Elas ajudam, mas ler mais custa mais, e caber não é o mesmo que ser usado, como na lição [A janela de contexto](lesson:context-window).",
      },
      sources: [RAG_PAPER, RAG_CHAPTER, CONTEXTUAL, LONG_CONTEXTS],
    },
    {
      id: "words-and-meaning",
      title: "Palavras e sentido: duas buscas, uma lista",
      minutes: 6,
      body: [
        { kind: "text", text: "Agora o cliente pergunta: “Posso trocar o pedal TR-90?”. Para a busca por sentido, TR-90 pode ficar muito perto de TR-80: os dois parecem um código de peça. Mas só um é o pedal dele. Quando a palavra exata importa, a [busca por palavras](glossary:keyword-search), bem mais antiga, ajuda." },
        { kind: "text", text: "Ela não trata todas as palavras do mesmo jeito. Uma palavra que está em todos os trechos não ajuda a escolher; uma rara ajuda muito. Divida o total de trechos por quantos têm a palavra, e tire o logaritmo. Para 1, 10 e 100, ele é só o número de zeros. Em 100 trechos inventados:" },
        {
          kind: "table",
          head: ["Palavra", "Trechos que a têm", "Divisão", "Peso: o logaritmo"],
          rows: [["bicicleta", "100", "100 ÷ 100 = 1", "0"], ["troca", "10", "100 ÷ 10 = 10", "1"], ["TR-90", "1", "100 ÷ 1 = 100", "2"]],
        },
        { kind: "text", text: "Esse peso se chama [IDF](glossary:idf). O BM25, um método muito usado, junta um peso assim com quantas vezes a palavra aparece e com o tamanho do texto." },
        { kind: "text", text: "Cada busca acerta onde a outra falha. Faça as duas e junte: é a [busca híbrida](glossary:hybrid-search). O problema é que as notas não se comparam: o cosseno não passa de 1, e a outra nota pode passar. A saída é esquecer as notas e usar só as posições. Na [fusão por posição](glossary:rrf), ou RRF, cada lista dá ao trecho 1 ÷ (60 + posição):" },
        {
          kind: "table",
          head: ["Trecho", "Por palavras", "Por sentido", "Soma"],
          rows: [
            ["Regras de troca", "2º", "1º", "1/62 + 1/61 = 0,0325"],
            ["Ficha do pedal TR-90", "1º", "3º", "1/61 + 1/63 = 0,0323"],
            ["Garantia de peças", "não apareceu", "2º", "1/62 = 0,0161"],
            ["Pedais em promoção", "3º", "não apareceu", "1/63 = 0,0159"],
          ],
        },
        { kind: "text", text: "No desenho, os dois trechos que estão nas duas listas têm cerca do dobro dos outros. É o efeito do 60: aqui, aparecer nas duas vale mais do que ser o primeiro em uma só. E são os dois de que a resposta precisa:" },
        {
          kind: "bars",
          caption: "Quem aparece nas duas buscas vai para a frente (inventado)",
          groups: [{ title: "Soma das duas listas", most: 0.0325, bars: [{ label: "Regras de troca", value: 0.0325, text: "0,0325" }, { label: "Ficha do pedal TR-90", value: 0.0323, text: "0,0323" }, { label: "Garantia de peças", value: 0.0161, text: "0,0161" }, { label: "Pedais em promoção", value: 0.0159, text: "0,0159" }] }],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): são duas consultas em paralelo e um merge por posição, sem calibrar notas. O 60 é o padrão do Elasticsearch, e o livro em português também o dá como o mais usado. Se o seu banco já tem busca por texto, comece por ela, e meça o que a outra acrescenta." },
      ],
      standing: {
        known: "A busca por palavras acha códigos e nomes exatos que a busca por sentido pode perder. A Anthropic dá o mesmo aviso com um código de erro, TS-999.",
        simplified: "O IDF tem várias fórmulas; esta é a mais simples. E uma busca por palavras costuma tratar “trocar” e “troca” como iguais, com um passo que aqui ficou de fora.",
        debated: "Quanto peso dar a cada busca. A fusão por posição é simples, mas joga fora uma informação: se o primeiro ganhou por pouco ou com muita folga.",
      },
      sources: [SEARCH_CHAPTER, FUSION, CONTEXTUAL, RAG_CHAPTER],
    },
    {
      id: "when-rag-fails",
      title: "Quando o RAG falha, e como medir",
      minutes: 6,
      body: [
        { kind: "text", text: "O cliente recebeu uma resposta errada. Onde quebrou: no modelo, na busca ou no documento? Sem saber, você troca o modelo por um mais caro, e o erro continua. Um artigo com três casos reais listou sete falhas. Cada uma tem o seu lugar no caminho:" },
        {
          kind: "diagram",
          caption: "As sete falhas, no passo em que acontecem",
          steps: [
            { title: "Documento", text: "1. A resposta não está em lugar nenhum." },
            { title: "Busca", text: "2. O trecho certo existe, mas ficou longe do topo." },
            { title: "Montagem", text: "3. Ele foi achado, mas não entrou no pedido." },
            { title: "Leitura", text: "4. Estava no pedido, e o modelo não o usou." },
            { title: "Resposta", text: "5. Veio no formato errado. 6. Ficou geral ou específica demais. 7. Ficou incompleta." },
          ],
        },
        { kind: "text", text: "Para achar o passo, meça a busca separada da resposta. Escreva perguntas e, para cada uma, marque os trechos certos. Suponha 4 trechos certos. A busca trouxe 5, e 3 deles são certos:" },
        {
          kind: "table",
          head: ["Medida", "Pergunta", "Conta"],
          rows: [
            ["[Precisão](glossary:retrieval-precision)", "Do que veio, quanto era certo?", "3 ÷ 5 = 60%"],
            ["[Cobertura](glossary:recall) (recall)", "Do que era certo, quanto veio?", "3 ÷ 4 = 75%"],
          ],
        },
        { kind: "text", text: "As duas costumam brigar. Traga 50 trechos, e a cobertura pode subir, mas o pedido enche de texto inútil. Depois, meça a resposta. A [fidelidade](glossary:faithfulness) pergunta quantas afirmações dela têm apoio nos trechos: se são 5, e 4 têm apoio, 4 ÷ 5 = 80%. A quinta não veio dos trechos: pode ser invenção." },
        { kind: "text", text: "Com uma medida, dá para saber se uma mudança ajudou. A Anthropic contou, nos próprios testes, quanto do que era certo não vinha entre os 20 primeiros trechos. No desenho, cada barra soma uma melhoria à anterior, e quanto mais curta, melhor:" },
        {
          kind: "bars",
          caption: "Falhas da busca, em % (testes da Anthropic)",
          groups: [{ title: "O que era certo e não veio entre os 20 primeiros", most: 5.7, bars: [{ label: "Só por sentido", value: 5.7, text: "5,7%" }, { label: "+ um contexto escrito em cada trecho", value: 3.7, text: "3,7%" }, { label: "+ busca por palavras", value: 2.9, text: "2,9%" }, { label: "+ reordenação", value: 1.9, text: "1,9%" }] }],
        },
        { kind: "text", text: "O contexto escrito é uma explicação curta, posta em cada trecho, que diz de onde ele veio, como “da regra de troca da loja, sobre bicicletas”. A [reordenação](glossary:reranking) é uma segunda leitura: outro modelo relê os trechos achados e os põe em uma ordem melhor. Juntas, as três cortaram dois terços das falhas: (5,7 − 1,9) ÷ 5,7 = 67%." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): guarde, para cada resposta, a pergunta, os trechos achados e os que entraram no pedido. Sem esse registro, é difícil saber em que passo quebrou. E ponha as perguntas marcadas no CI, como testes de regressão." },
      ],
      standing: {
        known: "Um RAG falha em passos diferentes, e medir a busca e a resposta em separado ajuda a ver em qual. Precisão e cobertura são medidas clássicas de qualquer busca.",
        simplified: "Tratamos cada trecho como certo ou errado. Muitas vezes ele é certo em parte. E os números da Anthropic são de testes da própria empresa: os seus serão outros.",
        debated: "Como medir a fidelidade em grande quantidade. É comum pedir a outro modelo que julgue, e ele também erra. Os autores das sete falhas concluem que um sistema desses só se valida em uso.",
      },
      sources: [SEVEN_FAILURES, CONTEXTUAL, SEARCH_CHAPTER, RAG_CHAPTER],
    },
    {
      id: "agent-memory",
      title: "A memória de um agente: anotar fora e reler",
      minutes: 5,
      body: [
        { kind: "text", text: "Um [agente](glossary:agent) pode trabalhar por horas: lê arquivos, testa, corrige. Tudo isso vai para a [janela](glossary:context-window), e ela enche. Os pesos não mudam com o trabalho. Então, como ele se lembra do que fez de manhã? Do mesmo jeito que você: anotando." },
        { kind: "text", text: "A primeira técnica é a [compactação](glossary:compaction): trocar a conversa por um resumo dela e seguir a partir dali. Volte à janela inventada de 1.000 tokens. A largura toda do desenho é a janela:" },
        {
          kind: "bars",
          caption: "Compactar: 750 tokens de conversa viram 100 de resumo (inventado)",
          groups: [
            { title: "Antes: 950 ocupados, 50 livres", most: 1000, bars: [{ label: "Instruções", value: 200, text: "200" }, { label: "Conversa", value: 750, text: "750" }] },
            { title: "Depois: 300 ocupados, 700 livres", most: 1000, bars: [{ label: "Instruções", value: 200, text: "200" }, { label: "Resumo", value: 100, text: "100" }] },
          ],
        },
        { kind: "text", text: "Sobrou espaço, e sumiu detalhe. Se o resumo não disser “o prazo de 45 dias não vale para bicicleta usada”, essa condição se perdeu, e ninguém avisa." },
        { kind: "text", text: "A segunda técnica é escrever em um arquivo, fora do contexto, antes de precisar. O arquivo não conta na janela até ser lido. Siga uma anotação:" },
        {
          kind: "diagram",
          caption: "A janela nova começa sem a conversa, e a nota volta por fora",
          steps: [
            { title: "Trabalhar", text: "O agente descobre que o prazo não vale para bicicleta usada." },
            { title: "Anotar", text: "Escreve isso em um arquivo, com a data e de onde veio." },
            { title: "Recomeçar", text: "A janela enche ou a sessão acaba. A conversa se perde, o arquivo fica." },
            { title: "Reler", text: "A sessão nova abre o arquivo, e a condição volta ao contexto." },
          ],
        },
        { kind: "text", text: "A Anthropic dá o exemplo de um agente que joga Pokémon e mantém notas do progresso. Depois de recomeçar, ele lê as notas e continua. Nada mudou nos pesos: o texto é que voltou." },
        { kind: "text", text: "Com dez notas, dá para reler todas. Com dez mil, é preciso achar a certa, e você já sabe como: por palavras, por sentido ou pelos dois. É um RAG sobre o que o próprio agente escreveu, com um risco a mais: uma nota errada volta como se fosse verdade." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é um processo sem estado com o estado em disco. As perguntas são as de sempre: quem pode escrever, o que expira, o que substitui o quê. Como montar uma memória assim é o assunto da etapa [Construa um cérebro para a sua IA](stage:brain)." },
      ],
      standing: {
        known: "Resumir a conversa e anotar fora são duas técnicas em uso para um agente trabalhar além da janela. Nenhuma das duas muda os pesos.",
        simplified: "Mostramos uma nota e um resumo. Um sistema real mistura os dois, e precisa decidir quando reler, o que apagar e o que fazer com notas que se contradizem.",
        debated: "Quanto a memória melhora o trabalho de um agente, e o que vale guardar. A lição [Uma memória que dura](lesson:memory-that-lasts) mostra dois estudos que não dizem a mesma coisa.",
      },
      sources: [CONTEXT_BUDGET],
    },
  ],
  items: [
    {
      title: "What is Retrieval-Augmented Generation (RAG)?", author: "IBM Technology", url: "https://www.youtube.com/watch?v=T-D1OfcDW1M", checkedOn: "2026-12-23",
      id: "ibm-rag", type: "video", language: "en", level: "beginner", minutes: 7, access: "free", essential: true,
      why: "Em sete minutos, a ideia do RAG: um modelo que consulta uma fonte antes de responder pode dar uma resposta mais atual e mostrar de onde ela veio. Comece por aqui.",
    },
    {
      ...FACTS,
      id: "3b1b-facts", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "Mostra, com contas pequenas, como uma camada poderia guardar o fato de que Michael Jordan joga basquete. O “might” do título avisa: é uma explicação possível, não uma certeza.",
    },
    {
      ...RAG_CHAPTER,
      id: "brasileiras-rag", type: "article", language: "pt", level: "intermediate", minutes: 60, access: "free", essential: true,
      why: "Em português, sobre o RAG e a busca vetorial: compara o RAG a uma prova com consulta e explica o corte em trechos, a busca por sentido e a busca por palavras. Compara também com o fine-tuning e com uma janela longa.",
    },
    {
      ...CONTEXTUAL,
      id: "contextual-retrieval", type: "article", language: "en", level: "intermediate", minutes: 20, access: "free", essential: true,
      why: "Onde o RAG falha na prática: um trecho cortado perde o contexto. Nos testes da própria empresa, as buscas que falham caem de 5,7% para 1,9% com três melhorias somadas. Diz também quando a base é pequena e cabe inteira no pedido.",
    },
    {
      title: "O que é geração aumentada via recuperação (RAG)?", author: "Amazon Web Services", url: "https://aws.amazon.com/pt/what-is/retrieval-augmented-generation/", checkedOn: "2026-12-23",
      id: "aws-rag", type: "article", language: "pt", level: "beginner", minutes: 10, access: "free", essential: false,
      why: "Em português, para quem está começando: o que o RAG resolve, como respostas inventadas ou desatualizadas, sem treinar o modelo de novo. Fala também do controle de acesso aos dados. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "Vector Databases: from Embeddings to Applications", author: "Sebastian Witalec", url: "https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/", checkedOn: "2026-12-23",
      id: "deeplearning-vector-databases", type: "class", language: "en", level: "intermediate", minutes: 65, access: "partly_free", essential: false,
      why: "Para quem programa, um curso com 8 aulas em vídeo sobre a busca vetorial: dos embeddings à busca aproximada e à busca híbrida. O professor trabalha em uma empresa que faz um banco vetorial. Pede uma conta: é grátis por tempo limitado, e o certificado é pago.",
    },
    {
      ...RAG_PAPER,
      id: "rag-paper", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "O artigo de 2020 sobre o RAG: junta a memória que está nos pesos com um índice da Wikipédia em que se pode buscar. O resumo já basta.",
    },
  ],
  exercise: {
    id: "be-the-retriever",
    title: "Seja a busca, e veja o trecho errado ganhar",
    minutes: 30,
    task: [
      { kind: "text", text: "Um cliente da loja pergunta: “Em quantos dias posso devolver um capacete?”. O vetor da pergunta é (4; 3). A loja tem quatro trechos, e tudo é inventado. Só o A responde à pergunta. Serve papel com calculadora." },
      {
        kind: "table",
        head: ["Trecho", "Texto", "Vetor"],
        rows: [
          ["A", "Troca de capacete: até 10 dias, sem uso.", "(3; 4)"],
          ["B", "Troca de bicicleta: até 45 dias.", "(12; 5)"],
          ["C", "Garantia do capacete: 1 ano.", "(5; 12)"],
          ["D", "Vaga de mecânico.", "(−3; 4)"],
        ],
      },
      {
        kind: "list",
        items: [
          "Calcule a [semelhança de cosseno](glossary:cosine-similarity) entre a pergunta e cada trecho, com duas casas. Escreva a ordem.",
          "Se só o primeiro trecho for para o pedido, que número o modelo tem para responder? Em qual passo do RAG está a falha?",
          "Leve dois trechos em vez de um. Calcule a [precisão](glossary:retrieval-precision) e a [cobertura](glossary:recall).",
          "Uma busca pela palavra “capacete” dá A em primeiro e C em segundo. Junte essa lista com as três primeiras posições da busca por sentido, com 1 ÷ (60 + posição). Quem fica em primeiro?",
          "Escreva o pedido final em três partes: instruções, trechos e pergunta. Diga o que o modelo deve fazer se a resposta não estiver nos trechos.",
        ],
      },
    ],
    doneWhen: "você achou 0,96 para A, 0,97 para B, 0,86 para C e 0 para D, com B na frente; viu que o modelo só tem os 45 dias da bicicleta, por uma falha da busca; com dois trechos, achou precisão de 1 ÷ 2 = 50% e cobertura de 1 ÷ 1 = 100%; na lista junta, A tem 1/61 + 1/62 = 0,0325, C tem 1/62 + 1/63 = 0,0320 e B tem 1/61 = 0,0164, então A fica em primeiro; e o seu pedido manda dizer que não sabe quando os trechos não respondem.",
  },
  questions: [
    {
      id: "price-changed-yesterday",
      question: "O preço de um produto mudou ontem. Para o modelo responder certo hoje, você ajusta os pesos ou muda o contexto?",
      answer: "Muda o contexto. O preço está fora, em um banco, e basta buscá-lo e colocá-lo no pedido. Treinar de novo a cada preço seria lento, e nada garante que o valor antigo suma. Veja [Três lugares](lesson:three-places).",
    },
    {
      id: "longer-arrow",
      question: "A pergunta é (3; 4). Qual trecho fica mais perto pelo cosseno: um com vetor (6; 8) ou um com (8; 6)?",
      answer: "O (6; 8). O produto é 3×6 + 4×8 = 50, os tamanhos são 5 e 10, e 50 ÷ (5 × 10) = 1: o rumo é idêntico, só o comprimento muda. Para (8; 6), 3×8 + 4×6 = 48, e 48 ÷ 50 = 0,96. Veja [Buscar pelo sentido](lesson:search-by-meaning).",
    },
    {
      id: "error-code-not-found",
      question: "A busca por sentido acha bem os textos sobre pagamento, mas não acha a página do erro PG-4012. O que você acrescenta?",
      answer: "Uma busca por palavras, que casa o código exato e dá a ele um peso alto, porque é raro. Depois, junte as duas listas pela posição. Veja [Palavras e sentido](lesson:words-and-meaning).",
    },
    {
      id: "right-piece-wrong-answer",
      question: "A resposta veio errada, e o registro mostra que o trecho certo estava no pedido. Vale a pena começar por melhorar a busca?",
      answer: "Não. A busca trouxe o que era preciso, e a falha está na leitura ou na resposta. Olhe quantos trechos inúteis vieram junto, onde o certo ficou no pedido e o que dizem as instruções. Veja [Quando o RAG falha](lesson:when-rag-fails).",
    },
    {
      id: "agent-next-day",
      question: "Um agente passou a tarde em uma tarefa e, em uma sessão nova no dia seguinte, não sabe nada dela. O modelo está com defeito?",
      answer: "Não. A conversa estava no contexto, e o contexto acabou com a sessão. Os pesos não guardaram nada. Faltou escrever o que importa em um lugar de fora e reler no começo da sessão nova. Veja [A memória de um agente](lesson:agent-memory).",
    },
  ],
  complete: true,
};
