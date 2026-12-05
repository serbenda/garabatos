// Lucas's people. Each one waits somewhere in the story, says something kind and gives him a gift.
// Their pictures are optional (assets amigo-<id>); until they exist they are drawn with code.

import { img } from './assets.js';
import { sprite, star, roundRect } from './draw.js';
import { heroImg } from './hero.js';

// Ids describe who each one is, without names. Pictures: assets amigo-<id> (and amigo-hermano-mano).
export const FRIENDS = {
  hermano: { hair: '#5a3a22', shirt: '#3f8fe0', skin: '#f1c8a6', long: false },   // his brother, brown hair
  amiga1: { hair: '#2b1a12', shirt: '#e8607a', skin: '#f3c9a8', long: true },     // dark hair
  amigo2: { hair: '#e9c55a', shirt: '#4fb06a', skin: '#f6d2b4', long: false },    // blond
  amiga3: { hair: '#2e1c12', shirt: '#f3a23a', skin: '#f1c6a2', long: true },     // dark hair
  amiga4: { hair: '#33200f', shirt: '#7c5ad6', skin: '#f2c8a4', long: true },     // dark hair
};

export const FRIEND_ORDER = ['hermano', 'amiga1', 'amigo2', 'amiga3', 'amiga4'];

export function makeFriends(def) {
  return (def.friends || []).map((f) => ({ ...f, met: false, talk: 0, t: Math.random() * 6 }));
}

// Meeting a friend: a few kind words and a gift.
export function updateFriends(game, dt, onMeet) {
  const level = game.level;
  const pl = level.player;
  for (const f of level.friends) {
    f.t += dt;
    f.talk = Math.max(0, f.talk - dt);
    if (f.met) continue;
    if (Math.abs(pl.x + pl.w / 2 - f.x) < 70 && Math.abs(pl.y + pl.h - f.y) < 90) {
      f.met = true;
      f.talk = 4.5;
      if (f.gift === 'colors') level.ink = 100;
      if (f.gift === 'heart') game.lives = Math.min(5, game.lives + 1);
      game.sfx('capture');
      onMeet(f);
    }
  }
}

// A simple storybook child, used until a painted picture exists.
function codeKid(ctx, who, cx, feet, h, time, wave, flip = false, reach = false) {
  const c = FRIENDS[who];
  const s = h / 90;
  ctx.save();
  ctx.translate(cx, feet);
  ctx.scale(flip ? -s : s, s);
  // Legs and shoes.
  ctx.fillStyle = '#3c4a7a';
  ctx.fillRect(-9, -30, 7, 26);
  ctx.fillRect(2, -30, 7, 26);
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(-11, -5, 10, 5);
  ctx.fillRect(1, -5, 10, 5);
  // Body.
  ctx.fillStyle = c.shirt;
  roundRect(ctx, -14, -58, 28, 32, 8);
  ctx.fill();
  // Arms, one waving.
  ctx.strokeStyle = c.shirt;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, -52);
  ctx.lineTo(-18, -34);
  ctx.stroke();
  const a = reach ? 0.15 : wave ? -1.1 + Math.sin(time * 9) * 0.35 : 0.3;
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.lineTo(12 + Math.cos(a) * 18, -52 + Math.sin(a) * 18);
  ctx.stroke();
  // Head and hair.
  if (c.long) {
    ctx.fillStyle = c.hair;
    roundRect(ctx, -16, -86, 32, 36, 12);
    ctx.fill();
  }
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(0, -70, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  ctx.arc(0, -74, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#2a1d14';
  ctx.beginPath();
  ctx.arc(-5, -70, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -70, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5483f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -65, 4.5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 120, 120, 0.35)';
  ctx.beginPath();
  ctx.arc(-8, -65, 3, 0, Math.PI * 2);
  ctx.arc(8, -65, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Draws one friend standing on the ground. `flip` makes a painted picture face left.
export function drawKid(ctx, who, cx, feet, h, time, { flip = false, wave = false, reach = false } = {}) {
  const painted = (reach && img(`amigo-${who}-mano`)) || img(`amigo-${who}`);
  const bob = reach ? 0 : Math.sin(time * 2.4 + cx) * 1.2;
  if (painted) sprite(ctx, painted, cx, feet + 2 + bob, h, flip);
  else codeKid(ctx, who, cx, feet + bob, h, time, wave, flip, reach);
}

export function drawFriends(ctx, game, time) {
  const pl = game.level.player;
  for (const f of game.level.friends) {
    const flip = pl.x + pl.w / 2 < f.x;
    drawKid(ctx, f.who, f.x, f.y, 92, time + f.t, { flip, wave: f.talk > 0 || !f.met });
    if (f.talk > 0) bubble(ctx, f.x, f.y - 112, time, Math.min(1, f.talk * 2));
    else if (!f.met) star(ctx, f.x, f.y - 128 + Math.sin(time * 4) * 4, 6, '#f7d04a');
  }
}

// A speech bubble with pictures instead of words: a heart and a rainbow (the gift).
function bubble(ctx, x, y, time, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 96, h = 56;
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, x - w / 2, y - h, w, h, 16);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 1);
  ctx.lineTo(x, y + 10);
  ctx.lineTo(x + 8, y - 1);
  ctx.fill();
  ctx.strokeStyle = '#3a2a6b';
  ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2, y - h, w, h, 16);
  ctx.stroke();
  const beat = 1 + Math.sin(time * 6) * 0.08;
  heartIcon(ctx, x - 22, y - 28, 13 * beat);
  rainbowIcon(ctx, x + 22, y - 18, 16);
  ctx.restore();
}

export function heartIcon(ctx, x, y, r) {
  ctx.fillStyle = '#e8434b';
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.8);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.8);
  ctx.fill();
}

function rainbowIcon(ctx, x, y, r) {
  ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'].forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r - i * 2.4, Math.PI, 0);
    ctx.stroke();
  });
}

// Lucas has fallen: his brother runs in and gives him his hand, the others come behind,
// and Lucas gets up. `spot` is where he gets up (the last calm place on the ground).
export function drawHelpScene(ctx, spot, t, total, time) {
  const feet = spot.y + 46;
  const lx = spot.x + 11;
  const k = t / total;
  // Friends arrive from the left; his brother first.
  const arrive = (delay) => Math.min(1, Math.max(0, (t - delay) / 0.9));
  const others = ['amiga1', 'amigo2', 'amiga3', 'amiga4'];
  others.forEach((who, i) => {
    const a = arrive(0.5 + i * 0.15);
    if (a <= 0) return;
    const x = lx - 150 - i * 34 - (1 - a) * 300;
    drawKid(ctx, who, x, feet, 80, time + i, { wave: a >= 1 });
  });
  const am = arrive(0.2);
  const mx = lx - 52 - (1 - am) * 320;
  const reaching = t > 1.1;
  drawKid(ctx, 'hermano', mx, feet, 92, time, { reach: reaching, wave: false });
  if (reaching && t < total - 0.4) heartIcon(ctx, (mx + lx) / 2, feet - 105 - Math.sin(time * 4) * 4, 11);

  // Lucas: lying down, then lifted up by the hand.
  const up = Math.min(1, Math.max(0, (t - 1.7) / 0.9));
  const ease = up * up * (3 - 2 * up);
  const lying = heroImg('caido');
  const stand = heroImg('quieto');
  if (lying && stand) {
    // Painted: sitting on the ground reaching up, then standing (a quick cross-fade with a little hop).
    const sitH = lying.height * (100 / stand.height);
    if (up < 1) {
      ctx.globalAlpha = 1 - ease;
      sprite(ctx, lying, lx + 14, feet + 2, sitH);
    }
    if (up > 0) {
      ctx.globalAlpha = ease;
      const hop = Math.sin(ease * Math.PI) * 10;
      sprite(ctx, stand, lx, feet + 3 - hop, 100, true, 1 + (1 - ease) * 0.1, 0.9 + ease * 0.1);
    }
    ctx.globalAlpha = 1;
  } else if (stand) {
    const rot = -(1 - ease) * Math.PI / 2; // head towards his brother
    sprite(ctx, stand, lx, feet + 3, 100, true, 1, 1, rot);
  }
  if (t > 2.4) {
    for (let i = 0; i < 6; i++) {
      const a = time * 3 + i;
      star(ctx, lx + Math.cos(a) * 34, feet - 60 + Math.sin(a) * 30, 3 + (i % 3), ['#e8434b', '#f7d04a', '#3f8fe0'][i % 3]);
    }
  }
  return k;
}
