// Film-like scenes between chapters: the prologue, then a title card before each chapter
// and a short scene when its colour comes back. Painted scenes are used when they exist
// (historia-N, capitulo-N-inicio, capitulo-N-fin); otherwise the chapter's background is shown.

import { img } from './assets.js';
import { text } from './draw.js';
import { storyLines } from './hero.js';
import { t as tx } from './i18n.js';
import { LEVELS } from './levels.js';

const H = 540;
const THEME_BG = { forest: 'bosque', clouds: 'nubes', lair: 'guarida' };

// One colour of the rainbow comes back in each chapter.
export const RAINBOW = ['#e8584f', '#f39a3c', '#f5cf45', '#6cc36a', '#4f9be0', '#9a6ad6'];

function chapterBg(index) {
  const def = LEVELS[index];
  return img(`fondo-${def.bg || THEME_BG[def.theme]}`);
}

export function prologueScenes() {
  const lines = storyLines();
  const out = [];
  lines.forEach((line, i) => {
    const im = img(`historia-${i + 1}`);
    if (im) out.push({ img: im, line, time: 6 });
  });
  return out;
}

export function chapterIntro(index) {
  if (index >= LEVELS.length) return [];
  const ch = tx('chapters')[index];
  return [{
    img: img(`capitulo-${index + 1}-inicio`) || chapterBg(index),
    painted: Boolean(img(`capitulo-${index + 1}-inicio`)),
    kicker: tx('chapterN', { n: index + 1 }),
    title: ch.title,
    line: ch.intro,
    colours: index,
    pulse: index,
    time: 5.5,
  }];
}

export function chapterOutro(index) {
  const ch = tx('chapters')[index];
  if (!ch || !ch.outro) return [];
  return [{
    img: img(`capitulo-${index + 1}-fin`) || chapterBg(index),
    painted: Boolean(img(`capitulo-${index + 1}-fin`)),
    line: ch.outro,
    colours: index + 1,
    burst: RAINBOW[index],
    time: 5,
  }];
}

export function sceneTime(game) {
  const s = game.scenes[game.sceneIndex];
  return s ? s.time : 0;
}

// A small rainbow arc: the colours already won are bright, the rest are faint.
function rainbowArc(ctx, cx, cy, r, won, pulse, time) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < RAINBOW.length; i++) {
    const rr = r - i * 7;
    const lit = i < won;
    let alpha = lit ? 1 : 0.16;
    if (i === pulse) alpha = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(time * 4));
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = RAINBOW[i];
    ctx.lineWidth = 6;
    ctx.shadowColor = RAINBOW[i];
    ctx.shadowBlur = lit ? 10 : 0;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderScene(ctx, game, viewW) {
  const s = game.scenes[game.sceneIndex];
  ctx.fillStyle = '#140d26';
  ctx.fillRect(0, 0, viewW, H);
  if (!s) return;
  const t = game.stateTime;
  const fadeIn = Math.min(1, t * 1.4);
  const fadeOut = Math.min(1, Math.max(0, (s.time - t) * 1.6));

  // Slow film camera: zoom in and drift, alternating direction each scene.
  if (s.img) {
    const im = s.img;
    const zoom = 1.04 + t * 0.014;
    const sc = Math.max(viewW / im.width, H / im.height) * zoom;
    const w = im.width * sc, h = im.height * sc;
    const dir = game.sceneIndex % 2 ? 1 : -1;
    const drift = Math.min(w - viewW, 60) * dir * (t / s.time - 0.5);
    ctx.globalAlpha = fadeIn * fadeOut;
    ctx.drawImage(im, (viewW - w) / 2 + drift, (H - h) / 2, w, h);
    ctx.globalAlpha = 1;
  }

  // Background-only cards are dimmed and tinted so the words carry the scene.
  if (!s.painted && (s.title || s.burst)) {
    ctx.fillStyle = `rgba(20, 12, 42, ${0.45 * fadeIn})`;
    ctx.fillRect(0, 0, viewW, H);
  }

  // A colour coming back: a soft glow of that colour washes the scene.
  if (s.burst) {
    const g = ctx.createRadialGradient(viewW / 2, H * 0.45, 10, viewW / 2, H * 0.45, viewW * 0.7);
    const a = Math.min(1, t * 0.8) * 0.45 * fadeOut;
    g.addColorStop(0, s.burst);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, H);
    ctx.globalAlpha = 1;
  }

  // Letterbox bars, like a film.
  ctx.fillStyle = '#0c0718';
  ctx.fillRect(0, 0, viewW, 34);
  ctx.fillRect(0, H - 34, viewW, 34);

  const small = viewW < 760;
  const words = Math.min(1, Math.max(0, (t - 0.5) * 1.4)) * fadeOut;
  ctx.globalAlpha = words;
  if (s.title) {
    rainbowArc(ctx, viewW / 2, 150, 64, s.colours, s.pulse, t);
    text(ctx, s.kicker, viewW / 2, 190, small ? 16 : 20, '#e6dcff', 'center', 'rgba(15,8,30,0.9)');
    text(ctx, s.title, viewW / 2, 246, small ? 34 : 48, '#f7d04a', 'center', '#2b1d4f');
  } else if (s.burst) {
    rainbowArc(ctx, viewW / 2, 120, 64, s.colours, -1, t);
  }
  if (s.line) {
    const band = ctx.createLinearGradient(0, H - 150, 0, H - 34);
    band.addColorStop(0, 'rgba(15, 8, 30, 0)');
    band.addColorStop(1, 'rgba(15, 8, 30, 0.7)');
    ctx.fillStyle = band;
    ctx.fillRect(0, H - 150, viewW, 116);
    text(ctx, s.line, viewW / 2, H - 70, small ? 19 : 25, '#fff8e6', 'center', 'rgba(15,8,30,0.9)');
  }
  ctx.globalAlpha = 1;
}
