import type { OutsideLink, Stage } from "../types";

const PROMPTING: OutsideLink = { title: "Melhores práticas de prompting", author: "Anthropic", url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices", checkedOn: "2026-12-23" };
const CHOOSING: OutsideLink = { title: "Choosing the right model", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/models/choosing-a-model", checkedOn: "2026-12-23" };
const CONTEXT_BUDGET: OutsideLink = { title: "Effective context engineering for AI agents", author: "Prithvi Rajasekaran, Ethan Dixon, Carly Ryan e Jeremy Hadfield (Anthropic)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", checkedOn: "2026-12-23" };
const COST: OutsideLink = { title: "Optimizing for cost and intelligence", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence", checkedOn: "2026-12-23" };
const LONG_CONTEXTS: OutsideLink = { title: "Lost in the Middle: How Language Models Use Long Contexts", author: "Nelson F. Liu, Kevin Lin, John Hewitt e outros", url: "https://arxiv.org/abs/2307.03172", checkedOn: "2026-12-23" };
const HALLUCINATE: OutsideLink = { title: "Why language models hallucinate", author: "OpenAI", url: "https://openai.com/index/why-language-models-hallucinate/", checkedOn: "2026-12-23" };
const AGENT_EVALS: OutsideLink = { title: "Demystifying evals for AI agents", author: "Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares e Jiri De Jonghe (Anthropic)", url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", checkedOn: "2026-12-23" };
const PRICING: OutsideLink = { title: "Pricing", author: "Anthropic", url: "https://platform.claude.com/docs/en/about-claude/pricing", checkedOn: "2026-12-23" };

/** A row of a test: 1 for a case that passed, 0 for one that failed. */
const marks = (label: string, hits: readonly number[]) => ({ label, cells: hits.map((value) => ({ value, text: String(value) })) });

export const everyday: Stage = {
  id: "everyday",
  number: 10,
  title: "Usar bem no dia a dia",
  question: "Como pedir, que contexto dar, qual modelo escolher, e como medir qualidade, custo e tempo?",
  why: "O mesmo modelo pode ajudar muito ou pouco conforme o que você pede e o que dá para ele ler: usar bem é pedir com clareza, dar o contexto certo, escolher o modelo e conferir se a qualidade, o custo e o tempo valem a pena. Antes, é preciso saber o que é um [token](glossary:token), da etapa [O texto vira números](stage:text-to-numbers), e o que é a janela de contexto, da etapa [Como ele responde](stage:answering). Se você já trabalha com backend, trate o modelo como um serviço externo, com custo por uso, tempo de resposta e uma qualidade que precisa ser medida: se já usa um chat de IA todo dia, pule o vídeo e comece pelo artigo sobre contexto.",
  lessons: [
    {
      id: "four-parts-of-a-request",
      title: "Um bom pedido: objetivo, contexto, formato e exemplo",
      minutes: 5,
      body: [
        { kind: "text", text: "Você abre um chat e escreve: “Responda à cliente que quer trocar a bicicleta”. Vem um texto educado, longo e inútil: o prazo está errado, e o tom não é o da loja. O modelo não teve má vontade. Ele preencheu com palpites tudo o que você não disse." },
        { kind: "text", text: "O texto que você manda a um modelo se chama [prompt](glossary:prompt). O guia da Anthropic, no conteúdo essencial, dá uma boa imagem: trate o modelo como um funcionário novo e brilhante, que não conhece o seu contexto. Ele precisa de quatro coisas:" },
        {
          kind: "table",
          head: ["Parte", "A pergunta que ela responde", "No nosso caso (inventado)"],
          rows: [
            ["Objetivo", "O que deve ficar pronto, e para quem?", "Uma resposta a uma cliente que quer trocar a bicicleta"],
            ["Contexto", "O que ele não tem como saber?", "A troca vai até 45 dias, só sem uso. Ela comprou há 10 dias e não usou"],
            ["Formato", "Como é o resultado?", "Até 60 palavras, com o próximo passo no fim"],
            ["Exemplo", "Como é um resultado bom?", "Uma resposta antiga de que a loja gostou"],
          ],
        },
        { kind: "text", text: "Cada parte tira do modelo um palpite. No desenho, acompanhe o que ele ainda precisa adivinhar:" },
        {
          kind: "diagram",
          caption: "O mesmo pedido, uma parte de cada vez: veja sumir o que o modelo tem de adivinhar",
          steps: [
            { title: "Só o objetivo", text: "“Responda à cliente que quer trocar a bicicleta.” Ele adivinha o prazo, o tamanho e o tom." },
            { title: "+ contexto", text: "“A troca vai até 45 dias, só sem uso. Ela comprou há 10 dias e não usou.” Adivinha o tamanho e o tom." },
            { title: "+ formato", text: "“Até 60 palavras, com o próximo passo no fim.” Adivinha o tom." },
            { title: "+ exemplo", text: "Uma resposta antiga, colada no pedido. Agora ele tem um tom para seguir." },
          ],
        },
        { kind: "text", text: "Nem todo pedido precisa das quatro. “Traduza esta frase para o inglês” já diz quase tudo. Quanto mais o resultado depende de algo que só você sabe, mais partes ele pede." },
        { kind: "text", text: "O mesmo guia traz um teste que não custa nada: mostre o pedido a um colega que conhece pouco o assunto. Se ele ficar confuso, o modelo também ficará. Só que o colega pergunta, e o modelo muitas vezes responde assim mesmo." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é a descrição de uma tarefa. O objetivo é o título, o contexto são as regras de negócio, o formato é o contrato da resposta, e o exemplo é um caso de teste. Um pedido vago volta como volta uma tarefa vaga." },
      ],
      standing: {
        known: "O modelo só conta com o que aprendeu no treino e com o que está no pedido. O guia da Anthropic recomenda dizer o formato e os limites e dar o contexto que falta.",
        simplified: "As quatro partes são um jeito de lembrar, e não uma fórmula. A ordem pode mudar, e um pedido com as quatro ainda pode ser confuso.",
        debated: "Quanto vale caprichar em cada palavra. Um truque de escrita pode servir para um modelo e não para o seguinte. Dizer o que você quer e o que ele não sabe é a parte mais segura do conselho.",
      },
      sources: [PROMPTING],
    },
    {
      id: "show-and-say-why",
      title: "Mostrar e dizer o porquê: exemplos variados e regras com motivo",
      minutes: 5,
      body: [
        { kind: "text", text: "“Escreva de um jeito simpático, mas não demais.” Quanto é demais? Há coisas difíceis de explicar e fáceis de mostrar. Pôr alguns exemplos prontos no pedido, para o modelo seguir, tem um nome em inglês: [few-shot](glossary:few-shot)." },
        { kind: "text", text: "O guia da Anthropic aconselha de três a cinco exemplos, com três cuidados: que sejam parecidos com o caso real, variados e bem separados das instruções. É fácil esquecer o segundo. Suponha que você queira separar as mensagens da loja em três tipos, troca, garantia e outro, e dê três exemplos:" },
        {
          kind: "grid",
          caption: "Três exemplos em cada pedido: na primeira linha, dois tipos nunca aparecem (inventado)",
          corner: "Exemplos", most: 3, columns: ["troca", "garantia", "outro"],
          rows: [marks("Repetidos", [3, 0, 0]), marks("Variados", [1, 1, 1])],
        },
        { kind: "text", text: "As duas linhas somam três exemplos. A primeira só mostra um tipo, e o modelo pode concluir que quase tudo é troca. A segunda mostra os três. Ele também pode copiar o que você não queria: se todos os exemplos começam com “Olá!”, não estranhe quando todas as respostas começarem assim." },
        { kind: "text", text: "Com as regras, o que ajuda é o motivo. Compare duas formas da mesma regra, em um caso que o guia usa:" },
        {
          kind: "table",
          head: ["Como está escrito", "O que o modelo fica sabendo"],
          rows: [
            ["“Nunca use reticências.”", "Que um sinal é proibido"],
            ["“O texto será lido em voz alta por um programa que não sabe pronunciar reticências. Por isso, não as use.”", "Que o texto vai virar som"],
          ],
        },
        { kind: "text", text: "Com o motivo, ele pode acertar um caso que você não previu. Se o texto vai virar som, uma tabela ou um endereço comprido também atrapalham, e ninguém precisou proibi-los." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): exemplos são casos de teste que o modelo lê antes de trabalhar, então cubra as bordas, e não três vezes o caminho feliz. O motivo da regra é aquele comentário que diz o porquê, e não o quê. E, se o formato tem de ser exato, valide a saída no código." },
      ],
      standing: {
        known: "Dar exemplos relevantes e variados e explicar por que uma regra existe são recomendações do guia da Anthropic.",
        simplified: "A linha com 3, 0 e 0 é um extremo. E cada exemplo a mais ocupa espaço e custa em cada pedido, como mostra a lição [Custo e tempo](lesson:cost-and-time).",
        debated: "Quantos exemplos dar. De três a cinco é o conselho de uma empresa para os modelos dela; para uma tarefa simples, talvez não seja preciso nenhum.",
      },
      sources: [PROMPTING],
    },
    {
      id: "context-in-and-out",
      title: "Que contexto dar, e o que deixar de fora",
      minutes: 5,
      body: [
        { kind: "text", text: "Se a falta de contexto faz o modelo adivinhar, a saída parece ser colar tudo: o manual inteiro, os últimos cem e-mails, a planilha completa. Só que o trecho que importa pode se perder no meio." },
        { kind: "text", text: "Na lição [A janela de contexto](lesson:context-window), você viu um estudo de 2023: os modelos testados iam melhor quando a informação estava no começo ou no fim do texto, e pior quando estava no meio. O desenho mostra a forma desse resultado, com números inventados: 75% de acertos com o trecho no começo, 50% no meio e 70% no fim. Procure o fundo da curva:" },
        {
          kind: "plot",
          caption: "O mesmo trecho em lugares diferentes do texto: no meio, ele é menos aproveitado (inventado)",
          description: "Uma curva em forma de U. Com o trecho no lugar 1, o começo, os acertos são 75 por cento. No lugar 5, são 60. No lugar 10, o meio, são 50. No lugar 15, são 58. No lugar 20, o fim, são 70.",
          x: "lugar do trecho no texto", y: "% de acertos", sameScale: false, arrows: [], points: [],
          lines: [{ label: "20 documentos", points: [[20, 70], [15, 58], [10, 50], [5, 60], [1, 75]] }],
        },
        { kind: "text", text: "Um texto da Anthropic descreve outro efeito: quanto mais cheia a janela, pior o modelo lembra o que está nela. Então procure o menor texto que ainda resolve. Uma pergunta ajuda a decidir sobre cada pedaço: se eu tirar isto, a resposta piora?" },
        {
          kind: "table",
          head: ["Dê", "Deixe de fora"],
          rows: [
            ["A regra que vale hoje", "As versões antigas da regra"],
            ["O trecho do manual sobre trocas", "O resto do manual"],
            ["O que você já tentou e não deu certo", "A conversa sobre outro assunto"],
            ["A mensagem de erro completa", "O registro do dia inteiro"],
            ["Um nome inventado, se o nome não importa", "Senhas, chaves e dados pessoais que não precisam ir"],
          ],
        },
        { kind: "text", text: "Cuidado com duas versões da mesma regra. Com “30 dias” em um lugar e “45 dias” em outro, você obriga o modelo a escolher, e ele talvez não avise que escolheu." },
        { kind: "text", text: "Se o texto precisa mesmo ser longo, separe os documentos, dê um título a cada um e escreva a pergunta no fim, depois deles. Quando o assunto mudar, abra uma conversa nova: a antiga é enviada de novo a cada mensagem." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): é escolher as colunas em vez de fazer um SELECT *. O que sobra custa, demora e atrapalha quem lê. E o texto que vai para um serviço de fora segue as mesmas regras de privacidade de qualquer outro envio." },
      ],
      standing: {
        known: "No estudo de 2023, o lugar da informação mudou o acerto, até em modelos feitos para textos longos.",
        simplified: "A curva tem a forma do resultado, e não os números dele. E a tabela traz regras práticas, e não o resultado de um teste.",
        debated: "Quanto isso vale para os modelos de hoje. A Anthropic diz que a perda com a janela cheia é mais suave em uns do que em outros. Para o seu texto, só um teste responde.",
      },
      sources: [LONG_CONTEXTS, CONTEXT_BUDGET],
    },
    {
      id: "check-the-answer",
      title: "Conferir a resposta: comece pelo que faria estrago",
      minutes: 5,
      body: [
        { kind: "text", text: "A resposta chegou, bem escrita e segura. O tom não prova nada: na lição [Por que ele inventa](lesson:why-it-makes-things-up), você viu um modelo que quase nunca deixava de responder e errou 75% das perguntas de um teste. É preciso conferir. Mas conferir tudo pode demorar mais do que fazer sozinho." },
        { kind: "text", text: "Uma saída é separar a resposta em afirmações e dar a cada uma duas notas, de 0 a 10: a chance de estar errada e o estrago, se estiver. Imagine cinco partes de um e-mail da loja, com notas inventadas. Olhe o canto de cima, à direita:" },
        {
          kind: "plot",
          caption: "Confira primeiro o canto de cima, à direita: chance alta e estrago alto (inventado)",
          description: "Cinco pontos em dois eixos, a chance de estar errado e o estrago, de 0 a 10. O tom está em 3 de chance e 1 de estrago. O prazo está em 3 e 8. A soma está em 6 e 7. A lei citada está em 9 e 9. A curiosidade está em 9 e 2.",
          x: "chance de estar errado", y: "estrago", sameScale: false, arrows: [], lines: [],
          points: [{ label: "tom", at: [3, 1], expected: null }, { label: "prazo", at: [3, 8], expected: null }, { label: "soma", at: [6, 7], expected: null }, { label: "lei citada", at: [9, 9], expected: null }, { label: "curiosidade", at: [9, 2], expected: null }],
        },
        { kind: "text", text: "A lei citada vem primeiro: um detalhe raro é um bom lugar para uma invenção, e errar ali é grave. A soma vem depois. O prazo tem pouca chance de erro, porque você o colocou no pedido, mas uma olhada custa cinco segundos. A curiosidade pode estar errada, e basta apagá-la." },
        { kind: "text", text: "O jeito de conferir depende do que é:" },
        {
          kind: "table",
          head: ["O que ele deu", "Como conferir"],
          rows: [
            ["Um fato, uma data, uma citação", "Abra a fonte e ache a frase. Não basta o endereço existir: a página precisa dizer aquilo"],
            ["Uma conta", "Refaça, ou use uma ferramenta que calcula"],
            ["Um código", "Rode, também com um caso que deveria falhar"],
            ["Um resumo", "Procure três afirmações no original. Depois, veja o que ficou de fora"],
            ["Uma opinião ou um plano", "Peça o melhor argumento contra, e decida você"],
          ],
        },
        { kind: "text", text: "E perguntar “tem certeza?”? É pouco. O que volta é outra resposta do mesmo modelo, e não uma prova. Ele pode insistir no erro, ou trocar uma resposta certa só para concordar com você, a [bajulação](glossary:sycophancy)." },
        { kind: "text", text: "Dá para facilitar a conferência já no pedido: “copie a frase do documento em que você se baseou” e “se não souber, diga que não sabe”. Ele ainda pode errar, mas agora você sabe onde olhar." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): trate a saída como entrada de usuário. Valide o formato, confira os valores contra o banco e não execute nada sem olhar. A revisão segue o risco: um texto interno pede menos do que uma migração." },
      ],
      standing: {
        known: "Uma resposta falsa pode vir no mesmo tom de uma certa. Os números daquele teste, o SimpleQA, foram publicados pela OpenAI, sobre os próprios modelos.",
        simplified: "As duas notas são um palpite seu, e você também pode errar nelas. Elas servem para dar uma ordem à conferência, e não para calcular um risco.",
        debated: "Se outro modelo pode conferir no seu lugar. Ele ajuda a achar problemas, mas também erra. A próxima lição volta a isso.",
      },
      sources: [HALLUCINATE],
    },
    {
      id: "a-few-cases-of-your-own",
      title: "Medir com poucos casos seus: o pedido novo é mesmo melhor?",
      minutes: 6,
      body: [
        { kind: "text", text: "Você mudou uma frase do pedido, testou uma vez, e a resposta ficou ótima. Melhorou? Ou foi sorte, com aquela mensagem e naquele [sorteio](glossary:sampling)? Para saber, faça como um professor: a mesma prova para os dois, corrigida com o mesmo gabarito." },
        { kind: "text", text: "Isso se chama [avaliação](glossary:evaluation), ou eval. Junte casos reais, sobretudo os que já deram errado, e escreva antes o que é uma resposta certa. Aqui são oito mensagens da loja e dois pedidos, tudo inventado. No desenho, 1 é acerto e 0 é erro. Compare as linhas, coluna por coluna:" },
        {
          kind: "grid",
          caption: "A mesma prova para os dois: B acerta mais, mas erra o caso 6, que A acertava (inventado)",
          corner: "Pedido", most: 1, columns: ["1", "2", "3", "4", "5", "6", "7", "8"],
          rows: [marks("A", [1, 1, 0, 1, 0, 1, 0, 1]), marks("B", [1, 1, 1, 1, 1, 0, 1, 1])],
        },
        { kind: "text", text: "A acertou 5 de 8, ou 62,5%. B acertou 7 de 8, ou 87,5%. Só que B consertou os casos 3, 5 e 7 e estragou o 6. O total sozinho esconderia isso. Vá ler o caso 6: talvez B tenha uma frase que o confunde." },
        { kind: "text", text: "Oito casos bastam? Para ver uma diferença grande, é um começo. Para uma pequena, não: cada caso vale 100 ÷ 8 = 12,5 pontos, e o acaso pode mudar um deles. Um texto da Anthropic sobre avaliar agentes sugere começar com 20 a 50 tarefas simples, tiradas de falhas reais." },
        { kind: "text", text: "Repita também o mesmo caso. Um pedido que acerta 75% das vezes parece bom. Mas acertar três vezes seguidas é outra história: 0,75 × 0,75 × 0,75 = 0,42, ou 42%. Se cada erro chega a um cliente, é esse segundo número que importa." },
        { kind: "text", text: "Quem corrige a prova? Há três jeitos, e dá para misturar:" },
        {
          kind: "table",
          head: ["Quem corrige", "Vantagem", "Cuidado"],
          rows: [
            ["Um programa", "Rápido e barato. Bom para um tipo, um número, um formato", "Pode reprovar uma resposta certa escrita de outro jeito"],
            ["Outro modelo", "Flexível. Aceita textos livres, com critérios escritos", "Compare com a nota de pessoas antes de confiar"],
            ["Uma pessoa", "A melhor qualidade", "Lenta e cara"],
          ],
        },
        { kind: "text", text: "E guarde alguns casos que você não olha enquanto mexe no pedido. É a ideia do [conjunto de teste](glossary:test-set): quem ajusta até passar em tudo talvez só tenha decorado a prova." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): são testes de regressão, com uma diferença: a mesma entrada pode passar hoje e falhar amanhã. Guarde a taxa, e não só o verde. Rode de novo quando mudar o pedido, o modelo ou a versão dele." },
      ],
      standing: {
        known: "Comparar com os mesmos casos e o mesmo critério mostra se uma mudança ajudou e o que ela estragou. A conta dos 75% está no texto da Anthropic.",
        simplified: "A conta supõe que uma tentativa não influencia a outra. E tratamos cada caso como certo ou errado; muitas respostas ficam no meio.",
        debated: "Quanto confiar em um modelo como juiz. O texto diz que é preciso calibrá-lo com pessoas. A etapa [Confiança](stage:trust) volta a isso.",
      },
      sources: [AGENT_EVALS],
    },
    {
      id: "cost-and-time",
      title: "Custo e tempo: a conta feita",
      minutes: 6,
      body: [
        { kind: "text", text: "Quanto custa um pedido? Em um chat com assinatura, você paga por mês e tem um limite de uso. Pela API, o caminho dos programas, paga por [token](glossary:token), e há dois preços: o do que o modelo lê, a entrada, e o do que ele escreve, a saída." },
        { kind: "text", text: "A conta é uma regra de três. Em 23 de dezembro de 2026, a tabela da Anthropic dava, para o modelo Sonnet 5.6, US$ 2 por milhão de tokens de entrada e US$ 10 por milhão de saída. Imagine um pedido com 3.000 tokens de entrada e 500 de saída:" },
        {
          kind: "table",
          head: ["Parte", "Conta", "Preço"],
          rows: [
            ["Entrada", "3.000 × 2 ÷ 1.000.000", "US$ 0,006"],
            ["Saída", "500 × 10 ÷ 1.000.000", "US$ 0,005"],
            ["Um pedido", "0,006 + 0,005", "US$ 0,011"],
            ["Mil pedidos", "0,011 × 1.000", "US$ 11"],
          ],
        },
        { kind: "text", text: "A saída tem seis vezes menos tokens e custa quase o mesmo, porque cada token dela é cinco vezes mais caro. Veja isso nas duas primeiras barras. Depois, compare os mesmos mil pedidos em três modelos:" },
        {
          kind: "bars",
          caption: "Mil pedidos de 3.000 tokens lidos e 500 escritos, com os preços de 23 de dezembro de 2026",
          groups: [
            { title: "No Sonnet 5.6, em US$", most: 22, bars: [{ label: "3 milhões de tokens lidos", value: 6, text: "US$ 6" }, { label: "500 mil tokens escritos", value: 5, text: "US$ 5" }] },
            { title: "O total em cada modelo, em US$", most: 22, bars: [{ label: "Haiku 5.5", value: 0.55, text: "US$ 0,55" }, { label: "Sonnet 5.6", value: 11, text: "US$ 11" }, { label: "Opus 5.6", value: 22, text: "US$ 22" }] },
          ],
        },
        { kind: "text", text: "Refaça os outros dois. No Haiku 5.5, a US$ 0,10 e US$ 0,50 por milhão: 3 × 0,10 + 0,5 × 0,50 = 0,55. No Opus 5.6, a US$ 4 e US$ 20: 3 × 4 + 0,5 × 20 = 22. São 40 vezes o preço do Haiku. O barato só compensa se fizer o trabalho, o assunto da [próxima lição](lesson:which-model)." },
        { kind: "text", text: "Antes de trocar de modelo, há três cortes a tentar. Mande menos texto. Se o começo do pedido é sempre igual, use o [cache de prompt](glossary:prompt-cache): reler o que ficou guardado custa de 0,025 a 0,1 do preço da entrada. E, se dá para esperar, mande os pedidos em lote: na mesma tabela, isso custa a metade." },
        { kind: "text", text: "O tempo tem outra conta. Com as velocidades inventadas da lição [O KV cache](lesson:kv-cache), 5.000 tokens lidos por segundo e 0,02 segundo por token escrito, o nosso pedido leva 3.000 ÷ 5.000 = 0,6 segundo até o primeiro token e 499 × 0,02 = 9,98 segundos para os outros. São 10,58 segundos, quase todos de escrita. Para ir mais rápido, peça uma resposta mais curta." },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): registre os tokens de entrada e de saída de cada chamada e ponha um teto de gasto. Em uma conversa, a entrada cresce a cada volta, porque tudo é reenviado: não estime o custo pela primeira mensagem." },
      ],
      standing: {
        known: "Na API, a entrada e a saída têm preços separados. Nos três modelos da tabela, a saída custa cinco vezes a entrada.",
        simplified: "O preço do Haiku é o de pedidos de até 100 mil tokens. Ficaram de fora os impostos, o câmbio e as tentativas que deram errado. E, se o modelo pensa antes de responder, o raciocínio também é texto escrito: a saída fica maior do que a resposta que você lê.",
        debated: "Quanto isso vai custar daqui a um ano. Os preços mudam: guarde o jeito de fazer a conta, e não os números, e olhe a tabela no dia.",
      },
      sources: [PRICING],
    },
    {
      id: "which-model",
      title: "Qual modelo para qual trabalho: o preço da tarefa pronta",
      minutes: 6,
      body: [
        { kind: "text", text: "Uma empresa costuma oferecer modelos pequenos e baratos e outros grandes e caros. Qual usar? Você já tem as duas medidas de que precisa: quantos casos ele acerta e quanto custa cada tentativa. Falta juntá-las." },
        { kind: "text", text: "Uma tentativa que falhou também foi paga. Então divida tudo o que gastou pelo que ficou pronto: é o [custo por tarefa pronta](glossary:cost-per-task). Veja três modelos inventados, com dez tentativas cada um:" },
        {
          kind: "table",
          head: ["Modelo", "Preço por tentativa", "Dez tentativas", "Acertos", "Por tarefa pronta"],
          rows: [
            ["Pequeno", "R$ 0,10", "R$ 1", "2", "1 ÷ 2 = R$ 0,50"],
            ["Médio", "R$ 0,20", "R$ 2", "8", "2 ÷ 8 = R$ 0,25"],
            ["Grande", "R$ 0,60", "R$ 6", "10", "6 ÷ 10 = R$ 0,60"],
          ],
        },
        { kind: "text", text: "No desenho, compare a ordem das barras nos dois grupos. A menor não é a mesma:" },
        {
          kind: "bars",
          caption: "O pequeno é o mais barato por tentativa, e o médio, por tarefa pronta (inventado)",
          groups: [
            { title: "Por tentativa, em centavos", most: 60, bars: [{ label: "Pequeno", value: 10, text: "10" }, { label: "Médio", value: 20, text: "20" }, { label: "Grande", value: 60, text: "60" }] },
            { title: "Por tarefa pronta, em centavos", most: 60, bars: [{ label: "Pequeno", value: 50, text: "50" }, { label: "Médio", value: 25, text: "25" }, { label: "Grande", value: 60, text: "60" }] },
          ],
        },
        { kind: "text", text: "Falta uma parte que pode ser a mais cara: o seu tempo. Se conferir cada tentativa custa R$ 1, some R$ 10 às dez. O pequeno vai a (1 + 10) ÷ 2 = R$ 5,50 por tarefa. O médio, a (2 + 10) ÷ 8 = R$ 1,50. O grande, a (6 + 10) ÷ 10 = R$ 1,60. O médio e o grande quase empatam, e o pequeno ficou longe." },
        { kind: "text", text: "Agora números de verdade, de quem vende os modelos. Em uma parte do teste de programação SWE-bench Pro, a Anthropic publicou 87,6% de tarefas resolvidas pelo Sonnet 5.5, com esforço alto, a US$ 0,11 por tarefa resolvida, e 92,8% pelo Opus 5.5, com esforço médio, a US$ 0,22. O esforço é um ajuste de quanto o modelo trabalha antes de responder. São 5,2 pontos a mais pelo dobro do preço. Vale? Depende de quanto custa, para você, uma tarefa que não ficou pronta." },
        { kind: "text", text: "A mesma empresa descreve dois caminhos: começar por um modelo rápido e barato e subir só quando ele não der conta, ou começar por um forte e depois cortar o custo. Esta divisão é nossa, um palpite para você testar:" },
        {
          kind: "table",
          head: ["Trabalho", "Comece por", "Por quê"],
          rows: [
            ["Separar milhares de mensagens em tipos", "Um pequeno", "É fácil de conferir, e o volume pesa no preço"],
            ["Escrever, resumir, tirar dúvidas", "Um médio", "Você lê tudo de qualquer jeito"],
            ["Um plano difícil, um erro que ninguém acha", "Um grande", "Uma tentativa perdida custa mais do que os tokens"],
          ],
        },
        { kind: "text", text: "Para quem já trabalha com backend (pode pular): deixe o nome do modelo em uma configuração, com a sua [avaliação](lesson:a-few-cases-of-your-own) pronta para rodar. Trocar de modelo passa a ser uma linha e um teste. Dá também para mandar cada tipo de pedido a um modelo diferente." },
      ],
      standing: {
        known: "Tentativas que falham também são cobradas. Por isso, o preço por token, sozinho, não diz qual modelo sai mais barato.",
        simplified: "Supomos que dá para ver logo que uma tentativa falhou. Um erro que ninguém notou pode custar muito mais, e não está na conta.",
        debated: "Quanto valem os testes publicados. Aqueles números são da empresa que vende os modelos, e ela mesma diz que são internos e só uma indicação. O teste que decide é o seu, com as suas tarefas.",
      },
      sources: [COST, CHOOSING],
    },
  ],
  items: [
    {
      title: "How I use LLMs", author: "Andrej Karpathy", url: "https://www.youtube.com/watch?v=EWvNQjAaOHw", checkedOn: "2026-12-23",
      id: "karpathy-daily-use", type: "video", language: "en", level: "beginner", minutes: 131, access: "free", essential: true,
      why: "O mesmo vídeo da etapa [Como ele responde](stage:answering), agora inteiro, com pouco mais de duas horas, para ver em partes: um passeio pelo uso no dia a dia, para um público geral, da escolha do modelo aos arquivos, à voz e às imagens. É de fevereiro de 2025: os menus e os preços podem ter mudado. Comece por aqui.",
    },
    {
      ...PROMPTING,
      id: "claude-prompting", type: "article", language: "pt", level: "beginner", minutes: 30, access: "free", essential: true,
      why: "Em português, sobre como pedir: ser claro, dar exemplos e separar as partes do pedido. É uma referência longa, feita para os modelos de uma empresa: leia primeiro as técnicas gerais e deixe as notas de cada modelo para quando precisar. Se você não acompanha inglês, comece por ele.",
    },
    {
      ...CHOOSING,
      id: "claude-choosing-model", type: "article", language: "en", level: "beginner", minutes: 5, access: "free", essential: true,
      why: "Dois jeitos de escolher: começar por um modelo rápido e barato e subir só quando ele não der conta, ou começar por um forte e depois cortar o custo. Só cita os modelos da própria empresa, mas a ideia vale para outros. O passo mais importante, diz a página, é testar com casos seus; como montar esse teste está na etapa [Confiança](stage:trust).",
    },
    {
      ...CONTEXT_BUDGET,
      id: "context-engineering", type: "article", language: "en", level: "intermediate", minutes: 15, access: "free", essential: true,
      why: "Que contexto dar, e por que mais nem sempre é melhor: quanto mais cheia a janela, pior o modelo lembra o que está nela, então procure o menor texto que ainda resolve. A parte sobre tarefas longas prepara a etapa [Agentes e código](stage:agents).",
    },
    {
      ...COST,
      id: "claude-cost", type: "article", language: "en", level: "advanced", minutes: 30, access: "free", essential: false,
      why: "Para quem usa um modelo pela API: compare o custo por tarefa pronta, não por token. Com números inventados, se cada tentativa custa R$ 1 e só uma em quatro dá certo, a tarefa pronta sai por R$ 4; um modelo de R$ 2 que acerta sempre sai mais barato. As medições são da própria empresa, que as trata só como uma indicação.",
    },
  ],
  exercise: {
    id: "two-requests-one-test",
    title: "Dois pedidos, a mesma prova",
    minutes: 40,
    task: [
      { kind: "text", text: "Você vai medir se um pedido completo ganha de um vago. Serve qualquer chat de IA, também um gratuito. São seis mensagens de clientes da loja de bicicletas, inventadas, com o gabarito ao lado:" },
      {
        kind: "table",
        head: ["Nº", "Mensagem", "Tipo certo"],
        rows: [
          ["1", "Comprei ontem e ficou grande. Posso trocar?", "troca"],
          ["2", "O freio quebrou sozinho depois de três meses.", "garantia"],
          ["3", "Vocês abrem no domingo?", "outro"],
          ["4", "O pedal veio com defeito, e quero trocar por um igual.", "garantia"],
          ["5", "Quero devolver: não gostei da cor.", "troca"],
          ["6", "Nem usei a bicicleta ainda, está linda!", "outro"],
        ],
      },
      { kind: "text", text: "A regra da loja, que o modelo não conhece: defeito é sempre garantia, mesmo que o cliente fale em trocar. Troca é quando o produto está bom, e o cliente quer outro ou quer devolver. O resto é outro." },
      {
        kind: "list",
        items: [
          "Pedido A: escreva só “Classifique cada mensagem em troca, garantia ou outro” e cole as seis, com o número e sem o gabarito. Não conte a regra da loja. Guarde a resposta.",
          "Pedido B: escreva o seu, com [objetivo, contexto, formato e exemplo](lesson:four-parts-of-a-request). O contexto é a regra da loja. O formato é uma linha por mensagem, com o número e uma só palavra: troca, garantia ou outro. Os exemplos são seus, um de cada tipo, e nenhum pode ser uma das seis.",
          "Mande o B em uma conversa nova, para o modelo não ver a resposta do A.",
          "Corrija os dois com o mesmo critério: 1 se o tipo é o do gabarito, 0 se não é, sem descontar pelo jeito de escrever. Faça uma grade, com um pedido por linha.",
          "Mande o B mais duas vezes, cada uma em uma conversa nova. Alguma mensagem mudou de tipo?",
          "Faça a conta: se o B tem 400 tokens de entrada e 50 de saída, a US$ 2 e US$ 10 por milhão, quanto custam mil pedidos?",
        ],
      },
    ],
    doneWhen: "você tem uma grade com os acertos de A e de B, sabe dizer em que mensagem cada um errou, viu se o B dá o mesmo resultado nas três vezes, e achou 0,0008 + 0,0005 = US$ 0,0013 por pedido, ou US$ 1,30 por mil. Se o B não ganhou do A, o exercício também está feito: você mediu, em vez de supor.",
  },
  questions: [
    {
      id: "polite-and-wrong",
      question: "Você pediu “escreva um aviso sobre a manutenção” e recebeu uma página inteira, formal e sem a data. Que partes faltaram no pedido?",
      answer: "O contexto, porque a data só você sabe, e o formato, porque ninguém disse que o aviso tem duas linhas. Um exemplo de aviso antigo ajudaria com o tom. Veja [Um bom pedido](lesson:four-parts-of-a-request).",
    },
    {
      id: "sure-is-no-proof",
      question: "O modelo citou uma lei. Você perguntou “tem certeza?”, e ele disse que sim. O que falta?",
      answer: "Abrir a lei e achar nela o que ele afirmou. O “sim” é mais um texto do mesmo modelo, e não uma prova. Veja [Conferir a resposta](lesson:check-the-answer).",
    },
    {
      id: "one-more-hit",
      question: "Em dez casos, o pedido antigo acertou 7, e o novo, 8. Você já pode dizer que o novo é melhor?",
      answer: "Ainda não. A diferença é de um caso só, e o sorteio pode mudar um caso. Junte mais casos, repita cada um e veja se o novo errou algo que o antigo acertava. Veja [Medir com poucos casos seus](lesson:a-few-cases-of-your-own).",
    },
    {
      id: "read-more-or-write-more",
      question: "A entrada custa US$ 2 por milhão de tokens, e a saída, US$ 10. O que encarece mais um pedido: 1.000 tokens lidos a mais ou 300 escritos a mais?",
      answer: "Os 300 escritos: 300 × 10 ÷ 1.000.000 = US$ 0,003, contra 1.000 × 2 ÷ 1.000.000 = US$ 0,002. Eles também costumam pesar mais na espera. Veja [Custo e tempo](lesson:cost-and-time).",
    },
    {
      id: "when-checking-is-dear",
      question: "Volte aos modelos inventados da lição: o médio custa R$ 0,20 e acerta 8 de 10; o grande custa R$ 0,60 e acerta 10 de 10. Se conferir cada tentativa passa a custar R$ 2, qual sai mais barato por tarefa pronta?",
      answer: "O grande. O médio dá (2 + 20) ÷ 8 = R$ 2,75, e o grande, (6 + 20) ÷ 10 = R$ 2,60. Quanto mais caro o seu tempo, mais vale acertar de primeira. Veja [Qual modelo para qual trabalho](lesson:which-model).",
    },
  ],
  complete: true,
};
