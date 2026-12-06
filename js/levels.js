// Each level is one page of the storybook. The world is 540 units tall.
// terrain: polylines. style 'ground' is filled down to the bottom, 'cloud' floats.
// movers: clouds that glide back and forth (dx, dy) and carry Lucas.
// stars: hidden stars; at the end Lucas paints every one he found in the sky.
// enemies: 'tinterito' (stomp or trap), 'polilla' (flying moth), 'borron' (only a circle stops it).
// friends: who waits where; their height is snapped to the ground when the page loads.

const p = (x, y) => ({ x, y });

// Rolling ground from x1 to x2 at height y, with `bumps` gentle hills `amp` tall.
function hills(x1, x2, y, amp, bumps = 1) {
  const n = Math.max(2, Math.round((x2 - x1) / 40));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(p(Math.round(x1 + (x2 - x1) * t), Math.round(y - amp * (0.5 - 0.5 * Math.cos(2 * Math.PI * bumps * t)))));
  }
  return pts;
}

export const LEVELS = [
  {
    name: { es: 'Página 1', en: 'Page 1' },
    title: { es: 'El Bosque Encantado', en: 'The Enchanted Forest' },
    world: 'bosque',
    theme: 'forest',
    width: 3300,
    start: p(80, 360),
    terrain: [
      { style: 'ground', points: hills(-60, 600, 440, 26, 1) },
      { style: 'ground', points: hills(720, 1150, 440, 22, 1) },
      { style: 'ground', points: hills(1500, 2100, 440, 18, 1) },
      // Two floating islands with roots: up with the bouncy mushroom, then hop across.
      { style: 'island', points: [p(2150, 250), p(2420, 250)] },
      { style: 'island', points: [p(2500, 205), p(2720, 205)] },
      { style: 'ground', points: hills(2780, 3360, 440, 22, 1) },
    ],
    movers: [],
    thorns: [],
    stars: [p(300, 330), p(1320, 260), p(1880, 330), p(2290, 150), p(2610, 110), p(3080, 340)],
    drops: [p(420, 370), p(1320, 300), p(1820, 380), p(2350, 200), p(2950, 370)],
    enemies: [
      { kind: 'tinterito', x: 950, y: 370, minX: 760, maxX: 1110 },
      // The first little boss is gentle: two hits, and it hops slowly.
      { kind: 'tinterito', big: true, hp: 2, gentle: true, x: 3000, y: 340, minX: 2830, maxX: 3150 },
    ],
    friends: [{ who: 'amiga1', x: 470, gift: 'colors' }],
    portal: p(3220, 440),
    hints: [
      { x: 90, y: 290, text: { es: '← →  andar     ↑  saltar', en: '← →  walk     ↑  jump' },
        touch: { es: 'Pulgar izquierdo: andar  ·  ⤒ saltar', en: 'Left thumb: walk  ·  ⤒ jump' } },
      { x: 1180, y: 250, shape: 'line', text: { es: 'Dibuja un arcoíris para cruzar', en: 'Draw a rainbow to cross' } },
      { x: 1700, y: 250, shape: 'zigzag', text: { es: 'Dibuja un zigzag: ¡seta saltarina!', en: 'Draw a zigzag: bouncy mushroom!' } },
      { x: 2790, y: 300, shape: 'circle', text: { es: 'Salta encima o rodéalo con un círculo', en: 'Jump on it or draw a circle around it' } },
    ],
  },
  {
    name: { es: 'Página 2', en: 'Page 2' },
    title: { es: 'El Valle de los Arcoíris', en: 'Rainbow Valley' },
    world: 'valle',
    theme: 'forest',
    width: 3600,
    moveHint: { x: 470, y: 340 },
    start: p(80, 360),
    terrain: [
      { style: 'ground', points: hills(-60, 900, 440, 40, 2) },
      { style: 'cloud', points: [p(560, 250), p(740, 250)] },
      { style: 'ground', points: hills(1300, 2300, 440, 14, 1) },
      // The rainbow stone arch stands on the valley floor; you walk on its grassy top.
      { style: 'arch', ground: 440, points: [p(1760, 330), p(1950, 330)] },
      // Two little flower islands, reached on the cloud that rises.
      { style: 'island', points: [p(2470, 240), p(2650, 240)] },
      { style: 'island', points: [p(2730, 215), p(2900, 215)] },
      { style: 'ground', points: hills(3000, 3660, 440, 30, 1) },
    ],
    movers: [
      { x: 930, y: 410, w: 130, dx: 230, dy: 0, period: 4.5 },
      { x: 2330, y: 420, w: 110, dx: 0, dy: -200, period: 5 },
    ],
    thorns: [],
    stars: [p(200, 330), p(650, 200), p(700, 120), p(1060, 300), p(1855, 250), p(2560, 150), p(2815, 120), p(3300, 330), p(3450, 300)],
    drops: [p(450, 360), p(1450, 370), p(2200, 380), p(3150, 370)],
    enemies: [
      { kind: 'polilla', x: 2150, y: 250, range: 80 },
      { kind: 'goteron', x: 2100, y: 370, minX: 2020, maxX: 2240 },
      { kind: 'goteron', x: 1500, y: 370, minX: 1450, maxX: 1590 },
      { kind: 'goteron', big: true, x: 3250, y: 330, minX: 3060, maxX: 3440 },
    ],
    friends: [{ who: 'amiga3', x: 300, gift: 'colors' }],
    portal: p(3520, 440),
    hints: [{ x: 960, y: 300, text: { es: 'Las nubes de colores te llevan', en: 'The rainbow clouds carry you' } }],
  },
  {
    name: { es: 'Página 3', en: 'Page 3' },
    title: { es: 'La Torre de las Estrellas', en: 'The Tower of Stars' },
    world: 'torre',
    theme: 'clouds',
    width: 3850,
    moveHint: { x: 960, y: 230 },
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(250, 436), p(500, 440)] },
      { style: 'cloud', points: [p(620, 380), p(790, 380)] },
      { style: 'cloud', points: [p(900, 320), p(1070, 320)] },
      { style: 'cloud', points: [p(1420, 300), p(1720, 300)] },
      { style: 'cloud', points: [p(1820, 420), p(2220, 420)] },
      { style: 'cloud', points: [p(2320, 180), p(2620, 180)] },
      { style: 'cloud', points: [p(2760, 260), p(3010, 260)] },
      { style: 'ground', points: [p(3160, 400), ...hills(3160, 3910, 400, 24, 1).slice(1)] },
    ],
    movers: [],
    thorns: [],
    stars: [p(705, 300), p(985, 250), p(1250, 220), p(1570, 230), p(2470, 110), p(2885, 200), p(3550, 320)],
    drops: [p(705, 330), p(2020, 370), p(2470, 130), p(3300, 350)],
    enemies: [
      { kind: 'nubarron', x: 1200, y: 120, range: 110 },
      { kind: 'polilla', x: 1560, y: 220, range: 110 },
      { kind: 'goteron', x: 2000, y: 380, minX: 1840, maxX: 2190 },
      { kind: 'polilla', x: 2880, y: 170, range: 90 },
      { kind: 'nubarron', big: true, x: 3400, y: 175, range: 140 },
    ],
    friends: [{ who: 'amiga4', x: 380, gift: 'colors' }],
    // An old wizard turned to grey stone; he wakes up when the page has its colours back.
    wizard: p(3560, 400),
    portal: p(3760, 400),
    hints: [
      { x: 2080, y: 300, shape: 'spiral', text: { es: 'Dibuja una espiral: ¡un remolino te sube!', en: 'Draw a spiral: a whirlwind lifts you up!' } },
      { x: 3190, y: 300, shape: 'circle', text: { es: 'Rodéalo con un círculo o un remolino', en: 'Circle it, or draw a whirlwind' } },
      { x: 3200, y: 270, text: { es: 'Z o ↶ borra tu último dibujo', en: 'Z or ↶ undoes your last drawing' },
      touch: { es: '↶ borra tu último dibujo', en: '↶ undoes your last drawing' } }],
  },
  {
    name: { es: 'Página 4', en: 'Page 4' },
    title: { es: 'Las Islas del Cielo', en: 'The Sky Islands' },
    world: 'islas',
    theme: 'clouds',
    width: 3860,
    moveHint: { x: 450, y: 250 },
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: hills(-60, 420, 440, 16, 1) },
      { style: 'cloud', points: [p(720, 400), p(880, 400)] },
      { style: 'cloud', points: [p(1220, 300), p(1420, 300)] },
      { style: 'cloud', points: [p(1650, 180), p(1950, 180)] },
      { style: 'cloud', points: [p(2300, 260), p(2600, 260)] },
      { style: 'ground', points: hills(3150, 3920, 400, 20, 1) },
    ],
    movers: [
      { x: 960, y: 330, w: 120, dx: 120, dy: 0, period: 4 },
      { x: 1480, y: 300, w: 110, dx: 0, dy: -140, period: 4.5 },
      { x: 2680, y: 330, w: 120, dx: 300, dy: 0, period: 5.5 },
    ],
    thorns: [],
    stars: [p(2850, 90), p(3000, 95), p(600, 300), p(800, 340), p(1320, 250), p(1535, 110), p(1800, 130), p(2120, 200), p(2450, 200), p(2900, 260), p(3500, 330)],
    drops: [p(1300, 240), p(1750, 130), p(3300, 340)],
    enemies: [
      { kind: 'polilla', x: 1000, y: 220, range: 120 },
      { kind: 'nubarron', x: 2050, y: 60, range: 140 },
      { kind: 'polilla', big: true, x: 3420, y: 250, range: 130 },
    ],
    friends: [{ who: 'amiga5', x: 250, gift: 'colors' }],
    // The rainbow dragon waits after the last island and flies you over the big gap.
    dragon: { x: 2660, y: 225, path: [p(2660, 225), p(2850, 60), p(3100, 120), p(3260, 330)], time: 3.2 },
    portal: p(3700, 400),
    hints: [],
  },
  {
    name: { es: 'Página 5', en: 'Page 5' },
    title: { es: 'El Bosque de las Sombras', en: 'The Forest of Shadows' },
    world: 'sombras',
    theme: 'lair',
    width: 4050,
    moveHint: { x: 1050, y: 250 },
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: hills(-60, 700, 440, 24, 1) },
      { style: 'ground', points: [...hills(1000, 1600, 440, 20, 1), p(1604, 270), p(2100, 270)] },
      { style: 'ground', points: hills(2200, 3000, 440, 18, 1) },
      { style: 'ground', points: hills(3350, 4110, 380, 22, 1) },
    ],
    movers: [],
    thorns: [{ x1: 700, x2: 1000, y: 520 }, { x1: 3000, x2: 3350, y: 520 }],
    stars: [p(400, 360), p(850, 330), p(1760, 180), p(2400, 300), p(3170, 300), p(3800, 300)],
    drops: [p(500, 370), p(1150, 370), p(1760, 220), p(2300, 380), p(3170, 330), p(3550, 310)],
    enemies: [
      { kind: 'tinterito', x: 1200, y: 370, minX: 1100, maxX: 1300 },
      { kind: 'tinterito', x: 1330, y: 370, minX: 1260, maxX: 1450 },
      { kind: 'sombrita', x: 1950, y: 230, minX: 1820, maxX: 2080 },
      { kind: 'borron', x: 2700, y: 330, minX: 2450, maxX: 2950 },
      { kind: 'sombrita', big: true, x: 3700, y: 300, minX: 3560, maxX: 3840 },
    ],
    friends: [{ who: 'amigo2', x: 450, gift: 'colors' }],
    portal: p(3920, 380),
    hints: [
      { x: 100, y: 290, text: { es: 'Cuidado con las zarzas', en: 'Watch out for the brambles' } },
      { x: 1430, y: 250, shape: 'zigzag', text: { es: 'Una seta o un doble salto para subir', en: 'A mushroom or a double jump to climb' } },
      { x: 2230, y: 270, shape: 'line', text: { es: 'Frena su tinta con una raya', en: 'Block its ink with a line' } },
      { x: 3150, y: 250, shape: 'heart', text: { es: 'Dibuja un corazón: ¡vienen tus amigos!', en: 'Draw a heart: your friends come running!' } },
    ],
  },
  {
    name: { es: 'Última página', en: 'Last page' },
    title: { es: 'El Castillo del Borrón', en: "The Blot's Castle" },
    world: 'castillo',
    theme: 'lair',
    width: 1500,
    finale: true,
    moveHint: { x: 330, y: 330 },
    start: p(80, 380),
    terrain: [
      { style: 'ground', points: [p(-60, 440), p(400, 436), p(900, 440), p(1560, 440)] },
      { style: 'cloud', points: [p(500, 200), p(680, 200)] },
    ],
    movers: [],
    thorns: [],
    stars: [p(700, 350), p(590, 150)],
    drops: [p(300, 390), p(600, 390), p(450, 300)],
    enemies: [
      { kind: 'borron', boss: true, x: 1150, y: 340, minX: 1000, maxX: 1420 },
    ],
    friends: [{ who: 'hermano', x: 250, gift: 'colors' }],
    portal: null,
    hints: [
      { x: 470, y: 230, shape: 'line', text: { es: 'Frena su tinta con una raya', en: 'Block its ink with a line' } },
      { x: 470, y: 280, text: { es: 'Aquí no se pierde: ¡inténtalo!', en: 'You can\'t lose here: give it a try!' } },
    ],
  },
];
