/** Learn page texts in English. Keys mirror `learn.pt-BR.js`. */
export default {
  title: 'Learn',
  lessons: 'Lessons',
  cubeLabel: '3D cube: drag to rotate',
  previous: 'Previous',
  next: 'Next',
  goToTimer: 'Open the timer',
  sections: {
    holding: 'Holding the cube',
    notation: 'Notation',
    scrambling: 'How to scramble',
    beginner: 'Beginner method',
    timer: 'Using the timer',
    f2l: 'F2L',
    oll2: '2-look OLL',
    pll2: '2-look PLL',
    oll: 'Full OLL',
    pll: 'Full PLL',
    vhls: 'VHLS',
    coll: 'COLL',
  },
  breadcrumb: 'Where you are',
  startTrack: 'Start: {{track}}',
  home: {
    intro: "Pick where to start. If you can't solve the cube yet, go with the first steps; if you already can, CFOP is the way to get faster.",
    start: 'Start',
    casesKnown: 'You know {{known}} of {{total}} cases.',
  },
  tracks: {
    basics: {
      title: 'First steps',
      description: 'How to hold the cube, read the moves, scramble, solve with the beginner method and use the timer.',
    },
    cfop: {
      title: 'CFOP',
      description: 'The method speedcubers use: the F2L pairs and the last layer algorithms, from the simplest to the full sets.',
      blocks: {
        start: 'Getting started',
        full: 'Full last layer',
        extras: 'Extras',
      },
    },
  },
  algs: {
    caseCount_one: '{{count}} case',
    caseCount_other: '{{count}} cases',
    adjust: 'Turn U (U, U\' or U2) until your face matches the drawing.',
    level: 'How well you know this case',
    levels: {
      none: 'Don\'t know',
      learning: 'Learning',
      known: 'Know',
    },
    filter: 'Show cases',
    filters: {
      all: 'All',
      none: 'Don\'t know',
      learning: 'Learning',
      known: 'Know',
    },
    filterEmpty: 'No cases marked like this yet. Open a case to mark it.',
    summary: '{{known}} of {{total}} known · {{learning}} learning',
    mine: 'yours',
    useThis: 'Use this algorithm',
    custom: 'Your algorithm',
    customLabel: 'Use another one? Paste it here',
    customSave: 'Save',
    customInvalid: 'Use only move letters (R, U, F, M, x…), numbers and apostrophes.',
    customWrong: 'This algorithm does not solve this case. Check that you copied it right.',
    customRemove: 'Remove your algorithm',
    main: 'Main',
    alternative: 'Alternative',
    finalTurn: 'At the end, turn {{turn}}.',
    play: 'Play',
    copy: 'Copy',
    copied: 'Copied',
    f2l: {
      intro:
        'F2L (first two layers) pairs a white corner with the edge that goes next to it and inserts both at once into a <b>slot</b>, the space between two centers in the second layer. Solve the white cross on the bottom first. The drawings show the <b>front right</b> slot: the pair\'s corner and edge are colored, and last-layer pieces are gray. For another slot, rotate the whole cube until it is at the front right.',
      groups: {
        free: 'Free pairs',
        disconnected: 'Disconnected pairs',
        connected: 'Connected pairs',
        cornerInSlot: 'Corner in slot',
        edgeInSlot: 'Edge in slot',
        bothInSlot: 'Corner and edge in slot',
      },
    },
    oll2: {
      intro:
        '2-look OLL makes the top face yellow with just <b>10 algorithms</b>: first the yellow cross (3 cases), then the corners (7 cases). It is the shortest path from the beginner method to full OLL.',
      groups: {
        edges: 'Yellow cross',
        corners: 'Yellow corners',
      },
      tips: {
        edges:
          'Look only at the edges with yellow on top (the corners are gray in the drawing). Hold the <b>line</b> lying left to right; the <b>L</b> with yellow at the back and left. For the <b>dot</b>, the algorithm does both in a row.',
        corners:
          'With the cross done, count the corners with yellow on top: <b>one</b> is Sune or Anti-Sune; <b>none</b> is H or Pi; <b>two</b> is U, T or L. To tell similar ones apart, look at the yellow on the sides, as in the drawing.',
      },
      cases: {
        line: 'Line',
        l: 'L',
        dot: 'Dot',
      },
    },
    pll2: {
      intro:
        '2-look PLL places the last layer with <b>6 algorithms</b>: first the corners (2 cases), then the edges (4 cases). The arrows show where each piece goes.',
      groups: {
        corners: 'Corners',
        edges: 'Edges',
      },
      tips: {
        corners:
          'Look for <b>headlights</b>: two corners on one side with the same color. If you find them, put the headlights <b>on the left</b> and do the T. If no side has headlights, the swap is diagonal: do the Y from any side. If all four sides have headlights, the corners are already done.',
        edges:
          'Turn U until the corners match the centers. If three edges cycle, it is <b>Ua</b> or <b>Ub</b>: hold the solved side as in the drawing. If all four are swapped, it is <b>H</b> (swaps opposites) or <b>Z</b> (swaps neighbors).',
      },
      cases: {
        headlights: 'Headlights (T)',
        diagonal: 'Diagonal (Y)',
      },
    },
    oll: {
      intro:
        'Full OLL makes the top face yellow with <b>a single algorithm</b> instead of two. There are 57 cases, grouped by the shape of the yellow. No need to learn them all at once: start with the 7 cross cases (the same as 2-look OLL) and keep adding.',
      groups: {
        cross: 'Cross done',
        dot: 'Dot (no edges)',
        line: 'Line',
        t: 'T',
        p: 'P',
        c: 'C',
        square: 'Square',
        smallLightning: 'Small lightning',
        bigLightning: 'Big lightning',
        fish: 'Fish',
        knight: 'Knight move',
        w: 'W',
        l: 'L',
        awkward: 'Awkward',
        cornersOriented: 'Corners done',
      },
    },
    vhls: {
      intro:
        'VHLS inserts the <b>last F2L pair</b> and, in the same algorithm, orients the top edges: you finish with the <b>yellow cross done</b> and can do COLL. It applies when the pair is already built or one move away from it, as in the drawings (front right slot). There are 32 cases: the pair in one of 4 positions, times 8 yellow edge shapes. The top corners do not matter. If the pair is almost inserted, sometimes it is better to insert it directly and do OLL.',
      groups: {
        connected: 'Pair connected',
        separated: 'Pair separated',
      },
      tips: {
        connected: 'The pair corner and edge are already joined on top. Look at where the pair is and which top edges have yellow facing up.',
        separated: 'The pair is split, but one move away from joining. Look at where the corner and edge are and which top edges have yellow facing up.',
      },
    },
    coll: {
      intro:
        'COLL replaces OLL when the <b>yellow cross is already done</b>: it twists and places all four corners at once. After it only an edge PLL is left (Ua, Ub, H or Z), or nothing. There are 40 cases, grouped by the yellow shape on the corners, the same as the 7 cases of 2-look OLL. The drawings show the corner colors; the edge positions do not matter.',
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
        'Full PLL places the whole last layer with <b>a single algorithm</b>. There are 21 cases. The arrows show where each piece goes; double-headed ones are swaps.',
      groups: {
        edges: 'Edges only',
        corners: 'Corners only',
        adjacent: 'Adjacent swap',
        g: 'G perms',
        diagonal: 'Diagonal swap',
      },
    },
  },

  holding: {
    intro:
      'The cube has 6 colors, and each one has a partner on the opposite side. In the scheme used at competitions: <b>white</b> is opposite <b>yellow</b>, <b>green</b> opposite <b>blue</b> and <b>red</b> opposite <b>orange</b>.',
    centersTitle: 'The center decides',
    centers:
      'The middle piece of each face (the center) never moves relative to the other centers. So the center color is the color of that face: the "green face" is the one with the green center, even when the cube is scrambled.',
    piecesTitle: 'The pieces',
    pieces: {
      centers: '<b>Centers</b> (6): one color. They stay put.',
      edges: '<b>Edges</b> (12): two colors. They sit between two centers.',
      corners: '<b>Corners</b> (8): three colors. They sit at the tips.',
    },
    orientationTitle: 'The standard position',
    orientation:
      'To scramble, everyone holds the cube the same way: <b>white on top and green facing you</b>. Then red is on the right, orange on the left, blue in the back and yellow on the bottom.',
    playerCaption: 'The solved cube in the standard position. Drag to rotate and see the other sides.',
    solvingTitle: 'And when solving?',
    solving:
      'After scrambling you can hold the cube however you like. Most people start with the white cross, so they flip the cube upside down (white on the bottom) right away. During inspection you may rotate the whole cube, but not turn a face.',
  },

  notation: {
    intro:
      'Each letter is a turn of one face, always as if you were looking straight at that face. On its own, the letter means <b>a quarter turn clockwise</b>. Click any move to see it on the cube.',
    facesTitle: 'The six faces',
    faces: {
      R: 'R: right',
      L: 'L: left',
      U: 'U: up',
      D: 'D: down',
      F: 'F: front',
      B: 'B: back',
    },
    modifiersTitle: 'Prime and 2',
    prime: "<b>' (prime)</b>: counterclockwise. R' is the opposite of R.",
    double: '<b>2</b>: a half turn. R2 is the same as R R, in either direction.',
    wideTitle: 'Two layers at once',
    wide: '<b>Rw</b> (or <b>r</b>) turns the right face together with the middle layer. On bigger cubes, 3Rw turns three layers.',
    slicesTitle: 'Middle layers',
    slices:
      '<b>M</b> is the layer between L and R, turning like L. <b>E</b> is between U and D, turning like D. <b>S</b> is between F and B, turning like F.',
    rotationsTitle: 'Rotating the whole cube',
    rotations:
      '<b>x</b> rotates the whole cube like R, <b>y</b> like U and <b>z</b> like F. No piece moves relative to the others: only your view of the cube changes.',
    exampleTitle: 'Putting it together',
    example: "An algorithm is just a sequence of moves. The most famous one is <b>R U R' U'</b> (the \"sexy move\"). Click to see it:",
    replay: 'Watch again',
  },

  scrambling: {
    intro: 'Scrambling the right way makes your times count: everyone using the same scramble starts from the same cube.',
    stepsTitle: 'Step by step',
    steps: {
      hold: 'Hold the solved cube with <b>white on top and green facing you</b>.',
      read: 'Read the scramble from left to right and do one move at a time.',
      keep: '<b>Do not rotate the whole cube</b> along the way: your grip changes, but white stays on top and green in front.',
      check: 'At the end, compare with the scramble drawing shown in the timer.',
    },
    tryTitle: 'Try it here',
    try: 'Use the buttons to do this scramble together with the cube on screen, one move at a time.',
    start: 'From the start',
    previousMove: 'Previous move',
    nextMove: 'Next move',
    progress: 'Move {{current}} of {{total}}',
    ready: 'Done! Your cube should look like this drawing:',
    mistakesTitle: 'Common mistakes',
    mistakes: {
      prime: "Doing R' the wrong way. Remember: look straight at the face; no prime means clockwise.",
      double: 'Forgetting the 2 and doing only a quarter turn.',
      rotate: 'Turning the cube to see better and carrying on with another color in front.',
      back: 'Getting B and D wrong: look "straight at" the back and bottom faces, as if the cube were turned toward you.',
    },
  },

  timer: {
    intro: 'Everything you need to use kubo just like at a competition.',
    startTitle: 'Start and stop',
    start:
      'Hold the <b>space bar</b> until the number turns green (0.3 s; you can make it longer in <b>Options → Hold to start</b>) and release to start. Any key stops the time. On a phone, touch and hold the screen and release to start; one tap anywhere stops.',
    colorsTitle: 'The colors',
    colors: {
      red: '<b>Red</b>: you are holding, but you cannot release yet.',
      yellow: '<b>Yellow</b>: holding during inspection.',
      green: '<b>Green</b>: release to start.',
    },
    inspectionTitle: 'Inspection',
    inspection:
      'With inspection on, pressing and releasing the space bar starts 15 seconds for you to look at the cube before solving. There are alerts at 8 s and 12 s, like a judge gives at a competition. To give up during inspection, use the <b>Cancel inspection</b> button or <b>Esc</b>.',
    inspectionRows: {
      under15: 'Started before 15 s',
      from15: 'From 15 s to just under 17 s',
      over17: '17 s or more',
      none: 'no penalty',
      plusTwo: '+2 on the time',
      dnf: 'DNF (does not count)',
    },
    inspectionHeader: 'When you start',
    resultHeader: 'Result',
    penaltiesTitle: 'Penalties',
    penalties:
      'Under the last time there are the <b>OK</b>, <b>+2</b> and <b>DNF</b> buttons. Use +2 if the cube ended one move away from solved, and DNF if it was further. <b>Esc</b> while solving records a DNF right away.',
    averagesTitle: 'Averages',
    averages:
      'The <b>ao5</b> (average of 5) drops the best and the worst time and averages the 3 left. That is how competitions rank people. Example:',
    averagesExample: '12.10, 13.50, (11.80), (15.20), 12.90 → (12.10 + 13.50 + 12.90) ÷ 3 = <b>12.83</b>',
    averagesMore:
      'ao12, ao100 and the bigger ones drop 5% on each side. <b>mo3</b> is a plain mean of the last 3. Click any average in the timer to see the times in it.',
    sessionsTitle: 'Sessions and records',
    sessions:
      'Each session keeps its own times and records. Use one per event or per goal (for example "3x3 practice" and "3x3 with inspection"). Everything that was a record when it happened is red in the list, and the Chart button shows your progress.',
  },
  beginner: {
    intro:
      'The layer-by-layer method solves the cube in 7 steps with only a few algorithms. It is the most common path to a first solve, and the base of CFOP, which the fastest solvers use.',
    hold:
      'After scrambling, <b>turn the cube upside down</b>: white on the bottom, yellow on top, and green still in front. All the examples below use this position. If you need a refresher on notation (R, U, F…), see the notation lesson.',
    play: 'Watch',
    caseLabel: 'Example',
    done: 'Done! If only the top layer needs turning, turn U until everything lines up.',
    steps: {
      cross: {
        title: 'White cross',
        text: 'Build a white cross on the bottom, with the other color of each edge matching the side center. This step has no fixed algorithm: it is intuitive. Tip: first gather the 4 white edges around the yellow center (the "daisy"), then bring them down one at a time.',
        cases: {
          top: 'White edge on top, with <b>white facing up</b>: turn U until the edge\'s other color is above its center, then do <b>F2</b>.',
          side: 'White edge on top, with <b>white facing the front</b>: turn U until the edge is in front of its other color\'s center, then do <b>U\' R\' F R</b>.',
        },
      },
      corners: {
        title: 'White corners',
        text: 'Put a white corner <b>above its spot</b>, at the front right (between the centers of its colors). Repeat <b>R U R\' U\'</b> until it drops in correctly: 1, 3 or 5 times, depending on where the white faces. If a corner is on the bottom in the wrong spot, do R U R\' U\' once with it at the front right to bring it up.',
        cases: {
          once: 'Solved with 1 repetition.',
          three: 'Solved with 3 repetitions.',
          five: 'Solved with 5 repetitions.',
        },
      },
      middle: {
        title: 'Second layer',
        text: 'Find a top edge <b>without yellow</b>. Turn U until it is <b>at the back</b>, with its top color matching the <b>front center</b>. The edge\'s other color (the one facing back) tells which way it goes. If an edge is in the second layer in the wrong spot, use either algorithm to take it out.',
        cases: {
          right: 'Its back color matches the <b>right center</b>: <b>F\' R U R\' U\' R\' F R</b>.',
          left: 'Its back color matches the <b>left center</b>: <b>F L\' U\' L U L F\' L\'</b>.',
        },
      },
      yellowCross: {
        title: 'Yellow cross',
        text: 'Look only at the top edges with yellow facing up (ignore the corners). The algorithm is <b>F R U R\' U\' F\'</b>.',
        cases: {
          line: '<b>Line</b> lying left to right: do the algorithm once.',
          l: '<b>L</b>: hold the L pointing back and left and do the algorithm twice.',
          dot: '<b>Dot</b> (only the center): do the algorithm, turn U until the L is at the back left, then do it twice more.',
        },
      },
      yellowFace: {
        title: 'Yellow face',
        text: 'Turn the cube <b>upside down</b> (yellow on the bottom, white on top, green still in front). Hold it with a corner without yellow down <b>at the front right of the bottom layer</b> and repeat <b>R U R\' U\'</b> until its yellow faces down (2 or 4 times). The top layers will get scrambled: <b>that is normal</b>. Then turn <b>only D</b> (the yellow layer, at the bottom) to bring the next corner without yellow down to the front right and repeat. Do not rotate the whole cube: after the last corner, everything comes back. At the end, turn the cube back over (yellow on top) for the next steps.',
        cases: {
          twoCorners: 'Two corners without yellow down: 2 times on the first, D, and 4 times on the second.',
        },
      },
      yellowCorners: {
        title: 'Yellow corners in place',
        text: 'A corner is correct when its colors match the three centers around it (they all have yellow on top already). Turn U looking for the position with <b>exactly one correct corner</b>. Rotate the whole cube until that corner is <b>at the front left</b> and do <b>R\' F R\' B2 R F\' R\' B2 R2</b> (once or twice). If no U position has just one correct corner, do the algorithm once and look again.',
        cases: {
          cycle: 'The front-left corner is already correct; the other three swap places.',
        },
      },
      yellowEdges: {
        title: 'Yellow edges in place',
        text: 'With the corners done, <b>do not turn U anymore</b>. An edge is correct when its side color matches the side center. Rotate the whole cube until a correct edge is <b>at the back</b> and do <b>R U\' R U R U R U\' R\' U\' R2</b> (once or twice). If no edge is correct, do the algorithm once from any side and look again.',
        cases: {
          cycle: 'The back edge is already correct; the other three swap places.',
        },
      },
    },
  },
}
