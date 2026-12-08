// Lucas's people. Each one waits somewhere in the story, says something kind and gives him a gift.
// Their pictures are optional (assets amigo-<id>); until they exist they are drawn with code.

import { img } from '../engine/assets.js';
import { sprite, star, roundRect } from '../render/draw.js';
import { heroImg } from './hero.js';

// Ids describe who each one is, without names. Pictures: assets amigo-<id> (and amigo-hermano-mano).
export const FRIENDS = {
  hermano: { hair: '#5a3a22', shirt: '#3f8fe0', skin: '#f1c8a6', long: false, scale: 0.9 }, // his brother, brown hair, a bit shorter
  amiga1: { hair: '#2b1a12', shirt: '#e8607a', skin: '#f3c9a8', long: true },     // dark hair
  amigo2: { hair: '#e9c55a', shirt: '#4fb06a', skin: '#f6d2b4', long: false },    // blond
  amiga3: { hair: '#2e1c12', shirt: '#f3a23a', skin: '#f1c6a2', long: true },     // dark hair
  amiga4: { hair: '#33200f', shirt: '#7c5ad6', skin: '#f2c8a4', long: true },     // dark hair
  amiga5: { hair: '#f0cf6a', shirt: '#f59ac0', skin: '#f7d6bc', long: true, scale: 0.78 }, // the little one, blonde
};

export const FRIEND_ORDER = ['hermano', 'amiga1', 'amigo2', 'amiga3', 'amiga4', 'amiga5'];

// The friends of a page, ready to play (not met yet).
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
    if (f.demo) {
      f.demoT += dt;
      // Steps a little ahead so the move can be seen clearly.
      f.shift = (f.shift || 0) + (75 - (f.shift || 0)) * (1 - Math.exp(-dt * 4));
    }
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
// Cut-out animation for one painted picture: breathe and sway when still, little hops
// while waiting, happy jumps when cheering, a bouncy lean when running.
function moves(mode, time) {
  let hop = 0, sx = 1, sy = 1 + Math.sin(time * 2.4) * 0.02, rot = Math.sin(time * 1.3) * 0.03;
  if (mode === 'wave') {
    const ph = (time * 0.8) % 1;
    if (ph < 0.28) {
      const k = Math.sin((ph / 0.28) * Math.PI);
      hop = k * 9;
      sy = 1 + k * 0.05;
      sx = 1 - k * 0.03;
    } else if (ph < 0.34) {
      sy = 0.94; sx = 1.05; // landing squash
    }
  } else if (mode === 'cheer') {
    const k = Math.abs(Math.sin(time * 6.5));
    hop = k * 14;
    sy = 0.94 + k * 0.1;
    sx = 1.04 - k * 0.06;
    rot = Math.sin(time * 6.5) * 0.06;
  } else if (mode === 'run') {
    hop = Math.abs(Math.sin(time * 13)) * 6;
    rot = 0.1;
    sy = 1 - Math.abs(Math.cos(time * 13)) * 0.04;
  } else if (mode === 'reach') {
    rot = 0;
    sy = 1 + Math.sin(time * 2) * 0.01;
  }
  return { hop, sx, sy, rot };
}

// Painted frames from the new sheets (<who>-gestos-1..8, <who>-correr-1..8, hermano-mano-1..6).
// Picks the two frames to blend and how far between them we are, so friends move softly.
function kidFrame(who, mode, time) {
  if (!img(`${who}-gestos-1`)) return null;
  const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  const cycle = (frames, fps, soft = 0.5) => {
    const f = time * fps;
    const n = Math.floor(f);
    return {
      a: img(`${who}-${frames[n % frames.length]}`),
      b: img(`${who}-${frames[(n + 1) % frames.length]}`),
      t: smooth((f - n - (1 - soft)) / soft),
    };
  };
  if (mode === 'run' && img(`${who}-correr-8`)) {
    return cycle(['correr-1', 'correr-2', 'correr-3', 'correr-4', 'correr-5', 'correr-6', 'correr-7', 'correr-8'], 12);
  }
  if (mode === 'reach') {
    const im = who === 'hermano' && img('hermano-mano-4') ? img('hermano-mano-4') : img(`${who}-gestos-3`);
    return { a: im, b: im, t: 0 };
  }
  if (mode === 'wave') return cycle(['gestos-3', 'gestos-4'], 2.6, 0.7);
  if (mode === 'cheer') return cycle(['gestos-5', 'gestos-6', 'gestos-6', 'gestos-8'], 4.5, 0.6);
  // Standing: breathing, with a slow blink now and then.
  const ph = time % 5.3;
  return { a: img(`${who}-gestos-1`), b: img(`${who}-gestos-2`), t: ph < 0.5 ? Math.sin((ph / 0.5) * Math.PI) : 0 };
}

// Draws one child: their picture for the pose, or a simple figure in code.
export function drawKid(ctx, who, cx, feet, h, time, { flip = false, wave = false, reach = false, cheer = false, run = false } = {}) {
  const mode0 = reach ? 'reach' : run ? 'run' : cheer ? 'cheer' : wave ? 'wave' : 'idle';
  const frame = kidFrame(who, mode0, time + cx * 0.013);
  const hero = img('lucas-gestos-1');
  if (frame && frame.a && hero) {
    // Same pixel scale as the hero, so everyone keeps the heights they were painted with.
    const k = (100 / hero.height) * (h / 92);
    ctx.fillStyle = 'rgba(20, 10, 30, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cx, feet, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const { a, b, t } = frame;
    const main = t < 0.5 ? a : b, other = t < 0.5 ? b : a;
    const breathe = mode0 === 'idle' ? 1 + Math.sin(time * 2.6 + cx) * 0.012 : 1;
    if (main) sprite(ctx, main, cx, feet + 3, main.height * k, flip, 1, breathe);
    const fade = Math.min(t, 1 - t) * 1.6;
    if (other && other !== main && fade > 0.02) {
      ctx.globalAlpha = fade;
      sprite(ctx, other, cx, feet + 3, other.height * k, flip, 1, breathe);
      ctx.globalAlpha = 1;
    }
    return;
  }
  const painted = (reach && img(`amigo-${who}-mano`)) || img(`amigo-${who}`);
  h *= FRIENDS[who].scale || 1;
  const mode = reach ? 'reach' : run ? 'run' : cheer ? 'cheer' : wave ? 'wave' : 'idle';
  const m = moves(mode, time + cx * 0.013);
  if (painted) {
    if (m.hop > 1) {
      ctx.fillStyle = 'rgba(20, 10, 30, 0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, feet, 14 - m.hop * 0.4, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    sprite(ctx, painted, cx, feet + 2 - m.hop, h, flip, m.sx, m.sy, (flip ? -1 : 1) * m.rot);
  } else {
    codeKid(ctx, who, cx, feet - m.hop, h, time, wave || cheer, flip, reach);
  }
}

// Draws every friend of the page, waiting, talking or following.
export function drawFriends(ctx, game, time) {
  const pl = game.level.player;
  for (const f0 of game.level.friends) {
    const f = { ...f0, x: f0.x + (f0.shift || 0) };
    const flip = pl.x + pl.w / 2 < f.x;
    // The friend shows the new move twice, then cheers.
    const d = f.demo && f.demoT > 0 && f.demoT < DEMO_TIME * 2 ? demoMove(f.demo, f.demoT % DEMO_TIME) : null;
    if (d) {
      if (d.glow) {
        ctx.fillStyle = `rgba(255, 215, 110, ${d.glow * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(f.x + d.dx, f.y, 30 + d.glow * 30, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(f.x + d.dx, f.y + d.dy);
      ctx.rotate(d.rot);
      ctx.scale(1 / (d.sy || 1) ** 0.5, d.sy || 1);
      drawKid(ctx, f.who, 0, 0, 92, time + f.t, { flip, cheer: d.air, wave: !d.air });
      ctx.restore();
    } else {
      drawKid(ctx, f.who, f.x, f.y, 92, time + f.t, { flip, wave: !f.met, cheer: f.talk > 0 });
    }
    if (f.talk > 0) bubble(ctx, f.x, f.y - 118, time, Math.min(1, f.talk * 2), Math.min(1, (4.5 - f.talk) * 2.5));
    else if (!f.met) star(ctx, f.x, f.y - 128 + Math.sin(time * 4) * 4, 6, '#f7d04a');
  }
}

// How a friend shows each move: offsets from where they stand, over one DEMO_TIME loop.
const DEMO_TIME = 2.2;
function demoMove(move, u) {
  const arc = (v, h) => -Math.sin(Math.PI * Math.max(0, Math.min(1, v))) * h;
  let dx = 0, dy = 0, rot = 0, sy = 1, air = false, glow = 0;
  if (move === 'double') {
    if (u < 0.4) dy = arc(u / 0.8, 60);
    else if (u < 1.3) { const v = (u - 0.4) / 0.9; dy = -(1 - v) * 60 + arc(v, 75); }
    air = u < 1.3;
  } else if (move === 'glide') {
    if (u < 0.35) dy = -(u / 0.35) * 95;
    else if (u < 1.8) { const v = (u - 0.35) / 1.45; dy = -95 * (1 - v); dx = v * 40; rot = Math.sin(u * 7) * 0.08; }
    else dx = 40 * (1 - (u - 1.8) / 0.4);
    air = u < 1.8;
  } else if (move === 'dash') {
    if (u < 0.25) dy = arc(u / 0.5, 30);
    if (u > 0.2 && u < 0.45) { dx = ((u - 0.2) / 0.25) * 90; rot = 0.15; }
    else if (u >= 0.45) dx = 90 * Math.max(0, 1 - (u - 0.45) / 1.2);
    air = u < 0.5;
  } else if (move === 'pound') {
    if (u < 0.35) dy = -(Math.sin((u / 0.35) * Math.PI / 2)) * 90;
    else if (u < 0.5) dy = -90;
    else if (u < 0.6) dy = -90 * (1 - (u - 0.5) / 0.1);
    else if (u < 0.8) sy = 0.85;
    glow = u > 0.6 && u < 0.9 ? 1 - (u - 0.6) / 0.3 : 0;
    air = u < 0.6;
  } else if (move === 'super') {
    if (u < 0.7) { sy = 0.86; glow = u / 0.7; }
    else if (u < 1.7) dy = arc((u - 0.7) / 1, 150);
    air = u >= 0.7 && u < 1.7;
  }
  return { dx, dy, rot, sy, air, glow };
}

// A speech bubble made of a magic cloud, with pictures instead of words: a beating heart
// and a little rainbow (the gift). It pops in with a bounce and trails puffs down to the friend.
function bubble(ctx, x, y, time, alpha, pop) {
  const e = pop >= 1 ? 1 : 1 + Math.sin(pop * Math.PI * 2.5) * (1 - pop) * 0.35 - (1 - pop) * 0.6;
  const s = Math.max(0.2, e);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Trail of small puffs down to the friend.
  for (const [px, py, r] of [[-4, 14, 6], [-10, 26, 4]]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c3b3ee';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // The cloud: overlapping puffs, lit from above, with a soft lilac rim.
  const puffs = [[-34, -18, 20], [-12, -32, 24], [16, -30, 22], [36, -14, 19], [14, -4, 22], [-16, -4, 20]];
  ctx.fillStyle = '#c3b3ee';
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r + 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = ctx.createLinearGradient(0, -56, 0, 18);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#efe8fb');
  ctx.fillStyle = g;
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pictures: a beating heart and a rainbow.
  const beat = 1 + Math.max(0, Math.sin(time * 7)) * 0.12;
  heartIcon(ctx, -16, -18, 12 * beat);
  rainbowIcon(ctx, 20, -10, 15);
  // Sparkles around the cloud.
  for (let i = 0; i < 4; i++) {
    const a = time * 2 + i * 1.6;
    star(ctx, Math.cos(a) * 58, -18 + Math.sin(a) * 30, 2 + Math.max(0, Math.sin(time * 5 + i)) * 2.5,
      ['#f7d04a', '#e8434b', '#3f8fe0', '#8a5ad6'][i]);
  }
  ctx.restore();
}

// A small red heart.
export function heartIcon(ctx, x, y, r) {
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, '#ff7b8a');
  g.addColorStop(1, '#d42e4a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.8);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.45, y - r * 0.35, r * 0.2, r * 0.13, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

function rainbowIcon(ctx, x, y, r) {
  ctx.lineCap = 'butt';
  ['#e8434b', '#f3913a', '#f7d04a', '#5cbf5a', '#3f8fe0', '#8a5ad6'].forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r - i * 2.4, Math.PI, 0);
    ctx.stroke();
  });
  // Little clouds at the feet of the rainbow.
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1]) {
    for (const [dx, dy, rr] of [[-3, 0, 4], [2, -2, 4.5], [6, 1, 3.5]]) {
      ctx.beginPath();
      ctx.arc(x + side * (r - 6) + dx, y + 1 + dy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Garabato has fallen. One friend comes on their own, walking calmly.
// Into a gap: they walk to its edge, kneel, reach down and pull him back up.
// Anywhere else: they walk to where he sits, give him their hand and he stands.
// scene: { x, y (where he will stand, top-left of his box), dir (+1 the drop is to the right), pit, who }
export function drawHelpScene(ctx, scene, t, total, time) {
  const smooth = (a) => { const c = Math.max(0, Math.min(1, a)); return c * c * (3 - 2 * c); };
  const feet = scene.y + 46;
  const lx = scene.x + 11;
  const dir = scene.dir || 1;
  const who = scene.who || 'hermano';
  const k2 = 100 / img('lucas-gestos-1').height;

  // The friend walks in from behind (away from the drop) and stops beside him.
  // At a gap they stand right by the edge; otherwise beside him.
  const standX = scene.pit ? lx - dir * 18 : lx - dir * 62;
  const walk = smooth(t / 2.1);
  const fx = standX - dir * (1 - walk) * 300;
  const walking = walk < 0.98;
  const reaching = !walking && t < total - 1;
  const happy = t >= total - 1;
  // Walking pace: the run cycle played slowly reads as a calm walk.
  drawKid(ctx, who, fx, feet, 92, walking ? time * 0.5 : time, {
    flip: dir < 0, run: walking, reach: reaching, cheer: happy,
  });
  if (reaching) heartIcon(ctx, (fx + lx) / 2, feet - 112 - Math.sin(time * 3) * 4, 11);

  if (scene.pit) {
    // Pulled up from below the edge: he rises slowly, holding the hand, and lands softly.
    const rise = smooth((t - 2.5) / 1.4);
    if (t > 2.2) {
      const drop = (1 - rise) * 130;
      // He comes up at the very edge, then takes a small step onto the ground.
      const step = smooth((t - 4) / 0.6);
      const hx = lx + dir * 40 * (1 - step);
      const pose = rise < 1 ? heroImg('saltar') : heroImg('quieto');
      ctx.save();
      // Hidden below the edge until he comes up.
      ctx.beginPath();
      ctx.rect(hx - 90, feet - 230, 180, 232);
      ctx.clip();
      const sway = Math.sin(time * 2) * (1 - rise) * 0.05;
      sprite(ctx, pose, hx, feet + 3 + drop, pose.height * k2, dir > 0, 1, 1, sway);
      ctx.restore();
    }
  } else {
    // Sitting where he fell: sad, looking up, taking the hand, pulled up, standing happy.
    const seq = img('lucas-caido-6');
    const u = t / total;
    if (seq && img('lucas-gestos-1') && !scene.notLucas) {
      const n = u < 0.42 ? 2 : u < 0.52 ? 3 : u < 0.62 ? 4 : u < 0.74 ? 5 : 6;
      const im = img(`lucas-caido-${n}`);
      sprite(ctx, im, lx, feet + 3, im.height * k2, dir > 0);
    } else {
      const im = u < 0.62 ? heroImg('caido') : heroImg('quieto');
      sprite(ctx, im, lx, feet + 3, im.height * k2, dir > 0);
    }
  }
  if (happy) {
    for (let i = 0; i < 6; i++) {
      const a = time * 2 + i;
      star(ctx, lx + Math.cos(a) * 34, feet - 60 + Math.sin(a) * 30, 3 + (i % 3), ['#e8434b', '#f7d04a', '#3f8fe0'][i % 3]);
    }
  }
  return t / total;
}
