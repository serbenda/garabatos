import { backdropLayers, foregroundLayer, SKIES } from './backdrop.js';
import { img } from '../engine/assets.js';
import { HERO, heroImg, heroFrames, heroName } from '../game/hero.js';
import { t as tx, tr } from '../engine/i18n.js';

// All the drawing. The look is an illustrated storybook: watercolour washes, pen outlines and magic ink.

const H = 540;
export const FONT = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", "Comic Neue", cursive';
const PEN = '#2b2f5c';
const INK = '#5b3fa8';
const GOLD = '#e0b43a';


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

function glow(ctx, x, y, r, color, alpha = 0.6) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

// Five-pointed star, for the hidden stars Lucas collects.
function star5(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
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

const THEME_NAME = { forest: 'bosque', clouds: 'nubes', lair: 'guarida' };
const FOG = { forest: 'rgba(60, 70, 40, 0.75)', clouds: 'rgba(250, 210, 230, 0.9)', lair: 'rgba(30, 15, 55, 0.85)' };

// Draws an image anchored at its bottom centre, scaled to a height, optionally mirrored.
function sprite(ctx, im, cx, bottom, h, flip = false, sx = 1, sy = 1, rot = 0) {
  // Animation frames are steadied: same size across sheets, body kept on the same spot.
  if (im.fit) h *= im.fit.s;
  const w = (im.width / im.height) * h;
  const ax = im.fit ? im.fit.ax * h : 0;
  ctx.save();
  ctx.translate(cx, bottom);
  if (rot) ctx.rotate(rot);
  ctx.scale((flip ? -1 : 1) * sx, sy);
  ctx.drawImage(im, -w / 2 - ax, -h, w, h);
  ctx.restore();
}

// Repeats an image sideways, mirroring every other copy so the seams don't show.
function tiled(ctx, im, offset, y, h, viewW) {
  const w = (im.width / im.height) * h;
  let i = Math.floor(offset / w);
  for (let x = i * w - offset; x < viewW; x += w, i++) {
    if (Math.abs(i) % 2) {
      ctx.save();
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(im, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(im, x, y, w, h);
    }
  }
}

// ---------- paper ----------

let grain = null;
function paperGrain(ctx) {
  if (!grain) {
    const c = document.createElement('canvas');
    c.width = c.height = 220;
    const g = c.getContext('2d');
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(90,70,40,0.03)';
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

// Draws the page background: the painted world picture with parallax, or the code-painted layers.
// `end`: { world, from } — near the end of the page the painting fades into another one
// (page 5: the Forest of Shadows opens onto the grey shore).
export function background(ctx, theme, camX, viewW, seed = 0, time = 0, width = 4200, world = null, end = null) {
  const painted = img(`fondo-${world || THEME_NAME[theme]}`);
  if (painted) {
    // The painting is shown a bit larger so its own ground falls off the bottom,
    // and mist hides the rest: holes in the level must read as holes.
    tiled(ctx, painted, camX * 0.25, -10, H * 1.25, viewW);
    const last = end && img(`fondo-${end.world}`);
    if (last) {
      const k = Math.max(0, Math.min(1, (camX + viewW * 0.5 - end.from) / 700));
      if (k > 0) {
        ctx.globalAlpha = k;
        tiled(ctx, last, camX * 0.25, -10, H * 1.25, viewW);
        ctx.globalAlpha = 1;
      }
    }
    const fog = ctx.createLinearGradient(0, H * 0.6, 0, H);
    fog.addColorStop(0, 'rgba(0,0,0,0)');
    fog.addColorStop(1, FOG[theme]);
    ctx.fillStyle = fog;
    ctx.fillRect(0, H * 0.6, viewW, H * 0.4);
    const near = world ? null : img(`cerca-${THEME_NAME[theme]}`);
    if (near) tiled(ctx, near, camX * 0.7, H - 170, 170, viewW);
    ambient(ctx, theme, camX, viewW, time);
    return;
  }
  const sky = SKIES[theme];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, sky[0]);
  g.addColorStop(0.6, sky[1]);
  g.addColorStop(1, sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, H);

  // Light source.
  if (theme === 'lair') {
    glow(ctx, viewW - 150, 100, 160, 'rgba(220, 190, 255, 1)', 0.35);
    ctx.fillStyle = '#f4ecff';
    ctx.beginPath();
    ctx.arc(viewW - 150, 100, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sky[0];
    ctx.beginPath();
    ctx.arc(viewW - 136, 90, 31, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sx = theme === 'forest' ? viewW * 0.76 : viewW * 0.62;
    const sy = theme === 'forest' ? 110 : 300;
    glow(ctx, sx, sy, 320, 'rgba(255, 236, 180, 1)', 0.7);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 0.03);
    ctx.fillStyle = 'rgba(255, 245, 210, 0.07)';
    for (let i = 0; i < 9; i++) {
      ctx.rotate((Math.PI * 2) / 9);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(900, -40);
      ctx.lineTo(900, 40);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    glow(ctx, sx, sy, 60, 'rgba(255, 252, 235, 1)', 0.9);
  }

  for (const l of backdropLayers(theme, width, seed)) {
    const span = l.canvas.width - viewW;
    let x = camX * l.factor;
    if (span > 0 && x > span) x %= span;
    ctx.drawImage(l.canvas, Math.max(0, x), 0, Math.min(viewW, l.canvas.width), H, 0, 0, Math.min(viewW, l.canvas.width), H);
  }

  ambient(ctx, theme, camX, viewW, time);
}

function ambient(ctx, theme, camX, viewW, time) {
  const color = theme === 'forest' ? 'rgba(255, 228, 130, 1)' : theme === 'clouds' ? 'rgba(255, 255, 255, 1)' : 'rgba(190, 140, 255, 1)';
  for (let i = 0; i < 14; i++) {
    const span = viewW + 40;
    const x = (((hash(i) * span * 3 - camX * 0.7 + Math.sin(time * 0.5 + i) * 30) % span) + span) % span - 20;
    const y = 140 + hash(i + 9) * 300 + Math.sin(time * 1.3 + i) * 16;
    const a = 0.35 + Math.sin(time * 2.5 + i * 2) * 0.3;
    glow(ctx, x, y, 10, color, Math.max(0, a));
  }
  if (theme === 'lair') {
    for (let i = 0; i < 4; i++) {
      const x = ((time * 15 * (i + 1) + i * 400 - camX * 0.8) % (viewW + 600) + viewW + 600) % (viewW + 600) - 300;
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = '#b48ad8';
      ctx.beginPath();
      ctx.ellipse(x, 430 + i * 20, 300, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

// ---------- world ----------

const GROUND = {
  forest: { top: '#86cf58', topDark: '#3f8a35', blade: '#b9ef88', hi: '#e2ffb8', earth: ['#93603c', '#4a2c1e'], strata: 'rgba(40, 18, 8, 0.22)', stone: '#a7927f' },
  clouds: { top: '#8fd88a', topDark: '#4a9a5a', blade: '#c4f5a6', hi: '#f0ffd8', earth: ['#a78a8e', '#5e4a66'], strata: 'rgba(40, 20, 50, 0.2)', stone: '#c4b2c4' },
  lair: { top: '#6c5ab0', topDark: '#3a2a74', blade: '#93e9df', hi: '#c9fff7', earth: ['#3c2b5e', '#160f2a'], strata: 'rgba(0, 0, 0, 0.3)', stone: '#5c4b84' },
};

// The outline of a piece of ground. Its two ends round off into a soft shoulder
// instead of a straight cut, like the edge of a hill.
function groundPath(ctx, pts, down = H + 40) {
  const a = pts[0], b = pts[pts.length - 1];
  const inset = 16;
  ctx.beginPath();
  ctx.moveTo(a.x + inset, down);
  ctx.lineTo(a.x + inset, a.y + 120);
  ctx.bezierCurveTo(a.x + inset, a.y + 60, a.x - 6, a.y + 40, a.x, a.y);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.bezierCurveTo(b.x + 6, b.y + 40, b.x - inset, b.y + 60, b.x - inset, b.y + 120);
  ctx.lineTo(b.x - inset, down);
  ctx.closePath();
}

function flatSpans(pts, fn) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (Math.abs(b.y - a.y) > Math.abs(b.x - a.x)) continue;
    fn(a, b);
  }
}

// The bottom band of each painted background is the ground of that world.
// It is cut out once and used to paint the level's ground, so both match.
const STRIP_FROM = { forest: 0.76, clouds: 0.82, lair: 0.71 };
const strips = {};
function groundStrip(theme, world) {
  const key = world || theme;
  if (strips[key] !== undefined) return strips[key];
  const painted = img(`fondo-${world || THEME_NAME[theme]}`);
  if (!painted) return null;
  // The new world paintings keep their walkable ground in the bottom fifth.
  const y0 = Math.round(painted.height * (world ? 0.8 : STRIP_FROM[theme]));
  const c = document.createElement('canvas');
  c.width = painted.width;
  c.height = painted.height - y0;
  c.getContext('2d').drawImage(painted, 0, y0, c.width, c.height, 0, 0, c.width, c.height);
  // The earth below the grass, mirrored top to bottom so it tiles without seams: fills cliffs and depth.
  const e0 = Math.round(c.height * 0.62);
  const eh = c.height - e0;
  const earth = document.createElement('canvas');
  earth.width = c.width;
  earth.height = eh * 2;
  const ex = earth.getContext('2d');
  ex.drawImage(c, 0, e0, c.width, eh, 0, 0, c.width, eh);
  ex.save();
  ex.translate(0, eh * 2);
  ex.scale(1, -1);
  ex.drawImage(c, 0, e0, c.width, eh, 0, 0, c.width, eh);
  ex.restore();
  // Just the earth part of the band (no grass), to lay deeper ground in layers.
  const layer = document.createElement('canvas');
  layer.width = c.width;
  layer.height = eh;
  layer.getContext('2d').drawImage(c, 0, e0, c.width, eh, 0, 0, c.width, eh);
  // The earth's own colours, near the grass and deeper down, for a clean painted fill.
  const probe = document.createElement('canvas');
  probe.width = 1;
  probe.height = 2;
  const pc = probe.getContext('2d');
  pc.drawImage(c, 0, e0, c.width, eh, 0, 0, 1, 2);
  let tones = null;
  try {
    const d = pc.getImageData(0, 0, 1, 2).data;
    tones = [`rgb(${d[0]}, ${d[1]}, ${d[2]})`, `rgb(${d[4]}, ${d[5]}, ${d[6]})`,
      `rgba(${d[0]}, ${d[1]}, ${d[2]}, 0)`];
  } catch { /* fall back to the tiled earth */ }
  strips[key] = { canvas: c, earth, layer, earthFrom: e0, tones, scale: (H * 1.25) / painted.height };
  return strips[key];
}

function paintedGround(ctx, pts, theme, strip) {
  const top = Math.min(...pts.map((p) => p.y));
  const stripH = strip.canvas.height * strip.scale;
  const left = pts[0].x - 2, width = pts[pts.length - 1].x - pts[0].x + 4;
  ctx.save();
  groundPath(ctx, pts);
  ctx.clip();
  // Body: the earth's own colours as a soft painted gradient, with a few buried stones,
  // so tall ground and cliffs read as one calm shape instead of a repeated texture.
  if (strip.tones) {
    const eg = ctx.createLinearGradient(0, top, 0, H);
    eg.addColorStop(0, strip.tones[0]);
    eg.addColorStop(1, strip.tones[1]);
    ctx.fillStyle = eg;
  } else {
    const body = ctx.createPattern(strip.earth || strip.canvas, 'repeat');
    body.setTransform(new DOMMatrix().translate(0, top).scale(strip.scale));
    ctx.fillStyle = body;
  }
  ctx.fillRect(left - 20, top - 2, width + 40, H - top + 44);
  // Buried stones only on the plain fill: where the painted earth is used, it has its own.
  if (!strip.earth) {
    for (let x = left + 30; x < left + width - 20; x += 54) {
      for (let y = top + 70; y < H; y += 66) {
        const r = hash(Math.round(x) * 1.7 + y * 0.31);
        if (r > 0.45) continue;
        const sx = x + r * 30, sy = y + r * 26;
        ctx.fillStyle = 'rgba(20, 10, 25, 0.16)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 10 + r * 16, 6 + r * 7, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 240, 220, 0.12)';
        ctx.beginPath();
        ctx.ellipse(sx - 3, sy - 3, 5 + r * 7, 2.5, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const deep = ctx.createLinearGradient(0, top, 0, H);
  deep.addColorStop(0, 'rgba(14, 8, 20, 0.18)');
  deep.addColorStop(1, 'rgba(14, 8, 20, 0.62)');
  ctx.fillStyle = deep;
  ctx.fillRect(left - 20, top - 2, width + 40, H - top + 44);
  // Shade along the two rounded ends and under each cliff, for depth.
  for (const [x, dir] of [[pts[0].x, 1], [pts[pts.length - 1].x, -1]]) {
    const g = ctx.createLinearGradient(x, 0, x + dir * 60, 0);
    g.addColorStop(0, 'rgba(14, 8, 20, 0.45)');
    g.addColorStop(1, 'rgba(14, 8, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(x, x + dir * 60), top - 2, 60, H - top + 44);
  }
  // Walkable surface: the painted band, sheared along every floor segment so slopes stay smooth.
  const band = ctx.createPattern(strip.canvas, 'repeat-x');
  band.setTransform(new DOMMatrix().scale(strip.scale));
  flatSpans(pts, (a, b) => {
    const slope = (b.y - a.y) / (b.x - a.x);
    ctx.save();
    ctx.beginPath();
    ctx.rect(a.x - 0.5, top - 20, b.x - a.x + 1, H + 60);
    ctx.clip();
    ctx.translate(0, a.y - 6 - slope * a.x);
    ctx.transform(1, slope, 0, 1, 0, 0);
    ctx.fillStyle = band;
    ctx.fillRect(a.x - 1, 0, b.x - a.x + 2, stripH);
    if (strip.earth) {
      // Under the band, the same painted earth carries on down (mirrored, so it never seams):
      // tall ground and cliffs look like the rest of the world instead of a flat brown box.
      // Each layer is the band's own earth, shifted sideways so it never repeats in a column,
      // with a soft line of shadow between layers, like strata in a painted cliff.
      const layerH = strip.layer.height * strip.scale;
      const earth = ctx.createPattern(strip.layer, 'repeat-x');
      const depth = H - a.y + 80;
      for (let k = 0, y = stripH - 2; y < depth; k++, y += layerH - 1) {
        earth.setTransform(new DOMMatrix().translate(((k + 1) * 0.37 * strip.layer.width * strip.scale) % (strip.layer.width * strip.scale), y).scale(strip.scale));
        ctx.fillStyle = earth;
        ctx.fillRect(a.x - 1, y, b.x - a.x + 2, layerH + 1);
        const join = ctx.createLinearGradient(0, y - 10, 0, y + 14);
        join.addColorStop(0, 'rgba(30, 16, 12, 0)');
        join.addColorStop(0.45, 'rgba(30, 16, 12, 0.3)');
        join.addColorStop(1, 'rgba(30, 16, 12, 0)');
        ctx.fillStyle = join;
        ctx.fillRect(a.x - 1, y - 10, b.x - a.x + 2, 24);
      }
    } else {
      // The painted band melts into the earth below it.
      const fade = ctx.createLinearGradient(0, stripH * 0.55, 0, stripH);
      fade.addColorStop(0, strip.tones ? strip.tones[2] : 'rgba(14, 8, 20, 0)');
      fade.addColorStop(1, strip.tones ? strip.tones[0] : 'rgba(14, 8, 20, 0.8)');
      ctx.fillStyle = fade;
      ctx.fillRect(a.x - 1, stripH * 0.55, b.x - a.x + 2, stripH * 0.45 + 1);
    }
    ctx.restore();
  });
  // Depth, over the painted earth: darker the deeper it goes.
  const deep2 = ctx.createLinearGradient(0, top, 0, H);
  deep2.addColorStop(0, 'rgba(14, 8, 20, 0)');
  deep2.addColorStop(0.35, 'rgba(14, 8, 20, 0.2)');
  deep2.addColorStop(1, 'rgba(14, 8, 20, 0.58)');
  ctx.fillStyle = deep2;
  ctx.fillRect(left - 20, top + stripH * 0.5, width + 40, H - top + 44);
  // Cliffs: the face in shade, a darker line where it meets the ground below,
  // and a few roots hanging over the edge.
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1], p1 = pts[i];
    if (Math.abs(p1.y - p0.y) <= Math.abs(p1.x - p0.x)) continue;
    const lower = p0.y > p1.y ? p0 : p1, upper = p0.y > p1.y ? p1 : p0;
    const dir = lower === p0 ? 1 : -1;     // the high side is to the right when dir is 1
    const face = ctx.createLinearGradient(upper.x, 0, upper.x + dir * 70, 0);
    face.addColorStop(0, 'rgba(14, 8, 20, 0.42)');
    face.addColorStop(1, 'rgba(14, 8, 20, 0)');
    ctx.fillStyle = face;
    ctx.fillRect(Math.min(upper.x, upper.x + dir * 70), upper.y + 14, 70, H - upper.y + 30);
  }
  ctx.restore();
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1], p1 = pts[i];
    if (Math.abs(p1.y - p0.y) <= Math.abs(p1.x - p0.x)) continue;
    const lower = p0.y > p1.y ? p0 : p1, upper = p0.y > p1.y ? p1 : p0;
    const dir = lower === p0 ? 1 : -1;
    // A shadow cast on the ground at the foot of the cliff.
    const sh = ctx.createRadialGradient(upper.x - dir * 10, lower.y + 2, 4, upper.x - dir * 10, lower.y + 2, 70);
    sh.addColorStop(0, 'rgba(14, 8, 20, 0.3)');
    sh.addColorStop(1, 'rgba(14, 8, 20, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(upper.x - 80, lower.y - 30, 160, 50);
    // Roots and grass hanging over the edge, down the face of the cliff.
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const r = hash(upper.x * 0.37 + k * 11.3);
      const x0 = upper.x + dir * (6 + k * 7);
      const len = 40 + r * 90;
      ctx.strokeStyle = k % 2 ? 'rgba(110, 66, 36, 0.9)' : 'rgba(146, 96, 50, 0.85)';
      ctx.lineWidth = 3 - k * 0.4;
      ctx.beginPath();
      ctx.moveTo(x0, upper.y + 6);
      ctx.bezierCurveTo(x0 - dir * 14, upper.y + 14, x0 - dir * (12 + r * 6), upper.y + len * 0.5, x0 - dir * (8 + r * 10), upper.y + len);
      ctx.stroke();
    }
    for (let k = 0; k < 7; k++) {
      const r = hash(upper.x * 0.71 + k * 5.1);
      ctx.strokeStyle = k % 2 ? '#6f9a3c' : '#8cb84a';
      ctx.lineWidth = 2.2;
      const gx = upper.x + dir * (k * 5);
      ctx.beginPath();
      ctx.moveTo(gx, upper.y + 2);
      ctx.quadraticCurveTo(gx - dir * 8, upper.y + 4, gx - dir * (10 + r * 6), upper.y + 12 + r * 14);
      ctx.stroke();
    }
  }
  // A soft ink outline down the sides and cliffs, as in a storybook illustration.
  ctx.save();
  groundPath(ctx, pts);
  ctx.strokeStyle = 'rgba(40, 24, 50, 0.45)';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
  // A soft rim of light along the walkable edge.
  line(ctx, pts.map((p) => ({ x: p.x, y: p.y - 1 })), 'rgba(255, 240, 200, 0.5)', 2);
}

// Draws one piece of ground, island or cloud: painted platform pictures or code-drawn earth.
export function terrain(ctx, t, theme, world = null) {
  const pts = t.points;
  if (t.style === 'island') return islandPlatform(ctx, pts, world);
  if (t.style === 'arch') return archPlatform(ctx, pts, t.ground || 440);
  if (t.style === 'cloud') return cloudPlatform(ctx, pts, world);
  const strip = groundStrip(theme, world);
  if (strip) return paintedGround(ctx, pts, theme, strip);
  const P = GROUND[theme];
  const top = Math.min(...pts.map((p) => p.y));

  // Earth with soft depth.
  const eg = ctx.createLinearGradient(0, top, 0, H);
  eg.addColorStop(0, P.earth[0]);
  eg.addColorStop(1, P.earth[1]);
  groundPath(ctx, pts);
  const tex = img(theme === 'lair' ? 'tierra-guarida' : 'tierra-bosque');
  if (tex) {
    const pat = ctx.createPattern(tex, 'repeat');
    pat.setTransform(new DOMMatrix().scale(0.45));
    ctx.fillStyle = pat;
    ctx.fill();
    const shade = ctx.createLinearGradient(0, top, 0, H);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(10, 5, 20, 0.45)');
    ctx.fillStyle = shade;
  } else {
    ctx.fillStyle = eg;
  }
  ctx.fill();
  ctx.save();
  groundPath(ctx, pts);
  ctx.clip();
  if (!tex) {
  for (let k = 1; k <= 3; k++) {
    line(ctx, pts.map((p, i) => ({ x: p.x, y: p.y + 34 * k + Math.sin(i + k) * 6 })), P.strata, 3);
  }
  flatSpans(pts, (a, b) => {
    for (let x = a.x + 25; x < b.x; x += 46) {
      const r = hash(Math.round(x) * 1.31);
      if (r > 0.55) continue;
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) + 30 + r * 120;
      ctx.fillStyle = P.stone;
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + r * 14, 5 + r * 6, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.ellipse(x - 3, y - 2, 4 + r * 5, 2, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  }
  ctx.restore();

  // Grass cap with a drippy underside, blades and a sunlit rim.
  line(ctx, pts.map((p) => ({ x: p.x, y: p.y + 8 })), P.topDark, 18);
  flatSpans(pts, (a, b) => {
    ctx.fillStyle = P.topDark;
    for (let x = a.x + 6; x < b.x - 6; x += 14) {
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      const d = 4 + hash(x * 0.71) * 9;
      ctx.beginPath();
      ctx.ellipse(x, y + 16, 6, d, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  line(ctx, pts.map((p) => ({ x: p.x, y: p.y + 3 })), P.top, 11);
  flatSpans(pts, (a, b) => {
    for (let x = a.x + 3; x < b.x - 2; x += 5) {
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      const r = hash(x * 0.53);
      const h = 4 + r * 7;
      ctx.fillStyle = r > 0.5 ? P.blade : P.top;
      ctx.beginPath();
      ctx.moveTo(x - 2.2, y + 1);
      ctx.lineTo(x + (r - 0.5) * 4, y - h);
      ctx.lineTo(x + 2.2, y + 1);
      ctx.fill();
    }
  });
  line(ctx, pts.map((p) => ({ x: p.x, y: p.y - 0.5 })), P.hi, 1.6, 0.6);
  groundDecor(ctx, pts, theme);
}

// Where the walkable surface sits in each platform painting (share of its height from the top),
// measured on the paintings: the bridge's planks, the log's moss, the meadow's grass…
// A hair lower than the edge, so the feet sink into the grass instead of hovering over it.
const PLAT_TOP = {
  'plat-bosque-1': 0.30, 'plat-bosque-2': 0.06,
  'plat-valle-1': 0.46, 'plat-valle-2': 0.085,
  'plat-islas-1': 0.21, 'plat-islas-2': 0.66,
  'plat-sombras-1': 0.48, 'plat-sombras-2': 0.045,
  'plat-torre-1': 0.07, 'plat-torre-2': 0.08,
  'plat-castillo-1': 0.034, 'plat-castillo-2': 0.05,
};
const SINK = 0.02;

// A painted platform stretched to any width: both ends keep their shape, the middle stretches.
// top: where its walkable surface is, so that line lands exactly on y.
function slicedPlatform(ctx, im, x1, x2, y, height, top = 0.14) {
  const w = x2 - x1 + 36;
  const h = height;
  const s = h / im.height;
  const capSrc = Math.min(im.width * 0.3, (w / 2) / s);
  const cap = capSrc * s;
  const left = x1 - 18;
  const ty = y - h * top;
  ctx.drawImage(im, 0, 0, capSrc, im.height, left, ty, cap, h);
  ctx.drawImage(im, im.width - capSrc, 0, capSrc, im.height, left + w - cap, ty, cap, h);
  if (w > cap * 2) ctx.drawImage(im, capSrc, 0, im.width - capSrc * 2, im.height, left + cap - 0.5, ty, w - cap * 2 + 1, h);
}

function platformImage(world, width) {
  if (!world) return null;
  const long = img(`plat-${world}-1`), short = img(`plat-${world}-2`);
  if (width < 260 && short) return { im: short, top: PLAT_TOP[`plat-${world}-2`] - SINK };
  if (long) return { im: long, top: PLAT_TOP[`plat-${world}-1`] - SINK };
  return short ? { im: short, top: PLAT_TOP[`plat-${world}-2`] - SINK } : null;
}

// A painted floating island for each world, stretched to the walkable span.
// [painting, share of the painting above its grass line (measured)], so the grass sits
// exactly on the line you walk on.
const ISLAND_ART = {
  bosque: ['plat-bosque-3', 0.047],
  valle: ['plat-valle-4', 0.185],
  islas: ['plat-islas-3', 0.189],
  sombras: ['plat-sombras-3', 0.056],
  torre: ['plat-torre-3', 0.027],
};
function islandPlatform(ctx, pts, world) {
  const x1 = pts[0].x, x2 = pts[pts.length - 1].x, y = pts[0].y;
  const [name, top] = ISLAND_ART[world] || ISLAND_ART.bosque;
  const im = img(name);
  if (!im) return cloudPlatform(ctx, pts, world);
  const w = (x2 - x1) * 1.12;
  const h = (im.height / im.width) * w;
  ctx.drawImage(im, (x1 + x2) / 2 - w / 2, y - h * top, w, h);
}

// The valley's rainbow stone arch: it stands on the ground, and you walk on its grassy top.
const ARCH_TOP = 0.033;
function archPlatform(ctx, pts, ground) {
  const x1 = pts[0].x, x2 = pts[pts.length - 1].x, y = pts[0].y;
  const im = img('plat-valle-3');
  if (!im) return cloudPlatform(ctx, pts, 'valle');
  const h = (ground - y + 6) / (1 - ARCH_TOP);
  const w = (im.width / im.height) * h;
  ctx.drawImage(im, (x1 + x2) / 2 - w / 2, y - h * ARCH_TOP, w, h);
}

function cloudPlatform(ctx, pts, world = null) {
  const x1 = pts[0].x, x2 = pts[pts.length - 1].x, y = pts[0].y;
  const plat = platformImage(world, x2 - x1);
  if (plat) return slicedPlatform(ctx, plat.im, x1, x2, y, Math.min(90, 26 + (x2 - x1) * 0.12), plat.top ?? 0.14);
  const painted = img('nube');
  if (painted) {
    const w = x2 - x1 + 40;
    ctx.drawImage(painted, x1 - 20, y - 12, w, Math.min(95, (painted.height / painted.width) * w));
    return;
  }
  const n = Math.max(3, Math.round((x2 - x1) / 38));
  const step = (x2 - x1) / n;
  ctx.fillStyle = 'rgba(150, 120, 190, 0.25)';
  ctx.beginPath();
  ctx.ellipse((x1 + x2) / 2, y + 30, (x2 - x1) / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < n; i++) {
    const cx = x1 + step * (i + 0.5);
    const r = step * (0.62 + hash(cx) * 0.18);
    const cy = y + r * 0.55;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.5, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#f7f1fb');
    g.addColorStop(1, '#d6cbea');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  line(ctx, [{ x: x1 + 6, y: y + 1 }, { x: x2 - 6, y: y + 1 }], '#ffffff', 4, 0.9);
  line(ctx, [{ x: x1 + 10, y: y - 1 }, { x: x2 - 10, y: y - 1 }], '#ffd9e8', 1.5, 0.8);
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

// Draws a bed of ink thorns.
export function thorns(ctx, th) {
  // Painted: the same thorny ink vines as the bramble walls, lying tangled along the bottom of
  // the pit, over a dark ink pool.
  if (img('zarza-1')) {
    const pool = ctx.createLinearGradient(0, th.y - 10, 0, th.y + 60);
    pool.addColorStop(0, 'rgba(40, 18, 60, 0)');
    pool.addColorStop(0.4, 'rgba(40, 18, 60, 0.75)');
    pool.addColorStop(1, 'rgba(25, 10, 40, 0.95)');
    ctx.fillStyle = pool;
    ctx.fillRect(th.x1, th.y - 10, th.x2 - th.x1, 80);
    const len = 230, thick = 64;
    for (let x = th.x1 - 40, i = 0; x < th.x2 + 40; x += len * 0.62, i++) {
      const r = hash(x + th.y);
      const im = img(`zarza-${1 + (i % 3)}`) || img('zarza-1');
      ctx.save();
      ctx.beginPath();
      ctx.rect(th.x1 - 6, th.y - 60, th.x2 - th.x1 + 12, 140);
      ctx.clip();
      ctx.translate(x + len / 2, th.y + 4 + (r - 0.5) * 10);
      ctx.rotate(Math.PI / 2 + (r - 0.5) * 0.12);
      if (r > 0.5) ctx.scale(1, -1);
      ctx.drawImage(im, -thick / 2, -len / 2, thick, len);
      ctx.restore();
    }
    return;
  }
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

// Brambles of ink across the path, up past the top of the page: a star dash tears them open.
// A stone door, the same: it sinks into the ground when its rune stone is star-stomped.
export function gate(ctx, g, time) {
  const open = g.openT || 0;
  // Painted brambles: a tall wall of thorny ink vines; torn open, they part to both sides and
  // stay that way, so the way through shows.
  if (g.kind === 'zarzal' && img('zarza-1')) {
    const closed = img(`zarza-${1 + (Math.abs(Math.round(g.x / 10)) % 3)}`) || img('zarza-1');
    const parted = img('zarza-abierta');
    const h = 610;
    const sway = Math.sin(time * 0.9 + g.x) * 0.012;
    ctx.save();
    if (open < 1) {
      ctx.globalAlpha = 1 - open;
      sprite(ctx, closed, g.x, g.y + 10, h, g.x % 2 > 1, 1 + open * 0.3, 1, sway);
    }
    if (parted && open > 0) {
      ctx.globalAlpha = open;
      sprite(ctx, parted, g.x, g.y + 10, h, false, 0.85 + open * 0.15, 1, 0);
    }
    ctx.restore();
    return;
  }
  // Painted stone door: a mossy pillar with a glowing star rune; it sinks into the ground when
  // its rune stone is star-stomped. Its left side is the wall you bump into.
  if (g.kind === 'puerta' && img('puerta-piedra')) {
    const im = img('puerta-piedra');
    const h = g.y + 40;
    const w = (im.width / im.height) * h;
    const sink = open * (h + 20);
    const left = g.x - 20;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 20, -600, w + 40, g.y + 606);
    ctx.clip();
    ctx.globalAlpha = 1 - open * 0.3;
    ctx.drawImage(im, left, g.y + 12 - h + sink, w, h);
    glow(ctx, left + w * 0.5, g.y + 12 - h * 0.62 + sink, 34, 'rgba(247, 208, 74, 1)', 0.25 + Math.sin(time * 3) * 0.12);
    ctx.restore();
    return;
  }
  const a = 1 - open;
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  if (g.kind === 'puerta') {
    const sink = (g.openT || 0) * 560;
    ctx.beginPath();
    ctx.rect(g.x - 40, -600, 80, g.y + 600);
    ctx.clip();
    const top = -40 + sink, bottom = g.y + sink;
    ctx.fillStyle = '#8b8798';
    ctx.fillRect(g.x - 22, top, 44, bottom - top);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(g.x - 22, top, 10, bottom - top);
    ctx.strokeStyle = PEN;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(g.x - 22, top, 44, bottom - top);
    for (let y = bottom - 70; y > top; y -= 70) {
      ctx.beginPath();
      ctx.moveTo(g.x - 22, y);
      ctx.lineTo(g.x + 22, y + 6);
      ctx.stroke();
    }
    // The rune: a star that glows like the stone that opens it.
    const ry = Math.min(bottom - 110, g.y - 110 + sink);
    glow(ctx, g.x, ry, 26, 'rgba(247, 208, 74, 1)', 0.35 + Math.sin(time * 3) * 0.15);
    star5(ctx, g.x, ry, 11, GOLD);
    ctx.restore();
    return;
  }
  const spread = (g.openT || 0) * 40;
  ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const off = (k - 2) * 7;
    ctx.strokeStyle = k % 2 ? '#2f5a3a' : '#4a2f6e';
    ctx.lineWidth = 5 - Math.abs(k - 2);
    ctx.beginPath();
    for (let y = g.y + 4; y > g.y - 560; y -= 18) {
      const x = g.x + off + Math.sin(y * 0.045 + k * 1.7 + time * 0.8) * 9 + Math.sign(off || 1) * spread;
      if (y === g.y + 4) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#2f5a3a';
  for (let y = g.y - 10; y > g.y - 520; y -= 26) {
    const r = hash(y + g.x);
    const x = g.x + (r - 0.5) * 22;
    const s = r > 0.5 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x, y - 3);
    ctx.lineTo(x + s * 11, y);
    ctx.lineTo(x, y + 3);
    ctx.fill();
    if (r > 0.75) {
      ctx.fillStyle = '#7a3e9c';
      ctx.beginPath();
      ctx.arc(x - s * 5, y + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f5a3a';
    }
  }
  ctx.restore();
}

// A flat rune stone on the ground. Star-stomp it and it lights up.
export function runeStone(ctx, sw, time) {
  const lit = sw.pressed;
  const painted = img(lit ? 'runa-encendida' : 'runa-apagada');
  if (painted) {
    glow(ctx, sw.x, sw.y - 14, lit ? 56 : 40, 'rgba(247, 208, 74, 1)', lit ? 0.5 : 0.2 + Math.sin(time * 3) * 0.1);
    sprite(ctx, painted, sw.x, sw.y + 8, lit ? 54 : 47);
    if (!lit) {
      // A little arrow down: stomp here.
      const bob = Math.sin(time * 4) * 4;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y - 92 + bob);
      ctx.lineTo(sw.x, sw.y - 64 + bob);
      ctx.moveTo(sw.x - 8, sw.y - 72 + bob);
      ctx.lineTo(sw.x, sw.y - 64 + bob);
      ctx.lineTo(sw.x + 8, sw.y - 72 + bob);
      ctx.stroke();
    }
    return;
  }
  if (!lit) glow(ctx, sw.x, sw.y - 8, 34, 'rgba(247, 208, 74, 1)', 0.25 + Math.sin(time * 3) * 0.12);
  else glow(ctx, sw.x, sw.y - 8, 44, 'rgba(247, 208, 74, 1)', 0.55);
  ctx.fillStyle = lit ? '#b9b2c8' : '#8b8798';
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(sw.x, sw.y - 6, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  star5(ctx, sw.x, sw.y - 7, 6, lit ? '#fff3b0' : GOLD);
  if (!lit) {
    // A little arrow down: stomp here.
    const bob = Math.sin(time * 4) * 4;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sw.x, sw.y - 60 + bob);
    ctx.lineTo(sw.x, sw.y - 34 + bob);
    ctx.moveTo(sw.x - 8, sw.y - 42 + bob);
    ctx.lineTo(sw.x, sw.y - 34 + bob);
    ctx.lineTo(sw.x + 8, sw.y - 42 + bob);
    ctx.stroke();
  }
}

// The friends' rainbow: one ring of colour for each friend, round the Blot as it floats away.
export function rainbowBubble(ctx, boss, t, colors) {
  const cx = boss.x + boss.w / 2, cy = boss.y + boss.h / 2;
  const grow = Math.min(1, t / 0.6);
  const r = (Math.max(boss.w, boss.h) * 0.75 + 14) * (0.6 + grow * 0.4);
  glow(ctx, cx, cy, r * 1.5, 'rgba(255, 245, 220, 1)', 0.35);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  colors.forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(cx, cy, r - i * 5, -Math.PI * 0.95 + t * 0.6, Math.PI * 1.05 + t * 0.6);
    ctx.stroke();
  });
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.45, cy - r * 0.5, r * 0.14, r * 0.08, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// The colours the friends have given you, as little paint drops at the top of the screen.
export function friendColors(ctx, viewW, colors, got, time) {
  const n = colors.length, gap = 34;
  const x0 = viewW / 2 - ((n - 1) * gap) / 2;
  ctx.fillStyle = 'rgba(253, 248, 236, 0.9)';
  roundRect(ctx, x0 - 26, 62, (n - 1) * gap + 52, 40, 14);
  ctx.fill();
  colors.forEach((c, i) => {
    const x = x0 + i * gap, y = 82;
    const has = got.includes(c);
    if (has) glow(ctx, x, y, 18, c, 0.5 + Math.sin(time * 4 + i) * 0.15);
    ctx.fillStyle = has ? c : 'rgba(120, 110, 140, 0.25)';
    ctx.strokeStyle = PEN;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

// Hints are little parchment scrolls with golden edges, like the rest of the storybook.
export function hints(ctx, list, touch = false, time = 0) {
  for (const h of list) {
    const label = tr(touch && h.touch ? h.touch : h.text);
    ctx.font = `18px ${FONT}`;
    const w = ctx.measureText(label).width + 46;
    const x = h.x - 24, y = h.y - 19, hh = 38;
    ctx.fillStyle = 'rgba(40, 20, 60, 0.22)';
    roundRect(ctx, x + 3, y + 5, w, hh, 10);
    ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + hh);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#f1e0bb');
    ctx.fillStyle = g;
    roundRect(ctx, x, y, w, hh, 10);
    ctx.fill();
    ctx.strokeStyle = '#d9a93a';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, hh, 10);
    ctx.stroke();
    // Rolled ends of the scroll.
    for (const ex of [x, x + w]) {
      const rg = ctx.createLinearGradient(ex - 6, 0, ex + 6, 0);
      rg.addColorStop(0, '#e9d3a0');
      rg.addColorStop(0.5, '#fff4d8');
      rg.addColorStop(1, '#d9b977');
      ctx.fillStyle = rg;
      roundRect(ctx, ex - 6, y - 4, 12, hh + 8, 6);
      ctx.fill();
      ctx.strokeStyle = '#c99a3a';
      ctx.lineWidth = 1.5;
      roundRect(ctx, ex - 6, y - 4, 12, hh + 8, 6);
      ctx.stroke();
    }
    star5(ctx, x + 16, y + hh / 2, 6, '#e0a020');
    text(ctx, label, h.x + 4, h.y, 18, '#4a3a78', 'left');
    // For children who can't read yet: a ghost finger draws the shape under the scroll.
    if (h.shape) shapeGhost(ctx, h.shape, x + Math.min(w, 220) / 2, y + hh + 52, time);
  }
}

// Each shape as a list of points in a ~90×70 box around its middle.
const SHAPES = (() => {
  const arc = [], circle = [], spiral = [], heart = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI + (i / 24) * Math.PI;
    arc.push({ x: Math.cos(a) * 45, y: 20 + Math.sin(a) * 38 });
  }
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
    circle.push({ x: Math.cos(a) * 34, y: Math.sin(a) * 30 });
  }
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 4.4, r = 4 + i * 0.7;
    spiral.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.85 });
  }
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    heart.push({ x: 16 * Math.sin(t) ** 3 * 2.2, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.2 });
  }
  const zigzag = [-40, -24, -8, 8, 24, 40].map((x, i) => ({ x: x * 0.5, y: 30 - i * 12 + (i % 2 ? -10 : 10) }));
  return { line: arc, circle, spiral, heart, zigzag };
})();

function shapeGhost(ctx, shape, cx, cy, time) {
  const pts = SHAPES[shape];
  if (!pts) return;
  const k = Math.min(1, ((time || 0) % 2.6) / 1.8);
  const n = Math.max(1, Math.floor(k * (pts.length - 1)));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = 'rgba(255, 250, 230, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(247, 208, 74, 0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y));
  ctx.stroke();
  const tip = pts[n];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = 'rgba(74, 58, 120, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Draws the glowing door at the end of a page.
export function portal(ctx, p, time) {
  const cx = p.x, cy = p.y - 50;
  // Locked by a little boss: the door is there but faded, with a closed padlock of light.
  if (p.locked) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    portal(ctx, { ...p, locked: false }, time);
    ctx.restore();
    star5(ctx, cx, cy, 12 + Math.sin(time * 3) * 2, '#9a8ab8');
    return;
  }
  const painted = img('portal');
  if (painted) {
    glow(ctx, cx, cy, 100, 'rgba(230, 200, 255, 1)', 0.55 + Math.sin(time * 2) * 0.1);
    sprite(ctx, painted, cx, p.y + 4, 135);
    for (let i = 0; i < 5; i++) {
      const a = time * 1.3 + (i * Math.PI * 2) / 5;
      star(ctx, cx + Math.cos(a) * 46, cy + Math.sin(a) * 62, 3 + Math.sin(time * 4 + i), GOLD);
    }
    return;
  }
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

// A cloud of colours that glides and carries Lucas.
export function mover(ctx, m, theme, time) {
  const x1 = m.cx, x2 = m.cx + m.w, y = m.cy;
  // A calmed storm cloud: white and smiling, you can ride it.
  const skin = m.skin && img(m.skin);
  if (skin) {
    glow(ctx, x1 + m.w / 2, y + 10, m.w * 0.6, 'rgba(255, 250, 220, 1)', 0.3);
    sprite(ctx, skin, x1 + m.w / 2, y + m.w * 0.62, m.w * 0.82);
    return;
  }
  const cloud = img(m.w < 200 ? 'plat-nubes-3' : 'plat-nubes-2');
  if (cloud) {
    slicedPlatform(ctx, cloud, x1, x2, y, 52);
    for (let i = 0; i < 3; i++) {
      const a = time * 2 + i * 2.1;
      star(ctx, x1 + m.w * (0.2 + 0.3 * i), y - 6 + Math.sin(a) * 3, 2.5 + Math.sin(a) * 1, '#fff6d0');
    }
    return;
  }
  ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'].forEach((c, i) => {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse((x1 + x2) / 2, y + 22 + i * 3, m.w * 0.48 - i * 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  cloudPlatform(ctx, [{ x: x1, y }, { x: x2, y }]);
  for (let i = 0; i < 3; i++) {
    const a = time * 2 + i * 2.1;
    star(ctx, x1 + m.w * (0.2 + 0.3 * i), y - 6 + Math.sin(a) * 3, 2.5 + Math.sin(a) * 1, '#fff6d0');
  }
}

// A hidden star waiting to be found.
export function hiddenStar(ctx, st, time) {
  const y = st.y + Math.sin(time * 2.5 + st.x) * 5;
  glow(ctx, st.x, y, 34, 'rgba(255, 225, 130, 1)', 0.65);
  ctx.save();
  ctx.translate(st.x, y);
  ctx.rotate(Math.sin(time * 1.5 + st.x) * 0.25);
  star5(ctx, 0, 0, 15, '#e0a020');
  star5(ctx, -1, -1, 11, '#ffd75e');
  star5(ctx, -2, -3, 5, '#fff3c4');
  ctx.restore();
  const tw = Math.sin(time * 6 + st.x);
  if (tw > 0.3) star(ctx, st.x + 13, y - 12, 3 * tw, '#ffffff');
}

// Draws a drop of colour (refills ink).
export function inkDrop(ctx, d, time) {
  const y = d.y + Math.sin(time * 3 + d.x) * 4;
  glow(ctx, d.x, y, 26, 'rgba(180, 140, 255, 1)', 0.45);
  const painted = img('gota');
  if (painted) {
    sprite(ctx, painted, d.x, y + 14, 34);
    return;
  }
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

// Offsets a polyline sideways (along each point's normal) by d units.
function offsetLine(points, d) {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x - (dy / len) * d, y: p.y + (dx / len) * d };
  });
}

const RAINBOW = ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'];

// Magic ink: a golden ribbon of light full of twinkling stars in Lucas's rainbow colours.
function magicInk(ctx, points, time, width = 5) {
  if (points.length < 2) return;
  line(ctx, points, '#f5c84c', width + 9, 0.18);
  line(ctx, points, '#8a5a10', width + 2);
  line(ctx, points, '#f2b93b', width);
  line(ctx, points.map((p) => ({ x: p.x - 0.5, y: p.y - 0.8 })), '#fff1bf', width * 0.35, 0.95);
  let acc = 0, n = 0;
  for (let i = 1; i < points.length; i++) {
    acc += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    if (acc < 16) continue;
    acc = 0;
    n++;
    const tw = 0.55 + 0.45 * Math.sin(time * 3.5 + n * 1.9);
    const off = (n % 2 ? -1 : 1) * (3 + (n % 3) * 2);
    star(ctx, points[i].x, points[i].y + off, 2 + tw * 3, RAINBOW[n % RAINBOW.length]);
    if (n % 3 === 0) star(ctx, points[i].x + 3, points[i].y + off - 6, 1 + tw * 1.6, '#fffbe6');
  }
}

// Draws a finished drawing: rainbow bridge, mushroom, bubble…
export function stroke(ctx, s, time = 0) {
  if (s.kind === 'line') {
    magicInk(ctx, s.points, time);
    return;
  }
  // Spring: a painted storybook mushroom. A soft rounded stem grows from the ground
  // and the painted cap sits on top, squashing when you bounce on it.
  const b = s.box;
  const cx = (b.minX + b.maxX) / 2;
  const squash = 1 - s.squash * 1.6;
  const top = b.minY + b.h * (1 - squash) * 0.5;
  const stemW = Math.max(12, Math.min(20, b.w * 0.22));
  const sg = ctx.createLinearGradient(cx - stemW / 2, 0, cx + stemW / 2, 0);
  sg.addColorStop(0, '#e9d7b4');
  sg.addColorStop(0.45, '#fff6e2');
  sg.addColorStop(1, '#cdb48a');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(cx - stemW * 0.42, top + 6);
  ctx.bezierCurveTo(cx - stemW * 0.55, top + (b.maxY - top) * 0.5, cx - stemW * 0.62, b.maxY - 6, cx - stemW * 0.7, b.maxY + 2);
  ctx.lineTo(cx + stemW * 0.7, b.maxY + 2);
  ctx.bezierCurveTo(cx + stemW * 0.62, b.maxY - 6, cx + stemW * 0.55, top + (b.maxY - top) * 0.5, cx + stemW * 0.42, top + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 60, 40, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // A little skirt of grass where the stem meets the ground.
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = i % 2 ? '#6f9a3c' : '#8cb84a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + i * stemW * 0.22, b.maxY + 2);
    ctx.quadraticCurveTo(cx + i * stemW * 0.3, b.maxY - 6, cx + i * stemW * 0.36 + (i < 0 ? -3 : 3), b.maxY - 10);
    ctx.stroke();
  }
  // The magic still shows: a faint golden zigzag glowing up the stem.
  ctx.save();
  ctx.globalAlpha = 0.15;
  magicInk(ctx, s.points, time, 2);
  ctx.restore();
  // A modest cap: it used to grow with the zigzag and could cover half the screen.
  const rx = Math.max(24, Math.min(44, b.w * 0.42));
  const cap = img('plat-bosque-5') || img('seta');
  if (cap) {
    const cw = rx * 2;
    const ch = (cap.height / cap.width) * cw * squash;
    // The cap's underside (its gills) rests on the stem top.
    ctx.drawImage(cap, cx - cw / 2, top + 10 - ch * 0.78, cw, ch);
    return;
  }
  const g = ctx.createLinearGradient(0, top - 20, 0, top);
  g.addColorStop(0, '#f0706a');
  g.addColorStop(1, '#c23b3b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, top, rx, 20 * squash, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
}

// The line being drawn. `kind` is what it will become if you let go now: the magic ink takes
// that drawing's colour and a little picture of it floats by your finger.
const PREVIEW = {
  line: { color: '#ff9fb8', glow: 'rgba(255, 190, 210, 1)' },
  spring: { color: '#7fd36b', glow: 'rgba(170, 240, 150, 1)' },
  loop: { color: '#7fc8ff', glow: 'rgba(170, 220, 255, 1)' },
  spiral: { color: '#b3e3ff', glow: 'rgba(200, 235, 255, 1)' },
  heart: { color: '#ff6b8a', glow: 'rgba(255, 160, 180, 1)' },
};
// Draws the line still being drawn, tinted by what it will become.
export function liveStroke(ctx, points, time, kind = null) {
  const look = PREVIEW[kind];
  ctx.save();
  ctx.shadowColor = look ? look.color : '#ffd36b';
  ctx.shadowBlur = 8;
  magicInk(ctx, points, time);
  ctx.restore();
  const tip = points[points.length - 1];
  glow(ctx, tip.x, tip.y, 22, look ? look.glow : 'rgba(255, 230, 150, 1)', 0.8);
  star(ctx, tip.x, tip.y, 5 + Math.sin(time * 20) * 2, GOLD);
  if (look) previewBadge(ctx, kind, tip.x + 26, tip.y - 34, time);
}

// A small round badge with the shape's picture: rainbow, mushroom, bubble, whirlwind, heart.
function previewBadge(ctx, kind, x, y, time) {
  const r = 17;
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 5) * 2);
  ctx.fillStyle = 'rgba(253, 248, 236, 0.95)';
  ctx.strokeStyle = PREVIEW[kind].color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineCap = 'round';
  if (kind === 'line') {
    ['#e8505b', '#f5d33a', '#4fbf6a', '#4a8fe0'].forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 6, 11 - i * 2.6, Math.PI, 0);
      ctx.stroke();
    });
  } else if (kind === 'spring') {
    ctx.fillStyle = '#fff1d6';
    ctx.fillRect(-3, -1, 6, 10);
    ctx.fillStyle = '#e8505b';
    ctx.beginPath();
    ctx.ellipse(0, -2, 11, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-4, -5, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'loop') {
    ctx.strokeStyle = '#4a8fe0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(-3, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'spiral') {
    ctx.strokeStyle = '#4a8fe0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = i * 0.42, rr = 1 + i * 0.32;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  } else if (kind === 'heart') {
    ctx.fillStyle = '#ff6b8a';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-13, -1, -6, -11, 0, -4);
    ctx.bezierCurveTo(6, -11, 13, -1, 0, 8);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- characters ----------

// Garabato, the apprentice wizard, in the look of the cover: big head, bright eyes,
// messy brown hair, starry hat with a curled tip, cloak with gold trim and a glowing wand.
// Drawn around his feet so it can be scaled on the title screen.
function garabato(ctx, cx, feet, f, phase, moving, airborne, time) {
  const swing = moving ? Math.sin(phase) * 5 : airborne ? 3 : 0;
  const bob = moving ? -Math.abs(Math.sin(phase)) * 2 : Math.sin(time * 3) * 0.6;
  const OUT = '#1e1a3a';
  const fy = feet + bob;

  // Cloak behind, flowing.
  const wave = Math.sin(time * 7 + phase) * 2;
  const back = ctx.createLinearGradient(cx, fy - 32, cx - f * 18, fy);
  back.addColorStop(0, '#2a3a8c');
  back.addColorStop(1, '#16205a');
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.moveTo(cx - f * 2, fy - 32);
  ctx.quadraticCurveTo(cx - f * 18, fy - 22 + wave, cx - f * 19 - swing * 0.5, fy - 6 - wave);
  ctx.lineTo(cx - f * 3, fy - 9);
  ctx.closePath();
  ctx.fill();

  // Legs and boots.
  for (const s of [-1, 1]) {
    const lx = cx + s * 4 + swing * s;
    ctx.fillStyle = '#d8c39b';
    ctx.fillRect(lx - 2.5, fy - 13, 5, 9);
    const bg = ctx.createLinearGradient(0, fy - 7, 0, fy);
    bg.addColorStop(0, '#7a4a2c');
    bg.addColorStop(1, '#3e2414');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(lx + f * 1.5, fy - 3.5, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(lx + f * 2.5, fy - 5.5, 2.2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cloak front with rim light and gold trim.
  const cloak = ctx.createLinearGradient(cx - f * 12, 0, cx + f * 12, 0);
  cloak.addColorStop(0, '#1f2d78');
  cloak.addColorStop(0.6, '#3550b8');
  cloak.addColorStop(1, '#6f8cf0');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(cx - 8, fy - 33);
  ctx.lineTo(cx + 8, fy - 33);
  ctx.quadraticCurveTo(cx + 13, fy - 22, cx + 12 + swing * 0.3, fy - 10);
  ctx.quadraticCurveTo(cx, fy - 7, cx - 12 + swing * 0.3, fy - 10);
  ctx.quadraticCurveTo(cx - 13, fy - 22, cx - 8, fy - 33);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f0c14a';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  star5(ctx, cx - f * 5, fy - 18, 2.6, '#f6cf5a');
  star5(ctx, cx + f * 4, fy - 13, 1.8, '#f6cf5a');
  // Belt and satchel strap.
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - f * 8, fy - 31);
  ctx.lineTo(cx + f * 9, fy - 15);
  ctx.stroke();

  // Arm raised with the wand.
  const sh = { x: cx + f * 6, y: fy - 29 };
  const hand = { x: cx + f * 15, y: fy - 37 - (moving ? Math.sin(phase) * 1.5 : 0) };
  line(ctx, [sh, hand], '#2c3f9a', 5.5);
  ctx.fillStyle = '#f0c14a';
  ctx.beginPath();
  ctx.arc(hand.x - f * 2.5, hand.y + 2.5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd6bd';
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  const tip = { x: hand.x + f * 10, y: hand.y - 13 };
  line(ctx, [{ x: hand.x - f * 2, y: hand.y + 3 }, tip], '#5a361f', 2.8);
  line(ctx, [{ x: hand.x - f * 1.5, y: hand.y + 2 }, tip], '#a8754a', 1, 0.8);
  // Golden swirl from the wand tip.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255, 205, 100, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const a = t * Math.PI * 3 + time * 5;
    const x = tip.x - f * t * 26 + Math.cos(a) * 5 * t;
    const y = tip.y - 3 + Math.sin(a) * 5 * t - t * 6;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  glow(ctx, tip.x, tip.y, 18, 'rgba(255, 228, 150, 1)', 0.95);
  star(ctx, tip.x, tip.y, 4.5 + Math.sin(time * 9), '#fffbe8');

  // Head: big, warm skin, lit from the top left.
  const hx = cx + f * 1, hy = fy - 44;
  const R = 12.5;
  // Hair behind.
  ctx.fillStyle = '#7a3f1c';
  ctx.beginPath();
  ctx.arc(hx - f * 2, hy - 1, R + 1.5, 0, Math.PI * 2);
  ctx.fill();
  const skin = ctx.createRadialGradient(hx - 4, hy - 5, 2, hx, hy, R);
  skin.addColorStop(0, '#ffe7d6');
  skin.addColorStop(1, '#f3b896');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(hx + f * 1.5, hy + 1, R - 1, R, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // Ear.
  ctx.fillStyle = '#f5bd9c';
  ctx.beginPath();
  ctx.ellipse(hx - f * 9, hy + 2, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Messy fringe.
  const hair = ctx.createLinearGradient(0, hy - R, 0, hy);
  hair.addColorStop(0, '#a35a2a');
  hair.addColorStop(1, '#6e3716');
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(hx - f * 12, hy + 2);
  ctx.quadraticCurveTo(hx - f * 12, hy - 13, hx + f * 2, hy - 12);
  ctx.quadraticCurveTo(hx + f * 13, hy - 11, hx + f * 12, hy - 3);
  ctx.lineTo(hx + f * 7, hy - 6);
  ctx.lineTo(hx + f * 5, hy - 2);
  ctx.lineTo(hx + f * 1, hy - 6);
  ctx.lineTo(hx - f * 2, hy - 2);
  ctx.lineTo(hx - f * 5, hy - 5);
  ctx.closePath();
  ctx.fill();
  // Eyes: big and shiny.
  for (const [ex, er] of [[6, 1], [-0.5, 0.85]]) {
    const x = hx + f * ex;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, hy + 1, 3.3 * er, 4.3 * er, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#4a2a14';
    ctx.beginPath();
    ctx.ellipse(x + f * 0.8, hy + 1.6, 2.3 * er, 3 * er, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#120a06';
    ctx.beginPath();
    ctx.arc(x + f * 0.9, hy + 1.8, 1.3 * er, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + f * 0.1, hy + 0.2, 1 * er, 0, Math.PI * 2);
    ctx.arc(x + f * 1.7, hy + 3, 0.5 * er, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eyebrows.
  line(ctx, [{ x: hx + f * 3.5, y: hy - 4.8 }, { x: hx + f * 8.5, y: hy - 5.4 }], '#6e3716', 1.4);
  // Nose, blush, freckles and a big open smile.
  ctx.fillStyle = '#eaa37f';
  ctx.beginPath();
  ctx.ellipse(hx + f * 10, hy + 4, 2.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 110, 100, 0.35)';
  ctx.beginPath();
  ctx.arc(hx + f * 3, hy + 6.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c77a52';
  for (const [dx, dy] of [[1.5, 5], [3.5, 4.2], [5, 5.6], [2.5, 7]]) {
    ctx.beginPath();
    ctx.arc(hx + f * dx, hy + dy, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a2222';
  ctx.beginPath();
  ctx.moveTo(hx + f * 3.5, hy + 7.5);
  ctx.quadraticCurveTo(hx + f * 7, hy + 13, hx + f * 10, hy + 7.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f07d7d';
  ctx.beginPath();
  ctx.ellipse(hx + f * 7, hy + 10.2, 2, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hat: big, starry, with a curled tip and a highlight.
  const by = hy - 8;
  const hat = ctx.createLinearGradient(hx - 10, by - 30, hx + 12, by);
  hat.addColorStop(0, '#5468d8');
  hat.addColorStop(0.5, '#33449e');
  hat.addColorStop(1, '#1e2a6e');
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.moveTo(hx - 12, by);
  ctx.quadraticCurveTo(hx - f * 4, by - 18, hx - f * 9, by - 27);
  ctx.quadraticCurveTo(hx - f * 14, by - 35, hx - f * 21, by - 31);
  ctx.quadraticCurveTo(hx - f * 25, by - 26, hx - f * 20, by - 23);
  ctx.quadraticCurveTo(hx - f * 17, by - 22, hx - f * 17, by - 26);
  ctx.quadraticCurveTo(hx - f * 6, by - 20, hx + f * 2, by - 10);
  ctx.lineTo(hx + 13, by);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  line(ctx, [{ x: hx + f * 3, y: by - 4 }, { x: hx - f * 3, y: by - 17 }], 'rgba(160, 180, 255, 0.6)', 1.5);
  star5(ctx, hx - f * 1, by - 8, 3.6, '#f6cf5a');
  star5(ctx, hx - f * 8, by - 20, 2.6, '#f6cf5a');
  star5(ctx, hx + f * 6, by - 4, 2, '#f6cf5a');
  // Brim.
  const brim = ctx.createLinearGradient(0, by - 4, 0, by + 5);
  brim.addColorStop(0, '#3d50b0');
  brim.addColorStop(1, '#1a2460');
  ctx.fillStyle = brim;
  ctx.beginPath();
  ctx.ellipse(hx + f * 1, by + 1, 19, 4.6, f * -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 193, 74, 0.9)';
  ctx.beginPath();
  ctx.ellipse(hx + f * 1, by - 1.2, 12.5, 2, f * -0.06, Math.PI, 0);
  ctx.fill();
}

// Draws Garabato in his current pose.
export function player(ctx, pl, time) {
  const idle = heroImg('quieto');
  if (idle) {
    const cx = pl.x + pl.w / 2, feet = pl.y + pl.h;
    const speed = Math.min(1, Math.abs(pl.vx) / 260);
    const running = pl.onGround && speed > 0.15;
    // One scale for every pose, from Lucas standing, so each child keeps their painted height.
    const k = 100 / (img('lucas-gestos-1') || idle).height;
    const face = pl.face === undefined ? pl.facing : pl.face;
    const sx = Math.sign(face || 1) * Math.max(0.15, Math.abs(face));

    if (pl.onGround) {
      ctx.fillStyle = 'rgba(20, 10, 30, 0.2)';
      ctx.beginPath();
      ctx.ellipse(cx, feet, 15 + speed * 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Squash and stretch: stretch while rising, squash on landing, breathe when still.
    let sy = 1, wx = 1;
    if (!pl.onGround) {
      const st = Math.max(-0.08, Math.min(0.08, -pl.vy / 9000));
      sy = 1 + st; wx = 1 - st * 0.7;
    } else if (pl.land > 0) {
      sy = 1 - pl.land * 0.16; wx = 1 + pl.land * 0.12;
    } else if (!running) {
      sy = 1 + Math.sin(time * 3) * 0.015;
    }
    let lean = (pl.onGround ? 0.07 : 0.04) * (pl.vx / 260);
    // Learned moves show themselves: light gathering at the feet, a starry streak, a floating sway.
    if (pl.charge > 0.02) {
      glow(ctx, cx, feet - 6, 30 + pl.charge * 70, 'rgba(255, 215, 110, 1)', Math.min(0.8, pl.charge * 1.6));
      sy *= 1 - Math.min(0.12, pl.charge * 0.24);
      wx *= 1 + Math.min(0.08, pl.charge * 0.16);
    }
    if (pl.dash > 0) {
      for (let i = 1; i <= 3; i++) glow(ctx, cx - pl.facing * i * 22, feet - 50, 26, 'rgba(255, 220, 120, 1)', 0.35 / i);
      lean = pl.facing * 0.18;
    }
    if (pl.gliding) {
      lean = Math.sin(time * 5) * 0.06 + pl.vx / 260 * 0.05;
      glow(ctx, cx, feet - 70, 46, 'rgba(200, 170, 255, 1)', 0.3);
    }
    if (pl.pound) { sy *= 1.1; wx *= 0.9; glow(ctx, cx, feet, 40, 'rgba(255, 215, 110, 1)', 0.5); }

    const draw = (im, alpha, bob) => {
      if (!im || alpha <= 0.01) return;
      const h = im.height * k;
      const shift = im === idle || heroFrames() ? 0 : -Math.sign(face || 1) * h * 0.08;
      ctx.globalAlpha = alpha;
      sprite(ctx, im, cx + shift, feet + 3 + bob, h, false, sx * wx, sy, lean);
      ctx.globalAlpha = 1;
    };

    if (heroFrames()) {
      // Painted 8-frame animation, cross-faded so every change of pose is soft:
      // the run cycle melts from one foot to the next, starting and stopping blend
      // with standing, and the jump turns into the fall around the top of the arc.
      const mix = (a, b, t, bob = 0) => {
        if (t <= 0.02) return draw(a, 1, bob);
        if (t >= 0.98) return draw(b, 1, bob);
        draw(t < 0.5 ? a : b, 1, bob);
        draw(t < 0.5 ? b : a, Math.min(t, 1 - t) * 1.6, bob);
      };
      const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
      const runMix = pl.runMix ?? (running ? 1 : 0);
      const airMix = pl.airMix ?? (pl.onGround ? 0 : 1);
      const ground = () => {
        const fr = (pl.runPhase / (Math.PI * 2)) * 8;
        const n = Math.floor(fr);
        const frame = (i) => img(`${heroName()}-correr-${(((i % 8) + 8) % 8) + 1}`);
        const step = smooth((fr - n - 0.5) / 0.5);
        const bob = -Math.abs(Math.sin(pl.runPhase)) * 1.5 * speed;
        // Breathing, with a blink now and then.
        const ph = time % 4.7;
        const blink = ph < 0.4 ? Math.sin((ph / 0.4) * Math.PI) : 0;
        if (runMix < 0.98) {
          // Little reactions: a wave for friends (or when bored), a cheer for a star.
          const r = pl.react;
          if (r && r.pose === 'wave') mix(img(`${heroName()}-gestos-3`), img(`${heroName()}-gestos-4`), 0.5 - 0.5 * Math.cos(time * 7));
          else if (r && r.pose === 'cheer') mix(img(`${heroName()}-gestos-5`), img(`${heroName()}-gestos-6`), 0.5 - 0.5 * Math.cos(time * 12));
          else mix(idle, img(`${heroName()}-gestos-2`), blink);
        }
        if (runMix > 0.02) {
          ctx.save();
          ctx.globalAlpha = 1;
          const a = frame(n), b = frame(n + 1);
          if (runMix >= 0.98) mix(a, b, step, bob);
          else draw(step < 0.5 ? a : b, runMix, bob);
          ctx.restore();
        }
      };
      const air = () => mix(heroImg('saltar'), heroImg('caer'), smooth((pl.vy + 220) / 440));
      if (airMix >= 0.98) air();
      else {
        ground();
        if (airMix > 0.02) {
          const save = ctx.globalAlpha;
          ctx.globalAlpha = 1;
          // Taking off or touching down: the air pose fades over the ground pose.
          const im = heroImg(pl.vy < 0 ? 'saltar' : 'caer');
          draw(im, airMix, 0);
          ctx.globalAlpha = save;
        }
        if (pl.land > 0.05 && airMix < 0.5) draw(heroImg('aterrizar'), Math.min(1, pl.land * 1.4), 0);
      }
      return;
    }
    if (!pl.onGround) {
      draw(heroImg('saltar'), 1, 0);
    } else if (running) {
      // Two running poses with a soft cross-fade at each change of foot.
      const cycle = pl.runPhase / Math.PI;
      const step = Math.floor(cycle) % 2;
      const f = cycle - Math.floor(cycle);
      const fade = f > 0.72 ? (f - 0.72) / 0.28 : 0;
      const bob = -Math.abs(Math.sin(pl.runPhase)) * 3.5 * speed;
      const a = heroImg(step ? 'correr-2' : 'correr-1');
      const b = heroImg(step ? 'correr-1' : 'correr-2');
      draw(a, 1, bob);
      draw(b, fade * 0.85, bob);
    } else if (speed > 0.02) {
      // Starting or stopping: blend between standing and running.
      draw(idle, 1, 0);
      draw(heroImg('correr-1'), speed / 0.15 * 0.6, 0);
    } else {
      draw(idle, 1, 0);
    }
    return;
  }
  if (pl.onGround) {
    ctx.fillStyle = 'rgba(20, 10, 30, 0.22)';
    ctx.beginPath();
    ctx.ellipse(pl.x + pl.w / 2, pl.y + pl.h, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  garabato(ctx, pl.x + pl.w / 2, pl.y + pl.h, pl.facing, pl.runPhase,
    pl.onGround && pl.vx !== 0, !pl.onGround, time);
}

// Draws a monster in its current pose.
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
  if (FRAMED[e.kind]) return framedEnemy(ctx, e, time);
  if (e.state === 'squashed') {
    const painted = enemyImage(e);
    if (painted) {
      sprite(ctx, painted, e.x + e.w / 2, e.y + e.h, enemyHeight(e), e.dir < 0, 1.3, 0.3);
      return;
    }
    ctx.fillStyle = '#26305e';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h - 4, e.w * 0.75, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  enemyBody(ctx, e, time);
  // Little bosses show how many hits are left.
  if (e.big && e.state === 'alive') {
    for (let k = 0; k < e.hp; k++) star5(ctx, e.x + e.w / 2 + (k - (e.hp - 1) / 2) * 18, e.y - 18, 6, '#f7d04a');
  }
}

// Optional pose sheets (docs/04-art.md). `ref` is the pose drawn at the base size.
const POSES = {
  tinterito: { ref: 'tinterito' },
  polilla: { ref: 'polilla-arriba' },
  borron: { ref: 'borron-andar-1' },
};

function poseName(e, time) {
  if (e.kind === 'tinterito') {
    if (e.anim === 'crouch') return 'tinterito-preparar';
    if (e.anim === 'jump') return e.vy < 0 ? 'tinterito-saltar' : 'tinterito-atacar';
    if (e.anim === 'land' && e.animT < 0.25) return 'tinterito-aterrizar';
    return null;
  }
  if (e.kind === 'polilla') {
    if (e.anim === 'dive') return 'polilla-picado';
    // The eight painted wing beats, one after another.
    return `polilla-${1 + (Math.floor(time * 16 + e.baseX) % 8)}`;
  }
  if (e.state === 'bubble' || e.anim === 'hurt') return 'borron-herido';
  if (e.anim === 'spit') return 'borron-escupir';
  return Math.floor(e.t / 0.35) % 2 ? 'borron-andar-2' : 'borron-andar-1';
}

// Returns the image to draw and its height: a pose when there is one, otherwise the base picture.
function enemyFrame(e, time) {
  const pose = poseName(e, time);
  const frame = pose && img(pose);
  const ref = img(POSES[e.kind].ref);
  if (frame && ref) return { im: frame, h: enemyHeight(e) * (frame.height / ref.height), pose: true };
  const base = img(e.kind);
  return base ? { im: base, h: enemyHeight(e), pose: false } : null;
}

function enemyImage(e) {
  return img(e.kind);
}

function enemyHeight(e) {
  return e.kind === 'borron' ? e.h * 1.55 : e.kind === 'polilla' ? e.h * 2.3 : e.h * 1.9;
}

// Draws one of the Blot's ink balls.
export function inkShot(ctx, s, time) {
  glow(ctx, s.x, s.y, s.r * 3, 'rgba(150, 80, 220, 1)', 0.5);
  const painted = img('bola-tinta');
  if (painted) {
    sprite(ctx, painted, s.x, s.y + s.r * 1.4, s.r * 2.8, s.vx < 0, 1, 1, Math.atan2(s.vy, s.vx) * 0.3);
    return;
  }
  ctx.fillStyle = '#1a1030';
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
  ctx.fill();
  for (let k = 1; k <= 3; k++) {
    ctx.globalAlpha = 0.5 / k;
    ctx.beginPath();
    ctx.arc(s.x - s.vx * 0.02 * k, s.y - s.vy * 0.02 * k, s.r * (1 - k * 0.2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(220, 190, 255, 0.7)';
  ctx.beginPath();
  ctx.arc(s.x - s.r * 0.35, s.y - s.r * 0.35, s.r * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

// Goterones, Nubarrones and Sombritas: painted 6–8 frame sheets, picked by what they are doing.
// Every frame of a monster keeps one scale: `ref` is the frame that sets the size (h is its height
// in boxes), and the others grow or shrink with their own picture, so crouching or raining changes
// the shape, not the size.
const FRAMED = {
  goteron: {
    h: 1.55, ref: 2, flip: (e) => e.dir < 0,
    frame(e, time) {
      if (e.state === 'squashed') return 8;
      if (e.hurt > 0) return 4;
      if (e.anim === 'crouch' || (e.anim === 'land' && e.animT < 0.2)) return 7;
      if (e.anim === 'jump') return e.vy < 0 ? 6 : 1;
      return [2, 3, 4, 5][Math.floor(time * 8 + e.baseX) % 4];
    },
  },
  nubarron: {
    h: 1.35, ref: 1, flip: (e) => e.dir > 0, float: true,
    frame(e) {
      if (e.hurt > 0) return 4;
      if (e.mode === 'warn') return 2;
      if (e.mode === 'rain') return 3;
      return 1;
    },
  },
  sombrita: {
    h: 1.75, ref: 1, light: true, flip: (e) => e.dir < 0,
    frame(e, time) {
      if (e.state === 'squashed') return 8;
      if (e.mode === 'arch' || e.hurt > 0) return 7;
      if (e.mode === 'leap') return 6;
      return [1, 2, 3, 4, 5][Math.floor(time * 10 + e.baseX) % 5];
    },
  },
};

function framedEnemy(ctx, e, time) {
  const def = FRAMED[e.kind];
  const im = img(`${e.kind}-${def.frame(e, time)}`);
  const cx = e.x + e.w / 2;
  if (!im) {
    ctx.fillStyle = '#3a2a6b';
    ctx.fillRect(e.x, e.y, e.w, e.h);
    return;
  }
  const ref = img(`${e.kind}-${def.ref}`) || im;
  const base = e.h * def.h;
  const h = base * (im.height / ref.height);
  // Floating clouds hang from their top, so rain falls below them; the rest stand on their feet.
  const bottom = def.float ? e.y + e.h * 1.15 - base + h : e.y + e.h + 2;
  ctx.save();
  if (e.state === 'squashed') ctx.globalAlpha = Math.max(0, 1 - e.t / 0.6);
  else if (e.hurt > 0 && Math.floor(time * 16) % 2) ctx.globalAlpha = 0.45;
  if (e.big) glow(ctx, cx, e.y + e.h / 2, e.w, 'rgba(120, 60, 180, 1)', 0.25);
  // The shadow cat is grey on the dark pages: a soft moonlight behind it keeps it easy to see.
  if (def.light) glow(ctx, cx, e.y + e.h * 0.4, base * 1.2, 'rgba(235, 225, 255, 1)', 0.55);
  const wob = e.state === 'alive' && !def.float ? Math.sin(time * 6 + e.baseX) * 0.03 : 0;
  sprite(ctx, im, cx, bottom, h, def.flip(e), 1 + wob, 1 - wob);
  ctx.restore();
  // Little bosses show how many hits are left.
  if (e.big && e.state === 'alive') {
    for (let i = 0; i < e.hp; i++) star5(ctx, cx + (i - (e.hp - 1) / 2) * 18, e.y - 18, 6, '#f7d04a');
  }
}

function enemyBody(ctx, e, time) {
  if (FRAMED[e.kind]) return framedEnemy(ctx, e, time);
  const cx = e.x + e.w / 2;
  const f = enemyFrame(e, time);
  if (f) {
    const { im, h } = f;
    if (e.kind === 'polilla') {
      const flap = f.pose ? 1 : 0.85 + Math.abs(Math.sin(time * 14)) * 0.15;
      const tilt = e.anim === 'dive' && !f.pose ? e.dir * 0.6 : 0;
      glow(ctx, cx, e.y + e.h / 2, 34, 'rgba(200, 170, 255, 1)', 0.35);
      sprite(ctx, im, cx, e.y + e.h / 2 + h / 2, h, e.dir < 0, 1, flap, tilt);
    } else {
      // The Blot's little ones and the ink drops are dark on the night pages: a pale halo keeps their outline readable.
      if (e.kind === 'borron') glow(ctx, cx, e.y + e.h * 0.45, h * 0.75, 'rgba(235, 220, 255, 1)', 0.4);
      else if (e.kind === 'tinterito') glow(ctx, cx, e.y + e.h * 0.4, h * 0.8, 'rgba(225, 235, 255, 1)', 0.35);
      // Without pose pictures, squash and stretch the base picture to act out each move.
      let sx = 1, sy = 1;
      const walking = !['crouch', 'spit', 'jump', 'land', 'hurt'].includes(e.anim) && e.state !== 'bubble';
      if (f.pose && walking) {
        // Painted walk: a soft waddle, and the two steps melt into each other.
        const wob = Math.sin(time * 3 + e.baseX) * 0.03;
        sx = 1 + wob; sy = 1 - wob;
        if (e.kind === 'borron') {
          const ph = (e.t / 0.35) % 1;
          const fade = ph > 0.6 ? (ph - 0.6) / 0.4 : 0;
          const other = img(im === img('borron-andar-1') ? 'borron-andar-2' : 'borron-andar-1');
          sprite(ctx, im, cx, e.y + e.h + 2, h, e.dir < 0, sx, sy);
          if (other && fade > 0.02) {
            ctx.globalAlpha = Math.min(fade, 1 - fade) * 1.6 + (fade > 0.5 ? 0 : 0);
            sprite(ctx, other, cx, e.y + e.h + 2, h, e.dir < 0, sx, sy);
            ctx.globalAlpha = 1;
          }
          return;
        }
      }
      if (!f.pose) {
        if (e.anim === 'crouch' || e.anim === 'spit') { sx = 1.15; sy = 0.82; }
        else if (e.anim === 'jump') { sx = 0.85; sy = 1.2; }
        else if (e.anim === 'land' && e.animT < 0.2) { sx = 1.25; sy = 0.75; }
        else {
          const wob = Math.sin(time * (e.kind === 'borron' ? 3 : 7) + e.baseX) * 0.04;
          sx = 1 + wob; sy = 1 - wob;
        }
      }
      sprite(ctx, im, cx, e.y + e.h + 2, h, e.dir < 0, sx, sy);
    }
    return;
  }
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

// Draws one particle (sparkle, dust, splat).
export function particle(ctx, p) {
  const life = Math.max(0, p.life / p.max);
  if (p.kind === 'dust') {
    ctx.globalAlpha = life * 0.45;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 + (1 - life) * 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'mote') {
    glow(ctx, p.x, p.y, 9, p.color, life * 0.8);
    star(ctx, p.x, p.y, 1.5 + life * 2, '#fff6d8');
  } else if (p.star) {
    ctx.globalAlpha = life;
    star(ctx, p.x, p.y, 4.5, p.color);
  } else {
    ctx.globalAlpha = life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Blurred plants and clouds in front of the action, for depth.
export function foreground(ctx, theme, camX, viewW, seed, width) {
  // The strip is painted once and repeats, so long pages don't need a huge canvas.
  const layer = foregroundLayer(theme, width, seed);
  const W = layer.canvas.width;
  let x = (camX * layer.factor) % W;
  let dx = 0;
  while (dx < viewW) {
    const w = Math.min(viewW - dx, W - x);
    ctx.drawImage(layer.canvas, x, 0, w, H, dx, 0, w, H);
    dx += w;
    x = 0;
  }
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

// Last touch over the whole frame: the paper finish (see paperFinish).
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

// The ink bar (a rainbow), the stars found, hearts when lives are counted, and the page title.
export function hud(ctx, viewW, inkRatio, lives, def, stars = 0, arcade = false) {
  // Parchment label behind the HUD for contrast on any page.
  ctx.fillStyle = 'rgba(253, 248, 236, 0.8)';
  roundRect(ctx, 12, 10, 262, 40, 12);
  ctx.fill();
  // Stars found so far (no words: a star and a number).
  roundRect(ctx, 282, 10, 78, 40, 12);
  ctx.fill();
  glow(ctx, 304, 30, 18, 'rgba(255, 220, 120, 1)', 0.6);
  star5(ctx, 304, 30, 12, '#e0a020');
  star5(ctx, 303, 29, 8, '#ffd75e');
  text(ctx, String(stars), 336, 31, 20, '#3a2a6b');
  if (lives >= 0) {
    roundRect(ctx, viewW - 130, 10, 118, 40, 12);
    ctx.fill();
  }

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
    if (inkRatio < 0.2) {
      g.addColorStop(0, '#d0474a');
      g.addColorStop(1, '#a02a3a');
    } else {
      ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'].forEach((c, i) => g.addColorStop(i / 5, c));
    }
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

  if (lives >= 0) for (let i = 0; i < 3; i++) heart(ctx, viewW - 36 - i * 34, 30, i < lives);
  if (!arcade) text(ctx, `${tr(def.name)} · ${tr(def.title)}`, viewW / 2, 30, 18, '#4a3a78', 'center', 'rgba(253,248,236,0.85)');
}

// Arcade: score in the middle of the top, the record under it, and three hearts.
export function arcadeHud(ctx, viewW, score, best, lives) {
  // Right of the star counter, centred when there is room.
  const w = 230, x = Math.max(370, viewW / 2 - w / 2);
  ctx.fillStyle = 'rgba(253, 248, 236, 0.85)';
  roundRect(ctx, x, 10, w, 40, 12);
  ctx.fill();
  text(ctx, String(score).padStart(5, '0'), x + 16, 31, 22, '#3a2a6b', 'left');
  for (let i = 0; i < 3; i++) heart(ctx, x + w - 26 - i * 30, 30, i < lives);
  if (best > 0) text(ctx, `${tr({ es: 'Récord', en: 'Best' })} ${best}`, x + w / 2, 62, 14, '#5a4a7c', 'center', 'rgba(253,248,236,0.85)');
}

// End of an arcade run: the score, the record, and how to play again.
export function arcadeOver(ctx, viewW, a, t) {
  const k = Math.min(1, t / 0.4);
  ctx.fillStyle = `rgba(30, 20, 50, ${0.45 * k})`;
  ctx.fillRect(0, 0, viewW, H);
  ctx.globalAlpha = k;
  const w = Math.min(viewW - 40, 460), x = viewW / 2 - w / 2, y = 120 + (1 - k) * 20;
  ctx.fillStyle = 'rgba(253, 248, 236, 0.97)';
  roundRect(ctx, x, y, w, 250, 22);
  ctx.fill();
  ctx.strokeStyle = '#d9a93a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, tr({ es: '¡Qué carrera!', en: 'What a run!' }), viewW / 2, y + 46, 30, '#3a2a6b', 'center');
  text(ctx, String(a.final ?? a.score), viewW / 2, y + 108, 56, '#e0a020', 'center', 'rgba(120, 80, 10, 0.25)');
  text(ctx, a.record ? tr({ es: '¡Nuevo récord!', en: 'New best!' }) : `${tr({ es: 'Récord', en: 'Best' })} ${a.best}`,
    viewW / 2, y + 158, 20, a.record ? '#c0507a' : '#5a4a7c', 'center');
  if (a.record) for (let i = 0; i < 5; i++) star5(ctx, viewW / 2 - 100 + i * 50, y + 186 + Math.sin(t * 4 + i) * 3, 7, '#f7d04a');
  if (t > 1) text(ctx, tr({ es: 'Toca para correr otra vez', en: 'Tap to run again' }), viewW / 2, y + 222, 18, '#4a3a78', 'center');
  ctx.globalAlpha = 1;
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

// The page's name, shown for a moment when it starts.
export function pageTitle(ctx, viewW, def, t) {
  const a = t < 0.3 ? t / 0.3 : t > 1.6 ? Math.max(0, 1 - (t - 1.6) / 0.6) : 1;
  ctx.globalAlpha = a;
  text(ctx, tr(def.title), viewW / 2, 150, 48, '#3a2a6b', 'center', 'rgba(255,250,240,0.9)');
  text(ctx, tr(def.name), viewW / 2, 197, 22, '#6a5a8c', 'center', 'rgba(255,250,240,0.9)');
  ctx.globalAlpha = 1;
}

// "New move!" card: shown after the page title on the page that teaches it.
const MOVE_TEXT = {
  double: { name: { es: 'Doble salto', en: 'Double jump' },
    keys: { es: 'Pulsa ↑ otra vez en el aire', en: 'Press ↑ again in the air' },
    touch: { es: 'Toca ⤒ otra vez en el aire', en: 'Tap ⤒ again in the air' } },
  glide: { name: { es: 'Planear con la capa', en: 'Glide with the cape' },
    keys: { es: 'Mantén ↑ mientras caes', en: 'Hold ↑ while falling' },
    touch: { es: 'Mantén ⤒ mientras caes', en: 'Hold ⤒ while falling' } },
  dash: { name: { es: 'Impulso de estrella', en: 'Star dash' },
    keys: { es: 'Pulsa X para salir disparado', en: 'Press X to shoot forward' },
    touch: { es: 'Toca ✦ para salir disparado', en: 'Tap ✦ to shoot forward' } },
  pound: { name: { es: 'Salto bomba', en: 'Star stomp' },
    keys: { es: 'En el aire, pulsa ↓: ¡los monstruos salen volando!', en: 'In the air, press ↓: monsters float away!' },
    touch: { es: 'En el aire, baja el pulgar: ¡los monstruos salen volando!', en: 'In the air, slide your thumb down: monsters float away!' } },
  super: { name: { es: 'Supersalto', en: 'Super jump' },
    keys: { es: 'Mantén ↓ un momento y salta', en: 'Hold ↓ for a moment, then jump' },
    touch: { es: 'Baja el pulgar un momento y salta', en: 'Hold your thumb down a moment, then jump' } },
};

// The text that explains a move, for keyboard or touch.
export function moveHint(id, touch) {
  const m = MOVE_TEXT[id];
  return m ? { text: { es: `${m.name.es}: ${m.keys.es}`, en: `${m.name.en}: ${m.keys.en}` },
    touch: { es: `${m.name.es}: ${m.touch.es}`, en: `${m.name.en}: ${m.touch.en}` } } : null;
}

const TAUGHT_BY = {
  amiga: { es: 'Un regalo de tu amiga', en: 'A present from your friend' },
  amigo: { es: 'Un regalo de tu amigo', en: 'A present from your friend' },
  hermano: { es: 'Un regalo de tu hermano', en: 'A present from your brother' },
};

// The card shown when a friend teaches a new move.
export function moveCard(ctx, viewW, id, t, touch, from = 'amiga') {
  const m = MOVE_TEXT[id];
  if (!m || t < 0 || t > 5) return;
  const a = t < 0.4 ? t / 0.4 : t > 4.4 ? Math.max(0, 1 - (t - 4.4) / 0.6) : 1;
  const rise = (1 - Math.min(1, t / 0.4)) * 14;
  const w = Math.min(viewW - 40, 600), x = viewW / 2 - w / 2, y = 118 + rise;
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(40, 20, 60, 0.2)';
  roundRect(ctx, x + 3, y + 5, w, 104, 18);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + 104);
  g.addColorStop(0, '#fffaf0');
  g.addColorStop(1, '#f1e0bb');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, 104, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a93a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  star5(ctx, x + 34, y + 38, 13, '#e0a020');
  text(ctx, `${tr({ es: '¡Movimiento nuevo!', en: 'New move!' })}  ·  ${tr(TAUGHT_BY[from] || TAUGHT_BY.amiga)}`, x + 58, y + 30, 18, '#8a6a2a', 'left');
  text(ctx, tr(m.name), x + 58, y + 58, 30, '#3a2a6b', 'left');
  text(ctx, tr(touch ? m.touch : m.keys), viewW / 2, y + 88, 18, '#5a4a7c', 'center');
  ctx.globalAlpha = 1;
}

// The page without its colours: a grey wash that fades as the colours come back.
export function washOut(ctx, camX, viewW, color) {
  if (color >= 0.99) return;
  ctx.save();
  ctx.globalCompositeOperation = 'saturation';
  ctx.globalAlpha = Math.min(1, (1 - color) * 1.05);
  ctx.fillStyle = '#808080';
  ctx.fillRect(camX - 40, -40, viewW + 80, H + 80);
  ctx.restore();
}

// While the page is grey, the Blot watches from far away, and sinks out of sight as colour returns.
export function blotPeek(ctx, camX, viewW, color, time) {
  const im = img('borron-1') || img('borron');
  if (!im || color > 0.85) return;
  const a = Math.min(0.5, (0.85 - color) * 0.8);
  const x = camX + viewW * 0.82 + Math.sin(time * 0.4) * 30;
  const y = 360 + color * 160 + Math.sin(time * 1.1) * 6;
  ctx.save();
  ctx.globalAlpha = a;
  sprite(ctx, im, x, y, 150, Math.sin(time * 0.3) > 0);
  ctx.restore();
}

// The helping guide over a gap: a dotted rainbow and a ghost finger that traces it again and again.
export function guide(ctx, g, time) {
  const pts = g.points;
  const pulse = 0.65 + Math.sin(time * 3) * 0.2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([4, 10]);
  ctx.lineDashOffset = -time * 30;
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = 'rgba(255, 250, 230, 0.95)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  const k = ((time % 2.4) / 1.8);
  if (k <= 1) {
    const n = Math.max(1, Math.floor(k * (pts.length - 1)));
    ctx.strokeStyle = 'rgba(247, 208, 74, 0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y));
    ctx.stroke();
    const tip = pts[n];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = 'rgba(74, 58, 120, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// A drawn whirlwind: soft blue swirls rising from the spiral, fading as it ends.
export function wind(ctx, w, time) {
  const a = Math.min(1, w.t / 0.6, (4.5 - w.t) / 0.3 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, a) * 0.8;
  ctx.lineCap = 'round';
  const h = w.bottom - w.top;
  for (let i = 0; i < 5; i++) {
    const y = w.bottom - ((time * 160 + i * h / 5) % h);
    const r = w.half * (0.45 + 0.55 * (1 - (w.bottom - y) / h));
    ctx.strokeStyle = i % 2 ? 'rgba(150, 210, 255, 0.9)' : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w.x, y, r, r * 0.25, 0, time * 4 + i, time * 4 + i + Math.PI * 1.3);
    ctx.stroke();
  }
  glow(ctx, w.x, w.bottom - 20, w.half * 1.4, 'rgba(160, 220, 255, 1)', 0.25 * Math.max(0, a));
  ctx.restore();
}

// The friends you have met run across the page together, with hearts floating up.
export function friendsRun(ctx, run, camX, viewW, drawOne) {
  const n = run.kids.length;
  for (let i = 0; i < n; i++) {
    const x = camX - 120 + (run.t * 520) - i * 70;
    if (x < camX - 150 || x > camX + viewW + 150) continue;
    drawOne(run.kids[i], x, run.y, run.t + i);
    const hy = run.y - 110 - ((run.t * 60 + i * 20) % 50);
    ctx.globalAlpha = 0.8;
    runHeart(ctx, x + 10, hy, 7);
    ctx.globalAlpha = 1;
  }
}

function runHeart(ctx, x, y, r) {
  ctx.fillStyle = '#ff6b8a';
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r);
  ctx.fill();
}

// The old wizard of the tower: grey stone while the page is grey, then he wakes, stretches and waves.
export function wizard(ctx, at, color, time) {
  const awake = color > 0.82;
  const frame = !awake ? 1 : (time % 6) < 1.2 ? 2 : (time % 6) < 3 ? 3 : 4;
  const im = img(`mago-${frame}`);
  if (!im) return;
  if (awake) glow(ctx, at.x, at.y - 60, 70, 'rgba(255, 230, 160, 1)', 0.3);
  ctx.fillStyle = 'rgba(20, 10, 30, 0.2)';
  ctx.beginPath();
  ctx.ellipse(at.x, at.y, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  sprite(ctx, im, at.x, at.y + 3, 118, true);
}

// What the wizard says when he wakes: he is the old wizard who gave Garabato his cape and pencil
// (scene 6), keeper of the book, and from now on the one who tells the story (the film's narrator).
// At the end (scene 28) he hands the book over to Garabato, its new guardian.
const WIZARD_WORDS = [
  { es: '¡Gracias, {name}! Después de darte la capa, el Borrón me dejó de piedra.', en: 'Thank you, {name}! After I gave you the cape, the Blot turned me to stone.' },
  { es: 'Soy el viejo mago, el guardián de este libro.', en: 'I am the old wizard, keeper of this book.' },
  { es: 'Desde ahora, yo contaré tu historia.', en: 'From now on, I will tell your story.' },
];
const WORDS_TIME = 3.8;

// Speech bubble over the waking wizard, one sentence after another (t: seconds since he woke).
export function wizardSays(ctx, at, t) {
  const i = Math.floor(t / WORDS_TIME);
  if (t < 0.6 || i >= WIZARD_WORDS.length) return;
  const local = t - i * WORDS_TIME;
  const a = Math.max(0, Math.min(1, (local - (i ? 0 : 0.6)) * 4, (WORDS_TIME - local) * 4));
  const msg = tr(WIZARD_WORDS[i]).replace('{name}', tx('character'));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `18px ${FONT}`;
  // Wrap to at most 250 px a line.
  const lines = [];
  let cur = '';
  for (const w of msg.split(' ')) {
    const tryLine = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(tryLine).width > 250 && cur) { lines.push(cur); cur = w; } else cur = tryLine;
  }
  if (cur) lines.push(cur);
  const lh = 23;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
  const h = lines.length * lh + 18;
  const x = at.x - w / 2 - 20, y = at.y - 150 - h;
  ctx.fillStyle = 'rgba(255, 250, 236, 0.96)';
  ctx.strokeStyle = '#5b3fa8';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  // The little tail pointing at his head.
  ctx.beginPath();
  ctx.moveTo(at.x - 8, y + h - 1);
  ctx.lineTo(at.x + 2, y + h + 16);
  ctx.lineTo(at.x + 12, y + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(at.x - 8, y + h);
  ctx.lineTo(at.x + 2, y + h + 16);
  ctx.lineTo(at.x + 12, y + h);
  ctx.stroke();
  lines.forEach((l, k) => text(ctx, l, x + w / 2, y + 21 + k * lh, 18, '#2b1d4f', 'center'));
  ctx.restore();
}

// The rainbow dragon: hovers waiting with a soft glow, flaps faster while carrying you.
export function dragon(ctx, d, time) {
  const fps = d.state === 'wait' ? 7 : 12;
  const n = Math.floor(time * fps);
  const im = img(`dragon-${(n % 8) + 1}`);
  ctx.save();
  if (d.state === 'leave') ctx.globalAlpha = Math.max(0, 1 - d.t / 3);
  glow(ctx, d.cx, d.cy - 10, 90, 'rgba(255, 220, 160, 1)', d.state === 'wait' ? 0.45 + Math.sin(time * 3) * 0.1 : 0.3);
  if (im) sprite(ctx, im, d.cx + 10, d.cy + 40, 110, false);
  else star(ctx, d.cx, d.cy, 14, '#f7d04a');
  ctx.restore();
  if (d.state === 'wait') star5(ctx, d.cx, d.cy - 80 + Math.sin(time * 4) * 4, 7, '#f7d04a');
}

// Chispa, the little spark that flies with Garabato.
export function chispa(ctx, c, time) {
  const f = time * 10;
  const n = Math.floor(f);
  const a = img(`chispa-${(n % 8) + 1}`), b = img(`chispa-${((n + 1) % 8) + 1}`);
  glow(ctx, c.x, c.y, c.seek ? 46 : 32, 'rgba(255, 220, 120, 1)', c.seek ? 0.55 : 0.35);
  if (!a) { star(ctx, c.x, c.y, 7, '#f7d04a'); return; }
  const bottom = c.y + 18;
  sprite(ctx, a, c.x, bottom, 38, c.dir < 0);
  const t = f - n;
  if (b && t > 0.5) {
    ctx.globalAlpha = (t - 0.5) * 1.4;
    sprite(ctx, b, c.x, bottom, 38, c.dir < 0);
    ctx.globalAlpha = 1;
  }
}

// "Playing together" note under the top bar, fading in and out.
export function togetherNote(ctx, viewW, t) {
  const a = Math.max(0, Math.min(1, t * 3, (3.8 - t) * 2));
  if (a <= 0) return;
  const msg = tx('togetherOn');
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `17px ${FONT}`;
  const w = Math.min(viewW - 40, ctx.measureText(msg).width + 40);
  ctx.fillStyle = 'rgba(233, 247, 226, 0.95)';
  roundRect(ctx, viewW / 2 - w / 2, 70, w, 36, 18);
  ctx.fill();
  ctx.strokeStyle = '#3f7a2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, msg, viewW / 2, 89, 17, '#2b4a22', 'center');
  ctx.restore();
}

// A big message across the screen.
// `top` moves it (the friends' quality banner sits under the move card); `color` adds a stripe.
export function banner(ctx, viewW, msg, t, top = 210, color = null) {
  ctx.globalAlpha = Math.max(0, Math.min(1, t * 4));
  const w = Math.min(viewW - 40, 560);
  ctx.fillStyle = 'rgba(253, 248, 236, 0.95)';
  roundRect(ctx, viewW / 2 - w / 2, top, w, 80, 16);
  ctx.fill();
  if (color) {
    ctx.fillStyle = color;
    roundRect(ctx, viewW / 2 - w / 2 + 14, top + 12, 10, 56, 5);
    ctx.fill();
  }
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 2;
  roundRect(ctx, viewW / 2 - w / 2, top, w, 80, 16);
  ctx.stroke();
  text(ctx, msg, viewW / 2, top + 40, 26, '#3a2a6b');
  ctx.globalAlpha = 1;
}

// The page curling over between pages (`t` from 0 to 1).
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
  if (e >= 1) text(ctx, tx('pageTurn'), viewW / 2, H / 2, 34, '#3a2a6b');
}

// Cover illustration for the title screen.
// The cover starts loading at once, before the rest of the art, so the very first thing
// on screen is already the right picture (never an older cover that then changes).
const cover = typeof Image === 'undefined' ? null : new Image();
if (cover) cover.src = 'assets/bg/portada-todos.jpg';

// The cover: the painted picture, the title and the subtitle.
export function titleScreen(ctx, viewW, time, easy = false, touch = false) {
  // The cover from the official art: all the friends drawing in the giant book, with sky at
  // the top for the title. Narrow (upright) screens show it whole, sitting at the bottom,
  // with its own sky stretched above it.
  const early = cover && cover.complete && cover.naturalWidth ? cover : null;
  const all = img('portada-todos') || early;
  if (all) {
    const breathe = 1.02 + Math.sin(time * 0.25) * 0.015;
    const fill = Math.max(viewW / all.width, H / all.height);
    const lost = (all.width * fill - viewW) / (all.width * fill);
    if (lost > 0.2) {
      const s = (viewW / all.width) * breathe;
      const w = all.width * s, h = all.height * s;
      const y = H - h;
      // Above it, a soft sky in the painting's own colours, melting into its top edge.
      const sky = ctx.createLinearGradient(0, 0, 0, y + 40);
      sky.addColorStop(0, '#cbbfd8');
      sky.addColorStop(0.6, '#e0cecc');
      sky.addColorStop(1, '#d8cdd5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, viewW, y + 2);
      ctx.drawImage(all, (viewW - w) / 2, y, w, h);
      const melt = ctx.createLinearGradient(0, y, 0, y + 50);
      melt.addColorStop(0, '#d8cdd5');
      melt.addColorStop(1, 'rgba(216, 205, 213, 0)');
      ctx.fillStyle = melt;
      ctx.fillRect(0, y, viewW, 50);
    } else {
      const s = fill * breathe;
      ctx.drawImage(all, (viewW - all.width * s) / 2, (H - all.height * s) / 2, all.width * s, all.height * s);
    }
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

  const word = tx('gameTitle');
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
  text(ctx, tx('subtitle', { name: HERO.name }),
    viewW / 2, 126, viewW < 760 ? 14 : 19, '#fff6e0', 'center', 'rgba(25,18,50,0.8)');

  // The menu card (HTML, over the cover) holds the buttons and options; each move is taught
  // inside the story.
}

// Simple end screens (win or game over) used when there is no film.
export function endScreen(ctx, viewW, time, kind) {
  // The new painted worlds: the sky islands to win, the Blot's castle when the lives run out.
  background(ctx, kind === 'win' ? 'clouds' : 'lair', time * 20, viewW, 3, time, 4200, kind === 'win' ? 'islas' : 'castillo');
  if (kind === 'win') {
    text(ctx, tx('saved'), viewW / 2, 150, 42, '#3a2a6b', 'center', '#fffaf0');
    text(ctx, tx('floatsAway'), viewW / 2, 205, 22, '#4a3a78', 'center', '#fffaf0');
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
    text(ctx, tx('eaten'), viewW / 2, 190, 40, '#f0e6ff');
    text(ctx, tx('tryAgain'), viewW / 2, 240, 22, '#e0d6f0');
  }
  if (Math.sin(time * 4) > -0.3) {
    text(ctx, tx('restart'), viewW / 2, 470, 26,
      kind === 'win' ? '#3a2a6b' : '#fffaf0', 'center', kind === 'win' ? '#fffaf0' : null);
  }
  paperFinish(ctx, viewW);
}

// Shared with the finale.
export { sprite, star, star5, glow, text, roundRect, paperFinish };
