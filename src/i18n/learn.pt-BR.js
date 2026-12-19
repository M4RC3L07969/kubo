/** Textos da página Aprender, em português. Mesmas chaves de `learn.en-US.js`. */
export default {
  title: 'Aprender',
  lessons: 'Lições',
  cubeLabel: 'Cubo 3D: arraste para girar',
  previous: 'Anterior',
  next: 'Próxima',
  goToTimer: 'Abrir o timer',
  sections: {
    holding: 'Segurando o cubo',
    notation: 'Notação',
    scrambling: 'Como embaralhar',
    beginner: 'Método iniciante',
    timer: 'Como usar o timer',
    f2l: 'F2L',
    oll2: 'OLL em 2 etapas',
    pll2: 'PLL em 2 etapas',
    oll: 'OLL completa',
    pll: 'PLL completa',
    vhls: 'VHLS',
    coll: 'COLL',
  },
  breadcrumb: 'Onde você está',
  startTrack: 'Começar: {{track}}',
  home: {
    intro: 'Escolha por onde começar. Se você ainda não resolve o cubo, vá pelos primeiros passos; se já resolve, o CFOP é o caminho para ficar mais rápido.',
    start: 'Começar',
    casesKnown: 'Você sabe {{known}} de {{total}} casos.',
  },
  tracks: {
    basics: {
      title: 'Primeiros passos',
      description: 'Como segurar o cubo, ler os movimentos, embaralhar, resolver pelo método iniciante e usar o timer.',
    },
    cfop: {
      title: 'CFOP',
      description: 'O método dos speedcubers: os pares do F2L e os algoritmos da última camada, do mais simples ao completo.',
      blocks: {
        start: 'Começando',
        full: 'Última camada completa',
        extras: 'Extras',
      },
    },
  },
  algs: {
    caseCount_one: '{{count}} caso',
    caseCount_other: '{{count}} casos',
    adjust: 'Gire o U (U, U\' ou U2) até a sua face ficar igual ao desenho.',
    level: 'Quanto você sabe este caso',
    levels: {
      none: 'Não sei',
      learning: 'Aprendendo',
      known: 'Sei',
    },
    filter: 'Mostrar casos',
    filters: {
      all: 'Todos',
      none: 'Não sei',
      learning: 'Aprendendo',
      known: 'Sei',
    },
    filterEmpty: 'Nenhum caso marcado assim ainda. Abra um caso para marcar.',
    summary: '{{known}} de {{total}} que você sabe · {{learning}} aprendendo',
    mine: 'o seu',
    useThis: 'Usar este algoritmo',
    custom: 'Seu algoritmo',
    customLabel: 'Usa outro? Cole aqui',
    customSave: 'Salvar',
    customInvalid: 'Use só letras de movimento (R, U, F, M, x…), números e apóstrofo.',
    customWrong: 'Esse algoritmo não resolve este caso. Confira se copiou certo.',
    customRemove: 'Tirar o seu algoritmo',
    main: 'Principal',
    alternative: 'Alternativa',
    finalTurn: 'No final, gire {{turn}}.',
    play: 'Ver',
    copy: 'Copiar',
    copied: 'Copiado',
    f2l: {
      intro:
        'A F2L (primeiras duas camadas) junta um canto branco com o meio que vai ao lado dele e coloca os dois de uma vez no <b>slot</b>, o espaço entre dois centros na segunda camada. Faça a cruz branca embaixo antes. Os desenhos mostram o slot da <b>frente à direita</b>: o canto e o meio do par estão coloridos, e o que é da última camada fica cinza. Para outro slot, gire o cubo inteiro até ele ficar na frente à direita.',
      groups: {
        free: 'Peças livres',
        disconnected: 'Par separado',
        connected: 'Par junto',
        cornerInSlot: 'Canto no slot',
        edgeInSlot: 'Meio no slot',
        bothInSlot: 'Canto e meio no slot',
      },
    },
    oll2: {
      intro:
        'A OLL em 2 etapas deixa a face de cima amarela com só <b>10 algoritmos</b>: primeiro a cruz amarela (3 casos), depois os cantos (7 casos). É o caminho mais curto entre o método iniciante e a OLL completa.',
      groups: {
        edges: 'Cruz amarela',
        corners: 'Cantos amarelos',
      },
      tips: {
        edges:
          'Olhe só os meios com amarelo em cima (no desenho, os cantos ficam cinza). Na <b>linha</b>, deixe-a deitada, da esquerda para a direita; no <b>L</b>, com o amarelo atrás e à esquerda. No <b>ponto</b>, o algoritmo faz as duas coisas seguidas.',
        corners:
          'Com a cruz pronta, conte os cantos com amarelo em cima: <b>um</b> é Sune ou Anti-Sune; <b>nenhum</b> é H ou Pi; <b>dois</b> é U, T ou L. Para separar os parecidos, olhe o amarelo nas laterais, como no desenho.',
      },
      cases: {
        line: 'Linha',
        l: 'L',
        dot: 'Ponto',
      },
    },
    pll2: {
      intro:
        'A PLL em 2 etapas põe a última camada no lugar com <b>6 algoritmos</b>: primeiro os cantos (2 casos), depois os meios (4 casos). As setas mostram para onde cada peça vai.',
      groups: {
        corners: 'Cantos',
        edges: 'Meios',
      },
      tips: {
        corners:
          'Procure <b>faróis</b>: dois cantos de um mesmo lado com a mesma cor. Se achar, deixe os faróis <b>à esquerda</b> e faça a T. Se não houver faróis em nenhum lado, a troca é na diagonal: faça a Y de qualquer lado. Se os quatro lados tiverem faróis, os cantos já estão certos.',
        edges:
          'Gire o U até os cantos baterem com os centros. Se três meios trocam em ciclo, é a <b>Ua</b> ou a <b>Ub</b>: segure o lado pronto como no desenho. Se os quatro estão trocados, é a <b>H</b> (troca os opostos) ou a <b>Z</b> (troca os vizinhos).',
      },
      cases: {
        headlights: 'Faróis (T)',
        diagonal: 'Diagonal (Y)',
      },
    },
    oll: {
      intro:
        'A OLL completa deixa a face de cima amarela com <b>um algoritmo só</b>, em vez de dois. São 57 casos, agrupados pelo formato do amarelo. Não precisa aprender todos de uma vez: comece pelos 7 da cruz pronta (os mesmos da OLL em 2 etapas) e vá somando.',
      groups: {
        cross: 'Cruz pronta',
        dot: 'Ponto (nenhum meio)',
        line: 'Linha',
        t: 'T',
        p: 'P',
        c: 'C',
        square: 'Quadrado',
        smallLightning: 'Raio pequeno',
        bigLightning: 'Raio grande',
        fish: 'Peixe',
        knight: 'Cavalo',
        w: 'W',
        l: 'L',
        awkward: 'Estranhos',
        cornersOriented: 'Cantos prontos',
      },
    },
    vhls: {
      intro:
        'A VHLS encaixa o <b>último par</b> da F2L e, no mesmo algoritmo, vira os meios de cima: você sai com a <b>cruz amarela pronta</b> e pode fazer o COLL. Ela vale quando o par já está montado ou a um movimento disso, como nos desenhos (slot da frente à direita). São 32 casos: o par em uma de 4 posições, vezes 8 formatos do amarelo nos meios. Os cantos de cima não importam. Se o par estiver quase encaixado, às vezes compensa encaixar direto e fazer OLL.',
      groups: {
        connected: 'Par junto',
        separated: 'Par separado',
      },
      tips: {
        connected:
          'O canto e o meio do par já estão grudados em cima. Olhe onde está o par e quais meios de cima têm amarelo para cima.',
        separated:
          'O par está separado, mas a um movimento de se juntar. Olhe onde estão o canto e o meio e quais meios de cima têm amarelo para cima.',
      },
    },
    coll: {
      intro:
        'O COLL entra no lugar da OLL quando a <b>cruz amarela já está pronta</b>: ele vira e coloca no lugar os quatro cantos de uma vez. Depois só sobra uma PLL de meios (Ua, Ub, H ou Z), ou nada. São 40 casos, agrupados pelo formato do amarelo nos cantos, igual aos 7 casos da OLL em 2 etapas. Os desenhos mostram as cores dos cantos; a posição dos meios não importa.',
      groups: {
        sune: 'Sune',
        antisune: 'Anti-Sune',
        h: 'H',
        pi: 'Pi',
        u: 'U',
        t: 'T',
        l: 'L',
      },
    },
    pll: {
      intro:
        'A PLL completa põe toda a última camada no lugar com <b>um algoritmo só</b>. São 21 casos. As setas mostram para onde cada peça vai; as de duas pontas são trocas.',
      groups: {
        edges: 'Só meios',
        corners: 'Só cantos',
        adjacent: 'Troca de vizinhos',
        g: 'G',
        diagonal: 'Troca na diagonal',
      },
    },
  },

  holding: {
    intro:
      'O cubo tem 6 cores, e cada uma tem um par no lado oposto. No esquema usado em competições: <b>branco</b> fica oposto ao <b>amarelo</b>, <b>verde</b> ao <b>azul</b> e <b>vermelho</b> ao <b>laranja</b>.',
    centersTitle: 'O centro manda',
    centers:
      'As peças do meio de cada face (os centros) nunca mudam de lugar entre si. Por isso a cor do centro é a cor daquela face: a "face verde" é a que tem o centro verde, mesmo com o cubo todo embaralhado.',
    piecesTitle: 'As peças',
    pieces: {
      centers: '<b>Centros</b> (6): uma cor só. Ficam parados.',
      edges: '<b>Meios</b> (12): duas cores. Ficam entre dois centros.',
      corners: '<b>Cantos</b> (8): três cores. Ficam nas pontas.',
    },
    orientationTitle: 'A posição padrão',
    orientation:
      'Para embaralhar, todo mundo segura do mesmo jeito: <b>branco em cima e verde de frente para você</b>. Assim, o vermelho fica à direita, o laranja à esquerda, o azul atrás e o amarelo embaixo.',
    playerCaption: 'O cubo resolvido na posição padrão. Arraste para girar e ver os outros lados.',
    solvingTitle: 'E na hora de resolver?',
    solving:
      'Depois de embaralhar, você pode virar o cubo como quiser. A maioria começa pela cruz branca, então vira o cubo de cabeça para baixo (branco embaixo) logo no começo. Durante a inspeção, girar o cubo inteiro é permitido; girar uma face, não.',
  },

  notation: {
    intro:
      'Cada letra é um giro de uma face, sempre olhando de frente para ela. Sozinha, a letra quer dizer <b>um quarto de volta no sentido horário</b>. Clique em qualquer movimento para ver o giro no cubo.',
    facesTitle: 'As seis faces',
    faces: {
      R: 'R: direita (right)',
      L: 'L: esquerda (left)',
      U: 'U: cima (up)',
      D: 'D: baixo (down)',
      F: 'F: frente (front)',
      B: 'B: trás (back)',
    },
    modifiersTitle: 'Apóstrofo e o 2',
    prime: "<b>' (apóstrofo)</b>: sentido anti-horário. R' é o contrário de R.",
    double: '<b>2</b>: meia volta. R2 é o mesmo que R R, e tanto faz o sentido.',
    wideTitle: 'Duas camadas de uma vez',
    wide: '<b>Rw</b> (ou <b>r</b>) gira a face da direita junto com a camada do meio. Nos cubos maiores, 3Rw gira três camadas.',
    slicesTitle: 'Camadas do meio',
    slices:
      '<b>M</b> é a camada entre L e R, girando como L. <b>E</b> fica entre U e D, girando como D. <b>S</b> fica entre F e B, girando como F.',
    rotationsTitle: 'Girar o cubo inteiro',
    rotations:
      '<b>x</b> gira o cubo todo como R, <b>y</b> como U e <b>z</b> como F. Nenhuma peça muda de lugar em relação às outras: só a sua visão do cubo muda.',
    exampleTitle: 'Juntando tudo',
    example:
      "Um algoritmo é só uma sequência de movimentos. O mais famoso é <b>R U R' U'</b> (o \"sexy move\"). Clique para ver:",
    replay: 'Ver de novo',
  },

  scrambling: {
    intro:
      'Embaralhar do jeito certo faz seus tempos valerem: todo mundo que usa o mesmo embaralhamento começa com o cubo igual.',
    stepsTitle: 'Passo a passo',
    steps: {
      hold: 'Segure o cubo resolvido com o <b>branco em cima e o verde de frente</b>.',
      read: 'Leia o embaralhamento da esquerda para a direita e faça um movimento de cada vez.',
      keep: '<b>Não gire o cubo inteiro</b> no meio do caminho: a mão muda, mas o branco continua em cima e o verde na frente.',
      check: 'No fim, compare com o desenho do embaralhamento que aparece no timer.',
    },
    tryTitle: 'Teste aqui',
    try: 'Use os botões para fazer este embaralhamento junto com o cubo da tela, um movimento por vez.',
    start: 'Do começo',
    previousMove: 'Movimento anterior',
    nextMove: 'Próximo movimento',
    progress: 'Movimento {{current}} de {{total}}',
    ready: 'Pronto! Seu cubo deve estar igual a este desenho:',
    mistakesTitle: 'Erros comuns',
    mistakes: {
      prime: "Fazer R' no sentido errado. Lembre: olhe de frente para a face; sem apóstrofo é horário.",
      double: 'Esquecer o 2 e fazer só um quarto de volta.',
      rotate: 'Virar o cubo para ver melhor e continuar com outra cor na frente.',
      back: 'Errar o B e o D: olhe "de frente" para a face de trás e para a de baixo, como se o cubo estivesse virado para você.',
    },
  },

  timer: {
    intro: 'Tudo o que você precisa saber para usar o kubo como num campeonato.',
    startTitle: 'Começar e parar',
    start:
      'Segure a <b>barra de espaço</b> até o número ficar verde (0,3 s; dá para aumentar em <b>Opções → Segurar para começar</b>) e solte para começar. Qualquer tecla para o tempo. No celular, toque e segure a tela e solte para começar; um toque em qualquer lugar para.',
    colorsTitle: 'As cores',
    colors: {
      red: '<b>Vermelho</b>: você está segurando, mas ainda não pode soltar.',
      yellow: '<b>Amarelo</b>: segurando durante a inspeção.',
      green: '<b>Verde</b>: pode soltar para começar.',
    },
    inspectionTitle: 'Inspeção',
    inspection:
      'Com a inspeção ligada, apertar e soltar a barra começa 15 segundos para você olhar o cubo antes de resolver. Há avisos aos 8 s e aos 12 s, como o juiz faz em competição. Para desistir no meio da inspeção, use o botão <b>Cancelar inspeção</b> ou <b>Esc</b>.',
    inspectionRows: {
      under15: 'Começou antes de 15 s',
      from15: 'De 15 s até antes de 17 s',
      over17: '17 s ou mais',
      none: 'sem penalidade',
      plusTwo: '+2 no tempo',
      dnf: 'DNF (não conta)',
    },
    inspectionHeader: 'Quando você começa',
    resultHeader: 'Resultado',
    penaltiesTitle: 'Penalidades',
    penalties:
      'Embaixo do último tempo há os botões <b>OK</b>, <b>+2</b> e <b>DNF</b>. Use +2 se o cubo terminou a um movimento de resolvido e DNF se ficou mais longe. <b>Esc</b> durante a resolução já registra DNF.',
    averagesTitle: 'Médias',
    averages:
      'A <b>ao5</b> (média de 5) descarta o melhor e o pior tempo e faz a média dos 3 que sobram. É assim que os campeonatos classificam. Exemplo:',
    averagesExample: '12.10, 13.50, (11.80), (15.20), 12.90 → (12.10 + 13.50 + 12.90) ÷ 3 = <b>12.83</b>',
    averagesMore:
      'A ao12, a ao100 e as maiores descartam 5% de cada lado. A <b>mo3</b> é uma média simples dos 3 últimos. Clique em qualquer média no timer para ver os tempos que entraram nela.',
    sessionsTitle: 'Sessões e recordes',
    sessions:
      'Cada sessão guarda os próprios tempos e recordes. Use uma por modalidade ou por objetivo (por exemplo, "3x3 treino" e "3x3 com inspeção"). Tudo que foi recorde quando aconteceu fica em vermelho na lista, e o botão Gráfico mostra a sua evolução.',
  },
  beginner: {
    intro:
      'O método em camadas resolve o cubo em 7 passos e usa poucos algoritmos. É o caminho mais comum para a primeira resolução, e a base do CFOP, que os mais rápidos usam.',
    hold:
      'Depois de embaralhar, <b>vire o cubo de cabeça para baixo</b>: branco embaixo, amarelo em cima, e o verde continua na frente. Todos os exemplos abaixo estão nessa posição. Se precisar relembrar a notação (R, U, F…), veja a lição de notação.',
    play: 'Ver',
    caseLabel: 'Exemplo',
    done: 'Pronto! Se faltar só girar a camada de cima, gire o U até tudo encaixar.',
    steps: {
      cross: {
        title: 'Cruz branca',
        text: 'Monte uma cruz branca embaixo, com a outra cor de cada meio batendo com o centro do lado. Esse passo não tem algoritmo fixo: é na intuição. Dica: primeiro junte os 4 meios brancos em volta do centro amarelo (a "margarida") e depois desça um por vez.',
        cases: {
          top: 'Meio branco em cima, com o <b>branco para cima</b>: gire o U até a outra cor do meio ficar em cima do centro dela e faça <b>F2</b>.',
          side: 'Meio branco em cima, com o <b>branco virado para a frente</b>: gire o U até o meio ficar na frente do centro da outra cor dele e faça <b>U\' R\' F R</b>.',
        },
      },
      corners: {
        title: 'Cantos brancos',
        text: 'Coloque um canto branco <b>em cima do lugar dele</b>, na frente à direita (entre os centros das cores dele). Repita <b>R U R\' U\'</b> até ele descer certinho: 1, 3 ou 5 vezes, conforme o lado para onde o branco está virado. Se um canto estiver embaixo no lugar errado, faça R U R\' U\' uma vez com ele na frente à direita para trazê-lo para cima.',
        cases: {
          once: 'Resolve com 1 vez.',
          three: 'Resolve com 3 vezes.',
          five: 'Resolve com 5 vezes.',
        },
      },
      middle: {
        title: 'Segunda camada',
        text: 'Procure um meio em cima <b>sem amarelo</b>. Gire o U até ele ficar <b>atrás</b>, com a cor de cima dele igual ao <b>centro da frente</b>. A outra cor do meio (a que está virada para trás) diz para que lado ele vai. Se um meio estiver na segunda camada no lugar errado, use qualquer um dos algoritmos para tirá-lo de lá.',
        cases: {
          right: 'A cor de trás é a do <b>centro da direita</b>: <b>F\' R U R\' U\' R\' F R</b>.',
          left: 'A cor de trás é a do <b>centro da esquerda</b>: <b>F L\' U\' L U L F\' L\'</b>.',
        },
      },
      yellowCross: {
        title: 'Cruz amarela',
        text: 'Olhe só os meios de cima com amarelo para cima (ignore os cantos). O algoritmo é <b>F R U R\' U\' F\'</b>.',
        cases: {
          line: '<b>Linha</b> deitada (esquerda para direita): faça o algoritmo uma vez.',
          l: '<b>L</b>: segure o L apontando para trás e para a esquerda e faça o algoritmo duas vezes.',
          dot: '<b>Ponto</b> (só o centro): faça o algoritmo, gire o U até o L ficar atrás à esquerda e faça mais duas vezes.',
        },
      },
      yellowFace: {
        title: 'Face amarela',
        text: 'Vire o cubo <b>de cabeça para baixo</b> (amarelo embaixo, branco em cima, o verde continua na frente). Segure com um canto sem amarelo embaixo <b>na frente à direita, na camada de baixo</b> e repita <b>R U R\' U\'</b> até o amarelo dele ficar embaixo (2 ou 4 vezes). As camadas de cima vão se bagunçar: <b>é normal</b>. Depois gire <b>só o D</b> (a camada amarela, embaixo) para trazer o próximo canto sem amarelo para a frente à direita e repita. Não gire o cubo inteiro: no último canto, tudo volta ao lugar. No fim, desvire o cubo (amarelo em cima) para os próximos passos.',
        cases: {
          twoCorners: 'Dois cantos sem amarelo embaixo: 2 vezes no primeiro, D, e 4 vezes no segundo.',
        },
      },
      yellowCorners: {
        title: 'Cantos amarelos no lugar',
        text: 'Um canto está certo quando as cores dele batem com os três centros em volta (todos já têm o amarelo em cima). Gire o U procurando a posição com <b>exatamente um canto certo</b>. Gire o cubo inteiro até esse canto ficar <b>na frente à esquerda</b> e faça <b>R\' F R\' B2 R F\' R\' B2 R2</b> (uma ou duas vezes). Se nenhuma posição do U tiver só um canto certo, faça o algoritmo uma vez e procure de novo.',
        cases: {
          cycle: 'O canto da frente à esquerda já está certo; os outros três trocam de lugar.',
        },
      },
      yellowEdges: {
        title: 'Meios amarelos no lugar',
        text: 'Com os cantos prontos, <b>não gire mais o U</b>. Um meio está certo quando a cor do lado dele bate com o centro do lado. Gire o cubo inteiro até um meio certo ficar <b>atrás</b> e faça <b>R U\' R U R U R U\' R\' U\' R2</b> (uma ou duas vezes). Se nenhum meio estiver certo, faça o algoritmo uma vez de qualquer lado e procure de novo.',
        cases: {
          cycle: 'O meio de trás já está certo; os outros três trocam de lugar.',
        },
      },
    },
  },
}
