// The ending: the Blot gets tired, the page goes blank, and the player draws it a new face.
// Nothing is recognised: whatever the player draws is kept exactly as drawn, shown on the
// Blot from then on, and printed on a keepsake page.
// Also the optional wordless story at the start (assets historia-1..3).

import { img } from '../engine/assets.js';
import { countRainbow } from '../engine/rainbow.js';
import { sprite, star, star5, glow, text, roundRect, paperFinish, FONT } from '../render/draw.js';
import { HERO, storyLines, heroImg } from '../game/hero.js';
import { t as tx, tr, dateText } from '../engine/i18n.js';
import { FRIEND_ORDER, drawKid } from '../game/friends.js';

const H = 540;
const FACE_KEY = 'garabatos-face';

// Where the face sits on the Blot picture (facing right), as fractions of its box.
const FACE_AT = { x: 0.8, y: 0.47, r: 0.27 };

// Read once and kept in memory; anything that is not a list of strokes is ignored.
let faceCache;
// The Blot's face drawn by the player last time, or null.
export function savedFace() {
  if (faceCache !== undefined) return faceCache;
  faceCache = null;
  try {
    const v = JSON.parse(localStorage.getItem(FACE_KEY) || 'null');
    if (Array.isArray(v) && v.every((s) => Array.isArray(s) && s.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)))) faceCache = v;
  } catch { /* nothing usable saved */ }
  return faceCache;
}

// Forgets the saved face (a new story begins).
export function forgetFace() {
  faceCache = null;
  try { localStorage.removeItem(FACE_KEY); } catch { /* storage may be blocked */ }
}

function saveFace(face) {
  faceCache = face;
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

// mode 'face': a new face for the Blot. mode 'gift': a drawing for Lucas.
export function startRedraw(game, mode = 'face') {
  game.redraw = { strokes: [], current: null, layout: null, mode };
}

function redrawLayout(viewW) {
  // With the film, the player draws the first thing of the new world in the middle of a blank page.
  if (img('escena-26')) return { x: viewW / 2, bottom: 470, h: 0, fx: viewW / 2, fy: 285, r: 165, world: true };
  const h = 330;
  const x = viewW / 2 - 40;
  const bottom = 470;
  const im = img('borron-herido') || img('borron');
  const w = im ? (im.width / im.height) * h : h;
  return { x, bottom, h, fx: x + (FACE_AT.x - 0.5) * w, fy: bottom - (1 - FACE_AT.y) * h, r: FACE_AT.r * h };
}

// Starts a line on the redraw/gift canvas.
export function faceBegin(game, p) {
  if (!game.redraw || !game.redraw.layout) return;
  const L = game.redraw.layout;
  game.redraw.current = [[(p.x - L.fx) / L.r, (p.y - L.fy) / L.r]];
  game.redraw.strokes.push(game.redraw.current);
  game.sfx('lineMade');
}

// Adds a point to that line.
export function faceExtend(game, p) {
  const cur = game.redraw && game.redraw.current;
  if (!cur) return;
  const L = game.redraw.layout;
  const q = [(p.x - L.fx) / L.r, (p.y - L.fy) / L.r];
  const last = cur[cur.length - 1];
  if (Math.hypot(q[0] - last[0], q[1] - last[1]) * L.r < 2) return;
  cur.push(q);
}

// Finishes that line.
export function faceEnd(game) {
  if (game.redraw) game.redraw.current = null;
}

// Clears the redraw/gift canvas.
export function faceClear(game) {
  if (game.redraw) { game.redraw.strokes = []; game.redraw.current = null; }
}

// Rounds the numbers so the saved face stays small.
function compact(strokes) {
  return strokes.filter((s) => s.length).map((s) => s.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]));
}

// Accepts the drawing (saves the Blot's face, or keeps the gift for the keepsake).
export function faceDone(game) {
  if (!game.redraw || game.redraw.strokes.length === 0) return false;
  if (game.redraw.mode === 'gift') {
    game.gift = compact(game.redraw.strokes);
    countRainbow(); // the drawing for Lucas is one more rainbow on garabatia.com
  } else {
    game.face = compact(game.redraw.strokes);
    saveFace(game.face);
  }
  game.redraw = null;
  return true;
}

// ---------- rendering of the finale states ----------

function paper(ctx, viewW) {
  ctx.fillStyle = '#fbf6ea';
  ctx.fillRect(0, 0, viewW, H);
  paperFinish(ctx, viewW);
}

// The screen where the player draws the Blot a new face, or a picture for Lucas.
export function renderRedraw(ctx, game, viewW) {
  if (!game.redraw) return;
  const L = redrawLayout(viewW);
  game.redraw.layout = L;
  if (L.world) {
    paper(ctx, viewW);
    const bg = img('escena-26');
    const sc = Math.max(viewW / bg.width, H / bg.height);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(bg, (viewW - bg.width * sc) / 2, (H - bg.height * sc) / 2, bg.width * sc, bg.height * sc);
    ctx.globalAlpha = 1;
    glow(ctx, L.fx, L.fy, 120 + Math.sin(game.time * 3) * 10, 'rgba(255, 220, 140, 1)', 0.35);
    drawFace(ctx, game.redraw.strokes, L.fx, L.fy, L.r, false);
    if (game.redraw.strokes.length === 0) star(ctx, L.fx, L.fy + Math.sin(game.time * 4) * 6, 10, '#e0b43a');
    text(ctx, tx('drawWorld'), viewW / 2, 52, viewW < 760 ? 22 : 30, '#3a2a6b', 'center', '#fbf6ea');
    return;
  }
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
  text(ctx, tx('sad'), viewW / 2, 52, 30, '#3a2a6b', 'center', '#fbf6ea');
}

// Simple ending screen used when there is no film.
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
    text(ctx, tx('nowFriend'), viewW / 2, 90, 44, '#3a2a6b', 'center', '#fbf6ea');
    ctx.globalAlpha = 1;
  }
}

// The quality each friend earned in the story, with its colour (credits and keepsake).
const QUALITIES = {
  hermano: [{ es: 'Lealtad', en: 'Loyalty', c: '#8a5ad6' }],
  amiga1: [{ es: 'Valentía', en: 'Courage', c: '#e8434b' }],
  amigo2: [{ es: 'Generosidad', en: 'Generosity', c: '#3f8fe0' }],
  amiga3: [{ es: 'Alegría', en: 'Joy', c: '#f3913a' }],
  amiga4: [{ es: 'Imaginación', en: 'Imagination', c: '#d9a915' }],
  amiga5: [{ es: 'Ternura', en: 'Kindness', c: '#4fae4c' }, { es: 'Curiosidad', en: 'Curiosity', c: '#7cc95e' }],
};
const qualityWord = (q) => tr({ es: q.es, en: q.en });

// One quality over a friend's head, fading in.
function qualityLabel(ctx, q, x, y, a) {
  if (a <= 0) return;
  ctx.globalAlpha = Math.min(1, a);
  text(ctx, qualityWord(q), x, y, 20, q.c, 'center', 'rgba(255, 250, 238, 0.95)');
  ctx.globalAlpha = 1;
}

// The credits: the friends, one by one, walking through the valley.
export function renderCredits(ctx, game, viewW, background) {
  const t = game.stateTime;
  background(ctx, 'forest', t * 70, viewW, 0, game.time, 6000, 'valle');
  const g = ctx.createLinearGradient(0, 455, 0, H);
  g.addColorStop(0, '#7a9a3c');
  g.addColorStop(0.15, '#5f7d2e');
  g.addColorStop(1, '#2c2314');
  ctx.fillStyle = g;
  ctx.fillRect(0, 455, viewW, H - 455);
  const step = Math.floor(t * 8) % 2;
  // Everyone walks together: friends behind, Lucas and the Blot in front.
  const painted = img('lucas-correr-8');
  if (painted) {
    // Everyone walks together; the little one pulls the baby's flower wagon at the back.
    const wagon = img(`bebe-carrito-${(Math.floor(t * 5) % 4) + 1}`);
    const k = 100 / img('lucas-gestos-1').height;
    if (wagon) sprite(ctx, wagon, viewW * 0.1, 466, wagon.height * k * 0.92);
    const walkers = FRIEND_ORDER.filter((w) => w !== 'amiga5');
    walkers.forEach((who, i) => drawKid(ctx, who, viewW * 0.26 + i * 64, 462, 88, game.time + i * 0.3, { run: true }));
    // Their qualities appear one by one over their heads (two rows, so the words never touch).
    walkers.forEach((who, i) => qualityLabel(ctx, QUALITIES[who][0], viewW * 0.26 + i * 64, i % 2 ? 360 : 334, t - 1 - i * 0.8));
    QUALITIES.amiga5.forEach((q, j) => qualityLabel(ctx, q, viewW * 0.1, 334 + j * 26, t - 1 - (walkers.length + j) * 0.8));
    const n = (Math.floor(t * 12) % 8) + 1;
    const run = img(`lucas-correr-${n}`);
    sprite(ctx, run, viewW * 0.26 + 5 * 64 + 40, 465, run.height * k);
  } else {
    FRIEND_ORDER.forEach((who, i) => drawKid(ctx, who, viewW * 0.08 + i * 46, 462 - Math.abs(Math.sin(t * 7 + i)) * 4, 70, game.time + i, { wave: i % 2 === 0 }));
    hero(ctx, viewW * 0.5, 462, 100, step ? 'garabato-correr-1' : 'garabato-correr-2');
    friendBlot(ctx, viewW * 0.68, 464 - Math.abs(Math.sin(t * 6)) * 6, 170, false, game.face,
      Math.floor(t * 3) % 2 ? 'borron-andar-2' : 'borron-andar-1');
  }
  // No "The End" here: the story goes on. The dedication comes once, at the very end.
  const lines = img('escena-01') ? [] : [
    [0.8, tx('theEnd'), 72, 110],
    [5, HERO.dedication, 26, 200],
  ];
  for (const [at, str, size, y] of lines) {
    if (t < at) continue;
    ctx.globalAlpha = Math.min(1, (t - at) * 1.5);
    text(ctx, str, viewW / 2, y, size, '#fff8e6', 'center', 'rgba(40, 25, 60, 0.85)');
  }
  ctx.globalAlpha = 1;
}

// ---------- Lucas paints the sky ----------

const RAINBOW = ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'];

function nightSky(ctx, w, h, night) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * night)).join(',')})`;
  g.addColorStop(0, mix([92, 84, 160], [14, 12, 42]));
  g.addColorStop(0.6, mix([238, 150, 150], [44, 32, 92]));
  g.addColorStop(1, mix([255, 205, 140], [88, 60, 120]));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Fixed positions for the stars Lucas draws, so they are the same every time.
function skyStars(w, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678;
    out.push({ x: (a - Math.floor(a)) * w, y: 20 + (b - Math.floor(b)) * 260, c: i % 3 ? '#fff6d8' : RAINBOW[i % 6], s: 2 + (i % 4) });
  }
  return out;
}

function foundStars(ctx, viewW, count, t, time) {
  if (t < 0) return;
  const spots = skyStars(viewW * 0.9, count + 7).slice(7);
  spots.forEach((st, i) => {
    const k = Math.min(1, Math.max(0, (t - i * 0.25) * 2));
    if (k <= 0) return;
    const x = viewW * 0.05 + st.x, y = 30 + st.y * 0.8;
    const r = 9 * k + Math.sin(time * 3 + i) * 1.2;
    glow(ctx, x, y, 26 * k, 'rgba(255, 225, 130, 1)', 0.6);
    star5(ctx, x, y, r, '#e0a020');
    star5(ctx, x - 0.5, y - 0.5, r * 0.7, '#ffd75e');
  });
}

// The big rainbow from the hill to the sky, as a quadratic curve.
function arcPoint(viewW, u, from = null) {
  const p0 = from || { x: viewW * 0.46, y: 478 }, c = { x: viewW * 0.6, y: 10 }, p2 = { x: viewW * 0.9, y: 110 };
  const v = 1 - u;
  return { x: v * v * p0.x + 2 * v * u * c.x + u * u * p2.x, y: v * v * p0.y + 2 * v * u * c.y + u * u * p2.y };
}

function rainbowArc(ctx, viewW, upTo, band = 7) {
  const pts = [];
  for (let u = 0; u <= upTo; u += 0.01) pts.push(arcPoint(viewW, u));
  if (pts.length < 2) return;
  ctx.lineCap = 'round';
  RAINBOW.forEach((col, k) => {
    const d = (k - 2.5) * band;
    ctx.strokeStyle = col;
    ctx.lineWidth = band + 1;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)];
      const dx = q.x - r.x, dy = q.y - r.y, len = Math.hypot(dx, dy) || 1;
      const x = p.x - (dy / len) * d, y = p.y + (dx / len) * d;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

function hill(ctx, viewW) {
  ctx.fillStyle = '#1f2f2a';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(viewW * 0.25, 430, viewW * 0.5, 468);
  ctx.quadraticCurveTo(viewW * 0.75, 500, viewW, 480);
  ctx.lineTo(viewW, H);
  ctx.closePath();
  ctx.fill();
}

function friendsOnHill(ctx, viewW, time, face) {
  const xs = FRIEND_ORDER.map((_, i) => viewW * 0.03 + i * 50);
  FRIEND_ORDER.forEach((who, i) => drawKid(ctx, who, xs[i] + 20, 462 - Math.sin(i) * 4, 78, time + i, { wave: true }));
  if (face && !img('escena-01')) friendBlot(ctx, viewW * 0.03 + FRIEND_ORDER.length * 50 + 45, 468, 84, false, face);
}

// The painted evening sky over Garabatia (fondo-colina): drawn to cover the view, sunset at the
// left, the hill's grassy top along the bottom. HILL is that grassy line, measured on the
// painting (share of its width → share of its height), so the children stand right on it.
const HILL = [[0, 0.813], [0.3, 0.828], [0.5, 0.85], [0.72, 0.89], [0.9, 0.945], [1, 0.99]];
function skyFit(im, viewW) {
  const s = Math.max(viewW / im.width, H / im.height);
  return { s, x: (viewW - im.width * s) / 2, y: (H - im.height * s) / 2 };
}
function paintedHillY(im, viewW, x) {
  const f = skyFit(im, viewW);
  const u = Math.max(0, Math.min(1, (x - f.x) / (im.width * f.s)));
  let i = 0;
  while (i < HILL.length - 2 && u > HILL[i + 1][0]) i++;
  const [u0, v0] = HILL[i], [u1, v1] = HILL[i + 1];
  const v = v0 + ((v1 - v0) * (u - u0)) / (u1 - u0);
  return f.y + v * im.height * f.s;
}

// The night sky: a star for every one found, the watercolour rainbow, Lucas climbing it.
export function renderSky(ctx, game, viewW) {
  const t = game.stateTime;
  const painted = img('fondo-colina');
  if (painted) return renderPaintedSky(ctx, game, viewW, painted);
  nightSky(ctx, viewW, H, Math.min(1, t / 6));
  const stars = skyStars(viewW, 70);
  // Stars appear one by one once Lucas reaches the top.
  stars.forEach((st, i) => {
    const at = 8.5 + i * 0.07;
    if (t < at) return;
    const k = Math.min(1, (t - at) * 2);
    const tw = 0.7 + 0.3 * Math.sin(game.time * 3 + i);
    star(ctx, st.x, st.y, st.s * k * tw + (k < 1 ? (1 - k) * 6 : 0), st.c);
  });
  // The stars found on the journey: Lucas paints them big and golden, one by one.
  foundStars(ctx, viewW, game.stars || 0, t - 9.5, game.time);
  const draw = Math.max(0, Math.min(1, (t - 1) / 3));
  rainbowArc(ctx, viewW, draw);
  hill(ctx, viewW);
  friendsOnHill(ctx, viewW, game.time, game.face);
  // Lucas climbs the rainbow, then stays at the top drawing stars.
  const u = Math.max(0, Math.min(1, (t - 4) / 4.5));
  const p = arcPoint(viewW, Math.max(0.001, u));
  const climbing = t > 4 && u < 1;
  const frame = !climbing && t > 8.5 ? 'saltar' : Math.floor(t * 8) % 2 ? 'correr-1' : 'correr-2';
  const im = heroImg(t < 4 ? 'quieto' : frame);
  if (im) {
    const idle = heroImg('quieto');
    const h = im.height * (70 / idle.height);
    const bob = t > 8.5 ? Math.sin(t * 3) * 4 : 0;
    const at = t < 4 ? arcPoint(viewW, 0) : p;
    sprite(ctx, im, at.x, at.y - 2 + bob, h);
    if (t > 8.5) {
      for (let i = 0; i < 5; i++) {
        const a = game.time * 4 + i * 1.3;
        star(ctx, at.x + 20 + Math.cos(a) * 26, at.y - 60 + Math.sin(a) * 18, 3, RAINBOW[i]);
      }
    }
  }
  const lines = [[10, tx('sky1'), 26, 200], [11.8, tx('sky2', { name: HERO.name }), 32, 240]];
  for (const [at, str, size, y] of lines) {
    if (t < at) continue;
    ctx.globalAlpha = Math.min(1, (t - at) * 1.2);
    text(ctx, str, viewW * 0.3, y, size, '#fff8e6', 'center', 'rgba(20, 12, 40, 0.85)');
  }
  ctx.globalAlpha = 1;
}

// The screen for the drawing for Lucas.
export function renderGift(ctx, game, viewW) {
  if (!game.redraw) return;
  const r = 165;
  const L = { fx: viewW / 2, fy: 300, r };
  game.redraw.layout = L;
  nightSky(ctx, viewW, H, 1);
  skyStars(viewW, 50).forEach((st, i) => star(ctx, st.x, st.y * 0.5, st.s * (0.7 + 0.3 * Math.sin(game.time * 3 + i)), st.c));
  text(ctx, tx('giftTitle', { name: HERO.name }), viewW / 2, 58, 32, '#f7d04a', 'center', 'rgba(20,12,40,0.9)');
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, L.fx - r, L.fy - r, r * 2, r * 2, 18);
  ctx.fill();
  ctx.strokeStyle = '#e0b43a';
  ctx.lineWidth = 4;
  roundRect(ctx, L.fx - r, L.fy - r, r * 2, r * 2, 18);
  ctx.stroke();
  giftStrokes(ctx, game.redraw.strokes, L.fx, L.fy, r, 6);
  if (game.redraw.strokes.length === 0) {
    text(ctx, tx('giftHint'), L.fx, L.fy, 18, '#9a8bb8');
  }
}

// Each stroke of the gift gets the next rainbow colour.
function giftStrokes(ctx, strokes, cx, cy, r, width) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokes.forEach((s, i) => {
    ctx.strokeStyle = RAINBOW[i % RAINBOW.length];
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = width;
    if (s.length === 1) {
      ctx.beginPath();
      ctx.arc(cx + s[0][0] * r, cy + s[0][1] * r, width * 0.7, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    s.forEach(([x, y], k) => (k ? ctx.lineTo(cx + x * r, cy + y * r) : ctx.moveTo(cx + x * r, cy + y * r)));
    ctx.stroke();
  });
}

// ---------- story panels ----------

// Are the pictures of the old wordless story present? (only used without the film)
export function hasStory() {
  return Boolean(img('historia-1'));
}

// The pictures of the old wordless story.
export function storyPanels() {
  return storyLines().map((_, i) => img(`historia-${i + 1}`)).filter(Boolean);
}

// Draws one panel of the old wordless story.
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
  // Subtitle on a soft dark band, like a film.
  const band = ctx.createLinearGradient(0, H - 130, 0, H);
  band.addColorStop(0, 'rgba(15, 8, 30, 0)');
  band.addColorStop(1, 'rgba(15, 8, 30, 0.75)');
  ctx.fillStyle = band;
  ctx.fillRect(0, H - 130, viewW, 130);
  ctx.globalAlpha = Math.min(1, Math.max(0, (t - 0.6) * 1.5));
  const lines = storyLines();
  text(ctx, lines[Math.min(game.storyIndex, lines.length - 1)], viewW / 2, H - 58, viewW < 760 ? 20 : 26, '#fff8e6', 'center', 'rgba(15,8,30,0.9)');
  ctx.globalAlpha = 1;
  for (let i = 0; i < panels.length; i++) {
    ctx.fillStyle = i === game.storyIndex ? '#e0b43a' : 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(viewW / 2 + (i - (panels.length - 1) / 2) * 22, H - 22, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- keepsake page ----------


// A4 page at 150 dpi: Lucas on his rainbow in a sky full of stars, and the player's drawing for him.
export function makeKeepsake(game, name) {
  const W = 1240, HH = 1754;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = HH;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf6ea';
  g.fillRect(0, 0, W, HH);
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
  write(tx('keepTitle', { name: HERO.name }), 180, 84, '#3a2a6b');

  // The sky scene, drawn at the size of the game screen and scaled into a window.
  const sx = 120, sy = 260, sw = W - 240, sh = 560;
  g.save();
  roundRect(g, sx, sy, sw, sh, 36);
  g.clip();
  g.translate(sx, sy);
  const k = sh / H;
  g.scale(k, k);
  const vw = sw / k;
  nightSky(g, vw, H, 1);
  skyStars(vw, 80).forEach((st) => star(g, st.x, st.y, st.s, st.c));
  foundStars(g, vw, game.stars || 0, 99, 0);
  rainbowArc(g, vw, 1);
  hill(g, vw);
  friendsOnHill(g, vw, 0, game.face);
  const top = arcPoint(vw, 1);
  const im = heroImg('saltar');
  if (im) sprite(g, im, top.x, top.y, im.height * (70 / heroImg('quieto').height));
  g.restore();
  g.strokeStyle = '#3a2a6b';
  g.lineWidth = 4;
  roundRect(g, sx, sy, sw, sh, 36);
  g.stroke();

  // The seven qualities of the friends, in their colours, under the sky.
  g.font = `34px ${FONT}`;
  g.textBaseline = 'middle';
  const words = FRIEND_ORDER.flatMap((who) => QUALITIES[who]);
  const gap = 26;
  const total = words.reduce((s, q) => s + g.measureText(qualityWord(q)).width, 0) + gap * (words.length - 1);
  const scale = Math.min(1, (W - 200) / total);
  g.save();
  g.translate(W / 2, 862);
  g.scale(scale, scale);
  let qx = -total / 2;
  g.textAlign = 'left';
  for (const q of words) {
    g.fillStyle = q.c;
    g.fillText(qualityWord(q), qx, 0);
    qx += g.measureText(qualityWord(q)).width + gap;
  }
  g.restore();

  // The player's drawing on a card.
  const r = 230, cx = W / 2, cy = 1135;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.18)';
  g.shadowBlur = 20;
  g.fillStyle = '#ffffff';
  roundRect(g, cx - r, cy - r, r * 2, r * 2, 24);
  g.fill();
  g.restore();
  g.strokeStyle = '#e0b43a';
  g.lineWidth = 5;
  roundRect(g, cx - r, cy - r, r * 2, r * 2, 24);
  g.stroke();
  if (game.gift) giftStrokes(g, game.gift, cx, cy, r * 0.97, 9);

  write(name ? tx('keepFrom', { name: HERO.name, from: name }) : tx('keepFromBlank', { name: HERO.name }), 1430, 54, '#3a2a6b');
  if (!name) {
    g.strokeStyle = '#6a5a8c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(W / 2 + 30, 1460);
    g.lineTo(W / 2 + 300, 1460);
    g.stroke();
  }
  write(dateText(), 1500, 34, '#6a5a8c');
  write(tx('keepLine'), 1575, 30, '#6a5a8c');
  write(HERO.dedication, HH - 110, 32, '#9a8bb8');
  return c.toDataURL('image/png');
}

// A rainbow in watercolour: soft, see-through bands laid twice with a little blur, a pale glow
// along it, so it sits in the painting instead of on top of it.
function watercolourRainbow(ctx, viewW, upTo, from) {
  const pts = [];
  for (let u = 0; u <= upTo; u += 0.01) pts.push(arcPoint(viewW, u, from));
  if (pts.length < 2) return;
  const band = 8;
  const path = (d) => {
    ctx.beginPath();
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)];
      const dx = q.x - r.x, dy = q.y - r.y, len = Math.hypot(dx, dy) || 1;
      const x = p.x - (dy / len) * d, y = p.y + (dx / len) * d;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Glow behind it.
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.1)';
  ctx.lineWidth = band * 7.5;
  ctx.shadowColor = 'rgba(255, 235, 190, 0.6)';
  ctx.shadowBlur = 24;
  path(0);
  ctx.stroke();
  ctx.shadowBlur = 6;
  for (const pass of [0, 1]) {
    RAINBOW.forEach((col, k) => {
      const d = (k - 2.5) * band + (pass ? 1.5 : -1);
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.globalAlpha = pass ? 0.35 : 0.5;
      ctx.lineWidth = band + (pass ? 3 : 1);
      path(d);
      ctx.stroke();
    });
  }
  ctx.restore();
}

function renderPaintedSky(ctx, game, viewW, im) {
  const t = game.stateTime;
  const f = skyFit(im, viewW);
  ctx.drawImage(im, f.x, f.y, im.width * f.s, im.height * f.s);
  // Evening turns into night, slowly, leaving the hill and the children lit.
  const night = Math.min(1, t / 7);
  const dark = ctx.createLinearGradient(0, 0, 0, H);
  dark.addColorStop(0, `rgba(14, 12, 48, ${0.62 * night})`);
  dark.addColorStop(0.75, `rgba(30, 22, 70, ${0.4 * night})`);
  dark.addColorStop(1, `rgba(30, 22, 70, ${0.18 * night})`);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, viewW, H);
  // Night stars, then the golden ones found on the journey.
  const stars = skyStars(viewW, 70);
  stars.forEach((st, i) => {
    const at = 8.5 + i * 0.07;
    if (t < at) return;
    const k = Math.min(1, (t - at) * 2);
    const tw = 0.7 + 0.3 * Math.sin(game.time * 3 + i);
    star(ctx, st.x, st.y, st.s * k * tw + (k < 1 ? (1 - k) * 6 : 0), st.c);
  });
  foundStars(ctx, viewW, game.stars || 0, t - 9.5, game.time);
  // The rainbow grows from the hill up into the sky.
  const from = { x: viewW * 0.46, y: paintedHillY(im, viewW, viewW * 0.46) + 4 };
  const grow = Math.max(0, Math.min(1, (t - 1) / 3));
  watercolourRainbow(ctx, viewW, grow, from);
  // The friends wave from the grass.
  FRIEND_ORDER.forEach((who, i) => {
    const x = viewW * 0.05 + i * 50;
    drawKid(ctx, who, x, paintedHillY(im, viewW, x) + 6, 78, game.time + i, { wave: true });
  });
  // Lucas climbs the rainbow, then stays at the top drawing stars.
  const u = Math.max(0, Math.min(1, (t - 4) / 4.5));
  const p = arcPoint(viewW, Math.max(0.001, u), from);
  const climbing = t > 4 && u < 1;
  const frame = !climbing && t > 8.5 ? 'saltar' : Math.floor(t * 8) % 2 ? 'correr-1' : 'correr-2';
  const hero = heroImg(t < 4 ? 'quieto' : frame);
  if (hero) {
    const idle = heroImg('quieto');
    const h = hero.height * (70 / idle.height);
    const bob = t > 8.5 ? Math.sin(t * 3) * 4 : 0;
    const at = t < 4 ? arcPoint(viewW, 0, from) : p;
    sprite(ctx, hero, at.x, at.y - 2 + bob, h);
    if (t > 8.5) {
      for (let i = 0; i < 5; i++) {
        const a = game.time * 4 + i * 1.3;
        star(ctx, at.x + 20 + Math.cos(a) * 26, at.y - 60 + Math.sin(a) * 18, 3, RAINBOW[i]);
      }
    }
  }
  const lines = [[10, tx('sky1'), 26, 200], [11.8, tx('sky2', { name: HERO.name }), 32, 240]];
  for (const [at, str, size, y] of lines) {
    if (t < at) continue;
    ctx.globalAlpha = Math.min(1, (t - at) * 1.2);
    text(ctx, str, viewW * 0.3, y, size, '#fff8e6', 'center', 'rgba(20, 12, 40, 0.85)');
  }
  ctx.globalAlpha = 1;
}
