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
}
