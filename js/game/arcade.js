// Arcade: an endless run of storybook pages, made up as you go.
// Every page is one of the five worlds, a little harder than the one before,
// with every move and drawing already learned, and a little boss every third page.

import { LEVELS } from './levels.js';

const p = (x, y) => ({ x, y });

// [world, theme, the story page whose title it borrows, its monster, its flying monster]
const WORLDS = [
  ['bosque', 'forest', 0, 'tinterito', 'polilla'],
  ['valle', 'forest', 1, 'goteron', 'polilla'],
  ['torre', 'clouds', 2, 'goteron', 'nubarron'],
  ['islas', 'clouds', 3, 'tinterito', 'nubarron'],
  ['sombras', 'lair', 4, 'sombrita', 'polilla'],
];

// Small seeded random numbers, so a page is the same while you play it.
function random(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function hills(x1, x2, y, amp, bumps = 1) {
  const n = Math.max(2, Math.round((x2 - x1) / 40));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(p(Math.round(x1 + (x2 - x1) * t), Math.round(y - amp * (0.5 - 0.5 * Math.cos(2 * Math.PI * bumps * t)))));
  }
  return pts;
}

// Builds arcade page number `n` from `seed` (the same page while you play it), a little harder each time.
export function arcadePage(n, seed) {
  const rnd = random(seed + n * 7919);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const between = (a, b) => a + rnd() * (b - a);
  const [world, theme, story, walker, flyer] = WORLDS[n % WORLDS.length];
  // Keeps getting a little harder; gaps stay jumpable with a dash.
  const hard = Math.min(1.6, n / 6);
  const width = Math.round(6000 + hard * 2400);
  const terrain = [], movers = [], stars = [], drops = [], enemies = [], gates = [];
  const cloudy = world === 'torre' || world === 'islas';

  // Solid ground to start on.
  let y = 440;
  terrain.push({ style: 'ground', points: hills(-60, 520, y, 18, 1) });
  let x = 520;

  const groundPiece = (len) => {
    const x1 = x, x2 = x + len;
    terrain.push({ style: 'ground', points: hills(x1, x2, y, between(8, 26), 1) });
    // Something to do on it: a monster, stars, an ink drop.
    // Monsters keep away from both edges, so a landing is always safe.
    if (len > 360 && rnd() < Math.min(0.9, 0.35 + hard * 0.4)) {
      enemies.push({ kind: walker, x: x1 + len / 2, y: y - 70, minX: x1 + 150, maxX: x2 - 150 });
    } else if (len > 420 && rnd() < 0.35) {
      // Brambles across the way: tear through them with the star dash.
      gates.push({ kind: 'zarzal', x: x1 + Math.round(len / 2), y });
    }
    if (rnd() < 0.6) stars.push(p(x1 + len * between(0.3, 0.7), y - between(90, 140)));
    if (rnd() < 0.35) stars.push(p(x1 + len * between(0.3, 0.7), y - 215)); // needs the double jump
    if (rnd() < 0.45) drops.push(p(x1 + len * between(0.2, 0.8), y - 60));
    x = x2;
  };

  while (x < width - 800) {
    const kind = pick(cloudy ? ['gap', 'clouds', 'clouds', 'mover', 'step'] : ['gap', 'gap', 'step', 'clouds', 'mover']);
    if (kind === 'gap') {
      x += Math.round(Math.min(300, between(110, 170 + hard * 130)));
      y = Math.max(300, Math.min(440, y + pick([-60, 0, 0, 40, 60])));
      groundPiece(Math.round(between(320, 620)));
    } else if (kind === 'step') {
      // A step up onto a higher shelf, after a small gap.
      x += Math.round(between(100, 150));
      const x1 = x, mid = x + Math.round(between(220, 340)), up = Math.round(between(70, 105));
      const top = Math.max(260, y - up), x2 = mid + Math.round(between(260, 420));
      terrain.push({ style: 'ground', points: [...hills(x1, mid, y, 10, 1), p(mid + 4, top), p(x2, top)] });
      if (rnd() < 0.5) stars.push(p((mid + x2) / 2, top - 120));
      if (x2 - mid > 340 && rnd() < Math.min(0.85, 0.4 + hard * 0.3)) enemies.push({ kind: walker, x: (mid + x2) / 2, y: top - 70, minX: mid + 140, maxX: x2 - 140 });
      y = top;
      x = x2;
    } else if (kind === 'clouds') {
      // A few floating platforms over the void.
      const count = 2 + Math.floor(rnd() * 2);
      let cy = y;
      for (let i = 0; i < count; i++) {
        x += Math.round(between(120, 180 + hard * 40));
        cy = Math.max(200, Math.min(420, cy + pick([-70, -40, 0, 40, 70])));
        const w = Math.round(between(150, 230));
        terrain.push({ style: 'cloud', points: [p(x, cy), p(x + w, cy)] });
        if (rnd() < 0.6) stars.push(p(x + w / 2, cy - 100));
        x += w;
      }
      if (rnd() < 0.4 + hard * 0.4) enemies.push({ kind: flyer, x: x - 200, y: flyer === 'nubarron' ? Math.max(60, cy - 260) : cy - 140, range: 110 });
      x += Math.round(between(120, 170));
      y = Math.max(300, Math.min(440, cy + 40));
      groundPiece(Math.round(between(320, 520)));
    } else {
      // A wide gap with a cloud that carries you across.
      const gap = Math.round(between(360, 460));
      movers.push({ x: x + 60, y: y - 20, w: 120, dx: gap - 240, dy: 0, period: between(3.8, 5) });
      stars.push(p(x + gap / 2, y - 150));
      x += gap;
      groundPiece(Math.round(between(340, 560)));
    }
    if (rnd() < 0.25 + hard * 0.3) {
      enemies.push({ kind: flyer, x: x - 250, y: flyer === 'nubarron' ? Math.max(60, y - 300) : y - 170, range: 100 });
    }
  }

  // The last stretch, with the door out, and a little boss every third page.
  x += 120;
  y = 440;
  const end = width;
  terrain.push({ style: 'ground', points: hills(x, end + 60, y, 18, 1) });
  if (n % 3 === 2) {
    const boss = n % 2 ? flyer : walker;
    enemies.push(boss === 'nubarron' || boss === 'polilla'
      ? { kind: boss, big: true, x: end - 520, y: boss === 'nubarron' ? 175 : 250, range: 140 }
      : { kind: boss, big: true, x: end - 500, y: 330, minX: x + 40, maxX: end - 80 });
  }
  drops.push(p(x + 80, y - 60));

  const def = LEVELS[story];
  return {
    name: { es: `Arcade · ${n + 1}`, en: `Arcade · ${n + 1}` },
    title: def.title,
    world,
    theme,
    width: end,
    start: p(80, 360),
    terrain,
    movers,
    thorns: [],
    gates,
    stars,
    drops,
    enemies,
    friends: [],
    portal: p(end - 150, y),
    hints: [],
    arcade: true,
  };
}
