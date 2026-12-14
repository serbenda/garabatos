// Each level is one page of the storybook. The world is 540 units tall.
// terrain: polylines. style 'ground' is filled down to the bottom, 'cloud' floats.
// movers: clouds that glide back and forth (dx, dy) and carry Lucas.
// stars: hidden stars; at the end Lucas paints every one he found in the sky.
// enemies: 'tinterito' (stomp or trap), 'polilla' (flying moth), 'borron' (only a circle stops it).
// friends: who waits where; their height is snapped to the ground when the page loads.
// gates: 'zarzal' brambles that a star dash tears open, 'puerta' stone doors that open when you
//   star-stomp their rune stone (switches: { x, gate: index of the door }).
// drawn: where the page expects a drawing to get through (a rainbow bridge, a mushroom spring,
//   a whirlwind). The game ignores it; tests/levels.test.js uses it to check every page can be crossed.
//
// Every page lasts at least a minute, and is built in stretches: each new move gets several
// places where you need it, and the moves from earlier pages keep coming back.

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

// Lays a page out from left to right. `x` is where the next piece starts, `y` the ground height.
class Page {
  constructor() {
    this.x = -60;
    this.y = 440;
    Object.assign(this, { terrain: [], movers: [], thorns: [], stars: [], drops: [], enemies: [], hints: [], gates: [], switches: [], drawn: [] });
  }

  // Ground that is filled down to the bottom of the page.
  ground(len, amp = 18, bumps = 1) {
    const x1 = this.x;
    this.terrain.push({ style: 'ground', points: hills(x1, x1 + len, this.y, amp, bumps) });
    this.x += len;
    return x1;
  }

  // A high ledge: you walk `low` at the current height, then the way on is a platform up at `top`,
  // over a hole. (A floating platform reads better than a tall block of earth.)
  cliff(low, top, len, amp = 10) {
    const x1 = this.x;
    this.terrain.push({ style: 'ground', points: hills(x1, x1 + low, this.y, amp, 1) });
    this.terrain.push({ style: 'cloud', points: [p(x1 + low + 50, top), p(x1 + low + len, top)] });
    this.x += low + len;
    this.y = top;
    return x1 + low;
  }

  // A floating island or cloud at height y.
  float(style, len, y) {
    const x1 = this.x;
    this.terrain.push({ style, points: [p(x1, y), p(x1 + len, y)] });
    this.x += len;
    return x1;
  }

  gap(w, y = this.y) {
    const x1 = this.x;
    this.x += w;
    this.y = y;
    return x1;
  }

  // A drawn rainbow across the hole just left behind, from edge to edge.
  bridge(x1, y1, x2, y2) {
    this.drawn.push({ shape: 'line', from: p(x1, y1), to: p(x2, y2) });
  }

  spring(x, y) {
    this.drawn.push({ shape: 'zigzag', at: p(x, y) });
  }

  wind(x, y) {
    this.drawn.push({ shape: 'spiral', at: p(x, y) });
  }

  star(x, y) { this.stars.push(p(x, y)); }
  drop(x, y) { this.drops.push(p(x, y)); }
  enemy(e) { this.enemies.push(e); }
  hint(h) { this.hints.push(h); }

  done(def) {
    const { terrain, movers, thorns, stars, drops, enemies, hints, gates, switches, drawn } = this;
    return { ...def, width: Math.round(this.x), terrain, movers, thorns, stars, drops, enemies, hints, gates, switches, drawn };
  }
}

const DASH_HINT = { text: { es: '¡Zarzas! Atraviésalas con el impulso de estrella (X)', en: 'Brambles! Tear through with the star dash (X)' },
  touch: { es: '¡Zarzas! Atraviésalas con el impulso de estrella ✦', en: 'Brambles! Tear through with the star dash ✦' } };
const POUND_HINT = { text: { es: 'Súbete a la piedra y pulsa ↓: ¡se abre la puerta!', en: 'Stand on the stone and press ↓: the door opens!' },
  touch: { es: 'Súbete a la piedra y baja el pulgar: ¡se abre la puerta!', en: 'Stand on the stone and pull your thumb down: the door opens!' } };
const SUPER_HINT = { text: { es: 'Muy alto: mantén ↓ y salta (supersalto)', en: 'Too high: hold ↓, then jump (super jump)' },
  touch: { es: 'Muy alto: baja el pulgar un momento y salta', en: 'Too high: hold your thumb down, then jump' } };

// ---------- Page 1: walking, jumping, and the first three drawings ----------
function page1() {
  const pg = new Page();
  // The meadow where it all begins.
  pg.ground(960, 26, 1);
  pg.star(300, 330); pg.drop(420, 370);
  pg.hint({ x: 90, y: 290, text: { es: '← →  andar     ↑  saltar', en: '← →  walk     ↑  jump' },
    touch: { es: 'Pulgar izquierdo: andar  ·  ⤒ saltar', en: 'Left thumb: walk  ·  ⤒ jump' } });
  // Little jumps over little holes.
  pg.gap(130); let a = pg.ground(520, 22, 1);
  pg.enemy({ kind: 'tinterito', x: a + 300, y: 370, minX: a + 140, maxX: a + 440 });
  pg.hint({ x: a + 40, y: 300, text: { es: 'Salta encima de los Tinteritos', en: 'Jump on the little Inklings' } });
  pg.gap(150, 400); a = pg.ground(460, 16, 1); pg.star(a + 230, 270);
  pg.gap(150, 440); a = pg.ground(640, 22, 2); pg.drop(a + 300, 370);
  pg.enemy({ kind: 'tinterito', x: a + 320, y: 370, minX: a + 160, maxX: a + 520 });
  // Too wide to jump: draw a rainbow.
  const e1 = pg.x;
  pg.gap(380); a = pg.ground(620, 18, 1);
  pg.bridge(e1 - 20, 440, a + 20, 440);
  pg.hint({ x: e1 - 120, y: 250, shape: 'line', text: { es: 'Dibuja un arcoíris para cruzar', en: 'Draw a rainbow to cross' } });
  pg.star(e1 + 190, 330);
  // Islands like stepping stones, going up.
  pg.gap(130); pg.float('island', 220, 350); pg.gap(130); a = pg.float('island', 220, 270); pg.star(a + 110, 170);
  pg.gap(150, 440); a = pg.ground(500, 14, 1); pg.drop(a + 260, 380);
  // A high ledge: a zigzag makes a bouncy mushroom.
  const c1 = pg.cliff(320, 200, 680);
  pg.spring(c1 - 90, 440);
  pg.hint({ x: c1 - 300, y: 250, shape: 'zigzag', text: { es: 'Dibuja un zigzag: ¡seta saltarina!', en: 'Draw a zigzag: bouncy mushroom!' } });
  pg.star(c1 + 340, 100); pg.drop(c1 + 200, 150);
  pg.enemy({ kind: 'tinterito', x: c1 + 420, y: 130, minX: c1 + 200, maxX: c1 + 620 });
  // Down again, island by island.
  pg.gap(140); pg.float('island', 200, 260); pg.gap(140); pg.float('island', 200, 330);
  pg.gap(150, 440); a = pg.ground(1000, 20, 2);
  // A crowd of Tinteritos: one circle catches them all.
  pg.enemy({ kind: 'tinterito', x: a + 420, y: 370, minX: a + 300, maxX: a + 560 });
  pg.enemy({ kind: 'tinterito', x: a + 520, y: 370, minX: a + 360, maxX: a + 660 });
  pg.enemy({ kind: 'tinterito', x: a + 760, y: 370, minX: a + 620, maxX: a + 900 });
  pg.hint({ x: a + 120, y: 290, shape: 'circle', text: { es: 'Rodéalos con un círculo: ¡burbuja!', en: 'Draw a circle around them: bubble!' } });
  pg.star(a + 600, 290); pg.drop(a + 200, 380);
  // A wider hole, and a star hanging over it for the brave.
  const e2 = pg.x;
  pg.gap(420); a = pg.ground(560, 18, 1);
  pg.bridge(e2 - 20, 440, a + 20, 440);
  pg.star(e2 + 210, 300);
  // A path of islands over the void: up, down, up.
  pg.gap(140); pg.float('island', 190, 370); pg.gap(150); a = pg.float('island', 190, 310); pg.star(a + 95, 210);
  pg.gap(150); pg.float('island', 190, 360); pg.gap(150); pg.float('island', 190, 320);
  pg.gap(150, 440); a = pg.ground(700, 16, 1); pg.drop(a + 200, 380);
  pg.enemy({ kind: 'tinterito', x: a + 450, y: 370, minX: a + 260, maxX: a + 620 });
  // A secret: a mushroom up to a high island full of stars.
  pg.star(a + 560, 140); pg.star(a + 640, 120);
  pg.terrain.push({ style: 'island', points: [p(a + 520, 190), p(a + 700, 190)] });
  // A second ledge, and the way on is up there.
  const c2 = pg.cliff(200, 210, 520);
  pg.spring(c2 - 80, 440);
  pg.star(c2 + 260, 110);
  pg.gap(150, 300); pg.float('island', 200, 300);
  pg.gap(160, 440);
  // The last meadow and the first little boss: gentle, two hits.
  a = pg.ground(1100, 22, 1);
  pg.drop(a + 150, 380); pg.star(a + 300, 340);
  pg.enemy({ kind: 'tinterito', big: true, hp: 2, gentle: true, x: a + 600, y: 340, minX: a + 360, maxX: a + 820 });
  pg.hint({ x: a + 60, y: 300, shape: 'circle', text: { es: 'Salta encima o rodéalo con un círculo', en: 'Jump on it or draw a circle around it' } });
  pg.ground(160, 0);
  const def = pg.done({
    name: { es: 'Página 1', en: 'Page 1' },
    title: { es: 'El Bosque Encantado', en: 'The Enchanted Forest' },
    world: 'bosque',
    theme: 'forest',
    start: p(80, 360),
    friends: [{ who: 'amiga1', x: 470, gift: 'colors' }],
  });
  def.portal = p(def.width - 140, 440);
  return def;
}

// ---------- Page 2: the double jump ----------
function page2() {
  const pg = new Page();
  pg.ground(900, 40, 2);
  pg.star(200, 330); pg.drop(450, 360);
  // A ledge one jump can't reach.
  const c1 = pg.cliff(240, 270, 460);
  pg.star(c1 + 220, 160);
  pg.gap(180, 440); let a = pg.ground(420, 14, 1);
  pg.enemy({ kind: 'goteron', x: a + 220, y: 370, minX: a + 120, maxX: a + 320 });
  // Wide holes between flower islands: double jump.
  pg.gap(250); pg.float('island', 200, 330); pg.gap(250); a = pg.float('island', 200, 300); pg.star(a + 100, 140);
  pg.gap(250); pg.float('island', 200, 330);
  pg.gap(200, 440); a = pg.ground(500, 16, 1); pg.drop(a + 250, 370);
  pg.hint({ x: a + 120, y: 300, text: { es: 'Las nubes de colores te llevan', en: 'The rainbow clouds carry you' } });
  // A cloud that carries you over a big hole.
  const g1 = pg.gap(560);
  pg.movers.push({ x: g1 + 40, y: 410, w: 130, dx: 340, dy: 0, period: 4.5 });
  pg.star(g1 + 280, 300);
  // The rainbow arch, with Goterones on both sides.
  a = pg.ground(1200, 14, 1);
  pg.terrain.push({ style: 'arch', ground: 440, points: [p(a + 460, 330), p(a + 650, 330)] });
  pg.star(a + 555, 250);
  pg.enemy({ kind: 'goteron', x: a + 250, y: 370, minX: a + 120, maxX: a + 400 });
  pg.enemy({ kind: 'goteron', x: a + 850, y: 370, minX: a + 720, maxX: a + 1050 });
  pg.drop(a + 1100, 380);
  // A cloud that goes up, to islands in the sky.
  const g2 = pg.gap(140);
  pg.movers.push({ x: g2 + 10, y: 420, w: 110, dx: 0, dy: -200, period: 5 });
  pg.x += 10;
  pg.float('island', 180, 230); pg.gap(230); a = pg.float('island', 180, 170); pg.star(a + 90, 70);
  pg.enemy({ kind: 'polilla', x: a + 300, y: 120, range: 90 });
  pg.gap(240); pg.float('island', 180, 230);
  pg.gap(240, 440); a = pg.ground(520, 18, 1); pg.drop(a + 200, 370);
  pg.enemy({ kind: 'goteron', x: a + 380, y: 370, minX: a + 240, maxX: a + 480 });
  // Too wide even for the double jump: a rainbow.
  const e1 = pg.x;
  pg.gap(560); a = pg.ground(480, 14, 1);
  pg.bridge(e1 - 20, 440, a + 20, 440);
  pg.hint({ x: e1 - 140, y: 260, shape: 'line', text: { es: 'Muy ancho: ¡un arcoíris!', en: 'Too wide: a rainbow!' } });
  pg.star(e1 + 280, 320);
  // A tall cliff: mushroom, and a double jump at the top of the bounce.
  const c2 = pg.cliff(220, 80, 600);
  pg.spring(c2 - 90, 440);
  pg.hint({ x: c2 - 330, y: 240, shape: 'zigzag', text: { es: 'Seta y, arriba del todo, doble salto', en: 'Mushroom, then double jump at the top' } });
  pg.star(c2 + 300, 30); pg.drop(c2 + 450, 40);
  // Down the other side, island by island, with moths.
  pg.gap(220); pg.float('island', 180, 160); pg.gap(230); pg.float('island', 180, 240);
  pg.enemy({ kind: 'polilla', x: pg.x - 90, y: 150, range: 100 });
  pg.gap(230); pg.float('island', 180, 320);
  pg.gap(220, 440); a = pg.ground(700, 26, 2); pg.drop(a + 120, 370);
  pg.enemy({ kind: 'goteron', x: a + 300, y: 370, minX: a + 160, maxX: a + 420 });
  pg.enemy({ kind: 'goteron', x: a + 520, y: 370, minX: a + 440, maxX: a + 660 });
  // Two clouds sliding in turns.
  const g3 = pg.gap(700);
  pg.movers.push({ x: g3 + 30, y: 400, w: 120, dx: 220, dy: 0, period: 4 });
  pg.movers.push({ x: g3 + 380, y: 360, w: 120, dx: 200, dy: 0, period: 4 });
  pg.star(g3 + 350, 240);
  // The big Goterón keeps the door.
  a = pg.ground(1100, 30, 1);
  pg.drop(a + 150, 380); pg.star(a + 380, 300);
  pg.enemy({ kind: 'goteron', big: true, x: a + 650, y: 330, minX: a + 420, maxX: a + 900 });
  pg.ground(160, 0);
  const def = pg.done({
    name: { es: 'Página 2', en: 'Page 2' },
    title: { es: 'El Valle de los Arcoíris', en: 'Rainbow Valley' },
    world: 'valle',
    theme: 'forest',
    moveHint: { x: 470, y: 340 },
    start: p(80, 360),
    friends: [{ who: 'amiga3', x: 300, gift: 'colors' }],
  });
  def.portal = p(def.width - 140, 440);
  return def;
}

// ---------- Page 3: gliding with the cape, and the spiral of wind ----------
function page3() {
  const pg = new Page();
  pg.ground(620, 6, 1);
  pg.drop(300, 390);
  // Clouds going up: double jumps.
  pg.gap(150); pg.float('cloud', 170, 380); pg.gap(190); let a = pg.float('cloud', 170, 300); pg.star(a + 85, 250);
  pg.gap(190); pg.float('cloud', 200, 220);
  // The first long glide.
  pg.hint({ x: pg.x - 180, y: 120, text: { es: 'Salta y mantén ↑ para planear', en: 'Jump and hold ↑ to glide' },
    touch: { es: 'Salta y mantén ⤒ para planear', en: 'Jump and hold ⤒ to glide' } });
  const g1 = pg.gap(560); pg.star(g1 + 280, 200);
  a = pg.float('cloud', 300, 360);
  pg.enemy({ kind: 'nubarron', x: a + 40, y: 110, range: 120 });
  pg.gap(200); a = pg.float('cloud', 220, 300); pg.drop(a + 110, 250);
  pg.gap(520); pg.float('cloud', 400, 420);
  pg.enemy({ kind: 'goteron', x: pg.x - 200, y: 380, minX: pg.x - 380, maxX: pg.x - 20 });
  // Too high for any jump: a spiral makes a whirlwind.
  const w1 = pg.x - 120;
  pg.wind(w1, 420);
  pg.hint({ x: w1 - 160, y: 300, shape: 'spiral', text: { es: 'Dibuja una espiral: ¡un remolino te sube!', en: 'Draw a spiral: a whirlwind lifts you up!' } });
  pg.gap(80); a = pg.float('cloud', 320, 160); pg.star(a + 160, 60);
  // A long way down, gliding over moths.
  const g2 = pg.gap(520); pg.star(g2 + 260, 160);
  pg.enemy({ kind: 'polilla', x: g2 + 260, y: 250, range: 110 });
  a = pg.float('cloud', 220, 260);
  pg.gap(520); a = pg.float('cloud', 220, 340); pg.drop(a + 110, 290);
  pg.enemy({ kind: 'polilla', x: a - 260, y: 230, range: 100 });
  pg.gap(480); pg.float('cloud', 260, 400);
  // A cloud that rises, then another glide.
  const g3 = pg.gap(140);
  pg.movers.push({ x: g3 + 10, y: 410, w: 120, dx: 0, dy: -220, period: 5 });
  pg.x += 10;
  a = pg.float('cloud', 220, 190); pg.star(a + 110, 120);
  pg.enemy({ kind: 'nubarron', x: a + 300, y: 40, range: 140 });
  const g4 = pg.gap(620); pg.star(g4 + 310, 220);
  a = pg.float('cloud', 400, 420);
  // The second whirlwind, and a high road of little clouds.
  pg.wind(a + 300, 420);
  pg.gap(80); pg.float('cloud', 160, 180); pg.gap(190); a = pg.float('cloud', 160, 150); pg.star(a + 80, 70);
  pg.gap(200); pg.float('cloud', 160, 190);
  pg.enemy({ kind: 'polilla', x: pg.x - 80, y: 100, range: 90 });
  pg.gap(200); pg.float('cloud', 160, 160);
  // The great glide down to the land of the tower.
  const g5 = pg.gap(700); pg.star(g5 + 350, 250); pg.drop(g5 + 520, 330);
  pg.enemy({ kind: 'polilla', x: g5 + 420, y: 300, range: 120 });
  pg.y = 400;
  a = pg.ground(1300, 24, 1);
  pg.drop(a + 150, 350);
  pg.enemy({ kind: 'nubarron', big: true, x: a + 420, y: 175, range: 140 });
  pg.hint({ x: a + 40, y: 280, shape: 'circle', text: { es: 'Rodéalo con un círculo o un remolino', en: 'Circle it, or draw a whirlwind' } });
  pg.hint({ x: a + 60, y: 240, text: { es: 'Z o ↶ borra tu último dibujo', en: 'Z or ↶ undoes your last drawing' },
    touch: { es: '↶ borra tu último dibujo', en: '↶ undoes your last drawing' } });
  pg.star(a + 900, 320);
  const def = pg.done({
    name: { es: 'Página 3', en: 'Page 3' },
    title: { es: 'La Torre de las Estrellas', en: 'The Tower of Stars' },
    world: 'torre',
    theme: 'clouds',
    moveHint: { x: 260, y: 270 },
    start: p(80, 380),
    friends: [{ who: 'amiga4', x: 380, gift: 'colors' }],
  });
  // An old wizard turned to grey stone; he wakes up when the page has its colours back.
  def.wizard = p(def.width - 340, 400);
  def.portal = p(def.width - 140, 400);
  return def;
}

// ---------- Page 4: the star dash, brambles, and the rainbow dragon ----------
function page4() {
  const pg = new Page();
  pg.ground(560, 16, 1);
  pg.drop(420, 380);
  // The first brambles, right where you can try the dash.
  let a = pg.ground(500, 10, 1);
  pg.gates.push({ kind: 'zarzal', x: a + 200 });
  pg.hint({ x: a + 20, y: 170, ...DASH_HINT });
  pg.star(a + 350, 330);
  // Clouds and moths.
  pg.gap(160); pg.float('cloud', 160, 400); pg.gap(220); a = pg.float('cloud', 200, 300); pg.star(a + 100, 240);
  pg.enemy({ kind: 'polilla', x: a + 100, y: 200, range: 120 });
  // A cloud carries you, then a glide.
  const g1 = pg.gap(420);
  pg.movers.push({ x: g1 + 40, y: 330, w: 120, dx: 200, dy: 0, period: 4 });
  a = pg.float('cloud', 300, 300);
  pg.gates.push({ kind: 'zarzal', x: a + 160, y: 300 });
  pg.gap(500); a = pg.float('cloud', 260, 220); pg.drop(a + 130, 170);
  pg.gap(260); a = pg.float('cloud', 220, 180); pg.star(a + 110, 90);
  pg.enemy({ kind: 'nubarron', x: a + 200, y: 20, range: 140 });
  pg.gap(600, 440); a = pg.ground(900, 20, 2);
  // Brambles between Tinteritos: dash through, and watch the landing.
  pg.enemy({ kind: 'tinterito', x: a + 200, y: 370, minX: a + 100, maxX: a + 330 });
  pg.gates.push({ kind: 'zarzal', x: a + 450 });
  pg.enemy({ kind: 'tinterito', x: a + 650, y: 370, minX: a + 560, maxX: a + 800 });
  pg.drop(a + 520, 380);
  // An island stair with the vertical cloud.
  const g2 = pg.gap(140);
  pg.movers.push({ x: g2 + 10, y: 420, w: 110, dx: 0, dy: -160, period: 4.5 });
  pg.x += 10;
  pg.float('island', 180, 260); pg.gap(250); a = pg.float('island', 180, 200); pg.star(a + 90, 110);
  pg.enemy({ kind: 'polilla', x: a + 300, y: 150, range: 110 });
  pg.gap(260); a = pg.float('island', 300, 240);
  pg.gates.push({ kind: 'zarzal', x: a + 150, y: 240 });
  pg.gap(480); a = pg.float('cloud', 220, 320); pg.drop(a + 110, 270);
  pg.gap(450); a = pg.float('cloud', 220, 260); pg.star(a + 110, 200);
  pg.gap(450, 440); a = pg.ground(700, 16, 1);
  pg.enemy({ kind: 'goteron', x: a + 350, y: 370, minX: a + 200, maxX: a + 560 });
  // A sliding cloud, and brambles waiting on the far side.
  const g3 = pg.gap(560);
  pg.movers.push({ x: g3 + 30, y: 400, w: 120, dx: 300, dy: 0, period: 5 });
  a = pg.ground(500, 10, 1);
  pg.gates.push({ kind: 'zarzal', x: a + 130 });
  pg.star(a + 330, 330);
  // The rainbow dragon waits on the last island and flies you over the great gap.
  pg.gap(160); pg.float('cloud', 200, 330); pg.gap(240); a = pg.float('cloud', 260, 260);
  const dragonX = a + 160;
  pg.star(a + 300, 90); pg.star(a + 460, 100); pg.star(a + 640, 150);
  pg.gap(900, 400);
  const dragonEnd = pg.x + 120;
  a = pg.ground(1100, 20, 1);
  pg.drop(a + 300, 340);
  pg.enemy({ kind: 'polilla', big: true, x: a + 650, y: 250, range: 130 });
  pg.star(a + 900, 330);
  const def = pg.done({
    name: { es: 'Página 4', en: 'Page 4' },
    title: { es: 'Las Islas del Cielo', en: 'The Sky Islands' },
    world: 'islas',
    theme: 'clouds',
    moveHint: { x: 420, y: 250 },
    start: p(80, 380),
    friends: [{ who: 'amiga5', x: 250, gift: 'colors' }],
  });
  def.dragon = { x: dragonX, y: 225, path: [p(dragonX, 225), p(dragonX + 300, 60), p(dragonX + 700, 120), p(dragonEnd, 330)], time: 4 };
  def.portal = p(def.width - 140, 400);
  return def;
}

// ---------- Page 5: the star stomp, stone doors, brambles and shadows ----------
function page5() {
  const pg = new Page();
  pg.ground(760, 24, 1);
  pg.drop(500, 370);
  pg.hint({ x: 100, y: 290, text: { es: 'Cuidado con las zarzas', en: 'Watch out for the brambles' } });
  // Brambles on the floor of a pit: double jump over.
  let t = pg.gap(280, 440); pg.thorns.push({ x1: t, x2: t + 280, y: 520 });
  let a = pg.ground(700, 18, 1);
  // A rune stone and its stone door.
  pg.switches.push({ x: a + 260, gate: 0 });
  pg.gates.push({ kind: 'puerta', x: a + 520 });
  pg.hint({ x: a + 60, y: 170, ...POUND_HINT });
  pg.star(a + 620, 330);
  // A crowd of Tinteritos: one stomp sends them all away.
  t = pg.gap(220); pg.thorns.push({ x1: t, x2: t + 220, y: 520 });
  a = pg.ground(900, 14, 1);
  for (const k of [260, 380, 500, 640]) pg.enemy({ kind: 'tinterito', x: a + k, y: 370, minX: a + k - 110, maxX: a + k + 110 });
  pg.drop(a + 120, 380);
  // Up to the shadow ledge, with a mushroom or a double jump.
  const c1 = pg.cliff(160, 270, 560);
  pg.hint({ x: c1 - 140, y: 230, shape: 'zigzag', text: { es: 'Una seta o un doble salto para subir', en: 'A mushroom or a double jump to climb' } });
  pg.enemy({ kind: 'sombrita', x: c1 + 300, y: 230, minX: c1 + 140, maxX: c1 + 500 });
  pg.star(c1 + 300, 180); pg.drop(c1 + 160, 220);
  // Brambles to dash through, then a long glide over thorns.
  pg.gates.push({ kind: 'zarzal', x: pg.x - 60, y: 270 });
  t = pg.gap(560, 440); pg.thorns.push({ x1: t, x2: t + 560, y: 520 }); pg.star(t + 280, 250);
  a = pg.ground(800, 18, 1);
  // The Blot's little cousin: only a line stops its ink, only a circle stops it.
  pg.enemy({ kind: 'borron', x: a + 520, y: 330, minX: a + 280, maxX: a + 760 });
  pg.hint({ x: a + 30, y: 270, shape: 'line', text: { es: 'Frena su tinta con una raya', en: 'Block its ink with a line' } });
  pg.drop(a + 150, 380);
  // Second door: its stone is up on an island.
  t = pg.gap(200); pg.thorns.push({ x1: t, x2: t + 200, y: 520 });
  a = pg.ground(1000, 10, 1);
  pg.terrain.push({ style: 'island', points: [p(a + 260, 280), p(a + 460, 280)] });
  pg.switches.push({ x: a + 360, y: 280, gate: 2 });
  pg.gates.push({ kind: 'puerta', x: a + 760 });
  pg.enemy({ kind: 'sombrita', x: a + 600, y: 380, minX: a + 480, maxX: a + 720 });
  pg.star(a + 360, 200);
  // Islands over a bramble sea, with shadows.
  t = pg.x;
  pg.gap(200); pg.float('island', 200, 360); pg.gap(250); a = pg.float('island', 200, 300); pg.star(a + 100, 220);
  pg.gap(250); pg.float('island', 240, 340);
  pg.enemy({ kind: 'polilla', x: pg.x - 120, y: 230, range: 100 });
  pg.gap(250, 440);
  pg.thorns.push({ x1: t, x2: pg.x, y: 520 });
  a = pg.ground(700, 18, 1);
  pg.hint({ x: a + 40, y: 250, shape: 'heart', text: { es: 'Dibuja un corazón: ¡hay para todos, venimos todos!', en: 'Draw a heart: there\'s enough for everyone, we all come!' } });
  pg.enemy({ kind: 'sombrita', x: a + 400, y: 380, minX: a + 260, maxX: a + 560 });
  pg.enemy({ kind: 'tinterito', x: a + 560, y: 370, minX: a + 460, maxX: a + 660 });
  // Brambles, then the last door with its stone in a dip.
  pg.gates.push({ kind: 'zarzal', x: pg.x - 40 });
  t = pg.gap(240); pg.thorns.push({ x1: t, x2: t + 240, y: 520 });
  a = pg.ground(900, 8, 1);
  pg.switches.push({ x: a + 300, gate: 4 });
  pg.gates.push({ kind: 'puerta', x: a + 620 });
  pg.enemy({ kind: 'tinterito', x: a + 180, y: 370, minX: a + 80, maxX: a + 280 });
  pg.enemy({ kind: 'tinterito', x: a + 420, y: 370, minX: a + 330, maxX: a + 520 });
  pg.drop(a + 780, 380);
  // The big shadow guards the way out, up on the hill.
  t = pg.gap(320, 380); pg.thorns.push({ x1: t, x2: t + 320, y: 520 });
  a = pg.ground(1000, 22, 1);
  pg.enemy({ kind: 'sombrita', big: true, x: a + 500, y: 300, minX: a + 300, maxX: a + 760 });
  pg.star(a + 200, 300); pg.drop(a + 120, 330);
  const def = pg.done({
    name: { es: 'Página 5', en: 'Page 5' },
    title: { es: 'El Bosque de las Sombras', en: 'The Forest of Shadows' },
    world: 'sombras',
    theme: 'lair',
    moveHint: { x: 980, y: 250 },
    start: p(80, 380),
    friends: [{ who: 'amigo2', x: 450, gift: 'colors' }],
  });
  def.portal = p(def.width - 140, 380);
  // The forest opens onto the grey shore, where the crayon boy paints the sea (scenes 21, 40, 22, 41).
  def.worldEnd = { world: 'orilla', from: def.width - 1500 };
  return def;
}

// ---------- Last page: the super jump on the way up to the castle, then the Blot ----------
// Against the Blot: block three ink balls with lines, then gather a colour from each friend
// and draw a circle round it together (see updateFinale in js/game/game.js).
function page6() {
  const pg = new Page();
  pg.ground(700, 10, 1);
  pg.drop(300, 390);
  // Walls too high for anything but the super jump.
  let c = pg.cliff(240, 150, 520);
  pg.hint({ x: c - 330, y: 220, ...SUPER_HINT });
  pg.star(c + 260, 60);
  pg.gap(300, 440); let a = pg.ground(520, 12, 1);
  pg.enemy({ kind: 'tinterito', x: a + 260, y: 370, minX: a + 140, maxX: a + 400 });
  c = pg.cliff(160, 160, 360);
  // Everything you have learned, one more time: brambles, a glide, a door.
  pg.gates.push({ kind: 'zarzal', x: c + 260, y: 160 });
  pg.gap(620, 440); pg.star(pg.x - 310, 200);
  a = pg.ground(700, 10, 1);
  pg.switches.push({ x: a + 220, gate: 1 });
  pg.gates.push({ kind: 'puerta', x: a + 480 });
  pg.drop(a + 600, 390);
  c = pg.cliff(120, 140, 420);
  pg.enemy({ kind: 'polilla', x: c + 220, y: 60, range: 90 });
  pg.gap(300, 300); pg.float('island', 200, 300); pg.gap(260, 440);
  // The castle: the Blot waits here. Nothing is lost on this page.
  const arena = pg.x;
  pg.terrain.push({ style: 'ground', points: [p(arena, 440), p(arena + 460, 436), p(arena + 960, 440), p(arena + 1560, 440)] });
  pg.terrain.push({ style: 'cloud', points: [p(arena + 560, 200), p(arena + 740, 200)] });
  // Where the friends wait at the end (see FRIEND_RING in js/game/game.js).
  pg.terrain.push({ style: 'island', points: [p(arena + 250, 300), p(arena + 420, 300)] });
  pg.terrain.push({ style: 'island', points: [p(arena + 800, 290), p(arena + 960, 290)] });
  pg.terrain.push({ style: 'island', points: [p(arena + 1180, 250), p(arena + 1340, 250)] });
  pg.x = arena + 1500;
  pg.star(arena + 760, 350); pg.star(arena + 650, 150);
  pg.drop(arena + 360, 390); pg.drop(arena + 660, 390); pg.drop(arena + 510, 300);
  pg.enemy({ kind: 'borron', boss: true, x: arena + 1210, y: 340, minX: arena + 1060, maxX: arena + 1480 });
  pg.hint({ x: arena + 530, y: 230, shape: 'line', phase: 'fight', text: { es: 'Frena su tinta con una raya', en: 'Block its ink with a line' } });
  pg.hint({ x: arena + 530, y: 280, phase: 'fight', text: { es: 'Aquí no se pierde: ¡inténtalo!', en: 'You can\'t lose here: give it a try!' } });
  return pg.done({
    arena,
    name: { es: 'Última página', en: 'Last page' },
    title: { es: 'El Castillo del Borrón', en: "The Blot's Castle" },
    world: 'castillo',
    theme: 'lair',
    finale: true,
    moveHint: { x: 330, y: 330 },
    start: p(80, 380),
    friends: [{ who: 'hermano', x: 250, gift: 'colors' }],
    portal: null,
  });
}

export const LEVELS = [page1(), page2(), page3(), page4(), page5(), page6()];
