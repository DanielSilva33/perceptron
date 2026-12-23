import type { OutsideLink, Point, Stage } from "../types";

const GPT: OutsideLink = { title: "Transformers, the tech behind LLMs", author: "Grant Sanderson (3Blue1Brown); texto adaptado por Justin Sun", url: "https://www.3blue1brown.com/lessons/gpt", checkedOn: "2026-12-23" };
const ATTENTION: OutsideLink = { title: "Attention in transformers, step-by-step", author: "Grant Sanderson (3Blue1Brown)", url: "https://www.3blue1brown.com/lessons/attention", checkedOn: "2026-12-23" };
const SMALL_NETWORK: OutsideLink = { title: "How might LLMs store facts", author: "Grant Sanderson (3Blue1Brown)", url: "https://www.3blue1brown.com/lessons/mlp", checkedOn: "2026-12-23" };
const PAPER: OutsideLink = { title: "Attention Is All You Need", author: "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit e outros", url: "https://arxiv.org/abs/1706.03762", checkedOn: "2026-12-23" };
const NANOGPT: OutsideLink = { title: "nanoGPT/model.py", author: "Andrej Karpathy", url: "https://github.com/karpathy/nanoGPT/blob/master/model.py", checkedOn: "2026-12-23" };
const EXPLAINER: OutsideLink = { title: "Transformer Explainer: LLM Transformer Model Visually Explained", author: "Aeree Cho, Grace C. Kim, Alexander Karpekov e outros (Georgia Tech)", url: "https://poloclub.github.io/transformer-explainer/", checkedOn: "2026-12-23" };
const DRAWN_TRANSFORMER: OutsideLink = { title: "The Illustrated Transformer", author: "Jay Alammar", url: "https://jalammar.github.io/illustrated-transformer/", checkedOn: "2026-12-23" };
const DRAWN_GPT2: OutsideLink = { title: "The Illustrated GPT-2 (Visualizing Transformer Language Models)", author: "Jay Alammar", url: "https://jalammar.github.io/illustrated-gpt2/", checkedOn: "2026-12-23" };
const ALIGN: OutsideLink = { title: "Neural Machine Translation by Jointly Learning to Align and Translate", author: "Dzmitry Bahdanau, Kyunghyun Cho e Yoshua Bengio", url: "https://arxiv.org/abs/1409.0473", checkedOn: "2026-12-23" };
const NORMALISATION: OutsideLink = { title: "On Layer Normalization in the Transformer Architecture", author: "Ruibin Xiong, Yunchang Yang, Di He e outros", url: "https://arxiv.org/abs/2002.04745", checkedOn: "2026-12-23" };
const RESIDUAL: OutsideLink = { title: "Deep Residual Learning for Image Recognition", author: "Kaiming He, Xiangyu Zhang, Shaoqing Ren e Jian Sun", url: "https://arxiv.org/abs/1512.03385", checkedOn: "2026-12-23" };
const CIRCUITS: OutsideLink = { title: "A Mathematical Framework for Transformer Circuits", author: "Nelson Elhage, Neel Nanda, Catherine Olsson e outros (Anthropic)", url: "https://transformer-circuits.pub/2021/framework/index.html", checkedOn: "2026-12-23" };
const HEADS: OutsideLink = { title: "Analyzing Multi-Head Self-Attention: Specialized Heads Do the Heavy Lifting, the Rest Can Be Pruned", author: "Elena Voita, David Talbot, Fedor Moiseev, Rico Sennrich e Ivan Titov", url: "https://arxiv.org/abs/1905.09418", checkedOn: "2026-12-23" };
const NOT_EXPLANATION: OutsideLink = { title: "Attention is not Explanation", author: "Sarthak Jain e Byron C. Wallace", url: "https://arxiv.org/abs/1902.10186", checkedOn: "2026-12-23" };
const LENGTH: OutsideLink = { title: "The Impact of Positional Encoding on Length Generalization in Transformers", author: "Amirhossein Kazemnejad, Inkit Padhi, Karthikeyan Natesan Ramamurthy e outros", url: "https://arxiv.org/abs/2305.19466", checkedOn: "2026-12-23" };

/** What is left of a word, in per cent, in a summary that keeps half of it at each of twelve steps. From the last step
 * to the first, so that its label is at the top, off the axis. */
const FADING: readonly Point[] = Array.from({ length: 13 }, (_, i): Point => [12 - i, 100 / 2 ** (12 - i)]);

export const transformers: Stage = {
  id: "transformers",
  number: 5,
  title: "Transformers",
  question: "O que é atenção, e o que há dentro de um GPT?",
  why: "Para entender uma frase, um GPT precisa saber quais palavras mudam o sentido de quais: a atenção é a conta que faz isso, e o Transformer é a rede montada em volta dela. Antes, é preciso saber o que são um [token](glossary:token) e um [embedding](glossary:embedding), da etapa [O texto vira números](stage:text-to-numbers), e o que é uma [camada](glossary:layer), da etapa [Redes neurais](stage:neural-networks). Se você já trabalha com backend, pense em uma busca por chave que devolve uma mistura de vários valores, e não um só registro: se já sabe o que são consulta, chave e valor na atenção, pule os dois textos essenciais e leia o artigo original, no conteúdo extra.",
  lessons: [
    {
      id: "word-by-word",
      title: "Por que ler uma palavra de cada vez não bastou",
      minutes: 4,
      body: [
        { kind: "text", text: "Leia: “O livro que a professora indicou na semana passada aos alunos novos é caro”. O que é caro? O livro, que ficou 12 palavras atrás. Você ligou as duas pontas sem esforço. Para uma máquina, uma ligação assim já foi um problema." },
        { kind: "text", text: "Antes do [Transformer](glossary:transformer), era comum usar uma [rede recorrente](glossary:recurrent-network). Ela lê em fila: pega uma palavra, atualiza um resumo do que leu e passa à seguinte. O resumo é um [vetor](glossary:vector) de tamanho fixo, tenha a frase cinco palavras ou quinhentas." },
        { kind: "text", text: "Imagine, com números inventados, que cada palavra nova apague metade do que havia no resumo. De “livro” sobram 50% depois de um passo, 25% depois de dois e quase nada depois de doze:" },
        {
          kind: "plot",
          caption: "Quanto de “livro” resta no resumo, se cada passo apaga metade (inventado)",
          description: "Uma curva começa em 100 por cento, cai para 50 no primeiro passo, para 25 no segundo e fica colada no zero bem antes do passo 12.",
          x: "passos", y: "%", sameScale: false, points: [], arrows: [],
          lines: [{ label: "o que resta de “livro”", points: FADING }],
        },
        { kind: "text", text: "Há um segundo problema, a fila: o passo 12 precisa esperar o 11, que espera o 10. Ter mais processadores não resolve essa espera. A [atenção](glossary:attention) muda as duas coisas, porque cada palavra olha direto para as outras:" },
        {
          kind: "table",
          head: ["Nesta frase de 14 palavras", "Em fila", "Com atenção"],
          rows: [
            ["De “livro” até “caro”", "12 passos", "1 passo"],
            ["Contas ao mesmo tempo", "Não, uma palavra espera a outra", "Sim, todas as palavras de uma vez"],
            ["O trabalho", "14 atualizações do resumo", "14 × 14 = 196 comparações"],
          ],
        },
        { kind: "text", text: "Veja a última linha: a atenção não é de graça. Com o dobro de palavras, são 28 × 28 = 784 comparações, quatro vezes mais." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a rede recorrente é um “reduce” em que cada passo depende do acumulador, então não dá para dividir o trabalho. A atenção é uma junção de todos com todos: faz mais comparações, mas elas rodam em paralelo." },
      ],
      standing: {
        known: "A leitura em fila impede o paralelismo dentro de um mesmo exemplo: é um motivo que o artigo de 2017 dá para trocá-la. E a atenção é mais antiga do que o Transformer: um artigo de 2014 já a usava, junto com uma rede recorrente, para traduzir.",
        simplified: "Uma rede recorrente real não apaga metade a cada passo: ela aprende o que guardar. E, em um GPT, cada palavra só olha para trás, o que reduz as comparações. Isso vem em [A máscara](lesson:causal-mask).",
        debated: "Quanto o resumo de tamanho fixo era o culpado: o artigo de 2014 apresenta essa ideia como uma conjectura. Também se pesquisa se ler em fila pode voltar a valer a pena em textos muito longos.",
      },
      sources: [PAPER, ALIGN],
    },
    {
      id: "attention-by-hand",
      title: "Atenção: a pergunta que cada token faz aos outros",
      minutes: 6,
      body: [
        { kind: "text", text: "Na frase “Praça tem banco”, “banco” é um assento ou uma empresa? A pista está em “praça”. A [atenção](glossary:attention) é a conta que leva essa pista até “banco”. Para isso, cada token ganha três vetores:" },
        {
          kind: "table",
          head: ["Vetor", "O que ele diz, em palavras nossas", "Para que serve"],
          rows: [
            ["[Consulta](glossary:query) (query)", "“O que eu procuro?”", "É comparada com as chaves"],
            ["[Chave](glossary:key) (key)", "“Que tipo de pista eu tenho?”", "Decide quanto o token será ouvido"],
            ["[Valor](glossary:value) (value)", "“O que eu entrego a quem me ouvir?”", "É o que entra na mistura"],
          ],
        },
        { kind: "text", text: "Vamos fazer a conta para “banco”, com números inventados. A consulta dele é (2; 1). Primeiro, a nota de cada token: o [produto escalar](lesson:dot-product) entre essa consulta e a chave dele. Depois, o [softmax](glossary:softmax) transforma as notas em pesos: eleve 2,7183, o número que a matemática chama de “e”, a cada nota; depois, divida cada resultado pela soma deles, que aqui é 11,11." },
        {
          kind: "table",
          head: ["Token", "Chave", "Nota", "2,7183 elevado à nota", "Peso"],
          rows: [
            ["praça", "(1; 0)", "2×1 + 1×0 = 2", "7,39", "7,39 ÷ 11,11 = 67%"],
            ["tem", "(−1; 2)", "2×(−1) + 1×2 = 0", "1", "1 ÷ 11,11 = 9%"],
            ["banco", "(0; 1)", "2×0 + 1×1 = 1", "2,72", "2,72 ÷ 11,11 = 24%"],
          ],
        },
        { kind: "text", text: "No desenho, a cor mais forte é o peso maior. “Banco” ouve sobretudo “praça”:" },
        {
          kind: "grid",
          caption: "Quanto “banco” ouve de cada token",
          corner: "Quem pergunta", most: 100, columns: ["praça", "tem", "banco"],
          rows: [{ label: "banco", cells: [{ value: 67, text: "67%" }, { value: 9, text: "9%" }, { value: 24, text: "24%" }] }],
        },
        { kind: "text", text: "Por fim, a soma com pesos: cada token entrega o seu valor, na medida do seu peso. Digamos que o primeiro número do valor fale de lugar, e o segundo, de dinheiro." },
        {
          kind: "table",
          head: ["Token", "Valor (lugar; dinheiro)", "Peso", "O que entrega"],
          rows: [["praça", "(10; 0)", "67%", "(6,7; 0)"], ["tem", "(0; 0)", "9%", "(0; 0)"], ["banco", "(5; 5)", "24%", "(1,2; 1,2)"], ["Soma", "—", "100%", "(7,9; 1,2)"]],
        },
        { kind: "text", text: "O valor de “banco”, sozinho, fica no meio: (5; 5). A mistura, (7,9; 1,2), pende para lugar. Todos os tokens fazem essa conta ao mesmo tempo, cada um com a sua consulta." },
        { kind: "text", text: "De onde vêm os três vetores? De três [matrizes](lesson:matrices), que multiplicam o vetor do token. São elas que o treino ajusta. Já os pesos da atenção, como 67%, não ficam guardados: são calculados de novo para cada texto. Para ver a mesma ideia em desenhos, leia o artigo do 3Blue1Brown sobre atenção, no conteúdo essencial." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é uma busca por chave sem igualdade exata. Em vez de devolver o registro que casa, ela dá uma nota a todos e devolve a média dos valores, com pesos." },
      ],
      standing: {
        known: "A receita é esta: notas entre consultas e chaves, softmax, soma dos valores com pesos. É a do artigo de 2017.",
        simplified: "O artigo ainda divide cada nota pela raiz do tamanho da chave, porque os autores suspeitam que notas muito grandes atrapalham o treino. Com chaves de 64 números, divide-se por 8. Aqui pulamos esse passo. E, em um modelo real, os números não vêm com nomes como “lugar”.",
        debated: "Se o peso explica a resposta. Um estudo de 2019 viu que pesos bem diferentes podem levar a previsões equivalentes; uma réplica do mesmo ano respondeu que isso depende do que se chama de explicação.",
      },
      sources: [PAPER, ATTENTION, DRAWN_TRANSFORMER, NOT_EXPLANATION],
    },
    {
      id: "causal-mask",
      title: "A máscara: ninguém olha o futuro",
      minutes: 4,
      body: [
        { kind: "text", text: "Um [GPT](glossary:gpt) treina adivinhando o próximo token. Com “Praça tem banco”, ele treina duas vezes na mesma passada: depois de “praça”, deve prever “tem”; depois de “tem”, deve prever “banco”. Se “tem” pudesse olhar para “banco”, a resposta estaria à vista, e bastaria copiá-la." },
        { kind: "text", text: "A solução é a [máscara](glossary:causal-mask): cada token só olha para si mesmo e para os que vieram antes. Antes do softmax, a nota de quem está no futuro vira menos infinito, e o peso dele dá zero. Veja a conta de “tem”, com a consulta (1; 1), também inventada, e as chaves da [lição anterior](lesson:attention-by-hand):" },
        {
          kind: "table",
          head: ["“tem” olha para", "Nota", "Peso sem máscara", "Nota com máscara", "Peso com máscara"],
          rows: [["praça", "1×1 + 1×0 = 1", "33%", "1", "50%"], ["tem", "1×(−1) + 1×2 = 1", "33%", "1", "50%"], ["banco", "1×0 + 1×1 = 1", "33%", "−∞", "0%"]],
        },
        { kind: "text", text: "O peso que iria para o futuro se divide entre os que sobraram, e a soma continua 100%. Com a frase toda, os pesos formam um triângulo:" },
        {
          kind: "table",
          head: ["Quem pergunta", "praça", "tem", "banco"],
          rows: [["praça", "100%", "0% (futuro)", "0% (futuro)"], ["tem", "50%", "50%", "0% (futuro)"], ["banco", "67%", "9%", "24%"]],
        },
        { kind: "text", text: "No desenho, as casas de borda tracejada são o futuro, que a máscara esconde. Elas ficam acima da diagonal, e o triângulo colorido é o que cada token pode ver:" },
        {
          kind: "grid",
          caption: "Os pesos da frase toda, com a máscara",
          corner: "Quem pergunta", most: 100, columns: ["praça", "tem", "banco"],
          rows: [
            { label: "praça", cells: [{ value: 100, text: "100%" }, { value: null, text: "0% (futuro)" }, { value: null, text: "0% (futuro)" }] },
            { label: "tem", cells: [{ value: 50, text: "50%" }, { value: 50, text: "50%" }, { value: null, text: "0% (futuro)" }] },
            { label: "banco", cells: [{ value: 67, text: "67%" }, { value: 9, text: "9%" }, { value: 24, text: "24%" }] },
          ],
        },
        { kind: "text", text: "“Banco” é o último, então vê tudo, e a conta da lição anterior não muda. Já em “O banco da praça”, o token “banco” não vê “praça”, que vem depois. Quem pode juntar as duas pistas é o token “praça”, e é a partir dele que o modelo continua o texto." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é como ler um log só até a sua posição. E há um ganho: um token antigo nunca depende de um novo, então parte da conta pode ser guardada. É a base do KV cache, da etapa [Como ele responde](stage:answering)." },
      ],
      standing: {
        known: "Com a nota em menos infinito, o softmax dá peso zero. Por isso, uma única passada treina todas as posições sem mostrar a resposta a nenhuma.",
        simplified: "A máscara é para quem escreve da esquerda para a direita, como um GPT. Quando o texto já está inteiro, como o original de uma tradução, não é preciso esconder nada.",
        debated: "Na conta, nada. A escolha entre ler só para trás ou nos dois sentidos depende da tarefa.",
      },
      sources: [PAPER, DRAWN_GPT2, NANOGPT],
    },
    {
      id: "attention-heads",
      title: "Várias cabeças: várias perguntas ao mesmo tempo",
      minutes: 4,
      body: [
        { kind: "text", text: "Uma frase tem muitas ligações: de que tipo de banco se fala, quem faz a ação, a que palavra um “ele” se refere. Uma atenção só dá uma lista de pesos por token, então precisa resumir tudo em uma pergunta. A saída é fazer várias atenções lado a lado. Cada uma é uma [cabeça](glossary:attention-head)." },
        { kind: "text", text: "Cada cabeça tem as suas próprias matrizes de consulta, chave e valor. Por isso, o mesmo “banco” pode olhar para lugares diferentes. Com números inventados:" },
        {
          kind: "table",
          head: ["“banco” olha para", "Cabeça A: que tipo de banco?", "Cabeça B: qual é o verbo?"],
          rows: [["praça", "67%", "10%"], ["tem", "9%", "80%"], ["banco", "24%", "10%"], ["O que a cabeça traz", "(7,9; 1,2)", "(0,4; 3)"]],
        },
        {
          kind: "diagram",
          caption: "O caminho por duas cabeças",
          steps: [
            { title: "Dividir", text: "Cada cabeça tira do mesmo vetor a sua consulta, chave e valor, em tamanho menor." },
            { title: "Perguntar", text: "Cada uma calcula os seus pesos e a sua soma, sem ver a outra." },
            { title: "Juntar", text: "Os resultados ficam lado a lado: (7,9; 1,2; 0,4; 3)." },
            { title: "Misturar", text: "Mais uma matriz combina tudo em um vetor do tamanho original." },
          ],
        },
        { kind: "text", text: "Como cada cabeça trabalha com vetores menores, ter várias quase não aumenta o custo. No Transformer de 2017, são 8 cabeças de 64 números: 8 × 64 = 512, o tamanho do vetor. No GPT-2 small, são 12 cabeças: 768 ÷ 12 = 64." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): são consultas independentes sobre os mesmos dados, em paralelo, com um passo no fim que junta as respostas. A diferença é que ninguém escreveu as consultas." },
      ],
      standing: {
        known: "Cabeças diferentes podem aprender padrões diferentes. Em um modelo de tradução estudado em 2019, as mais importantes tinham papéis constantes, muitas vezes ligados à língua.",
        simplified: "Demos a cada cabeça uma pergunta clara. Em um modelo real, ninguém escolhe o papel de uma cabeça, e nem toda cabeça tem um que se possa dizer em uma frase.",
        debated: "Quantas cabeças são necessárias. No mesmo estudo, tirar 38 das 48 cabeças do codificador, a parte que lê o original, custou só 0,15 ponto de BLEU, uma medida de qualidade, na tradução do inglês para o russo. Era tradução, não um GPT, então o resultado não passa direto de um para o outro.",
      },
      sources: [PAPER, ATTENTION, HEADS, EXPLAINER],
    },
    {
      id: "token-position",
      title: "Posição: dizer ao modelo a ordem das palavras",
      minutes: 4,
      body: [
        { kind: "text", text: "“O cachorro mordeu o homem” e “O homem mordeu o cachorro” têm as mesmas palavras, e contam histórias opostas. A conta da atenção não percebe isso. Volte à [conta de “banco”](lesson:attention-by-hand) e troque “praça” e “tem” de lugar: as notas são as mesmas, os pesos são os mesmos, e a soma continua (7,9; 1,2). Somar não guarda a ordem." },
        { kind: "text", text: "Uma solução é pôr a ordem dentro do vetor. Cada lugar da fila ganha o seu próprio vetor, a [codificação de posição](glossary:positional-encoding), que é somado ao [embedding](glossary:embedding) do token. Com números inventados, “homem” vale (1; 3):" },
        {
          kind: "table",
          head: ["Frase", "Lugar de “homem”", "Embedding + posição", "O que entra na rede"],
          rows: [["O homem mordeu o cachorro", "2º", "(1; 3) + (0; 1)", "(1; 4)"], ["O cachorro mordeu o homem", "5º", "(1; 3) + (2; 0)", "(3; 3)"]],
        },
        {
          kind: "plot",
          caption: "A mesma palavra, em dois lugares da frase",
          description: "Duas setas saem do mesmo ponto. A de homem no segundo lugar aponta quase toda para cima. A de homem no quinto lugar aponta para cima e para a direita, na mesma medida.",
          x: "nº 1", y: "nº 2", sameScale: true, points: [], lines: [],
          arrows: [{ label: "homem, 2º lugar", from: [0, 0], to: [1, 4] }, { label: "homem, 5º lugar", from: [0, 0], to: [3, 3] }],
        },
        { kind: "text", text: "Agora “homem” entra diferente em cada frase. As consultas e as chaves saem desses vetores, então podem levar em conta quem veio antes." },
        { kind: "text", text: "De onde vêm os vetores de posição? O artigo de 2017 testou dois jeitos: uma fórmula com ondas, de senos e cossenos, e uma tabela aprendida no treino. Os resultados foram quase iguais. O GPT-2 usa a tabela, com 1.024 lugares, e por isso não lê mais do que 1.024 tokens de uma vez." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): sem a posição, a entrada parece o resultado de um SELECT sem ORDER BY. O vetor de posição é a coluna de ordem, somada ao próprio registro." },
      ],
      standing: {
        known: "Em uma atenção sem máscara e sem posição, trocar a ordem dos tokens não muda o resultado de nenhum deles: só troca os resultados de lugar.",
        simplified: "A máscara já dá uma pista da ordem, porque cada token vê um pedaço diferente do texto, e com várias camadas o modelo pode aproveitá-la. Há também métodos que põem a posição na comparação entre consulta e chave, e não no embedding, como o chamado rotatório.",
        debated: "Qual é o melhor método. Em um estudo de 2023, com tarefas de raciocínio e matemática, métodos comuns foram mal em textos mais longos que os do treino, e não usar posição explícita foi o melhor entre os testados.",
      },
      sources: [PAPER, NANOGPT, LENGTH],
    },
    {
      id: "transformer-block",
      title: "O bloco: conversar, pensar e sempre somar",
      minutes: 5,
      body: [
        { kind: "text", text: "Pense em uma reunião. Primeiro, todos conversam. Depois, cada um volta à mesa e pensa sozinho no que ouviu. Um [bloco](glossary:transformer-block) do Transformer é isso: a atenção é a conversa, e uma [rede pequena](glossary:feed-forward), com uma [camada oculta](lesson:hidden-layer), é a hora de pensar." },
        {
          kind: "table",
          head: ["Parte", "O que faz", "Um token vê os outros?"],
          rows: [["Atenção", "Traz informação de outros tokens", "Sim, os que a máscara deixa"], ["Rede pequena", "Transforma o vetor de cada token, com os mesmos pesos para todos", "Não"]],
        },
        { kind: "text", text: "Nenhuma das duas substitui o vetor. Cada uma calcula uma correção, que é somada ao que já estava lá. Esse caminho direto é a [conexão residual](glossary:residual-connection). Suponha que “banco” chegue ao bloco como (5; 5), que a atenção traga o (7,9; 1,2) de antes e que a rede pequena dê uma correção também inventada:" },
        {
          kind: "table",
          head: ["Momento", "Conta", "Vetor de “banco”"],
          rows: [["Chega", "—", "(5; 5)"], ["Depois da atenção", "(5; 5) + (7,9; 1,2)", "(12,9; 6,2)"], ["Depois da rede pequena", "(12,9; 6,2) + (−0,9; 0,8)", "(12; 7)"]],
        },
        { kind: "text", text: "Se uma parte não tem nada a acrescentar, basta somar algo perto de zero, e o vetor passa quase intacto. O caminho direto também facilita o treino: com ele, um artigo de 2015 treinou redes de imagem com até 152 camadas." },
        { kind: "text", text: "Mas somar tantas vezes pode fazer os números crescerem. Por isso há a [normalização](glossary:layer-normalization): tire a média do vetor e divida pelo desvio, que mede quanto os números se afastam dela. Dois vetores de escalas bem diferentes ficam iguais:" },
        {
          kind: "table",
          head: ["Vetor", "Média", "Desvio", "Depois"],
          rows: [["(1; 1; 5; 5)", "3", "2", "(−1; −1; 1; 1)"], ["(10; 10; 50; 50)", "30", "20", "(−1; −1; 1; 1)"]],
        },
        {
          kind: "diagram",
          caption: "Um bloco do GPT-2, na ordem",
          steps: [
            { title: "Conversar", text: "Uma cópia do vetor é normalizada e passa pela atenção." },
            { title: "Somar", text: "O resultado é somado ao vetor que chegou." },
            { title: "Pensar", text: "Uma cópia do novo vetor é normalizada e passa pela rede pequena." },
            { title: "Somar", text: "O resultado é somado de novo, e o vetor sai do mesmo tamanho." },
          ],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é uma cadeia de middlewares em que cada um recebe o contexto e só acrescenta algo a ele. A normalização põe a entrada em uma escala conhecida antes de cada um." },
      ],
      standing: {
        known: "O caminho direto facilita o treino de redes profundas, e cada parte do bloco devolve um vetor do mesmo tamanho que recebeu.",
        simplified: "Na conta de “banco”, pulamos a normalização, que ainda tem uma escala e um deslocamento aprendidos. E a ordem varia: o artigo de 2017 normaliza depois da soma. Um estudo de 2020 mostrou que normalizar antes deixa o começo do treino mais bem-comportado.",
        debated: "O que a rede pequena guarda. É provável que muitos fatos fiquem ali, mas isso não está resolvido.",
      },
      sources: [PAPER, NANOGPT, RESIDUAL, NORMALISATION, SMALL_NETWORK],
    },
    {
      id: "stack-and-output",
      title: "A pilha e a saída: do último vetor ao próximo token",
      minutes: 4,
      body: [
        { kind: "text", text: "Um bloco recebe um vetor por token e devolve um vetor por token, do mesmo tamanho. Então a saída de um pode entrar em outro. Empilhar blocos é só isso: o desenho se repete, e cada bloco tem os seus próprios pesos. O GPT-2 small tem 12, e o GPT-3, 96." },
        {
          kind: "diagram",
          caption: "O caminho inteiro de um GPT",
          steps: [
            { title: "Entrar", text: "Cada token vira um embedding, e a posição é somada." },
            { title: "Empilhar", text: "Os blocos corrigem os vetores, um depois do outro." },
            { title: "Comparar", text: "O último vetor é comparado com todos os tokens do vocabulário." },
            { title: "Prever", text: "O softmax transforma as notas em probabilidades." },
          ],
        },
        { kind: "text", text: "Para continuar o texto, só interessa o vetor do último token, que já pôde juntar informação de todos os anteriores. Falta transformá-lo em uma previsão. A conta você conhece: um [produto escalar](lesson:dot-product) com o vetor de cada token do [vocabulário](glossary:vocabulary). Cada nota dessas se chama [logit](glossary:logit)." },
        { kind: "text", text: "Depois de “Praça tem banco”, digamos que o último vetor seja (1; 2), e que o vocabulário tenha só três tokens. Tudo inventado:" },
        {
          kind: "table",
          head: ["Token", "Vetor de saída", "Logit", "2,7183 elevado ao logit", "Probabilidade"],
          rows: [
            ["verde", "(1; 1)", "1×1 + 2×1 = 3", "20,09", "72%"],
            ["vazio", "(2; 0)", "1×2 + 2×0 = 2", "7,39", "27%"],
            ["caro", "(1; −1)", "1×1 + 2×(−1) = −1", "0,37", "1%"],
          ],
        },
        { kind: "text", text: "A soma da quarta coluna é 27,85, e 20,09 ÷ 27,85 dá 72%. No GPT-2, a lista não tem 3 linhas, e sim 50.257. Um token é escolhido, vai para o fim do texto, e tudo recomeça: é o laço de [A resposta sai um token de cada vez](lesson:one-token-at-a-time)." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): a pilha é um pipeline em que todos os estágios têm a mesma interface, de um vetor por token para um vetor por token. Só o primeiro e o último passo conhecem o vocabulário." },
      ],
      standing: {
        known: "A saída de um GPT é uma lista de probabilidades, uma para cada token do vocabulário, e não uma palavra.",
        simplified: "No GPT-2, há uma última normalização antes da comparação. E todas as posições podem dar uma previsão, não só a última: no treino, todas são usadas.",
        debated: "O que cada bloco faz. Pesquisadores da Anthropic descrevem o caminho das somas como um canal de comunicação, em que cada parte lê e escreve. Decifrar o que passa por ele ainda é pesquisa: veja a etapa [Confiança](stage:trust).",
      },
      sources: [GPT, EXPLAINER, NANOGPT, CIRCUITS],
    },
    {
      id: "inside-a-gpt",
      title: "Dentro de um GPT: contar cada parâmetro",
      minutes: 5,
      body: [
        { kind: "text", text: "Você já conhece todas as peças. Para provar que não falta nenhuma, vamos contar os [parâmetros](glossary:parameter) do GPT-2 small. Aqui os números são reais, e bastam cinco: vetores de 768, rede pequena de 3.072 no meio, 12 blocos, 1.024 lugares e um vocabulário de 50.257 tokens." },
        { kind: "text", text: "Comece por um bloco. Cada matriz tem os seus pesos e, somados a eles, os [vieses](glossary:bias), um por número de saída:" },
        {
          kind: "table",
          head: ["Parte de um bloco", "Conta", "Parâmetros"],
          rows: [
            ["Consulta, chave e valor", "3 × (768 × 768 + 768)", "1.771.776"],
            ["Matriz que mistura as cabeças", "768 × 768 + 768", "590.592"],
            ["Rede pequena, ida", "768 × 3.072 + 3.072", "2.362.368"],
            ["Rede pequena, volta", "3.072 × 768 + 768", "2.360.064"],
            ["Duas normalizações", "2 × (768 + 768)", "3.072"],
            ["Um bloco", "a soma", "7.087.872"],
          ],
        },
        { kind: "text", text: "O número de cabeças não aparece: 12 cabeças de 64 ocupam as mesmas matrizes de 768. Agora, o modelo inteiro:" },
        {
          kind: "table",
          head: ["Parte do modelo", "Conta", "Parâmetros"],
          rows: [
            ["Embeddings dos tokens", "50.257 × 768", "38.597.376"],
            ["Posições", "1.024 × 768", "786.432"],
            ["Blocos", "12 × 7.087.872", "85.054.464"],
            ["Última normalização", "768 + 768", "1.536"],
            ["Saída", "usa de novo a tabela de embeddings", "0"],
            ["Total", "a soma", "124.439.808"],
          ],
        },
        { kind: "text", text: "No desenho, a largura toda é o total. Os blocos ocupam cerca de dois terços, a tabela de embeddings, quase um terço, e o resto mal aparece:" },
        {
          kind: "bars",
          caption: "Onde estão os 124.439.808 parâmetros do GPT-2 small",
          groups: [{
            title: "Parâmetros", most: 124439808,
            bars: [
              { label: "Blocos", value: 85054464, text: "85.054.464" },
              { label: "Embeddings dos tokens", value: 38597376, text: "38.597.376" },
              { label: "Posições", value: 786432, text: "786.432" },
              { label: "Última normalização", value: 1536, text: "1.536" },
              { label: "Saída", value: 0, text: "0" },
            ],
          }],
        },
        { kind: "text", text: "São os 124 milhões que o Transformer Explainer informa. Repare no que não está na tabela: os pesos da atenção, como o 67% de “praça”. Eles são o resultado de uma conta, não parâmetros." },
        { kind: "text", text: "Um modelo maior pode ter o mesmo desenho, com outros tamanhos. No GPT-3, o 3Blue1Brown conta 175 bilhões: cerca de um terço na atenção e dois terços nas redes pequenas. A tabela de embeddings, que no GPT-2 small é quase um terço do total, ali tem 617.558.016 números, menos de 1%." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): com 4 bytes por número, são 124.439.808 × 4, cerca de 498 MB; com 2 bytes, metade. É, aproximadamente, a memória só para carregar os parâmetros. Para ver o desenho em código, abra o model.py do nanoGPT, nas fontes desta lição." },
      ],
      standing: {
        known: "O número de parâmetros sai só dos tamanhos escolhidos, e a soma das peças fecha com os 124 milhões.",
        simplified: "Nem todo GPT reaproveita a tabela na saída: na conta do GPT-3, a saída tem outra tabela, do mesmo tamanho. E você pode encontrar 117 milhões para o GPT-2 small: foi o número publicado, mas a soma dá 124.",
        debated: "O que a quantidade diz sobre a qualidade. Mais parâmetros não garantem um modelo melhor: os dados e o treino também contam, e esse é o assunto da etapa [O treino em escala](stage:training).",
      },
      sources: [EXPLAINER, NANOGPT, DRAWN_GPT2, GPT, ATTENTION, SMALL_NETWORK],
    },
  ],
  items: [
    {
      ...GPT, id: "3b1b-gpt", type: "article", language: "en", level: "beginner", minutes: 25, access: "free", essential: true,
      why: "O mapa antes dos detalhes: segue um texto por dentro de um GPT, dos tokens às probabilidades do próximo, com os tamanhos reais do GPT-3. Comece por aqui.",
    },
    {
      ...ATTENTION, id: "3b1b-attention", type: "article", language: "en", level: "intermediate", minutes: 25, access: "free", essential: true,
      why: "A atenção passo a passo: como os adjetivos de uma frase mudam o substantivo, e o que são consulta, chave e valor. Depois dele, volte ao Transformer Explainer, da etapa [O mapa](stage:map), e abra os blocos que lá podiam esperar.",
    },
    {
      title: "Como os Transformers trabalham?", author: "Hugging Face", url: "https://huggingface.co/learn/llm-course/pt/chapter1/4", checkedOn: "2026-12-23",
      id: "hugging-face-transformers", type: "class", language: "pt", level: "beginner", minutes: 20, access: "free", essential: false,
      why: "Em português, um capítulo de um curso gratuito: uma história curta de 2017 ao GPT-3, as camadas de atenção e a diferença entre pré-treinar e ajustar um modelo. Se você não acompanha inglês, comece por ele.",
    },
    {
      title: "How Transformer LLMs Work", author: "Jay Alammar e Maarten Grootendorst", url: "https://www.deeplearning.ai/courses/how-transformer-llms-work", checkedOn: "2026-12-23",
      id: "deeplearning-transformers", type: "class", language: "en", level: "beginner", minutes: 104, access: "partly_free", essential: false,
      why: "Um curso com 13 aulas em vídeo, dos tokens e embeddings à atenção e aos blocos do Transformer; a parte do KV cache adianta a etapa [Como ele responde](stage:answering). Pede uma conta: a matrícula é grátis por tempo limitado, e a tarefa com nota é paga.",
    },
    {
      title: "Processamento de Linguagem Natural, capítulo 1: Modelos de linguagem", author: "Aline Paes, Daniela Vianna e Jessica Rodrigues", url: "https://brasileiraspln.ufscar.br/livro-pln-4ed-vol2/modelos/cap-modelos-linguagem/cap-modelos-linguagem.html", checkedOn: "2026-12-23",
      id: "brasileiras-language-models", type: "article", language: "pt", level: "intermediate", minutes: 60, access: "free", essential: false,
      why: "Em português: dos modelos de probabilidade até a atenção, o BERT e o GPT. É longo: deixe para depois do capítulo da Hugging Face.",
    },
    {
      ...PAPER, id: "attention-is-all-you-need", type: "paper", language: "en", level: "advanced", minutes: 45, access: "free", essential: false,
      why: "O artigo de 2017 que propôs o Transformer, uma rede que troca a recorrência e a convolução pela atenção. O teste foi em tradução, não em chat: o resumo já mostra isso.",
    },
  ],
  exercise: {
    id: "attention-on-paper",
    title: "Faça a atenção no papel, com máscara",
    minutes: 25,
    task: [
      { kind: "text", text: "Agora a frase é “Fila no banco”, com três tokens, e o banco é outro. Os números são inventados, e o valor continua a ser (lugar; dinheiro). Serve papel com calculadora, planilha ou um programa curto." },
      {
        kind: "table",
        head: ["Token", "Consulta", "Chave", "Valor"],
        rows: [["fila", "(0; 1)", "(1; 0)", "(0; 10)"], ["no", "(1; 0)", "(1; −1)", "(0; 0)"], ["banco", "(1; 1)", "(0; 1)", "(5; 5)"]],
      },
      {
        kind: "list",
        items: [
          "Para “banco”, calcule as três notas: o produto escalar da consulta dele com cada chave.",
          "Transforme as notas em pesos com o [softmax](glossary:softmax). Use 2,72 para a nota 1 e 1 para a nota 0, e divida cada um pela soma dos três.",
          "Some os valores com esses pesos. O resultado pende para lugar ou para dinheiro?",
          "Faça o mesmo para “no”, com a [máscara](glossary:causal-mask): antes do softmax, risque a nota do token que ele não pode ver.",
          "Escreva, sem fazer conta, os pesos de “fila”.",
        ],
      },
      { kind: "text", text: "Se quiser ver a mesma conta em um modelo de verdade, volte ao Transformer Explainer, da etapa [O mapa](stage:map): ele roda o GPT-2 small no navegador e mostra a atenção com máscara." },
    ],
    doneWhen: "para “banco”, as notas são 1, 0 e 1, os pesos são cerca de 42%, 16% e 42%, e a soma fica perto de (2,1; 6,3), do lado do dinheiro; para “no”, os pesos são 50%, 50% e 0%, e a soma é (0; 5); para “fila”, são 100%, 0% e 0%; e você explicou em uma frase por que “fila” não precisa de conta.",
  },
  questions: [
    {
      id: "key-or-value",
      question: "Qual é a diferença entre a chave e o valor de um token?",
      answer: "A [chave](glossary:key) decide quanto ele será ouvido: é ela que se compara com a consulta. O [valor](glossary:value) é o que ele entrega depois disso. Uma ajuda a decidir para onde olhar; o outro é o que se traz de lá. Veja [Atenção](lesson:attention-by-hand).",
    },
    {
      id: "masked-weights",
      question: "Um texto tem quatro tokens, e as notas que o terceiro dá a eles são 2, 2, 2 e 2. Quais são os pesos em um GPT?",
      answer: "Um terço, um terço, um terço e zero. O quarto está no futuro, e a [máscara](glossary:causal-mask) o esconde. As três notas que sobram são iguais, então dividem tudo por igual. Sem máscara, seriam 25% para cada um.",
    },
    {
      id: "count-a-block",
      question: "Um modelo tem vetores de 8 números, e a rede pequena vai de 8 para 32 e volta. Sem contar os vieses e a normalização, quantos pesos há na atenção e na rede pequena de um bloco? E se as cabeças passarem de 2 para 4?",
      answer: "Na atenção, 4 matrizes de 8 × 8: 256. Na rede pequena, 8 × 32 + 32 × 8 = 512. Com 4 cabeças, nada muda: cada uma trabalha com 2 números em vez de 4. Veja [Dentro de um GPT](lesson:inside-a-gpt).",
    },
    {
      id: "longer-text",
      question: "Você enviou um texto dez vezes maior, que ainda cabe no modelo. O que cresceu: os parâmetros ou as contas?",
      answer: "As contas. Os parâmetros são os mesmos para qualquer texto. Já as comparações da atenção crescem com o quadrado do tamanho: dez vezes mais tokens dão cerca de cem vezes mais comparações. Veja [Por que ler uma palavra de cada vez não bastou](lesson:word-by-word).",
    },
    {
      id: "attention-as-reason",
      question: "Alguém mostra que o modelo deu 80% de atenção a uma palavra e conclui: “foi por causa dela que ele respondeu isso”. O que você diz?",
      answer: "Que é uma pista, não uma prova. Aquele peso é de uma cabeça, em um bloco, e ainda há as outras cabeças, as redes pequenas e as somas. Um estudo achou pesos bem diferentes com previsões equivalentes, e ainda se discute se o peso serve de explicação.",
    },
  ],
  complete: true,
};
