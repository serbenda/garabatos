// Each level is one page of the storybook. The world is 540 units tall.
// terrain: polylines drawn in pen. style 'ground' is filled down to the bottom, 'cloud' floats.
// enemies: kind 'tinterito' (stomp or trap), 'polilla' (flying moth), 'borron' (only a spell circle stops it).

const p = (x, y) => ({ x, y });

export const LEVELS = [
  {
    name: 'Página 1',
    title: 'El Bosque de Tinta',
    theme: 'forest',
    width: 3300,
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(200, 434), p(420, 444), p(600, 440)] },
      { style: 'ground', points: [p(720, 440), p(900, 428), p(1150, 440)] },
      { style: 'ground', points: [p(1500, 440), p(1800, 436), p(2100, 440), p(2104, 200), p(2700, 200)] },
      { style: 'ground', points: [p(2780, 440), p(3000, 432), p(3360, 440)] },
    ],
    thorns: [],
    drops: [p(420, 380), p(1320, 300), p(1820, 380), p(2420, 140), p(2950, 370)],
    enemies: [
      { kind: 'tinterito', x: 950, y: 380, minX: 760, maxX: 1110 },
      { kind: 'tinterito', x: 3020, y: 380, minX: 2820, maxX: 3120 },
    ],
    friends: [
      { who: 'alaia', x: 470, y: 442, gift: 'colors', line: '¡Lucas! Toma mis colores para tus arcoíris' },
    ],
    portal: p(3220, 440),
    hints: [
      { x: 90, y: 300, text: '← →  andar     ↑  saltar' },
      { x: 780, y: 300, text: 'Salta encima de los Tinteritos' },
      { x: 1180, y: 250, text: 'Dibuja un arcoíris para cruzar' },
      { x: 1700, y: 250, text: 'Dibuja un zigzag: ¡seta saltarina!' },
      { x: 2790, y: 300, text: 'Rodéalos con un círculo: ¡burbuja!' },
    ],
  },
  {
    name: 'Página 2',
    title: 'La Torre de las Nubes',
    theme: 'clouds',
    width: 3850,
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(250, 436), p(500, 440)] },
      { style: 'cloud', points: [p(620, 380), p(790, 380)] },
      { style: 'cloud', points: [p(900, 320), p(1070, 320)] },
      { style: 'cloud', points: [p(1420, 300), p(1720, 300)] },
      { style: 'cloud', points: [p(1820, 420), p(2220, 420)] },
      { style: 'cloud', points: [p(2320, 180), p(2620, 180)] },
      { style: 'cloud', points: [p(2760, 260), p(3010, 260)] },
      { style: 'ground', points: [p(3160, 400), p(3500, 396), p(3910, 400)] },
    ],
    thorns: [],
    drops: [p(705, 330), p(1250, 240), p(2020, 370), p(2470, 130), p(3300, 350)],
    enemies: [
      { kind: 'polilla', x: 1560, y: 220, range: 110 },
      { kind: 'tinterito', x: 2000, y: 380, minX: 1840, maxX: 2190 },
      { kind: 'polilla', x: 2880, y: 170, range: 90 },
      { kind: 'tinterito', x: 3400, y: 340, minX: 3200, maxX: 3600 },
    ],
    friends: [
      { who: 'lola', x: 260, y: 438, gift: 'colors', line: 'Te guardamos una estrella para el camino' },
      { who: 'paloma', x: 1900, y: 420, gift: 'colors', line: '¡No mires abajo, mira las estrellas!' },
    ],
    portal: p(3760, 400),
    hints: [
      { x: 330, y: 230, text: 'No mires abajo…' },
      { x: 1110, y: 200, text: 'Si te quedas sin colores, busca gotas' },
      { x: 3200, y: 280, text: 'Z o ↶ borra tu último garabato' },
    ],
  },
  {
    name: 'Página 3',
    title: 'La Guarida del Borrón',
    theme: 'lair',
    width: 4050,
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(300, 444), p(700, 440)] },
      { style: 'ground', points: [p(1000, 440), p(1300, 436), p(1600, 440), p(1604, 230), p(2100, 230)] },
      { style: 'ground', points: [p(2200, 440), p(2600, 432), p(3000, 440)] },
      { style: 'ground', points: [p(3350, 380), p(3700, 376), p(4110, 380)] },
    ],
    thorns: [{ x1: 700, x2: 1000, y: 520 }, { x1: 3000, x2: 3350, y: 520 }],
    drops: [p(500, 380), p(1150, 380), p(1760, 180), p(2300, 380), p(3170, 330), p(3550, 320)],
    enemies: [
      { kind: 'tinterito', x: 1150, y: 380, minX: 1030, maxX: 1300 },
      { kind: 'tinterito', x: 1450, y: 380, minX: 1300, maxX: 1570 },
      { kind: 'polilla', x: 1850, y: 140, range: 120 },
      { kind: 'borron', x: 2650, y: 340, minX: 2350, maxX: 2950 },
      { kind: 'tinterito', x: 3600, y: 320, minX: 3400, maxX: 3750 },
    ],
    friends: [
      { who: 'lucasm', x: 1980, y: 230, gift: 'colors', line: '¡Vamos, Lucas! ¡Tú puedes con el Borrón!' },
    ],
    portal: p(3920, 380),
    hints: [
      { x: 100, y: 300, text: 'Cuidado con las zarzas' },
      { x: 2230, y: 250, text: 'Al Borrón no se le puede pisar…' },
      { x: 2230, y: 300, text: 'Para su tinta con un arcoíris' },
    ],
  },
  {
    name: 'Última página',
    title: 'El Borrón',
    theme: 'lair',
    width: 1500,
    finale: true,
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(400, 436), p(900, 440), p(1560, 440)] },
    ],
    thorns: [],
    drops: [p(300, 390), p(600, 390), p(450, 300)],
    enemies: [
      { kind: 'borron', boss: true, x: 1150, y: 340, minX: 1000, maxX: 1420 },
    ],
    friends: [
      { who: 'mateo', x: 250, y: 438, gift: 'colors', line: 'Estoy contigo, hermano' },
    ],
    portal: null,
    hints: [
      { x: 470, y: 230, text: 'Para su tinta con arcoíris' },
      { x: 470, y: 280, text: 'Aquí no se pierde: ¡inténtalo!' },
    ],
  },
];
