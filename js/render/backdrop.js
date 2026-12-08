// Painted scenery. Each page's far layers are painted once into offscreen canvases
// (they are heavy) and then scrolled with parallax every frame (cheap).

const H = 540;
const MAX_VIEW = 2600;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = H;
  return c;
}

function glow(g, x, y, r, color, alpha) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = alpha;
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
}

// A ridge line filled down to the bottom.
function ridge(g, w, base, amp, freq, color, rand, jag = 0) {
  const p1 = rand() * 100, p2 = rand() * 100;
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= w + 20; x += 12) {
    const y = base + Math.sin(x * freq + p1) * amp + Math.sin(x * freq * 2.7 + p2) * amp * 0.35
      + (jag ? (rand() - 0.5) * jag : 0);
    g.lineTo(x, y);
  }
  g.lineTo(w + 20, H);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

function mist(g, w, y, h, color) {
  const gr = g.createLinearGradient(0, y - h, 0, y + h);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(0.5, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, y - h, w, h * 2);
}

// Foliage ball lit from the top left.
function leafBall(g, x, y, r, light, mid, dark) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, light);
  gr.addColorStop(0.55, mid);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (r < 14) return;
  // Leaf texture: dark clumps underneath, sunlit leaves on the top left, a warm rim.
  const n = Math.round(r * 0.9);
  for (let i = 0; i < n; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const d = r * (0.35 + ((i * 0.618) % 1) * 0.6);
    const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d;
    const lit = Math.cos(a + 2.3) > 0.1;
    g.globalAlpha = lit ? 0.55 : 0.35;
    g.fillStyle = lit ? light : dark;
    g.beginPath();
    g.ellipse(lx, ly, r * 0.16, r * 0.1, a, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 0.5;
  g.strokeStyle = 'rgba(255, 236, 170, 0.9)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, r - 1.5, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  g.globalAlpha = 1;
}

function castle(g, x, base, s, body, roof, windows, rand) {
  const towers = [[-60, 150, 22], [-25, 210, 26], [18, 260, 30], [58, 180, 22], [90, 130, 18]];
  g.fillStyle = body;
  g.fillRect(x - 70 * s, base - 110 * s, 170 * s, 110 * s);
  for (const [dx, h, tw] of towers) {
    const tx = x + dx * s, th = h * s, w = tw * s;
    g.fillStyle = body;
    g.fillRect(tx - w / 2, base - th, w, th);
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(tx - w / 2 - 4 * s, base - th);
    g.lineTo(tx, base - th - w * 1.6);
    g.lineTo(tx + w / 2 + 4 * s, base - th);
    g.closePath();
    g.fill();
    // Flag.
    g.strokeStyle = body;
    g.lineWidth = 1.5 * s;
    g.beginPath();
    g.moveTo(tx, base - th - w * 1.6);
    g.lineTo(tx, base - th - w * 1.6 - 14 * s);
    g.stroke();
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(tx, base - th - w * 1.6 - 14 * s);
    g.lineTo(tx + 12 * s, base - th - w * 1.6 - 10 * s);
    g.lineTo(tx, base - th - w * 1.6 - 6 * s);
    g.fill();
    if (windows) {
      g.fillStyle = windows;
      for (let k = 0; k < 3; k++) {
        if (rand() < 0.4) continue;
        g.fillRect(tx - 2.5 * s, base - th + 20 * s + k * 30 * s, 5 * s, 9 * s);
      }
    }
  }
}

function floatingIsland(g, x, y, w, rand, opts) {
  const { grass, grassDark, rock, rockDark, water, trees } = opts;
  // Rocky underside.
  const depth = w * (0.55 + rand() * 0.25);
  const gr = g.createLinearGradient(0, y, 0, y + depth);
  gr.addColorStop(0, rock);
  gr.addColorStop(1, rockDark);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  const steps = 7;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x - w / 2 + w * t;
    const py = y + Math.sin(t * Math.PI) * depth * (0.7 + rand() * 0.3);
    g.lineTo(px, py);
  }
  g.lineTo(x + w / 2, y);
  g.closePath();
  g.fill();
  // Grass cap.
  g.fillStyle = grass;
  g.beginPath();
  g.ellipse(x, y, w / 2 + 4, 9 + w * 0.03, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = grassDark;
  g.beginPath();
  g.ellipse(x, y + 5, w / 2 + 2, 5, 0, 0, Math.PI);
  g.fill();
  // Waterfall.
  if (water) {
    const wx = x + (rand() - 0.3) * w * 0.4;
    const fall = 140 + rand() * 120;
    const wg = g.createLinearGradient(0, y, 0, y + fall);
    wg.addColorStop(0, 'rgba(220, 240, 255, 0.95)');
    wg.addColorStop(1, 'rgba(220, 240, 255, 0)');
    g.fillStyle = wg;
    g.fillRect(wx - 6, y, 12, fall);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillRect(wx - 2, y, 3, fall * 0.8);
  }
  // Little trees.
  for (let k = 0; k < trees; k++) {
    const tx = x - w * 0.35 + rand() * w * 0.7;
    const r = 10 + rand() * 10;
    g.fillStyle = '#6b4a35';
    g.fillRect(tx - 2, y - r - 4, 4, r + 4);
    leafBall(g, tx, y - r - 8, r, '#b9e58a', '#5fae55', '#2f6e3a');
  }
}

// ---------- page themes ----------

function forestLayers(width, seed) {
  const rand = rng(seed * 977 + 11);
  const layers = [];

  // Far mountains with a castle.
  let f = 0.12, w = width * f + MAX_VIEW, c = makeCanvas(w), g = c.getContext('2d');
  ridge(g, w, 250, 40, 0.004, '#a9b3df', rand);
  ridge(g, w, 285, 30, 0.006, '#93a2d4', rand);
  for (let x = 400; x < w; x += 1400 + rand() * 600) castle(g, x, 300, 0.7, '#8592c9', '#7a6fc0', '#ffe9a8', rand);
  mist(g, w, 320, 40, 'rgba(255, 240, 220, 0.6)');
  layers.push({ canvas: c, factor: f });

  // Rolling hills with woods.
  f = 0.3; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  ridge(g, w, 335, 28, 0.005, '#7fb58a', rand);
  for (let x = 0; x < w; x += 18) {
    const y = 330 + Math.sin(x * 0.01) * 16;
    if (rand() < 0.55) leafBall(g, x, y - rand() * 10, 12 + rand() * 12, '#9fd39a', '#5c9c6c', '#3c7155');
  }
  ridge(g, w, 370, 20, 0.007, '#5e9a6a', rand);
  mist(g, w, 385, 30, 'rgba(255, 245, 225, 0.45)');
  layers.push({ canvas: c, factor: f });

  // Big storybook trees with lanterns.
  f = 0.55; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  for (let x = 60; x < w; x += 170 + rand() * 90) {
    const base = 500;
    const h = 230 + rand() * 120;
    const top = base - h;
    const tg = g.createLinearGradient(x - 12, 0, x + 12, 0);
    tg.addColorStop(0, '#8a5b3c');
    tg.addColorStop(1, '#4e3121');
    g.fillStyle = tg;
    g.beginPath();
    g.moveTo(x - 14, base);
    g.quadraticCurveTo(x - 6, top + h * 0.5, x - 5, top + 40);
    g.lineTo(x + 5, top + 40);
    g.quadraticCurveTo(x + 6, top + h * 0.5, x + 14, base);
    g.closePath();
    g.fill();
    const n = 9 + Math.floor(rand() * 5);
    for (let k = 0; k < n; k++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * 55;
      leafBall(g, x + Math.cos(a) * d * 1.3, top + 40 + Math.sin(a) * d * 0.8, 28 + rand() * 22,
        '#c4ec8c', '#5fae55', '#2c6638');
    }
    if (rand() < 0.45) {
      const lx = x + (rand() < 0.5 ? -1 : 1) * (40 + rand() * 30);
      const ly = top + 90 + rand() * 40;
      g.strokeStyle = '#3b2a1e';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(lx, ly - 24);
      g.lineTo(lx, ly - 8);
      g.stroke();
      glow(g, lx, ly, 40, 'rgba(255, 200, 100, 1)', 0.55);
      g.fillStyle = '#ffcf6b';
      g.fillRect(lx - 5, ly - 8, 10, 13);
      g.fillStyle = '#3b2a1e';
      g.fillRect(lx - 6, ly - 10, 12, 3);
      g.fillRect(lx - 6, ly + 4, 12, 2);
    }
    for (let k = 0; k < 3; k++) leafBall(g, x - 50 + rand() * 100, base - 10, 16 + rand() * 12, '#a8dc82', '#4f9a4c', '#2a5e34');
  }
  layers.push({ canvas: c, factor: f });
  return layers;
}

function cloudLayers(width, seed) {
  const rand = rng(seed * 577 + 3);
  const layers = [];
  const islandOpts = (water, trees) => ({
    grass: '#8fd16a', grassDark: '#5a9e48', rock: '#b09a8a', rockDark: '#6e5b6e', water, trees,
  });

  let f = 0.1, w = width * f + MAX_VIEW, c = makeCanvas(w), g = c.getContext('2d');
  for (let x = 200; x < w; x += 900 + rand() * 500) {
    floatingIsland(g, x, 330, 220, rand, { ...islandOpts(true, 0), grass: '#c3b6e6', grassDark: '#a99bd6', rock: '#b4a6d8', rockDark: '#9a8cc8' });
    castle(g, x, 330, 0.75, '#b8acdf', '#9d8bd6', '#fff0c0', rand);
  }
  layers.push({ canvas: c, factor: f });

  f = 0.28; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  g.globalAlpha = 0.85;
  for (let x = 100; x < w; x += 380 + rand() * 300) {
    floatingIsland(g, x, 120 + rand() * 120, 80 + rand() * 70, rand, islandOpts(rand() < 0.6, 2));
  }
  g.globalAlpha = 1;
  // Haze so the far islands sit behind the walkable clouds.
  g.fillStyle = 'rgba(200, 150, 220, 0.18)';
  g.fillRect(0, 0, w, H);
  layers.push({ canvas: c, factor: f });

  // Sea of clouds at the bottom.
  f = 0.55; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  for (let row = 0; row < 2; row++) {
    for (let x = -40; x < w + 60; x += 50 + rand() * 40) {
      const y = 470 + row * 40 + rand() * 20;
      const r = 50 + rand() * 40;
      const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.5, r * 0.1, x, y, r);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.6, row ? '#f6e6f2' : '#fdf3f7');
      gr.addColorStop(1, '#a98fd0');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  layers.push({ canvas: c, factor: f });
  return layers;
}

function lairLayers(width, seed) {
  const rand = rng(seed * 313 + 7);
  const layers = [];

  let f = 0.05, w = width * f + MAX_VIEW, c = makeCanvas(w), g = c.getContext('2d');
  for (let i = 0; i < w * 0.12; i++) {
    const r = rand();
    g.fillStyle = `rgba(255, 245, 220, ${0.3 + r * 0.6})`;
    g.fillRect(rand() * w, rand() * 300, r < 0.9 ? 1.2 : 2.4, r < 0.9 ? 1.2 : 2.4);
  }
  layers.push({ canvas: c, factor: f });

  f = 0.15; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  ridge(g, w, 300, 50, 0.005, '#3a2a5e', rand, 14);
  for (let x = 500; x < w; x += 1200 + rand() * 500) castle(g, x, 300, 0.9, '#2a1d47', '#3a2766', '#c792ff', rand);
  mist(g, w, 330, 50, 'rgba(150, 100, 200, 0.35)');
  layers.push({ canvas: c, factor: f });

  f = 0.35; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  ridge(g, w, 380, 25, 0.008, '#2c2048', rand, 8);
  for (let x = 80; x < w; x += 160 + rand() * 120) {
    // Twisted dead tree.
    g.strokeStyle = '#21183a';
    g.lineCap = 'round';
    const h = 110 + rand() * 90;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x, 390);
    g.quadraticCurveTo(x + 20, 390 - h * 0.5, x - 5, 390 - h);
    g.stroke();
    g.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const by = 390 - h * (0.4 + k * 0.15);
      const dir = k % 2 ? 1 : -1;
      g.beginPath();
      g.moveTo(x + 6, by);
      g.quadraticCurveTo(x + dir * 25, by - 20, x + dir * (35 + rand() * 15), by - 10);
      g.stroke();
    }
    if (rand() < 0.5) {
      const cx = x + 30 + rand() * 40;
      glow(g, cx, 380, 30, 'rgba(110, 240, 220, 1)', 0.6);
      g.fillStyle = '#8ff0e6';
      g.beginPath();
      g.moveTo(cx - 6, 392); g.lineTo(cx - 1, 360); g.lineTo(cx + 5, 392);
      g.fill();
    }
  }
  layers.push({ canvas: c, factor: f });

  f = 0.6; w = width * f + MAX_VIEW; c = makeCanvas(w); g = c.getContext('2d');
  for (let x = 20; x < w; x += 70 + rand() * 90) {
    const len = 30 + rand() * 130;
    const wd = 8 + rand() * 14;
    g.fillStyle = '#140d26';
    g.beginPath();
    g.moveTo(x - wd, 0);
    g.quadraticCurveTo(x - wd * 0.3, len * 0.7, x, len);
    g.quadraticCurveTo(x + wd * 0.3, len * 0.7, x + wd, 0);
    g.fill();
  }
  layers.push({ canvas: c, factor: f });
  return layers;
}

// Depth of field: the farther a layer, the softer it is.
function soften(layer) {
  const px = 2.4 * Math.pow(1 - layer.factor, 1.5);
  const c = makeCanvas(layer.canvas.width);
  const g = c.getContext('2d');
  g.filter = `blur(${px.toFixed(2)}px)`;
  g.drawImage(layer.canvas, 0, 0);
  return { canvas: c, factor: layer.factor };
}

const cache = new Map();
// The far scenery of a page painted in code (by theme), as offscreen canvases for parallax.
export function backdropLayers(theme, width, seed) {
  // The far layers wrap around (see draw.background): long pages reuse a 4200-wide painting.
  width = Math.min(width, 4200);
  const key = `${theme}:${width}:${seed}`;
  if (!cache.has(key)) {
    const make = theme === 'forest' ? forestLayers : theme === 'clouds' ? cloudLayers : lairLayers;
    cache.set(key, make(width, seed).map(soften));
  }
  return cache.get(key);
}

// Out-of-focus plants (or clouds) at the bottom edge, in front of everything.
function paintForeground(theme, width, seed) {
  const factor = 1.25;
  const rand = rng(seed * 101 + 5);
  // It repeats (see draw.foreground), so it never needs to be wider than this.
  const w = Math.min(width, 4200) * factor + MAX_VIEW;
  const c = makeCanvas(w);
  const g = c.getContext('2d');
  for (let x = 200 + rand() * 300; x < w - 200; x += 450 + rand() * 650) {
    if (theme === 'clouds') {
      for (let k = 0; k < 4; k++) {
        const r = 30 + rand() * 30;
        g.fillStyle = 'rgba(255, 245, 250, 0.9)';
        g.beginPath();
        g.arc(x + k * 34, H + 10 - rand() * 18, r, 0, Math.PI * 2);
        g.fill();
      }
      continue;
    }
    const dark = theme === 'lair' ? '#0b0616' : '#163020';
    const mid = theme === 'lair' ? '#1c1230' : '#22472c';
    for (let k = 0; k < 7; k++) {
      const bx = x + (rand() - 0.5) * 120;
      const h = 30 + rand() * 45;
      const lean = (rand() - 0.5) * 30;
      g.fillStyle = k % 2 ? dark : mid;
      g.beginPath();
      g.moveTo(bx - 9, H);
      g.quadraticCurveTo(bx + lean * 0.3, H - h * 0.6, bx + lean, H - h);
      g.quadraticCurveTo(bx + lean * 0.4 + 6, H - h * 0.5, bx + 9, H);
      g.closePath();
      g.fill();
    }
    g.fillStyle = dark;
    g.beginPath();
    g.ellipse(x, H + 6, 80 + rand() * 40, 22, 0, 0, Math.PI * 2);
    g.fill();
  }
  const out = makeCanvas(w);
  const o = out.getContext('2d');
  o.filter = 'blur(3px)';
  o.drawImage(c, 0, 0);
  return { canvas: out, factor };
}

// Out-of-focus plants or clouds along the bottom edge, in front of everything.
export function foregroundLayer(theme, width, seed) {
  const key = `fg:${theme}:${width}:${seed}`;
  if (!cache.has(key)) cache.set(key, paintForeground(theme, width, seed));
  return cache.get(key);
}

export const SKIES = {
  forest: ['#8ec5e8', '#ffe6b0', '#ffd08a'],
  clouds: ['#2f3f9e', '#b07fd0', '#ffbf7a'],
  lair: ['#160f2e', '#3f2864', '#7a4f92'],
};
