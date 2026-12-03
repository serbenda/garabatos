// All the drawing. The look is an illustrated storybook: watercolour washes, pen outlines and magic ink.

const H = 540;
export const FONT = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", "Comic Neue", cursive';
const PEN = '#2b2f5c';
const INK = '#5b3fa8';
const GOLD = '#e0b43a';

const THEMES = {
  forest: {
    sky: ['#fdf6e3', '#f4ead0'], earth: '#e6d3a8', band: '#8cbf73', hatch: 'rgba(120, 90, 50, 0.18)',
  },
  clouds: {
    sky: ['#dfe9fb', '#fbe8ef'], earth: '#f5f7ff', band: '#a9c1ec', hatch: 'rgba(80, 100, 170, 0.14)',
  },
  lair: {
    sky: ['#b9a7cf', '#ece2ea'], earth: '#8d7aa6', band: '#4b3a66', hatch: 'rgba(30, 20, 50, 0.25)',
  },
};

// Deterministic noise so the scenery never flickers.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function line(ctx, points, color, width, alpha = 1) {
  if (points.length < 2) return;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Pen line with a faint second pass, like ink that bled a little.
function pen(ctx, points, color, width, closed = false) {
  const pts = closed ? points.concat([points[0]]) : points;
  line(ctx, pts, color, width);
  line(ctx, pts.map((p) => ({ x: p.x + 0.8, y: p.y + 0.6 })), color, width * 0.45, 0.35);
}

// Watercolour blob: two irregular layers plus a darker dried edge.
function blob(ctx, cx, cy, rx, ry, color, seed, alpha = 0.5) {
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const f = 1 + (hash(seed * 31 + (i % n) + k * 7) - 0.5) * 0.22;
      const x = cx + Math.cos(a) * rx * f + k * 2;
      const y = cy + Math.sin(a) * ry * f + k * 1.5;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.globalAlpha = alpha * (k ? 0.55 : 1);
    ctx.fillStyle = color;
    ctx.fill();
    if (k === 0) {
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function glow(ctx, x, y, r, color, alpha = 0.6) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr = i % 2 === 0 ? r : r * 0.38;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function ellipsePoints(cx, cy, rx, ry, step = 0.3) {
  const pts = [];
  for (let a = 0; a < Math.PI * 2; a += step) pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  return pts;
}

function text(ctx, str, x, y, size, color, align = 'center', outline = null) {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = size / 6;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---------- paper ----------

let grain = null;
function paperGrain(ctx) {
  if (!grain) {
    const c = document.createElement('canvas');
    c.width = c.height = 220;
    const g = c.getContext('2d');
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(90,70,40,0.05)' : 'rgba(255,255,255,0.08)';
      g.fillRect(Math.random() * 220, Math.random() * 220, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5);
    }
    g.strokeStyle = 'rgba(90,70,40,0.05)';
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 220, y = Math.random() * 220, a = Math.random() * Math.PI;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
      g.stroke();
    }
    grain = ctx.createPattern(c, 'repeat');
  }
  return grain;
}

function paperFinish(ctx, viewW) {
  ctx.fillStyle = paperGrain(ctx);
  ctx.fillRect(0, 0, viewW, H);
  const v = ctx.createRadialGradient(viewW / 2, H / 2, H * 0.45, viewW / 2, H / 2, Math.max(viewW, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(70, 50, 30, 0.16)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, viewW, H);
}

// ---------- background ----------

export function background(ctx, theme, camX, viewW, seed = 0, time = 0) {
  const t = THEMES[theme];
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, t.sky[0]);
  sky.addColorStop(1, t.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, H);

  if (theme === 'forest') forestBackdrop(ctx, camX, viewW, seed, time);
  else if (theme === 'clouds') cloudBackdrop(ctx, camX, viewW, seed, time);
  else lairBackdrop(ctx, camX, viewW, seed, time);
}

function layer(camX, factor, spacing, viewW, fn) {
  const off = camX * factor;
  const first = Math.floor(off / spacing) - 1;
  const last = Math.ceil((off + viewW) / spacing) + 1;
  for (let i = first; i <= last; i++) fn(i, i * spacing - off);
}

function hills(ctx, camX, viewW, factor, baseY, amp, color, alpha) {
  const off = camX * factor;
  ctx.beginPath();
  ctx.moveTo(-10, H);
  for (let x = -10; x <= viewW + 20; x += 16) {
    const wx = x + off;
    ctx.lineTo(x, baseY + Math.sin(wx * 0.0042) * amp + Math.sin(wx * 0.011 + 1) * amp * 0.4);
  }
  ctx.lineTo(viewW + 20, H);
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function forestBackdrop(ctx, camX, viewW, seed, time) {
  // Warm sun.
  glow(ctx, viewW * 0.78, 110, 120, 'rgba(255, 220, 150, 0.9)', 0.6);
  hills(ctx, camX, viewW, 0.15, 330, 34, '#c9dcb4', 0.6);
  hills(ctx, camX, viewW, 0.3, 380, 28, '#a9cc92', 0.55);
  // Round storybook trees.
  layer(camX, 0.5, 160, viewW, (i, x) => {
    const r = hash(i + seed * 50);
    const base = 470;
    const h = 120 + r * 90;
    const top = base - h;
    line(ctx, [{ x, y: base }, { x: x + 2, y: top + 30 }], '#8a6a4a', 6, 0.55);
    const greens = ['#6fa860', '#93c47d', '#4f8a52'];
    for (let k = 0; k < 3; k++) {
      const ox = (hash(i * 3 + k) - 0.5) * 40;
      const oy = (hash(i * 5 + k) - 0.5) * 30;
      blob(ctx, x + ox, top + 20 + oy, 34 + r * 12, 28 + r * 10, greens[k], i * 9 + k, 0.42);
    }
  });
  // Fireflies.
  for (let i = 0; i < 9; i++) {
    const x = ((hash(i) * viewW * 1.4 - camX * 0.7) % (viewW + 40) + viewW + 40) % (viewW + 40) - 20;
    const y = 180 + hash(i + 9) * 220 + Math.sin(time * 1.5 + i) * 14;
    const a = 0.4 + Math.sin(time * 3 + i * 2) * 0.35;
    glow(ctx, x, y, 12, 'rgba(255, 230, 120, 1)', Math.max(0, a));
  }
}

function cloudBackdrop(ctx, camX, viewW, seed, time) {
  // Faraway fairy tower.
  layer(camX, 0.12, 900, viewW, (i, x) => {
    const r = hash(i + 3);
    if (r < 0.35) return;
    const y = 470;
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#c9d4ef';
    ctx.fillRect(x - 22, y - 260, 44, 260);
    ctx.fillRect(x + 22, y - 170, 26, 170);
    ctx.fillStyle = '#b6a3e0';
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 260); ctx.lineTo(x, y - 340); ctx.lineTo(x + 30, y - 260); ctx.closePath();
    ctx.moveTo(x + 18, y - 170); ctx.lineTo(x + 35, y - 215); ctx.lineTo(x + 52, y - 170); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (let k = 0; k < 4; k++) ctx.fillRect(x - 5, y - 230 + k * 50, 10, 16);
    ctx.globalAlpha = 1;
  });
  layer(camX, 0.3, 240, viewW, (i, x) => {
    const r = hash(i + seed * 13);
    const y = 90 + r * 200;
    blob(ctx, x, y + 8, 70 + r * 30, 22, '#b7c7ea', i * 4, 0.35);
    blob(ctx, x - 25, y, 40, 26, '#ffffff', i * 4 + 1, 0.8);
    blob(ctx, x + 22, y - 8, 46, 32, '#ffffff', i * 4 + 2, 0.8);
    blob(ctx, x + 60, y + 4, 34, 22, '#ffffff', i * 4 + 3, 0.8);
  });
  // Birds.
  for (let i = 0; i < 4; i++) {
    const x = ((i * 300 + time * 30 - camX * 0.4) % (viewW + 100) + viewW + 100) % (viewW + 100) - 50;
    const y = 120 + i * 35 + Math.sin(time * 2 + i) * 6;
    const f = Math.sin(time * 8 + i) * 4;
    line(ctx, [{ x: x - 8, y: y - f }, { x, y }, { x: x + 8, y: y - f }], '#6b7aa8', 1.6, 0.7);
  }
}

function lairBackdrop(ctx, camX, viewW, seed, time) {
  glow(ctx, viewW - 140, 100, 90, 'rgba(255, 250, 230, 0.9)', 0.5);
  ctx.fillStyle = '#f6f0e0';
  ctx.beginPath();
  ctx.arc(viewW - 140, 100, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9a7cf';
  ctx.beginPath();
  ctx.arc(viewW - 128, 92, 28, 0, Math.PI * 2);
  ctx.fill();
  hills(ctx, camX, viewW, 0.2, 360, 40, '#9a86b5', 0.45);
  // Ink drips from the top of the page.
  layer(camX, 0.4, 130, viewW, (i, x) => {
    const r = hash(i + seed * 7);
    const len = 40 + r * 120;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#2a2140';
    ctx.beginPath();
    ctx.moveTo(x - 14, 0);
    ctx.quadraticCurveTo(x - 5, len * 0.6, x, len);
    ctx.quadraticCurveTo(x + 5, len * 0.6, x + 14, 0);
    ctx.fill();
    const drop = (time * 40 + r * 200) % 300;
    ctx.beginPath();
    ctx.arc(x, len + drop, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  // Glowing mushrooms in the dark.
  layer(camX, 0.55, 210, viewW, (i, x) => {
    const r = hash(i + 77);
    const y = 455;
    const pulse = 0.5 + Math.sin(time * 2 + i) * 0.25;
    glow(ctx, x, y - 20, 34, 'rgba(120, 240, 220, 1)', pulse * 0.6);
    line(ctx, [{ x, y }, { x: x + 2, y: y - 18 - r * 10 }], '#d9f5ee', 4, 0.7);
    ctx.fillStyle = 'rgba(110, 225, 210, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 18 - r * 10, 13, 8, 0, Math.PI, 0);
    ctx.fill();
  });
}

// ---------- world ----------

let hatchCache = {};
function hatchPattern(ctx, color) {
  if (!hatchCache[color]) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    g.strokeStyle = color;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(0, 16);
    g.lineTo(16, 0);
    g.stroke();
    hatchCache[color] = ctx.createPattern(c, 'repeat');
  }
  return hatchCache[color];
}

function groundPath(ctx, pts, down = H + 40) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, down);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.lineTo(pts[pts.length - 1].x, down);
  ctx.closePath();
}

export function terrain(ctx, t, theme) {
  const pts = t.points;
  const th = THEMES[theme];
  if (t.style === 'ground') {
    groundPath(ctx, pts);
    ctx.fillStyle = th.earth;
    ctx.fill();
    ctx.fillStyle = hatchPattern(ctx, th.hatch);
    ctx.fill();
    // Soft coloured band under the edge.
    line(ctx, pts.map((p) => ({ x: p.x, y: p.y + 7 })), th.band, 14, 0.5);
    line(ctx, pts.map((p) => ({ x: p.x, y: p.y + 4 })), th.band, 6, 0.5);
    pen(ctx, pts, PEN, 3.2);
    groundDecor(ctx, pts, theme);
  } else {
    const x1 = pts[0].x, x2 = pts[pts.length - 1].x, y = pts[0].y;
    const n = Math.max(2, Math.round((x2 - x1) / 42));
    const step = (x2 - x1) / n;
    // Fluffy body under the walkable top.
    for (let i = 0; i < n; i++) {
      const bx = x1 + step * (i + 0.5);
      blob(ctx, bx + 4, y + 22, step * 0.75, 15, '#b7c7ea', Math.round(x1) + i, 0.45);
      blob(ctx, bx, y + 12, step * 0.7, 16, '#ffffff', Math.round(x1) + i + 50, 0.95);
    }
    ctx.beginPath();
    ctx.moveTo(x1, y);
    for (let i = 0; i < n; i++) ctx.arc(x1 + step * (i + 0.5), y + 5, step / 2, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.95;
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(x1 + step * (i + 0.5), y + 9, step / 2.4, 0.2, Math.PI - 0.2);
      ctx.strokeStyle = 'rgba(150, 170, 220, 0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x1, y);
    for (let i = 0; i < n; i++) ctx.arc(x1 + step * (i + 0.5), y + 5, step / 2, Math.PI, 0, true);
    ctx.strokeStyle = '#7d93c4';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    pen(ctx, pts, PEN, 3);
  }
}

function groundDecor(ctx, pts, theme) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (Math.abs(b.y - a.y) > Math.abs(b.x - a.x)) continue;
    for (let x = a.x + 20; x < b.x - 10; x += 34) {
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      const r = hash(Math.round(x) * 0.37);
      if (theme === 'forest') {
        if (r < 0.45) line(ctx, [{ x: x - 5, y: y - 9 }, { x, y }, { x: x + 4, y: y - 11 }], '#4f8a45', 1.8);
        else if (r < 0.72) flower(ctx, x, y, r);
        else if (r < 0.8) toadstool(ctx, x, y);
      } else if (theme === 'lair') {
        if (r < 0.3) crystal(ctx, x, y, r);
      } else if (r < 0.25) {
        star(ctx, x, y - 8, 3.5, '#f3c95c');
      }
    }
  }
}

function flower(ctx, x, y, r) {
  const colors = ['#f28cab', '#f5c542', '#8fb3f0', '#c79bf2'];
  const c = colors[Math.floor(r * 40) % colors.length];
  line(ctx, [{ x, y }, { x: x + 1, y: y - 13 }], '#4f8a45', 1.6);
  ctx.fillStyle = c;
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + 1 + Math.cos(a) * 3.5, y - 14 + Math.sin(a) * 3.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x + 1, y - 14, 2, 0, Math.PI * 2);
  ctx.fill();
}

function toadstool(ctx, x, y) {
  ctx.fillStyle = '#fbf0dc';
  ctx.fillRect(x - 2, y - 9, 4, 9);
  ctx.fillStyle = '#d9534f';
  ctx.beginPath();
  ctx.ellipse(x, y - 9, 8, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x - 3, y - 11, 1.4, 0, Math.PI * 2);
  ctx.arc(x + 3, y - 12, 1.2, 0, Math.PI * 2);
  ctx.fill();
}

function crystal(ctx, x, y, r) {
  glow(ctx, x, y - 10, 18, 'rgba(140, 240, 230, 1)', 0.45);
  ctx.fillStyle = 'rgba(143, 227, 224, 0.9)';
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x - 2, y - 16 - r * 10);
  ctx.lineTo(x + 3, y);
  ctx.moveTo(x + 1, y);
  ctx.lineTo(x + 6, y - 10);
  ctx.lineTo(x + 9, y);
  ctx.fill();
}

export function thorns(ctx, th) {
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#3f5f3f';
  ctx.fillRect(th.x1, th.y + 4, th.x2 - th.x1, 60);
  ctx.globalAlpha = 1;
  for (let x = th.x1; x < th.x2; x += 26) {
    const r = hash(x);
    ctx.beginPath();
    ctx.arc(x + 13, th.y + 4, 13, Math.PI, 0);
    ctx.strokeStyle = '#2f5a3a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#2f5a3a';
    for (const s of [-1, 0, 1]) {
      const sx = x + 13 + s * 9, sy = th.y - 8 + Math.abs(s) * 4;
      ctx.beginPath();
      ctx.moveTo(sx - 3, sy + 3);
      ctx.lineTo(sx, sy - 7);
      ctx.lineTo(sx + 3, sy + 3);
      ctx.fill();
    }
    if (r > 0.5) {
      ctx.fillStyle = '#7a3e9c';
      ctx.beginPath();
      ctx.arc(x + 6, th.y + 6, 3, 0, Math.PI * 2);
      ctx.arc(x + 10, th.y + 9, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function hints(ctx, list) {
  for (const h of list) text(ctx, h.text, h.x, h.y, 19, '#5d4a86', 'left', 'rgba(255,250,240,0.7)');
}

export function portal(ctx, p, time) {
  const cx = p.x, cy = p.y - 50;
  glow(ctx, cx, cy, 90, 'rgba(230, 200, 255, 1)', 0.55 + Math.sin(time * 2) * 0.1);
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
  g.addColorStop(0, 'rgba(255, 244, 200, 1)');
  g.addColorStop(0.5, 'rgba(190, 150, 250, 0.8)');
  g.addColorStop(1, 'rgba(91, 63, 168, 0.2)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 30, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3; a += 0.15) {
      const r = 3 + a * 6.5;
      const ang = a + time * 2.2 + k * 2.1;
      const x = cx + Math.cos(ang) * r * 0.6;
      const y = cy + Math.sin(ang) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = k === 1 ? '#ffffff' : INK;
    ctx.globalAlpha = 0.45;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Stone arch.
  ctx.strokeStyle = '#8b7d6b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 54, 0, Math.PI * 0.95, Math.PI * 2.05);
  ctx.stroke();
  pen(ctx, ellipsePoints(cx, cy, 30, 50, 0.25), GOLD, 2.2, true);
  for (let i = 0; i < 5; i++) {
    const a = time * 1.3 + (i * Math.PI * 2) / 5;
    star(ctx, cx + Math.cos(a) * 44, cy + Math.sin(a) * 64, 3.5 + Math.sin(time * 4 + i), GOLD);
  }
}

export function inkDrop(ctx, d, time) {
  const y = d.y + Math.sin(time * 3 + d.x) * 4;
  glow(ctx, d.x, y, 26, 'rgba(180, 140, 255, 1)', 0.45);
  const g = ctx.createLinearGradient(d.x - 8, y - 14, d.x + 8, y + 10);
  g.addColorStop(0, '#9a76e8');
  g.addColorStop(1, '#4a2f94');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(d.x, y - 15);
  ctx.quadraticCurveTo(d.x + 9, y - 3, d.x + 8, y + 3);
  ctx.arc(d.x, y + 3, 8, 0, Math.PI);
  ctx.quadraticCurveTo(d.x - 9, y - 3, d.x, y - 15);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.ellipse(d.x - 3, y, 2, 3.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  star(ctx, d.x + 10, y - 12, 3 + Math.sin(time * 5) * 1.5, GOLD);
}

// Magic ink: a golden ribbon traced by the wand, with a dark edge, a light core and twinkling glitter.
function magicInk(ctx, points, time, width = 4) {
  line(ctx, points, '#f5c84c', width + 8, 0.16);
  line(ctx, points, '#8a5a10', width + 2);
  line(ctx, points, '#f2b93b', width);
  line(ctx, points.map((p) => ({ x: p.x - 0.5, y: p.y - 0.8 })), '#fff1bf', width * 0.35, 0.95);
  let acc = 0;
  for (let i = 1; i < points.length; i++) {
    acc += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    if (acc > 34) {
      acc = 0;
      const tw = Math.sin(time * 4 + i * 1.7);
      if (tw > 0) star(ctx, points[i].x, points[i].y - 4, 1.5 + tw * 2.8, i % 3 ? '#fff6d0' : '#c9a8ff');
    }
  }
}

export function stroke(ctx, s, time = 0) {
  if (s.kind === 'line') {
    magicInk(ctx, s.points, time);
    return;
  }
  // Spring: a magic coil under a big storybook mushroom cap.
  const b = s.box;
  const cx = (b.minX + b.maxX) / 2;
  const squash = 1 - s.squash * 1.6;
  ctx.fillStyle = '#fbf0dc';
  ctx.fillRect(cx - 7, b.minY, 14, b.h);
  line(ctx, [{ x: cx - 7, y: b.minY }, { x: cx - 7, y: b.maxY }], PEN, 1.5, 0.6);
  line(ctx, [{ x: cx + 7, y: b.minY }, { x: cx + 7, y: b.maxY }], PEN, 1.5, 0.6);
  magicInk(ctx, s.points, time, 3);
  const rx = Math.max(30, b.w * 0.65);
  const ry = 20 * squash;
  const g = ctx.createLinearGradient(0, b.minY - ry, 0, b.minY);
  g.addColorStop(0, '#f0706a');
  g.addColorStop(1, '#c23b3b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, b.minY, rx, ry, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8ec';
  for (const [dx, dy, r] of [[-0.5, -0.4, 4.5], [0.05, -0.72, 4], [0.52, -0.35, 4.5], [-0.15, -0.25, 2.5]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * rx, b.minY + dy * ry, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(cx, b.minY, rx, ry, 0, Math.PI, 0);
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, [{ x: cx - rx, y: b.minY }, { x: cx + rx, y: b.minY }], PEN, 2);
}

export function liveStroke(ctx, points, time) {
  ctx.save();
  ctx.shadowColor = '#ffd36b';
  ctx.shadowBlur = 14;
  magicInk(ctx, points, time);
  ctx.restore();
  const tip = points[points.length - 1];
  glow(ctx, tip.x, tip.y, 22, 'rgba(255, 230, 150, 1)', 0.8);
  star(ctx, tip.x, tip.y, 5 + Math.sin(time * 20) * 2, GOLD);
}

// ---------- characters ----------

// Garabato, the apprentice wizard. Drawn around his feet so it can be scaled on the title screen.
function garabato(ctx, cx, feet, f, phase, moving, airborne, time) {
  const swing = moving ? Math.sin(phase) * 6 : airborne ? 4 : 0;
  const bob = moving ? -Math.abs(Math.sin(phase)) * 2 : 0;
  const y = feet - 46 + bob;
  const CLOAK = '#34479a';
  const CLOAK_DARK = '#232f6e';
  const HAIR = '#8a4b24';

  // Cloak flowing behind.
  const wave = Math.sin(time * 7) * 2;
  ctx.fillStyle = CLOAK_DARK;
  ctx.beginPath();
  ctx.moveTo(cx - f * 2, y + 20);
  ctx.quadraticCurveTo(cx - f * 16, y + 28 + wave, cx - f * 17 - swing * 0.4, feet - 6 - wave);
  ctx.lineTo(cx - f * 4, feet - 8);
  ctx.closePath();
  ctx.fill();

  // Boots.
  ctx.fillStyle = '#5a3420';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * 4 + swing * s + f * 1.5, feet - 3, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tunic and cloak front with gold trim.
  ctx.fillStyle = '#d9c39a';
  ctx.fillRect(cx - 5, y + 22, 10, 18);
  const robe = ctx.createLinearGradient(0, y + 20, 0, feet);
  robe.addColorStop(0, '#4560bd');
  robe.addColorStop(1, CLOAK);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(cx - 7, y + 20);
  ctx.lineTo(cx + 7, y + 20);
  ctx.quadraticCurveTo(cx + 13, y + 33, cx + 11 + swing * 0.3, feet - 5);
  ctx.lineTo(cx + f * 3, feet - 7);
  ctx.lineTo(cx - 11 + swing * 0.3, feet - 5);
  ctx.quadraticCurveTo(cx - 13, y + 33, cx - 7, y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  star(ctx, cx - f * 5, y + 35, 2.4, GOLD);
  // Brooch.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx + f * 2, y + 22, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Arm raised with the wand and its golden trail.
  const hand = { x: cx + f * 12, y: y + 22 };
  line(ctx, [{ x: cx + f * 3, y: y + 25 }, hand], CLOAK, 4.5);
  ctx.fillStyle = '#ffd9bf';
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  const tip = { x: hand.x + f * 9, y: hand.y - 14 };
  line(ctx, [hand, tip], '#6b4226', 2.6);
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = tip.x - f * t * 22;
    const yy = tip.y - 4 + Math.sin(t * 6 + time * 6) * 5 * t;
    if (i === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  glow(ctx, tip.x, tip.y, 14, 'rgba(255, 225, 140, 1)', 0.9);
  star(ctx, tip.x, tip.y, 3.5 + Math.sin(time * 9), '#fff3c4');

  // Head with brown hair and freckles.
  const hy = y + 12;
  ctx.fillStyle = HAIR;
  ctx.beginPath();
  ctx.arc(cx - f * 1.5, hy - 1, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9bf';
  ctx.beginPath();
  ctx.arc(cx + f * 1, hy + 1, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Fringe.
  ctx.fillStyle = HAIR;
  ctx.beginPath();
  ctx.moveTo(cx - 9, hy - 3);
  ctx.quadraticCurveTo(cx + f * 2, hy - 11, cx + f * 10, hy - 4);
  ctx.lineTo(cx + f * 5, hy - 5);
  ctx.lineTo(cx + f * 3, hy - 2);
  ctx.lineTo(cx, hy - 5);
  ctx.closePath();
  ctx.fill();
  // Ear.
  ctx.fillStyle = '#f7c9ab';
  ctx.beginPath();
  ctx.ellipse(cx - f * 7, hy + 2, 2.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye with a shine, cheek, freckles and a happy open mouth.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(cx + f * 5, hy, 2.6, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1d14';
  ctx.beginPath();
  ctx.ellipse(cx + f * 5.6, hy + 0.4, 1.7, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + f * 5, hy - 0.6, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 120, 110, 0.4)';
  ctx.beginPath();
  ctx.arc(cx + f * 2.5, hy + 5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c47a52';
  for (const [dx, dy] of [[0.5, 3.4], [2.6, 2.6], [4.2, 3.6]]) {
    ctx.beginPath();
    ctx.arc(cx + f * dx, hy + dy, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8c2f2f';
  ctx.beginPath();
  ctx.ellipse(cx + f * 6.5, hy + 5.5, 2.2, 1.6, 0, 0, Math.PI);
  ctx.fill();

  // Big starry hat with a curled tip.
  const hatG = ctx.createLinearGradient(cx, y - 26, cx, y + 4);
  hatG.addColorStop(0, '#4c5cc0');
  hatG.addColorStop(1, '#2c3678');
  ctx.fillStyle = hatG;
  ctx.beginPath();
  ctx.moveTo(cx - 10, y + 3);
  ctx.quadraticCurveTo(cx - f * 3, y - 12, cx - f * 8, y - 20);
  ctx.quadraticCurveTo(cx - f * 13, y - 28, cx - f * 18, y - 24);
  ctx.quadraticCurveTo(cx - f * 20, y - 19, cx - f * 16, y - 18);
  ctx.quadraticCurveTo(cx - f * 13, y - 19, cx - f * 13, y - 21);
  ctx.quadraticCurveTo(cx - f * 4, y - 14, cx + f * 1, y - 6);
  ctx.lineTo(cx + 11, y + 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#2c3678';
  ctx.beginPath();
  ctx.ellipse(cx, y + 3, 17, 4, f * -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  star(ctx, cx - f * 2, y - 4, 3.4, GOLD);
  star(ctx, cx + f * 4, y - 9 + 6, 2, GOLD);
  star(ctx, cx - f * 7, y - 15, 2.2, GOLD);
}

export function player(ctx, pl, time) {
  garabato(ctx, pl.x + pl.w / 2, pl.y + pl.h, pl.facing, pl.runPhase,
    pl.onGround && pl.vx !== 0, !pl.onGround, time);
}

export function enemy(ctx, e, time) {
  if (e.state === 'bubble') {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    const r = Math.max(e.w, e.h) * 0.75;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.8, 0.8);
    ctx.rotate(Math.sin(time * 2) * 0.3);
    ctx.translate(-cx, -cy);
    enemyBody(ctx, e, time);
    ctx.restore();
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.15)');
    g.addColorStop(0.8, 'rgba(200, 220, 255, 0.25)');
    g.addColorStop(1, 'rgba(240, 200, 120, 0.5)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.4, cy - r * 0.45, r * 0.16, r * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (e.state === 'squashed') {
    ctx.fillStyle = '#26305e';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h - 4, e.w * 0.75, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  enemyBody(ctx, e, time);
}

function enemyBody(ctx, e, time) {
  const cx = e.x + e.w / 2;
  if (e.kind === 'polilla') {
    const cy = e.y + e.h / 2;
    const flap = Math.abs(Math.sin(time * 14)) * 0.8 + 0.2;
    glow(ctx, cx, cy, 30, 'rgba(200, 170, 255, 1)', 0.35);
    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(150, 120, 210, 0.85)';
      ctx.beginPath();
      ctx.ellipse(cx + s * 12, cy - 4, 13, 10 * flap, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
      ctx.beginPath();
      ctx.arc(cx + s * 13, cy - 5, 3 * flap, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#26305e';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, [{ x: cx - 2, y: cy - 9 }, { x: cx - 7, y: cy - 17 }], PEN, 1.4);
    line(ctx, [{ x: cx + 2, y: cy - 9 }, { x: cx + 7, y: cy - 17 }], PEN, 1.4);
    eye(ctx, cx - 2.5, cy - 4, 2.4, 0);
    eye(ctx, cx + 2.5, cy - 4, 2.4, 0);
    return;
  }
  const big = e.kind === 'borron';
  const bottom = e.y + e.h;
  const wob = Math.sin(time * (big ? 3 : 6) + e.baseX) * (big ? 3 : 2);
  if (big) glow(ctx, cx, bottom - e.h / 2, e.w, 'rgba(60, 20, 90, 1)', 0.35);
  const body = ctx.createLinearGradient(0, e.y, 0, bottom);
  body.addColorStop(0, big ? '#3a2d66' : '#3b4a8c');
  body.addColorStop(1, big ? '#120d24' : '#1b2350');
  ctx.fillStyle = body;
  ctx.beginPath();
  const n = big ? 14 : 8;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const jag = big ? (i % 2 ? 7 : 0) : 0;
    const x = cx + Math.cos(a) * (e.w / 2 + jag * 0.3);
    const y = bottom - 6 + Math.sin(a) * (e.h - 6 + jag) + (i === 0 || i === n ? 0 : wob * Math.sin(i));
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  for (let i = 0; i <= 4; i++) {
    const x = cx + e.w / 2 - (i / 4) * e.w;
    ctx.lineTo(x, bottom - (i % 2 ? 0 : 5));
  }
  ctx.closePath();
  ctx.fill();
  // Glossy highlight.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx - e.w * 0.2, bottom - e.h * 0.78, e.w * 0.14, e.h * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fill();
  const look = e.dir || 0;
  const ey = bottom - e.h * 0.55;
  const er = big ? 9 : 5;
  eye(ctx, cx - e.w * 0.18, ey, er, look);
  eye(ctx, cx + e.w * 0.18, ey, er, look);
  if (big) {
    line(ctx, [{ x: cx - 30, y: ey - 16 }, { x: cx - 8, y: ey - 8 }], '#f0e6ff', 3.5);
    line(ctx, [{ x: cx + 30, y: ey - 16 }, { x: cx + 8, y: ey - 8 }], '#f0e6ff', 3.5);
    ctx.fillStyle = '#fffaf0';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 9 - 4, ey + 20);
      ctx.lineTo(cx + i * 9 + 4, ey + 20);
      ctx.lineTo(cx + i * 9, ey + 29);
      ctx.fill();
    }
    // Ink dripping from its body.
    ctx.fillStyle = '#120d24';
    for (let k = 0; k < 3; k++) {
      const dx = cx - 30 + k * 30;
      const d = (time * 25 + k * 13) % 26;
      ctx.beginPath();
      ctx.arc(dx, bottom + d * 0.3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(240, 120, 150, 0.5)';
    ctx.beginPath();
    ctx.arc(cx - e.w * 0.3, ey + 6, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + e.w * 0.3, ey + 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function eye(ctx, x, y, r, look) {
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(x + look * r * 0.4, y + r * 0.1, r * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + look * r * 0.4 - r * 0.15, y - r * 0.15, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

export function particle(ctx, p) {
  ctx.globalAlpha = Math.max(0, p.life / p.max);
  if (p.star) star(ctx, p.x, p.y, 4.5, p.color);
  else {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD and screens ----------

// Soft purple vignette while time is slowed by the quill.
export function spellTint(ctx, viewW) {
  const g = ctx.createRadialGradient(viewW / 2, H / 2, H * 0.3, viewW / 2, H / 2, viewW * 0.7);
  g.addColorStop(0, 'rgba(107, 70, 193, 0)');
  g.addColorStop(1, 'rgba(107, 70, 193, 0.2)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, H);
}

export function finish(ctx, viewW) {
  paperFinish(ctx, viewW);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function hud(ctx, viewW, inkRatio, lives, def) {
  // Parchment label behind the HUD for contrast on any page.
  ctx.fillStyle = 'rgba(253, 248, 236, 0.8)';
  roundRect(ctx, 12, 10, 262, 40, 12);
  ctx.fill();
  roundRect(ctx, viewW - 130, 10, 118, 40, 12);
  ctx.fill();

  // Ink bottle.
  ctx.fillStyle = '#e9e2f7';
  roundRect(ctx, 22, 22, 12, 6, 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(28, 36, 9, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(25, 33, 2.5, 0, Math.PI * 2);
  ctx.fill();

  const x = 46, y = 24, w = 210, h = 16;
  ctx.fillStyle = 'rgba(91, 63, 168, 0.12)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  if (inkRatio > 0.01) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, inkRatio < 0.2 ? '#d0474a' : '#8a66e6');
    g.addColorStop(1, inkRatio < 0.2 ? '#a02a3a' : '#4b2f9a');
    ctx.fillStyle = g;
    roundRect(ctx, x, y, Math.max(16, w * inkRatio), h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    roundRect(ctx, x + 4, y + 3, Math.max(8, w * inkRatio - 8), 4, 2);
    ctx.fill();
  }
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();

  for (let i = 0; i < 3; i++) heart(ctx, viewW - 36 - i * 34, 30, i < lives);
  text(ctx, `${def.name} · ${def.title}`, viewW / 2, 30, 18, '#4a3a78', 'center', 'rgba(253,248,236,0.85)');
}

function heart(ctx, x, y, full) {
  ctx.beginPath();
  ctx.moveTo(x, y + 9);
  ctx.bezierCurveTo(x - 16, y - 2, x - 8, y - 14, x, y - 5);
  ctx.bezierCurveTo(x + 8, y - 14, x + 16, y - 2, x, y + 9);
  if (full) {
    const g = ctx.createLinearGradient(0, y - 12, 0, y + 9);
    g.addColorStop(0, '#f2707f');
    g.addColorStop(1, '#c42f4a');
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.strokeStyle = '#8c2235';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (full) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(x - 5, y - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function pageTitle(ctx, viewW, def, t) {
  const a = t < 0.3 ? t / 0.3 : t > 1.6 ? Math.max(0, 1 - (t - 1.6) / 0.6) : 1;
  ctx.globalAlpha = a;
  text(ctx, def.title, viewW / 2, 150, 48, '#3a2a6b', 'center', 'rgba(255,250,240,0.9)');
  text(ctx, def.name, viewW / 2, 197, 22, '#6a5a8c', 'center', 'rgba(255,250,240,0.9)');
  ctx.globalAlpha = 1;
}

export function banner(ctx, viewW, msg, t) {
  ctx.globalAlpha = Math.min(1, t * 4);
  const w = Math.min(viewW - 40, 560);
  ctx.fillStyle = 'rgba(253, 248, 236, 0.95)';
  roundRect(ctx, viewW / 2 - w / 2, 210, w, 80, 16);
  ctx.fill();
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, msg, viewW / 2, 250, 26, '#3a2a6b');
  ctx.globalAlpha = 1;
}

export function pageTurn(ctx, viewW, p) {
  const e = Math.min(1, p * 1.3);
  const ease = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
  const edge = viewW * (1 - ease);
  const shadow = ctx.createLinearGradient(edge - 50, 0, edge, 0);
  shadow.addColorStop(0, 'rgba(0,0,0,0)');
  shadow.addColorStop(1, 'rgba(60,40,20,0.3)');
  ctx.fillStyle = shadow;
  ctx.fillRect(edge - 50, 0, 50, H);
  ctx.fillStyle = '#fbf6ea';
  ctx.fillRect(edge, 0, viewW - edge + 1, H);
  const curl = ctx.createLinearGradient(edge, H, edge + 50, H - 50);
  curl.addColorStop(0, '#e2d6bb');
  curl.addColorStop(1, '#f7efdc');
  ctx.fillStyle = curl;
  ctx.beginPath();
  ctx.moveTo(edge, H);
  ctx.lineTo(edge + 70, H);
  ctx.quadraticCurveTo(edge + 20, H - 20, edge, H - 70);
  ctx.closePath();
  ctx.fill();
  if (e >= 1) text(ctx, 'Pasando página…', viewW / 2, H / 2, 34, '#3a2a6b');
}

// Cover illustration for the title screen.
const cover = typeof Image === 'undefined' ? null : new Image();
if (cover) cover.src = 'cover.jpg';

export function titleScreen(ctx, viewW, time) {
  if (cover && cover.complete && cover.naturalWidth) {
    const zoom = 1.03 + Math.sin(time * 0.25) * 0.02;
    const s = Math.max(viewW / cover.naturalWidth, H / cover.naturalHeight) * zoom;
    const w = cover.naturalWidth * s, h = cover.naturalHeight * s;
    ctx.drawImage(cover, (viewW - w) / 2, (H - h) / 2, w, h);
  } else {
    background(ctx, 'forest', time * 40, viewW, 7, time);
  }
  const top = ctx.createLinearGradient(0, 0, 0, 170);
  top.addColorStop(0, 'rgba(25, 18, 50, 0.55)');
  top.addColorStop(1, 'rgba(25, 18, 50, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, viewW, 170);
  const bottom = ctx.createLinearGradient(0, H - 190, 0, H);
  bottom.addColorStop(0, 'rgba(25, 18, 50, 0)');
  bottom.addColorStop(1, 'rgba(25, 18, 50, 0.8)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, H - 190, viewW, 190);

  // Floating sparkles.
  for (let i = 0; i < 18; i++) {
    const x = (hash(i) * viewW + time * 12 * (0.5 + hash(i + 3))) % viewW;
    const y = H - ((time * 22 * (0.5 + hash(i + 7)) + hash(i + 11) * H) % H);
    const tw = 0.5 + Math.sin(time * 3 + i) * 0.5;
    star(ctx, x, y, 1.5 + tw * 3, i % 3 ? '#fff1bf' : '#d8c2ff');
  }

  const word = 'Garabatos';
  const size = Math.min(84, viewW / 7);
  ctx.font = `${size}px ${FONT}`;
  const total = ctx.measureText(word).width;
  let x = viewW / 2 - total / 2;
  const colors = ['#f2c14e', '#ffd9a0', '#f2c14e', '#e6d3ff', '#f2c14e', '#ffd9a0', '#f2c14e', '#e6d3ff', '#f2c14e'];
  for (let i = 0; i < word.length; i++) {
    const w = ctx.measureText(word[i]).width;
    ctx.save();
    ctx.translate(x + w / 2, 66 + Math.sin(time * 2 + i * 0.8) * 5);
    ctx.rotate(Math.sin(i * 1.7) * 0.1);
    ctx.shadowColor = 'rgba(255, 210, 120, 0.9)';
    ctx.shadowBlur = 16;
    text(ctx, word[i], 0, 0, size, colors[i], 'center', '#2b1d4f');
    ctx.restore();
    x += w;
  }
  text(ctx, 'El Borrón se está comiendo el libro de cuentos. ¡Dibuja con tu varita para salvarlo!',
    viewW / 2, 126, viewW < 760 ? 14 : 19, '#fff6e0', 'center', 'rgba(25,18,50,0.8)');

  const small = viewW < 760;
  text(ctx, 'Raya → puente   ·   Zigzag → seta saltarina   ·   Círculo → burbuja', viewW / 2, H - 92, small ? 14 : 19, '#fff6e0', 'center', 'rgba(25,18,50,0.8)');
  text(ctx, '← → andar · ↑ saltar · ratón o dedo: dibujar · Z deshacer · P pausa', viewW / 2, H - 64, small ? 12 : 15, '#e6dcff', 'center', 'rgba(25,18,50,0.8)');
  if (Math.sin(time * 4) > -0.3) {
    text(ctx, 'Pulsa Enter o toca la pantalla para empezar', viewW / 2, H - 28, small ? 18 : 24, '#f2c14e', 'center', '#2b1d4f');
  }
}

export function endScreen(ctx, viewW, time, kind) {
  background(ctx, kind === 'win' ? 'clouds' : 'lair', time * 20, viewW, 3, time);
  if (kind === 'win') {
    text(ctx, '¡Has salvado el libro de cuentos!', viewW / 2, 150, 42, '#3a2a6b', 'center', '#fffaf0');
    text(ctx, 'El Borrón se aleja flotando dentro de una burbuja.', viewW / 2, 205, 22, '#4a3a78', 'center', '#fffaf0');
    for (let i = 0; i < 14; i++) {
      const a = time + (i * Math.PI * 2) / 14;
      star(ctx, viewW / 2 + Math.cos(a) * 240, 330 + Math.sin(a * 1.3) * 60, 6, GOLD);
    }
    ctx.save();
    ctx.translate(viewW / 2, 380);
    ctx.scale(1.8, 1.8);
    garabato(ctx, 0, 0, 1, 0, false, Math.sin(time * 5) > 0, time);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(20, 15, 40, 0.72)';
    ctx.fillRect(0, 0, viewW, H);
    text(ctx, 'El Borrón se ha comido el cuento…', viewW / 2, 190, 40, '#f0e6ff');
    text(ctx, 'Pero aún te queda tinta para intentarlo otra vez.', viewW / 2, 240, 22, '#e0d6f0');
  }
  if (Math.sin(time * 4) > -0.3) {
    text(ctx, 'Pulsa Enter o toca para volver a empezar', viewW / 2, 470, 26,
      kind === 'win' ? '#3a2a6b' : '#fffaf0', 'center', kind === 'win' ? '#fffaf0' : null);
  }
  paperFinish(ctx, viewW);
}
