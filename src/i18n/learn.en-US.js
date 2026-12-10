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
      'Hold the <b>space bar</b> until the number turns green (0.3 s) and release to start. Any key stops the time. On a phone, touch and hold the screen and release to start; one tap anywhere stops.',
    colorsTitle: 'The colors',
    colors: {
      red: '<b>Red</b>: you are holding, but you cannot release yet.',
      yellow: '<b>Yellow</b>: holding during inspection.',
      green: '<b>Green</b>: release to start.',
    },
    inspectionTitle: 'Inspection',
    inspection:
      'With inspection on, the first press of the space bar starts 15 seconds for you to look at the cube before solving. There are alerts at 8 s and 12 s, like a judge gives at a competition.',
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
