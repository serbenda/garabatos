// The ending: the Blot gets tired, the page goes blank, and the player draws it a new face.
// Nothing is recognised: whatever the player draws is kept exactly as drawn, shown on the
// Blot from then on, and printed on a keepsake page.
// Also the optional wordless story at the start (assets historia-1..3).

import { img } from './assets.js';
import { sprite, star, text, roundRect, paperFinish, FONT } from './draw.js';
import { HERO, heroImg } from './hero.js';

const H = 540;
const FACE_KEY = 'garabatos-face';

// Where the face sits on the Blot picture (facing right), as fractions of its box.
const FACE_AT = { x: 0.8, y: 0.47, r: 0.27 };

export function savedFace() {
  try {
    const raw = localStorage.getItem(FACE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveFace(face) {
  try { localStorage.setItem(FACE_KEY, JSON.stringify(face)); } catch { /* storage may be blocked */ }
}

// ---------- drawing the face ----------

// face: array of strokes, each an array of [x, y] normalised to the patch radius.
export function drawFace(ctx, face, cx, cy, r, patch = true) {
  if (patch) {
    // A round patch of fresh paper over the old angry face.
    const g = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, r * 1.08);
    g.addColorStop(0, '#fbf3e2');
    g.addColorStop(1, 'rgba(251, 243, 226, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 180, 58, 0.55)';
    ctx.lineWidth = Math.max(1, r * 0.04);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.93, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2b1d14';
  ctx.lineWidth = Math.max(1.5, r * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of face) {
    if (s.length === 1) {
      ctx.fillStyle = '#2b1d14';
      ctx.beginPath();
      ctx.arc(cx + s[0][0] * r, cy + s[0][1] * r, ctx.lineWidth * 0.7, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    s.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x * r, cy + y * r) : ctx.moveTo(cx + x * r, cy + y * r)));
    ctx.stroke();
  }
}

// The Blot with the player's face. Returns the face circle used.
export function friendBlot(ctx, x, bottom, h, flip, face, pose = 'borron-andar-1', sx = 1, sy = 1) {
  const im = img(pose) || img('borron');
  if (!im) return null;
  const w = (im.width / im.height) * h;
  sprite(ctx, im, x, bottom, h, flip, sx, sy);
  const fx = x + (flip ? -1 : 1) * (FACE_AT.x - 0.5) * w * sx;
  const fy = bottom - (1 - FACE_AT.y) * h * sy;
  const r = FACE_AT.r * h;
  if (face) drawFace(ctx, face, fx, fy, r);
  return { x: fx, y: fy, r };
}

function hero(ctx, x, feet, h, frame, flip = false) {
  const idle = heroImg('quieto');
  const im = heroImg(frame.replace('garabato-', ''));
  if (!im) return;
  sprite(ctx, im, x, feet, im.height * (h / idle.height), flip);
}

// ---------- states ----------

export function startRedraw(game) {
  game.redraw = { strokes: [], current: null, layout: null };
}

function redrawLayout(viewW) {
  const h = 330;
  const x = viewW / 2 - 40;
  const bottom = 470;
  const im = img('borron-herido') || img('borron');
  const w = im ? (im.width / im.height) * h : h;
  return { x, bottom, h, fx: x + (FACE_AT.x - 0.5) * w, fy: bottom - (1 - FACE_AT.y) * h, r: FACE_AT.r * h };
}

export function faceBegin(game, p) {
  if (!game.redraw || !game.redraw.layout) return;
  const L = game.redraw.layout;
  game.redraw.current = [[(p.x - L.fx) / L.r, (p.y - L.fy) / L.r]];
  game.redraw.strokes.push(game.redraw.current);
  game.sfx('lineMade');
}

export function faceExtend(game, p) {
  const cur = game.redraw && game.redraw.current;
  if (!cur) return;
  const L = game.redraw.layout;
  const q = [(p.x - L.fx) / L.r, (p.y - L.fy) / L.r];
  const last = cur[cur.length - 1];
  if (Math.hypot(q[0] - last[0], q[1] - last[1]) * L.r < 2) return;
  cur.push(q);
}

export function faceEnd(game) {
  if (game.redraw) game.redraw.current = null;
}

export function faceClear(game) {
  if (game.redraw) { game.redraw.strokes = []; game.redraw.current = null; }
}

// Rounds the numbers so the saved face stays small.
function compact(strokes) {
  return strokes.filter((s) => s.length).map((s) => s.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]));
}

export function faceDone(game) {
  if (!game.redraw || game.redraw.strokes.length === 0) return false;
  game.face = compact(game.redraw.strokes);
  saveFace(game.face);
  game.redraw = null;
  return true;
}

// ---------- rendering of the finale states ----------

function paper(ctx, viewW) {
  ctx.fillStyle = '#fbf6ea';
  ctx.fillRect(0, 0, viewW, H);
  paperFinish(ctx, viewW);
}

export function renderRedraw(ctx, game, viewW) {
  if (!game.redraw) return;
  const L = redrawLayout(viewW);
  game.redraw.layout = L;
  paper(ctx, viewW);
  const im = img('borron-herido') || img('borron');
  if (im) sprite(ctx, im, L.x, L.bottom, L.h);
  drawFace(ctx, game.redraw.strokes, L.fx, L.fy, L.r);
  // A gentle dashed ring shows where the face goes until something is drawn.
  if (game.redraw.strokes.length === 0) {
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -game.time * 20;
    ctx.strokeStyle = 'rgba(91, 63, 168, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(L.fx, L.fy, L.r * 1.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const bob = Math.sin(game.time * 4) * 6;
    star(ctx, L.fx + L.r * 1.3, L.fy - L.r * 1.1 + bob, 7, '#e0b43a');
  }
  hero(ctx, L.x - L.h * 0.85, L.bottom, 100, 'garabato-quieto');
  text(ctx, 'Está triste. Dibújale una cara nueva', viewW / 2, 52, 30, '#3a2a6b', 'center', '#fbf6ea');
}

export function renderEnding(ctx, game, viewW) {
  const t = game.stateTime;
  paper(ctx, viewW);
  const bob = Math.abs(Math.sin(t * 5)) * -14 * Math.min(1, t);
  const x = viewW / 2 + 60;
  friendBlot(ctx, x, 470 + bob, 300, true, game.face, t < 0.6 ? 'borron-herido' : 'borron-andar-1');
  const gx = Math.min(x - 230, viewW / 2 - 300 + t * 120);
  hero(ctx, gx, 470, 100, t < 1.4 ? (Math.floor(t * 8) % 2 ? 'garabato-correr-1' : 'garabato-correr-2') : 'garabato-quieto');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + t;
    const d = 60 + t * 120;
    if (t < 1.6) star(ctx, x + Math.cos(a) * d, 340 + Math.sin(a) * d * 0.7, 6 * (1.6 - t), '#e0b43a');
  }
  if (t > 1) {
    ctx.globalAlpha = Math.min(1, t - 1);
    text(ctx, '¡Ahora es tu amigo!', viewW / 2, 90, 44, '#3a2a6b', 'center', '#fbf6ea');
    ctx.globalAlpha = 1;
  }
}

export function renderCredits(ctx, game, viewW, background) {
  const t = game.stateTime;
  background(ctx, 'forest', t * 70, viewW, 0, game.time, 6000);
  // Ground band.
  const g = ctx.createLinearGradient(0, 455, 0, H);
  g.addColorStop(0, '#7a9a3c');
  g.addColorStop(0.15, '#5f7d2e');
  g.addColorStop(1, '#2c2314');
  ctx.fillStyle = g;
  ctx.fillRect(0, 455, viewW, H - 455);
  const step = Math.floor(t * 8) % 2;
  hero(ctx, viewW * 0.36, 462, 100, step ? 'garabato-correr-1' : 'garabato-correr-2');
  friendBlot(ctx, viewW * 0.58, 464 - Math.abs(Math.sin(t * 6)) * 6, 170, false, game.face,
    Math.floor(t * 3) % 2 ? 'borron-andar-2' : 'borron-andar-1');
  const lines = [
    [0.8, 'Fin', 72, 120],
    [3.2, `${HERO.name} y el Borrón siguieron dibujando juntos`, 26, 200],
    [6.2, 'Gracias por redibujarlo', 30, 250],
    [8.2, HERO.dedication, 24, 300],
  ];
  for (const [at, str, size, y] of lines) {
    if (t < at) continue;
    ctx.globalAlpha = Math.min(1, (t - at) * 1.5);
    text(ctx, str, viewW / 2, y, size, '#fff8e6', 'center', 'rgba(40, 25, 60, 0.85)');
  }
  ctx.globalAlpha = 1;
}

// ---------- story panels ----------

export function hasStory() {
  return Boolean(img('historia-1'));
}

export function storyPanels() {
  return ['historia-1', 'historia-2', 'historia-3'].map((n) => img(n)).filter(Boolean);
}

export function renderStory(ctx, game, viewW) {
  const panels = storyPanels();
  const im = panels[Math.min(game.storyIndex, panels.length - 1)];
  ctx.fillStyle = '#140d26';
  ctx.fillRect(0, 0, viewW, H);
  if (!im) return;
  const t = game.stateTime;
  const zoom = 1.02 + t * 0.012;
  const s = Math.max(viewW / im.width, H / im.height) * zoom;
  const w = im.width * s, h = im.height * s;
  ctx.globalAlpha = Math.min(1, t * 1.5);
  ctx.drawImage(im, (viewW - w) / 2, (H - h) / 2, w, h);
  ctx.globalAlpha = 1;
  for (let i = 0; i < panels.length; i++) {
    ctx.fillStyle = i === game.storyIndex ? '#e0b43a' : 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(viewW / 2 + (i - (panels.length - 1) / 2) * 22, H - 22, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- keepsake page ----------

function dateText() {
  const d = new Date();
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
}

// A4 page at 150 dpi with the redrawn Blot, Garabato, the player's name and their drawings.
export function makeKeepsake(game, name) {
  const W = 1240, HH = 1754;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = HH;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf6ea';
  g.fillRect(0, 0, W, HH);

  // Golden double border with stars in the corners.
  g.strokeStyle = '#c9a227';
  g.lineWidth = 6;
  g.strokeRect(50, 50, W - 100, HH - 100);
  g.lineWidth = 2;
  g.strokeRect(70, 70, W - 140, HH - 140);
  for (const [x, y] of [[70, 70], [W - 70, 70], [70, HH - 70], [W - 70, HH - 70]]) star(g, x, y, 22, '#e0b43a');

  const write = (str, y, size, color) => {
    g.font = `${size}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(str, W / 2, y);
  };
  write('El Borrón redibujado', 190, 88, '#3a2a6b');
  write('Un dibujo triste se puede volver a dibujar.', 280, 38, '#6a5a8c');

  // Scene in a rounded window with the painted forest.
  const sx = 120, sy = 340, sw = W - 240, sh = 660;
  g.save();
  roundRect(g, sx, sy, sw, sh, 36);
  g.clip();
  const bg = img('fondo-bosque');
  if (bg) {
    const s = sh / (bg.height * 0.8);
    g.drawImage(bg, sx - 120, sy, bg.width * s, bg.height * s);
  } else {
    g.fillStyle = '#cfe6b8';
    g.fillRect(sx, sy, sw, sh);
  }
  const ground = g.createLinearGradient(0, sy + sh - 120, 0, sy + sh);
  ground.addColorStop(0, 'rgba(60, 50, 20, 0)');
  ground.addColorStop(1, 'rgba(60, 50, 20, 0.45)');
  g.fillStyle = ground;
  g.fillRect(sx, sy, sw, sh);
  hero(g, sx + sw * 0.3, sy + sh - 40, 330, 'garabato-quieto');
  friendBlot(g, sx + sw * 0.64, sy + sh - 36, 440, true, game.face);
  g.restore();
  g.strokeStyle = '#3a2a6b';
  g.lineWidth = 4;
  roundRect(g, sx, sy, sw, sh, 36);
  g.stroke();

  write(name ? `Dibujado por ${name}` : 'Dibujado por', 1090, 54, '#3a2a6b');
  if (!name) {
    g.strokeStyle = '#6a5a8c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(W / 2 - 260, 1140);
    g.lineTo(W / 2 + 260, 1140);
    g.stroke();
  }
  write(dateText(), 1185, 34, '#6a5a8c');

  // The player's own drawings from the journey.
  const album = (game.album || []).slice(-8);
  if (album.length) {
    write('Tus garabatos del viaje', 1270, 40, '#3a2a6b');
    const cols = Math.min(4, album.length), bw = 230, bh = 150, gap = 26;
    const startX = W / 2 - (cols * bw + (cols - 1) * gap) / 2;
    album.forEach((pts, i) => {
      const x = startX + (i % cols) * (bw + gap);
      const y = 1310 + Math.floor(i / cols) * (bh + gap);
      g.fillStyle = 'rgba(224, 180, 58, 0.12)';
      roundRect(g, x, y, bw, bh, 16);
      g.fill();
      g.strokeStyle = ['#e8434b', '#f3913a', '#e0b43a', '#5cbf5a', '#3f8fe0', '#8a5ad6'][i % 6];
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([px, py], k) => {
        const X = x + 20 + px * (bw - 40), Y = y + 20 + py * (bh - 40);
        if (k) g.lineTo(X, Y); else g.moveTo(X, Y);
      });
      g.stroke();
    });
  }
  write(HERO.dedication, HH - 110, 32, '#9a8bb8');
  return c.toDataURL('image/png');
}

