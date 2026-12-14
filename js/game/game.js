import { img, listed, want, release } from '../engine/assets.js';
import { classifyStroke, toSegments, segmentYAt, bbox, pathLength, pointInPolygon, rectsOverlap, resample, dist, isSpiral, isHeart, guessStroke } from '../engine/geometry.js';
import { stepBody } from '../engine/physics.js';
import { LEVELS } from './levels.js';
import * as draw from '../render/draw.js';
import * as fx from '../render/fx.js';
import * as finale from '../story/finale.js';
import * as film from '../story/scenes.js';
import { t as tx, tr } from '../engine/i18n.js';
import { makeFriends, updateFriends, drawFriends, drawHelpScene, drawKid } from './friends.js';
import { arcadePage } from './arcade.js';
import { narrate, stopNarration, isNarrating } from '../story/narrator.js';
import { setHero } from './hero.js';

export const WORLD_H = 540;
const DT = 1 / 120;
const RUN_SPEED = 260;
const JUMP_SPEED = 720;
const SPRING_SPEED = 1150;
const STOMP_BOUNCE = 480;
const INK_MAX = 100;
const INK_PER_PX = 0.09;
const DROP_INK = 25;
const CAPTURE_REFUND = 10;
const START_LIVES = 3;
const SLOW_MOTION = 0.35;
const MAX_STROKES = 24;
const INK_FLOOR = 0.3;   // below this share, ink comes back quickly
const INK_REGEN = 4;     // ink per second while low
const INK_REFILL = 2;    // ink per second above that, up to full, while not drawing
const SKY_TIME = 17;
export const HELP_TIME = 5;      // a calm rescue; quicker after the first fall on a page
const ACCEL = 1700;
const DECEL = 2400;
const SHOT_GRAVITY = 320;
// Moves learned page by page.
const GLIDE_FALL = 100;
const DASH_TIME = 0.2;
const DASH_SPEED = 760;
const POUND_SPEED = 1100;
const POUND_REACH = 170;
const SUPER_CHARGE = 0.5;
const SUPER_SPEED = 1080;
const DEATH_BY = {
  tinterito: '¡Ay! Un Tinterito te ha manchado',
  polilla: '¡Ay! La polilla te ha pillado',
  borron: '¡Ay! El Borrón te ha atrapado',
  goteron: '¡Ay! Un Goterón te ha salpicado',
  nubarron: '¡Ay! El Nubarrón te ha mojado',
  sombrita: '¡Ay! Una Sombrita te ha arañado',
};

// The one object that holds the whole game: state, page, player, input, drawings, stars.
export function createGame() {
  return {
    state: 'title',      // title | story | playing | dead | pageTurn | gameover | paused |
                         // redraw | ending | credits | keepsake
    levelIndex: 0,
    lives: START_LIVES,
    time: 0,
    stateTime: 0,
    camX: 0,
    level: null,
    input: { left: false, right: false, jump: false, jumpPressed: false, down: false, downPressed: false, dashPressed: false },
    drawing: null,       // stroke being drawn: { points, pointerId }
    particles: [],
    sfx: () => {},       // sound hook, set by main.js
    album: [],           // the player's drawings, for the keepsake page
    stars: 0,            // hidden stars found, painted in the sky at the end
    face: null,          // the face the player drew for the Blot
    redraw: null,
    storyIndex: 0,
    easy: false,         // little ones mode: endless ink, slower monsters, forgiving shapes
  };
}

// Height of the ground right under x, closest to `near` (for placing friends and the portal).
function groundAt(segs, x, near = 440) {
  let best = null;
  for (const s of segs) {
    if (s.wall) continue;
    const y = segmentYAt(s, x);
    if (y !== null && (best === null || Math.abs(y - near) < Math.abs(best - near))) best = y;
  }
  return best === null ? near : best;
}

// Is he standing on the page's own ground (not on a drawing, a cloud that moves or a gate)?
function onTerrain(level, pl) {
  const foot = pl.y + pl.h;
  return [pl.x + 6, pl.x + pl.w / 2, pl.x + pl.w - 6].some((x) => level.terrainSegs.some((sg) => {
    if (sg.wall) return false;
    const y = segmentYAt(sg, x);
    return y !== null && Math.abs(y - foot) < 4;
  }));
}

// A mover's position at time t: it glides out and back with an easy-in-out.
function moverAt(m, t) {
  const k = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / m.period);
  return { x: m.x + m.dx * k, y: m.y + m.dy * k };
}

function moverSeg(m) {
  return { x1: m.cx, y1: m.cy, x2: m.cx + m.w, y2: m.cy, wall: false, mover: m };
}

// A gate is a wall from the ground up past the top of the page: brambles of ink that a star
// dash breaks through, or a stone door that opens when you star-stomp the rune stone beside it.
function makeGate(g, terrainSegs) {
  const y = groundAt(terrainSegs, g.x, g.y || 440);
  return { ...g, y, open: false, openT: 0, segs: toSegments([{ x: g.x, y: -600 }, { x: g.x + 1, y: y + 4 }]) };
}

function makeLevel(def) {
  const terrainSegs = def.terrain.flatMap((t) => toSegments(t.points));
  const friends = makeFriends(def).map((f) => ({ ...f, y: groundAt(terrainSegs, f.x, f.y || 440) }));
  const level = {
    def,
    terrainSegs,
    strokes: [],
    segments: terrainSegs,
    ink: INK_MAX,
    drops: def.drops.map((d) => ({ x: d.x, y: d.y, taken: false })),
    enemies: def.enemies.map((e) => makeEnemy(e, makeLevel.easy)),
    shots: [],
    friends,
    safe: { x: def.start.x, y: def.start.y },
    movers: (def.movers || []).map((m) => ({ ...m, cx: m.x, cy: m.y })),
    winds: [],
    wizard: def.wizard ? { x: def.wizard.x, y: groundAt(terrainSegs, def.wizard.x, def.wizard.y) } : null,
    dragon: def.dragon ? { ...def.dragon, state: 'wait', t: 0, cx: def.dragon.x, cy: def.dragon.y } : null,
    portal: def.portal ? { x: def.portal.x, y: groundAt(terrainSegs, def.portal.x, def.portal.y) } : null,
    stars: (def.stars || []).map((s) => ({ x: s.x, y: s.y, taken: false })),
    clock: 0,
    finale: def.finale ? { phase: 'fight', blocked: 0, t: 0 } : null,
    gates: (def.gates || []).map((g) => makeGate(g, terrainSegs)),
    switches: (def.switches || []).map((sw) => ({ ...sw, y: groundAt(terrainSegs, sw.x, sw.y || 440), pressed: false })),
    player: {
      x: def.start.x, y: def.start.y, w: 22, h: 46, vx: 0, vy: 0,
      onGround: false, jumping: false, facing: 1, face: 1, land: 0, invuln: 0, coyote: 0, jumpBuffer: 0, runPhase: 0, knock: 0, knockVx: 0,
    },
  };
  rebuildSegments(level);
  return level;
}

function makeEnemy(e, easy = false) {
  const size = { tinterito: [30, 26], polilla: [34, 24], borron: [92, 80], goteron: [32, 32], nubarron: [96, 52], sombrita: [50, 30] }[e.kind];
  // A little boss is a big one that needs three hits; the page's portal waits for it.
  const k = e.big ? 1.9 : 1;
  return {
    ...e, w: size[0] * k, h: size[1] * k, baseX: e.x, baseY: e.y, hp: e.big ? Math.min(e.hp || 3, easy ? 2 : 3) : 1, hurt: 0,
    vx: 0, vy: 0, dir: -1, onGround: false, state: 'alive', t: Math.random() * 10,
    mode: 'patrol', anim: 'walk', animT: 0, cooldown: 1 + Math.random(),
  };
}

// ---------- saved progress ----------
// The chapter you reached and the stars found so far stay on this device, so you can carry on later.
const SAVE_KEY = 'garabatos-partida';

// The saved story progress, or null.
export function savedProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (v && Number.isInteger(v.level) && v.level > 0 && v.level < LEVELS.length) {
      return { level: v.level, stars: Math.max(0, Number(v.stars) || 0) };
    }
  } catch { /* nothing saved */ }
  return null;
}

function saveProgress(game) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: game.levelIndex, stars: game.stars })); } catch { /* not kept */ }
}

// Forgets the saved story progress.
export function clearProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to clear */ }
}

// Carries on from the saved chapter, with its title card and opening scenes.
export function continueGame(game) {
  const saved = savedProgress();
  if (!saved) return startGame(game);
  game.lives = START_LIVES;
  game.album = [];
  game.face = null;
  game.stars = saved.stars;
  if (film.hasFilm()) {
    playFilm(game, film.chapterIntro(saved.level), { level: saved.level });
    return;
  }
  startLevel(game, saved.level);
}

// Starts page `index` (from LEVELS, or an arcade page): builds it, saves progress, starts playing.
export function startLevel(game, index, def = LEVELS[index]) {
  makeLevel.easy = game.easy;
  wantPage(index);
  game.levelIndex = index;
  if (!def.arcade) { game.arcade = null; game.allMoves = false; setHero('lucas'); }
  // Stars found on this page only count once you finish it, so they are saved per page.
  game.starsAtPage = game.stars;
  game.level = makeLevel(def);
  game.drawing = null;
  game.particles = [];
  game.camX = 0;
  game.camY = undefined;
  game.chispa = null;
  game.level.bornAt = game.time;
  game.friendsRun = null;
  if (!game.arcade) saveProgress(game);
  setState(game, 'playing');
}

function setState(game, state) {
  // The story is finished, drawing for Lucas included: next time it starts from the beginning.
  if (state === 'keepsake' && !game.watching) clearProgress();
  game.state = state;
  game.stateTime = 0;
}

// A new story from the beginning: prologue film, then page 1.
export function startGame(game) {
  if (film.hasFilm()) finale.forgetFace();
  game.lives = START_LIVES;
  game.album = [];
  game.face = null;
  game.stars = 0;
  if (film.hasFilm()) {
    playFilm(game, [...film.prologueScenes(), ...film.chapterIntro(0)], { level: 0 });
    return;
  }
  if (finale.hasStory()) {
    game.storyIndex = 0;
    setState(game, 'story');
    return;
  }
  startLevel(game, 0);
}

// "Watch the film" from the cover: the whole story, every painting in order, no playing.
// Taps move on; at the end (or with the cover button) it goes back to the cover.
export function watchFilm(game) {
  const all = [...film.prologueScenes()];
  for (let i = 0; i < LEVELS.length; i++) all.push(...film.chapterIntro(i), ...film.chapterOutro(i));
  all.push(...film.finaleBattle(), ...film.finaleReborn(), ...film.finaleHome());
  playFilm(game, all, { state: 'title' });
  game.watching = game.state === 'film';
}

// Leaves the film early, back to the cover.
export function stopWatching(game) {
  if (!game.watching) return;
  stopNarration();
  for (const s of game.scenes || []) if (s.name) release(s.name);
  game.scenes = null;
  game.watching = false;
  setState(game, 'title');
}

// Plays painted scenes one after another, then carries on with `after`.
// The page about to be played asks for its paintings first, ahead of the film scenes still loading.
function wantPage(index) {
  const world = LEVELS[index]?.world;
  if (!world) return;
  for (const n of [`fondo-${world}`, `plat-${world}-1`, `plat-${world}-2`, `plat-${world}-3`, `plat-${world}-4`]) want(n);
  const end = LEVELS[index]?.worldEnd?.world;
  if (end) want(`fondo-${end}`);
}

function playFilm(game, scenes, after) {
  if (typeof after?.level === 'number') wantPage(after.level);
  // Keep scenes whose painting exists even if it is still loading: the film waits for it.
  game.scenes = scenes.filter((s) => s.img || s.title || (s.name && listed(s.name)));
  for (const s of game.scenes.slice(0, 3)) if (s.name) want(s.name);
  game.sceneIndex = 0;
  game.narrated = -1;
  game.filmAfter = after;
  if (!game.scenes.length) return afterFilm(game);
  setState(game, 'film');
}

function afterFilm(game) {
  stopNarration();
  const a = game.filmAfter || {};
  game.scenes = null;
  game.watching = false;
  if (a.level !== undefined) startLevel(game, a.level);
  else if (a.state === 'redraw') { finale.startRedraw(game); setState(game, 'redraw'); }
  else if (a.state === 'gift') startGift(game);
  else setState(game, a.state || 'title');
}

// Moves the film to the next scene (a tap), letting go of the picture just shown.
export function nextScene(game) {
  if (game.state !== 'film') return;
  if (game.stateTime < 0.6) return;
  const gone = game.scenes[game.sceneIndex];
  game.sceneIndex += 1;
  game.stateTime = 0;
  // Let go of the painting just shown (unless the next card reuses it) and ask for the ones ahead.
  const next = game.scenes[game.sceneIndex];
  if (gone && gone.name && (!next || next.name !== gone.name)) release(gone.name);
  for (const s of game.scenes.slice(game.sceneIndex, game.sceneIndex + 3)) if (s.name) want(s.name);
  if (game.sceneIndex >= game.scenes.length) afterFilm(game);
}

// Advances the wordless story; the last panel starts the first page.
export function nextStoryPanel(game) {
  if (game.state !== 'story') return;
  game.storyIndex += 1;
  game.stateTime = 0;
  if (game.storyIndex >= finale.storyPanels().length) startLevel(game, 0);
}

// The player pressed "done" on the Blot's new face.
// "Done" on the Blot's new face, or on the drawing for Lucas.
export function finishFace(game) {
  if (game.state !== 'redraw' && game.state !== 'gift') return false;
  const wasGift = game.state === 'gift';
  if (!finale.faceDone(game)) return false;
  game.sfx('portal');
  if (!wasGift && film.hasFilm()) playFilm(game, film.finaleReborn(), { state: 'sky' });
  // The drawing for Lucas leads to the dedication, the last picture, then the page to keep.
  else if (wasGift && film.hasFilm()) playFilm(game, film.dedication(), { state: 'keepsake' });
  else setState(game, wasGift ? 'keepsake' : 'ending');
  return true;
}

// Clears the drawing on the redraw/gift screen.
export function clearFace(game) {
  finale.faceClear(game);
}

// A tap moves the ending scenes along once they have been seen for a moment.
export function skipCredits(game) {
  if (game.state === 'sky' && game.stateTime > 5) afterSky(game);
  else if (game.state === 'credits' && game.stateTime > 1.5) afterCredits(game);
}

function afterSky(game) {
  if (film.hasFilm()) playFilm(game, film.finaleHome(), { state: 'credits' });
  else setState(game, 'credits');
}

function afterCredits(game) {
  startGift(game);
}

function startGift(game) {
  finale.startRedraw(game, 'gift');
  setState(game, 'gift');
}

// The keepsake page as an image, with the player's name.
export function keepsakeImage(game, name) {
  return finale.makeKeepsake(game, name);
}

function rebuildSegments(level) {
  level.segments = level.terrainSegs.concat(
    level.strokes.filter((s) => s.kind === 'line').flatMap((s) => s.segs),
    (level.gates || []).filter((g) => !g.open).flatMap((g) => g.segs),
  );
}

function openGate(game, g) {
  if (!g || g.open) return;
  g.open = true;
  rebuildSegments(game.level);
  game.sfx('capture');
  game.shake = 0.2;
  for (let i = 0; i < 18; i++) sparkle(game, g.x + (Math.random() - 0.5) * 30, g.y - Math.random() * 200, g.kind === 'zarzal' ? '#8a5cd6' : '#f7d04a', 1);
}

// A star dash into the brambles tears them open.
function dashGates(game) {
  const level = game.level;
  const pl = level.player;
  if (!(pl.dash > 0)) return;
  for (const g of level.gates) {
    if (g.open || g.kind !== 'zarzal') continue;
    const near = pl.facing > 0 ? g.x - (pl.x + pl.w) : pl.x - g.x;
    if (near > -4 && near < 34 && pl.y + pl.h > g.y - 260) openGate(game, g);
  }
}

// Is Garabato standing on a rune stone that is still waiting to be stomped?
function onSwitch(level, pl) {
  const x = pl.x + pl.w / 2, foot = pl.y + pl.h;
  return level.switches.some((sw) => !sw.pressed && Math.abs(sw.x - x) <= 46 && Math.abs(sw.y - foot) <= 24);
}

// A star stomp on the rune stone opens its stone door.
function pressSwitch(game, x, foot) {
  const level = game.level;
  for (const sw of level.switches) {
    if (sw.pressed || Math.abs(sw.x - x) > 46 || Math.abs(sw.y - foot) > 24) continue;
    sw.pressed = true;
    sparkle(game, sw.x, sw.y - 10, '#f7d04a', 16);
    openGate(game, level.gates[sw.gate]);
  }
}

// ---------- drawing ----------

// A finger, pen or mouse starts drawing at this world point.
export function beginStroke(game, worldPoint, pointerId) {
  if (game.state === 'redraw' || game.state === 'gift') {
    game.drawing = { points: [], pointerId, face: true };
    finale.faceBegin(game, { x: worldPoint.x - game.camX, y: worldPoint.y });
    return;
  }
  if (game.state !== 'playing' || game.level.ink <= 0) return;
  // One drawing at a time: a second finger (or a palm) never wipes the one in progress.
  if (game.drawing) return;
  game.drawing = { points: [worldPoint], pointerId };
}

// Adds a point to the drawing, spending ink.
export function extendStroke(game, worldPoint, pointerId) {
  const d = game.drawing;
  if (!d || d.pointerId !== pointerId) return;
  if (d.face) {
    finale.faceExtend(game, { x: worldPoint.x - game.camX, y: worldPoint.y });
    return;
  }
  const last = d.points[d.points.length - 1];
  const len = dist(last, worldPoint);
  if (len < 2) return;
  const cost = game.easy ? 0 : len * INK_PER_PX;
  if (cost >= game.level.ink && cost > 0) {
    game.level.ink = 0;
    d.points.push(worldPoint);
    endStroke(game, pointerId);
    return;
  }
  game.level.ink -= cost;
  d.points.push(worldPoint);
  if (Math.random() < 0.35) mote(game, worldPoint.x, worldPoint.y, Math.random() < 0.7 ? '#ffe08a' : '#d6b8ff');
}

// The drawing is finished: decide its shape and make it real (bridge, mushroom, bubble, whirlwind, heart).
export function endStroke(game, pointerId) {
  const d = game.drawing;
  if (!d || d.pointerId !== pointerId) return;
  game.drawing = null;
  if (d.face) {
    finale.faceEnd(game);
    return;
  }
  const level = game.level;
  const points = resample(d.points, 6);
  let kind = guessStroke(points, game.easy, knownShapes(game));
  if (kind === 'none') return;
  // Drawings learned later in the story: a spiral of wind and a heart that calls your friends.
  if (kind === 'spiral') return makeWind(game, points);
  if (kind === 'heart') return callFriends(game, points);

  const cost = pathLength(points) * INK_PER_PX;
  if (kind === 'loop') {
    // Forgiving on purpose: enemies keep moving while you draw around them.
    const c = points.reduce((acc, p) => ({ x: acc.x + p.x / points.length, y: acc.y + p.y / points.length }), { x: 0, y: 0 });
    const radius = points.reduce((acc, p) => acc + dist(p, c), 0) / points.length;
    // With every friend's colour, a circle round the Blot is the rainbow bubble.
    const boss = level.finale?.phase === 'circle' && level.enemies.find((e) => e.boss && e.state === 'alive');
    if (boss) {
      const center = { x: boss.x + boss.w / 2, y: boss.y + boss.h / 2 };
      if (pointInPolygon(center, points) || dist(center, c) <= radius + boss.w * 0.9) {
        remember(game, points, bbox(points));
        return rainbowBubble(game, boss);
      }
    }
    const caught = level.enemies.filter((e) => {
      if (e.state !== 'alive' || e.boss) return false;
      const center = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
      // Big ones are easier to catch: the circle only has to reach most of the way round.
      return pointInPolygon(center, points) || dist(center, c) <= radius + Math.max(e.w, e.h) * (e.big ? 0.9 : 0.5);
    });
    if (caught.length > 0) {
      for (const e of caught) {
        if (e.hp > 1) { hitEnemy(game, e, 'bubble'); continue; }
        e.state = 'bubble';
        game.sfx('capture');
        e.t = 0;
        sparkle(game, e.x + e.w / 2, e.y + e.h / 2, '#c9a227', 18);
        if (e.kind === 'nubarron') calmCloud(game, e);
      }
      level.ink = Math.min(INK_MAX, level.ink + CAPTURE_REFUND * caught.length + (caught.some((e) => e.big) ? cost : 0));
      return;
    }
    kind = 'line';
  }
  const box = bbox(points);
  remember(game, points, box);
  level.strokes.push({ kind, points, segs: kind === 'line' ? toSegments(points) : [], box, squash: 0, cost });
  // A line drawn over the guide does its job: the guide can go.
  const g = level.guide;
  if (g && kind === 'line' && box.minX < Math.min(g.points[0].x, g.points[g.points.length - 1].x) + 60
    && box.maxX > Math.max(g.points[0].x, g.points[g.points.length - 1].x) - 60) level.guide = null;
  // Keep the page light: the oldest drawing fades away once there are too many.
  if (level.strokes.length > MAX_STROKES) level.strokes.shift();
  if (kind === 'spring') sparkle(game, (box.minX + box.maxX) / 2, box.minY, '#8a5cd6', 10);
  rebuildSegments(level);
  game.sfx(kind === 'spring' ? 'springMade' : 'lineMade');
}

// Keeps a normalised copy of each drawing for the keepsake page.
function remember(game, points, box) {
  const s = Math.max(box.w, box.h, 1);
  const ox = (s - box.w) / 2, oy = (s - box.h) / 2;
  game.album.push(resample(points, 10).map((p) => [(p.x - box.minX + ox) / s, (p.y - box.minY + oy) / s]));
  if (game.album.length > 40) game.album.shift();
}

// Removes the last drawing and gives back half its ink.
export function undoStroke(game) {
  if (game.state !== 'playing') return;
  const level = game.level;
  const pl = level.player;
  // Never pull away the line Garabato is standing on: undo the newest other one instead.
  const under = (st) => pl.onGround && st.box && pl.x + pl.w > st.box.minX && pl.x < st.box.maxX && Math.abs(pl.y + pl.h - st.box.minY) < 60;
  let i = level.strokes.length - 1;
  while (i >= 0 && under(level.strokes[i])) i -= 1;
  if (i < 0) return;
  const [s] = level.strokes.splice(i, 1);
  level.ink = Math.min(INK_MAX, level.ink + s.cost * 0.5);
  rebuildSegments(level);
}

// ---------- update ----------

// Advances the whole game by `frameDt` seconds (called every frame).
export function update(game, frameDt) {
  game.frameDt = frameDt;
  game.time += frameDt;
  game.shake = Math.max(0, (game.shake || 0) - frameDt);
  game.stateTime += frameDt;
  if (game.state === 'film' && game.scenes) {
    holdForPainting(game, frameDt);
    // The scene lasts as long as the wizard is reading it: while his voice goes on, the picture
    // stays up (its end keeps moving ahead), and it fades only once he has finished.
    const sc = game.scenes[game.sceneIndex];
    if (sc && isNarrating() && game.stateTime > sc.time - 0.9) sc.time = game.stateTime + 0.9;
  }
  if (game.state === 'playing') {
    // While the magic quill is drawing, time slows down so you can aim.
    // Playing together, the one who walks is not slowed down so much by the one who draws.
    let t = Math.min(frameDt, 0.1) * (game.drawing ? (game.together ? 0.75 : SLOW_MOTION) : 1);
    // A tiny freeze when you hit something makes the hit feel solid.
    if (game.hitStop > 0) { game.hitStop -= frameDt; t = 0; }
    while (t > 0) {
      const dt = Math.min(DT, t);
      stepPlaying(game, dt);
      t -= dt;
      if (game.state !== 'playing') break;
    }
  } else if (game.state === 'help' && game.stateTime > (game.helpTime || HELP_TIME)) {
    getUp(game);
  } else if (game.state === 'pageTurn' && game.stateTime > 1.4 && game.arcade) {
    nextArcadePage(game);
  } else if (game.state === 'pageTurn' && game.stateTime > 1.4) {
    const next = game.levelIndex + 1;
    if (film.hasFilm()) {
      playFilm(game, [...film.chapterOutro(game.levelIndex), ...film.chapterIntro(next)], next < LEVELS.length ? { level: next } : { state: 'win' });
    } else if (next < LEVELS.length) startLevel(game, next);
    else setState(game, 'win');
  } else if (game.state === 'film' && game.scenes && game.narrated !== game.sceneIndex) {
    // Each picture: the wizard reads its line.
    game.narrated = game.sceneIndex;
    const sc = game.scenes[game.sceneIndex];
    if (sc && sc.line && sc.n) narrate(sc.n, sc.line);
    else stopNarration();
  } else if (game.state === 'film' && game.scenes && game.stateTime > game.scenes[game.sceneIndex].time && !isNarrating()
    && !waitingForPainting(game)) {
    nextScene(game);
  } else if (game.state === 'blank' && game.stateTime > 1.6) {
    finale.startRedraw(game);
    setState(game, 'redraw');
  } else if (game.state === 'ending' && game.stateTime > 3.6) {
    setState(game, 'sky');
  } else if (game.state === 'sky' && game.stateTime > SKY_TIME) {
    afterSky(game);
  } else if (game.state === 'credits' && game.stateTime > 10) {
    afterCredits(game);
  } else if (game.state === 'story' && game.stateTime > 6) {
    nextStoryPanel(game);
  }
  updateParticles(game, frameDt);
}

function stepPlaying(game, dt) {
  const level = game.level;
  const pl = level.player;
  const input = game.input;
  if (level.dragon && updateDragon(game, dt)) return;
  updateWinds(game, dt);

  // Horizontal control.
  // Speed eases in and out instead of jumping straight to full speed.
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const target = dir * RUN_SPEED * (pl.charge > 0.05 ? 0.25 : 1);
  const speeding = dir !== 0 && (pl.vx === 0 || Math.sign(pl.vx) === dir);
  const rate = (speeding ? ACCEL : DECEL) * (pl.onGround ? 1 : 0.65);
  pl.vx += Math.max(-rate * dt, Math.min(rate * dt, target - pl.vx));
  if (Math.abs(pl.vx) < 4 && dir === 0) pl.vx = 0;
  if (dir !== 0) pl.facing = dir;
  // Smooth turn (drawn as a quick flip) and landing squash.
  pl.face += (pl.facing - pl.face) * (1 - Math.exp(-dt * 22));
  pl.land = Math.max(0, pl.land - dt * 5);
  if (pl.knock > 0) {
    pl.knock -= dt;
    pl.vx = pl.knockVx;
  }

  // Jump with coyote time and input buffer.
  const can = (move) => knowsMove(game, move);
  pl.coyote = pl.onGround ? 0.1 : Math.max(0, pl.coyote - dt);
  if (input.jumpPressed) { pl.jumpBuffer = 0.12; input.jumpPressed = false; }
  else pl.jumpBuffer = Math.max(0, pl.jumpBuffer - dt);
  if (pl.onGround) { pl.airJumps = 0; pl.airDash = 0; }
  // Super jump (page 6): hold down on the ground to gather light, then jump.
  if (can('super') && pl.onGround && input.down) pl.charge = Math.min(SUPER_CHARGE, (pl.charge || 0) + dt);
  else if (!input.down || !pl.onGround) pl.charge = Math.max(0, (pl.charge || 0) - dt * 3);
  if (pl.jumpBuffer > 0 && pl.coyote > 0) {
    const big = can('super') && pl.charge >= SUPER_CHARGE * 0.6;
    pl.vy = big ? -SUPER_SPEED : -JUMP_SPEED;
    game.sfx(big ? 'spring' : 'jump');
    if (big) sparkle(game, pl.x + pl.w / 2, pl.y + pl.h, '#f7d04a', 20);
    pl.charge = 0;
    pl.jumping = !big;
    pl.onGround = false;
    pl.coyote = 0;
    pl.jumpBuffer = 0;
  } else if (pl.jumpBuffer > 0 && can('double') && !pl.onGround && pl.airJumps < 1 && !pl.pound && pl.vy > -JUMP_SPEED * 0.6) {
    // Double jump (page 2): jump again in the air, from a little puff of rainbow.
    pl.vy = -JUMP_SPEED * 0.88;
    pl.airJumps += 1;
    pl.jumping = true;
    pl.jumpBuffer = 0;
    game.sfx('jump');
    for (const c of ['#ff6b6b', '#f7d04a', '#5cc9a7', '#6b8cff', '#b06bff']) sparkle(game, pl.x + pl.w / 2, pl.y + pl.h, c, 3);
  }
  // Short hop when the jump button is released early (only for normal jumps, not springs).
  if (pl.vy >= 0) pl.jumping = false;
  if (pl.jumping && !input.jump && pl.vy < -300) pl.vy = -300;
  // Glide (page 3): keep jump held while falling and the cape opens.
  pl.gliding = can('glide') && !pl.onGround && input.jump && pl.vy > 0 && !pl.pound && !(pl.dash > 0);
  if (pl.gliding) {
    pl.vy = Math.min(pl.vy, GLIDE_FALL);
    if (Math.random() < dt * 14) mote(game, pl.x + pl.w / 2 - pl.facing * 18, pl.y + 10);
  }
  // Star dash (page 4): a quick burst sideways, once per jump.
  if (input.dashPressed) {
    input.dashPressed = false;
    if (can('dash') && !(pl.dash > 0) && (pl.onGround || pl.airDash < 1) && !pl.pound) {
      pl.dash = DASH_TIME;
      if (!pl.onGround) pl.airDash += 1;
      game.sfx('capture');
    }
  }
  if (pl.dash > 0) {
    pl.dash -= dt;
    pl.vx = pl.facing * DASH_SPEED;
    pl.vy = Math.min(pl.vy, 0) * 0.5;
    if (Math.random() < dt * 40) sparkle(game, pl.x + pl.w / 2 - pl.facing * 10, pl.y + pl.h / 2, '#f7d04a', 1);
  }
  // Star stomp (page 5): press down in the air to drop like a stone.
  // Standing on a rune stone, pressing down is enough: a little hop and the stomp comes on its
  // own (children stood on the stone pressing down and nothing happened).
  if (input.downPressed && can('pound') && pl.onGround && !pl.pound && onSwitch(level, pl)) {
    input.downPressed = false;
    pl.vy = -430;
    pl.onGround = false;
    pl.hopPound = true;
    game.sfx('jump');
  }
  if (pl.hopPound && pl.vy >= -60) { pl.hopPound = false; pl.pound = true; pl.vx = 0; pl.vy = POUND_SPEED; }
  if (input.downPressed) {
    input.downPressed = false;
    if (can('pound') && !pl.onGround && !pl.pound) {
      pl.pound = true;
      pl.dash = 0;
      pl.vx = 0;
      pl.vy = POUND_SPEED;
      pl.jumping = false;
    }
  }
  if (pl.pound) { pl.vx = 0; pl.vy = Math.max(pl.vy, POUND_SPEED); }

  const wasGround = pl.onGround;
  const fallSpeed = pl.vy;
  pl.invuln = Math.max(0, pl.invuln - dt);
  // Moving clouds carry whoever stands on them.
  level.clock += dt;
  for (const m of level.movers) {
    const pos = moverAt(m, level.clock);
    const dxm = pos.x - m.cx, dym = pos.y - m.cy;
    const riding = pl.onGround && Math.abs(pl.y + pl.h - m.cy) < 3 && pl.x + pl.w > m.cx && pl.x < m.cx + m.w;
    m.cx = pos.x;
    m.cy = pos.y;
    if (riding) { pl.x += dxm; pl.y += dym; }
  }
  dashGates(game);
  const solid = level.movers.length ? level.segments.concat(level.movers.map(moverSeg)) : level.segments;
  stepBody(pl, dt, solid);
  pl.onMover = pl.onGround && level.movers.some((m) => Math.abs(pl.y + pl.h - m.cy) < 2 && pl.x + pl.w > m.cx && pl.x < m.cx + m.w);
  if (!wasGround && pl.onGround && fallSpeed > 380) dust(game, pl.x + pl.w / 2, pl.y + pl.h);
  if (!wasGround && pl.onGround && fallSpeed > 380) game.sfx('land');
  if (!wasGround && pl.onGround) pl.land = Math.min(1, fallSpeed / 900);
  if (pl.pound && pl.onGround) {
    pl.pound = false;
    pl.land = 1;
    poundWave(game, pl.x + pl.w / 2, pl.y + pl.h);
    pressSwitch(game, pl.x + pl.w / 2, pl.y + pl.h);
  }
  // Remember the last calm spot on the ground: that is where friends help Lucas up.
  // Only the page's own ground counts: a drawn line can fade or be undone, and a friend who
  // helped him up onto a line that was no longer there sent him falling again, over and over.
  if (pl.onGround && pl.knock <= 0 && !pl.onMover && onTerrain(level, pl)) {
    const calm = level.enemies.every((e) => e.state !== 'alive' || Math.abs(e.x + e.w / 2 - (pl.x + pl.w / 2)) > 170)
      && level.def.thorns.every((th) => pl.x + pl.w < th.x1 - 40 || pl.x > th.x2 + 40);
    if (calm) level.safe = { x: pl.x, y: pl.y };
  }
  if (pl.vx !== 0 && Math.random() < dt * 18) mote(game, pl.x + pl.w / 2 + pl.facing * 22, pl.y - 4);
  if (pl.x < 0) pl.x = 0;
  if (pl.x + pl.w > level.def.width) pl.x = level.def.width - pl.w;
  // The run cycle follows the actual speed, so feet don't slide when speeding up.
  if (pl.onGround) pl.runPhase += dt * 11 * (Math.abs(pl.vx) / RUN_SPEED);
  // Soft blends between poses, so starting, stopping, jumping and landing never snap.
  const running = pl.onGround && Math.abs(pl.vx) > RUN_SPEED * 0.12;
  pl.runMix = (pl.runMix ?? 0) + ((running ? 1 : 0) - (pl.runMix ?? 0)) * (1 - Math.exp(-dt * 14));
  pl.airMix = (pl.airMix ?? 0) + ((pl.onGround ? 0 : 1) - (pl.airMix ?? 0)) * (1 - Math.exp(-dt * (pl.onGround ? 16 : 22)));

  // Mushroom springs.
  for (const s of level.strokes) {
    s.squash = Math.max(0, s.squash - dt);
    if (s.kind !== 'spring') continue;
    const b = s.box;
    const zone = { x: b.minX - 6, y: b.minY - 10, w: b.w + 12, h: b.h + 10 };
    if (pl.vy >= 0 && rectsOverlap(pl, zone)) {
      pl.vy = -SPRING_SPEED;
      game.sfx('spring');
      pl.jumping = false;
      pl.onGround = false;
      s.squash = 0.25;
      sparkle(game, pl.x + pl.w / 2, b.minY, '#8a5cd6', 8);
    }
  }

  // Hidden stars: each one found goes to Lucas's sky at the end.
  for (const st of level.stars) {
    if (st.taken) continue;
    if (rectsOverlap(pl, { x: st.x - 16, y: st.y - 16, w: 32, h: 32 })) {
      st.taken = true;
      game.stars += 1;
      if (game.arcade) game.arcade.score += 50;
      react(pl, 'cheer', 0.8);
      game.sfx('capture');
      sparkle(game, st.x, st.y, '#f7d04a', 16);
    }
  }

  // Ink drops.
  for (const d of level.drops) {
    if (d.taken) continue;
    if (rectsOverlap(pl, { x: d.x - 12, y: d.y - 16, w: 24, h: 30 })) {
      d.taken = true;
      level.ink = Math.min(INK_MAX, level.ink + DROP_INK);
      game.sfx('drop');
      sparkle(game, d.x, d.y, '#6b46c1', 12);
    }
  }

  // Little ones mode: monsters move more slowly.
  updateEnemies(game, game.easy ? dt * 0.55 : dt);
  updateFriends(game, dt, (f) => {
    if (f.ring && level.finale && !level.finale.colors.includes(f.ring)) {
      level.finale.colors.push(f.ring);
      sparkle(game, f.x, f.y - 60, f.ring, 26);
      react(pl, 'cheer', 1.2);
      sayQuality(game, f.who, QUALITY[f.who]?.gives);
      return;
    }
    sparkle(game, f.x, f.y - 60, '#f7d04a', 22);
    // From now on this friend helps on this page (see helpers()).
    if (!game.arcade) {
      level.helper = f.who;
      sayQuality(game, f.who, QUALITY[f.who]);
    }
    const move = pageMove(game);
    if (move && !level.learnedAt) {
      level.learnedAt = game.time;
      f.demo = move;
      f.demoT = -0.8;
    }
    react(pl, 'wave', 1.6);
  });
  helpers(game);
  updateColor(game, dt);
  updateChispa(game, dt);
  // The pencil's magic always comes back: quickly while it is low, then slowly up to full,
  // so a page never stays stuck without ink (on a computer there is no undo button in sight).
  // While a line is being drawn it does not refill, so the cost of each line still counts.
  if (level.ink < INK_MAX * INK_FLOOR) level.ink += INK_REGEN * dt;
  else if (level.ink < INK_MAX && !game.drawing) {
    // Playing together, it comes back faster so the one who draws can always help.
    // From page 5 on, the crayon boy (Generosity) shares his crayons: it comes back a little faster too.
    const shared = game.levelIndex >= HEART_PAGE ? 1.5 : 1;
    level.ink = Math.min(INK_MAX, level.ink + (game.together ? 6 : INK_REFILL * shared) * dt);
  }
  // Garabato gets bored if you leave him alone: he waves at you.
  const still = pl.onGround && pl.vx === 0 && !input.left && !input.right && !game.drawing;
  pl.idleT = still ? (pl.idleT || 0) + dt : 0;
  if (pl.idleT > 7) { react(pl, 'wave', 2.2); pl.idleT = -3; }
  if (pl.react) { pl.react.t -= dt; if (pl.react.t <= 0) pl.react = null; }

  // Hazards.
  for (const th of level.def.thorns) {
    if (pl.invuln <= 0 && rectsOverlap(pl, { x: th.x1, y: th.y - 14, w: th.x2 - th.x1, h: 60 })) return die(game, '¡Ay! Las zarzas pinchan');
  }
  if (pl.y > WORLD_H + 80) return die(game, 'Te has caído de la página', true);

  if (level.finale) updateFinale(game, dt);

  // Portal.
  const po = level.portal;
  // A little boss guards the way out: the portal opens once it is beaten.
  if (po) po.locked = level.enemies.some((e) => e.big && e.state === 'alive');
  if (po && !po.locked && rectsOverlap(pl, { x: po.x - 22, y: po.y - 90, w: 44, h: 90 })) {
    sparkle(game, po.x, po.y - 45, '#c9a227', 30);
    setState(game, 'pageTurn');
    game.sfx('portal');
  }
}

function updateEnemies(game, dt) {
  const level = game.level;
  const pl = level.player;
  const pcx = pl.x + pl.w / 2, pcy = pl.y + pl.h / 2;
  for (const e of level.enemies) {
    e.t += dt;
    e.animT += dt;
    e.cooldown = Math.max(0, e.cooldown - dt);
    if (e.state === 'bubble') {
      e.y -= 70 * dt;
      e.x += Math.sin(e.t * 3) * 20 * dt;
      continue;
    }
    if (e.state === 'squashed') continue;

    const ecx = e.x + e.w / 2, ecy = e.y + e.h / 2;
    const dx = pcx - ecx, dy = pcy - ecy;
    e.hurt = Math.max(0, e.hurt - dt);
    if (e.kind === 'polilla') updateMoth(game, e, dt, dx, dy, pcx, pcy);
    else if (e.kind === 'tinterito' || e.kind === 'goteron') updateHopper(game, e, dt, dx, dy, level);
    else if (e.kind === 'nubarron') updateStorm(game, e, dt, dx, dy);
    else if (e.kind === 'sombrita') updatePounce(game, e, dt, dx, dy, level);
    else updateBlot(game, e, dt, dx, dy, level);
    if (e.y > WORLD_H + 100) e.state = 'gone';

    const hit = { x: e.x + 4, y: e.y + 4, w: e.w - 8, h: e.h - 4 };
    // Nothing can reach you on the dragon's back.
    if (level.dragon?.state === 'ride' || !rectsOverlap(pl, hit)) continue;
    const stompable = e.kind !== 'borron';
    if (e.boss) {
      knockBack(game, pl.x + pl.w / 2 < e.x + e.w / 2 ? -1 : 1);
      continue;
    }
    if (stompable && pl.vy > 40 && pl.y + pl.h - e.y < 20 + (e.big ? 16 : 0)) {
      pl.vy = -STOMP_BOUNCE;
      hitEnemy(game, e, 'stomp');
    } else if (e.hurt > 0) {
      // Just hit: it can't hurt you for a moment.
    } else if (pl.invuln <= 0) {
      die(game, DEATH_BY[e.kind]);
      return;
    }
  }
  if (game.arcade) {
    for (const e of level.enemies) {
      if (e.state !== 'alive' && !e.scored) { e.scored = true; game.arcade.score += e.big ? 500 : 100; }
    }
  }
  level.enemies = level.enemies.filter((e) =>
    e.state !== 'gone' && !(e.state === 'bubble' && e.y < -150) && !(e.state === 'squashed' && e.t > 0.6));
  updateShots(game, dt);
}

function setAnim(e, anim) {
  if (e.anim !== anim) { e.anim = anim; e.animT = 0; }
}

// Tinterito: patrols, and when it sees you it crouches and hops at you.
function updateHopper(game, e, dt, dx, dy, level) {
  if (e.mode === 'crouch') {
    e.vx = 0;
    // A gentle one crouches longer before hopping, so you can see it coming.
    if (e.animT > (e.gentle ? 0.7 : 0.3)) {
      e.mode = 'hop';
      e.vy = e.gentle ? -460 : -560;
      game.sfx('hop');
      e.vx = e.dir * (e.gentle ? 130 : 190);
      e.onGround = false;
      setAnim(e, 'jump');
    }
  } else if (e.mode === 'hop') {
    if (e.onGround && e.vy >= 0) {
      e.mode = 'patrol';
      e.cooldown = (e.gentle ? 2.4 : 1.4) + Math.random() * 0.6;
      setAnim(e, 'land');
    }
  } else {
    e.vx = e.dir * (e.gentle ? 45 : 70);
    if (e.anim === 'land' && e.animT > 0.25) setAnim(e, 'walk');
    if (e.cooldown <= 0 && e.onGround && Math.abs(dx) < 230 && Math.abs(dy) < 110) {
      e.dir = dx > 0 ? 1 : -1;
      e.mode = 'crouch';
      setAnim(e, 'crouch');
    }
  }
  const keep = e.vx;
  stepBody(e, dt, level.segments);
  if (e.mode === 'hop' && !e.onGround) e.vx = keep;
  if (e.mode !== 'patrol') return;
  if (e.hitWall) e.dir = -e.dir;
  else if (e.x < e.minX) e.dir = 1;
  else if (e.x + e.w > e.maxX) e.dir = -1;
}

// Moth: flies in waves; when you pass underneath it dives at you, then flies back.
function updateMoth(game, e, dt, dx, dy, pcx, pcy) {
  const pathX = e.baseX + Math.sin(e.t * 0.9) * e.range;
  const pathY = e.baseY + Math.sin(e.t * 2.6) * 22;
  if (e.mode === 'dive') {
    const tx = e.targetX - (e.x + e.w / 2), ty = e.targetY - (e.y + e.h / 2);
    const d = Math.hypot(tx, ty);
    if (d < 12 || e.animT > 1.1) {
      e.mode = 'return';
      setAnim(e, 'fly');
    } else {
      e.x += (tx / d) * 330 * dt;
      e.y += (ty / d) * 330 * dt;
    }
    e.dir = tx > 0 ? 1 : -1;
  } else if (e.mode === 'return') {
    const tx = pathX - e.x, ty = pathY - e.y;
    const d = Math.hypot(tx, ty);
    if (d < 6) {
      e.mode = 'patrol';
      e.cooldown = 2.4;
    } else {
      e.x += (tx / d) * Math.min(d, 160 * dt);
      e.y += (ty / d) * Math.min(d, 160 * dt);
    }
    e.dir = tx > 0 ? 1 : -1;
  } else {
    e.dir = pathX > e.x ? 1 : -1;
    e.x = pathX;
    e.y = pathY;
    setAnim(e, 'fly');
    if (e.cooldown <= 0 && Math.abs(dx) < 70 && dy > 50 && dy < 300) {
      e.mode = 'dive';
      game.sfx('dive');
      e.targetX = pcx;
      e.targetY = pcy;
      setAnim(e, 'dive');
    }
  }
}

// Blot: walks slowly and spits balls of ink at you. A drawn line in the way stops them.
function updateBlot(game, e, dt, dx, dy, level) {
  if (e.mode === 'tired') {
    e.vx = 0;
    if (level.finale?.rainbow) { e.y -= 38 * dt; e.x += Math.sin(e.t * 2) * 12 * dt; return; }
    stepBody(e, dt, level.segments);
    return;
  }
  if (e.mode === 'spit') {
    e.vx = 0;
    if (!e.fired && e.animT > 0.3) {
      e.fired = true;
      // Aim an arc at where the player is now.
      const x = e.x + e.w / 2 + e.dir * e.w * 0.45, y = e.y + e.h * 0.45;
      const pl = level.player;
      const tx = pl.x + pl.w / 2 - x, ty = pl.y + pl.h / 2 - y;
      const vx = Math.sign(tx || e.dir) * 280;
      const T = Math.max(0.3, Math.abs(tx) / 280);
      const vy = Math.max(-420, Math.min(80, (ty - 0.5 * SHOT_GRAVITY * T * T) / T));
      level.shots.push({ x, y, vx, vy, life: 4, r: 9 });
      game.sfx('spit');
    }
    if (e.animT > 0.6) {
      e.mode = 'patrol';
      e.cooldown = e.boss ? 1.4 : 2 + Math.random();
      setAnim(e, 'walk');
    }
  } else {
    e.vx = e.dir * 45;
    if (e.cooldown <= 0 && Math.abs(dx) < 520 && Math.abs(dy) < 200) {
      e.dir = dx > 0 ? 1 : -1;
      e.mode = 'spit';
      e.fired = false;
      setAnim(e, 'spit');
    }
  }
  stepBody(e, dt, level.segments);
  if (e.mode !== 'patrol') return;
  if (e.hitWall) e.dir = -e.dir;
  else if (e.x < e.minX) e.dir = 1;
  else if (e.x + e.w > e.maxX) e.dir = -1;
}

function distToSegment(px, py, s) {
  const vx = s.x2 - s.x1, vy = s.y2 - s.y1;
  const len2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - s.x1) * vx + (py - s.y1) * vy) / len2));
  return Math.hypot(px - (s.x1 + vx * t), py - (s.y1 + vy * t));
}

function updateShots(game, dt) {
  const level = game.level;
  const pl = level.player;
  for (const s of level.shots) {
    s.vy += SHOT_GRAVITY * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    const byDrawing = level.strokes.some((st) => st.kind === 'line' && st.segs.some((seg) => distToSegment(s.x, s.y, seg) < s.r));
    if (byDrawing && level.finale) level.finale.blocked += 1;
    const blocked = byDrawing || level.terrainSegs.some((seg) => distToSegment(s.x, s.y, seg) < s.r);
    if (blocked && s.rain) { s.life = 0; continue; }
    if (blocked) {
      s.life = 0;
      splat(game, s.x, s.y);
      game.sfx('blocked');
      continue;
    }
    if (level.dragon?.state !== 'ride' && rectsOverlap(pl, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) {
      s.life = 0;
      if (level.finale) {
        // In the last page nothing is lost: the ink just pushes you back.
        splat(game, s.x, s.y);
        knockBack(game, s.vx > 0 ? 1 : -1);
        continue;
      }
      if (pl.invuln > 0) continue;
      die(game, s.msg || '¡Ay! Te ha manchado la tinta del Borrón');
      return;
    }
  }
  level.shots = level.shots.filter((s) => s.life > 0 && s.y < WORLD_H + 60);
}

function knockBack(game, dir) {
  const pl = game.level.player;
  if (pl.knock > 0) return;
  pl.knock = 0.35;
  pl.knockVx = dir * 320;
  pl.vy = -320;
  pl.onGround = false;
  game.sfx('land');
}

// Last page, in two parts. First, block three ink balls with your own lines.
// Then your friends come running into the castle: touch each one and they give you their colour.
// With the whole rainbow, draw a circle around the Blot: everyone's colours make one big bubble.
export const FRIEND_RING = [
  { who: 'hermano', color: '#8a5cd6', dx: 60 },
  { who: 'amiga1', color: '#e8505b', dx: 200 },
  { who: 'amiga3', color: '#f39a2e', dx: 335, y: 300 },
  { who: 'amiga4', color: '#f5d33a', dx: 650, y: 200 },
  { who: 'amiga5', color: '#4fbf6a', dx: 880, y: 290 },
  { who: 'amigo2', color: '#4a8fe0', dx: 1260, y: 250 },
];

// Each friend earns the name of a quality in the story, and helps in their own way on their page.
const QUALITY = {
  amiga1: { es: '¡La Valentía se une!', en: 'Courage joins you!', gives: { es: 'La Valentía te da el rojo', en: 'Courage gives you red' } },
  amiga3: { es: '¡La Alegría se une!', en: 'Joy joins you!', gives: { es: 'La Alegría te da el naranja', en: 'Joy gives you orange' } },
  amiga4: { es: '¡La Imaginación se une!', en: 'Imagination joins you!', gives: { es: 'La Imaginación te da el amarillo', en: 'Imagination gives you yellow' } },
  amiga5: { es: '¡La Ternura y la Curiosidad se unen!', en: 'Kindness and Curiosity join you!', gives: { es: 'La Ternura te da el verde', en: 'Kindness gives you green' } },
  amigo2: { es: '¡La Generosidad se une!', en: 'Generosity joins you!', gives: { es: 'La Generosidad te da el azul', en: 'Generosity gives you blue' } },
  hermano: { es: '¡La Lealtad se une!', en: 'Loyalty joins you!', gives: { es: 'La Lealtad te da el violeta', en: 'Loyalty gives you violet' } },
};
const ringColor = (who) => FRIEND_RING.find((r) => r.who === who)?.color;

// A short banner with a friend's quality.
function sayQuality(game, who, msg) {
  if (!msg) return;
  game.quality = { text: tr(msg), color: ringColor(who), t: game.time };
}

function friendsArrive(game) {
  const level = game.level;
  const f = level.finale;
  const arena = level.def.arena ?? 0;
  f.phase = 'friends';
  f.t = 0;
  f.colors = [];
  level.shots = [];
  game.sfx('portal');
  for (const r of FRIEND_RING) {
    const x = arena + r.dx;
    const y = groundAt(level.terrainSegs, x, r.y || 440);
    let kid = level.friends.find((k) => k.who === r.who);
    if (!kid) {
      kid = { who: r.who, t: Math.random() * 6 };
      level.friends.push(kid);
    }
    Object.assign(kid, { x, y, met: false, talk: 0, demo: null, shift: 0, gift: null, ring: r.color });
    sparkle(game, x, y - 50, r.color, 18);
  }
}

function rainbowBubble(game, boss) {
  const level = game.level;
  const f = level.finale;
  f.phase = 'tired';
  f.t = 0;
  f.rainbow = true;
  boss.mode = 'tired';
  setAnim(boss, 'hurt');
  level.shots = [];
  game.sfx('capture');
  game.shake = 0.3;
  for (const kid of level.friends) kid.talk = 3.2;
  for (const r of FRIEND_RING) sparkle(game, boss.x + boss.w / 2, boss.y + boss.h / 2, r.color, 10);
}

function updateFinale(game, dt) {
  const f = game.level.finale;
  f.t += dt;
  const boss = game.level.enemies.find((e) => e.boss);
  if (f.phase === 'fight' && f.blocked >= 3 && boss) {
    friendsArrive(game);
  } else if (f.phase === 'friends' && f.colors.length >= FRIEND_RING.length) {
    f.phase = 'circle';
    f.t = 0;
    game.sfx('springMade');
  } else if (f.phase === 'tired' && f.t > (f.rainbow ? 3.4 : 2.4)) {
    f.phase = 'done';
    if (film.hasFilm()) playFilm(game, film.finaleBattle(), { state: 'redraw' });
    else setState(game, 'blank');
  }
}

function die(game, message, pit = false) {
  buzz(game, 120);
  if (game.arcade) return arcadeHit(game);
  // Kindness: once on her page, Chispa the dragon catches him before he falls.
  const level0 = game.level;
  if (pit && level0.helper === 'amiga5' && !level0.dragonCatch) {
    level0.dragonCatch = true;
    sayQuality(game, 'amiga5', { es: '¡Chispa te ha recogido!', en: 'Chispa caught you!' });
    for (const c of ['#ff6b6b', '#f7d04a', '#5cc9a7', '#6b8cff']) sparkle(game, level0.safe.x + 20, level0.safe.y, c, 8);
    game.help = { x: level0.safe.x, y: level0.safe.y, dir: 1 };
    getUp(game);
    return;
  }
  game.sfx('die');
  game.deathMessage = message;
  const level = game.level;
  const pl = level.player;
  if (!pit) splat(game, pl.x + pl.w / 2, pl.y + pl.h / 2);
  game.drawing = null;
  game.help = rescueScene(game, pit);
  if (pit) noteFall(game, game.help);
  // The first fall on a page gets the whole calm scene; after that it is quicker.
  level.falls = (level.falls || 0) + 1;
  game.helpTime = level.falls > 1 ? 3.4 : HELP_TIME;
  setState(game, 'help');
}

// Who comes, and where. One friend comes on their own: the child of this page
// (the brother on the last page). After a fall into a gap they walk to its edge
// and pull Garabato back up; otherwise they come to where he sat down.
function rescueScene(game, pit) {
  const level = game.level;
  const pl = level.player;
  const fellAt = pl.x + pl.w / 2;
  let who = level.def.friends?.[0]?.who || 'hermano';
  if (who === heroOf(game)) who = 'hermano';
  let x = level.safe.x, y = level.safe.y, dir = fellAt >= x + pl.w / 2 ? 1 : -1;
  if (pit) {
    // The edge of the ground he jumped from, a step back from the drop.
    const cx = level.safe.x + pl.w / 2;
    const piece = level.def.terrain.find((t) => {
      const xs = t.points.map((q) => q.x);
      return cx >= Math.min(...xs) - 4 && cx <= Math.max(...xs) + 4 && Math.abs(groundAt(toSegments(t.points), cx, level.safe.y + pl.h) - (level.safe.y + pl.h)) < 40;
    });
    if (piece) {
      const ends = piece.points;
      const edge = dir > 0 ? ends[ends.length - 1].x : ends[0].x;
      if (Math.abs(edge - cx) < 400) {
        const ex = edge - dir * 46;
        x = ex - pl.w / 2;
        y = groundAt(level.terrainSegs, ex, level.safe.y + pl.h) - pl.h;
      }
    }
  }
  // Never the same fall twice in a row: if he dropped again right after being helped up at this
  // very spot, the spot is no good, so the friend takes him back to where the page began.
  const last = level.lastRescue;
  if (pit && last && Math.abs(last.x - x) < 12 && Math.abs(last.y - y) < 12 && game.time - last.t < 10) {
    x = level.def.start.x;
    y = groundAt(level.terrainSegs, x + pl.w / 2, level.def.start.y + pl.h) - pl.h;
    dir = 1;
  }
  level.lastRescue = { x, y, t: game.time };
  return { x, y, dir, pit, who };
}

// After a fall, his brother gives Lucas his hand and he gets up at the last calm spot.
function getUp(game) {
  const level = game.level;
  const pl = level.player;
  const spot = game.help || level.safe;
  level.safe = { x: spot.x, y: spot.y };
  Object.assign(pl, { x: spot.x, y: spot.y, vx: 0, vy: 0, knock: 0, invuln: game.easy ? 4 : 2.2, land: 0, pound: false, hopPound: false, dash: 0, facing: spot.dir || 1 });
  game.help = null;
  // Back on your feet with at least half the ink, so you are never stuck.
  level.ink = Math.max(level.ink, INK_MAX * 0.5);
  level.shots = [];
  for (const e of level.enemies) {
    if (Math.abs(e.x - pl.x) < 320) {
      e.cooldown = Math.max(e.cooldown, 2.5);
      if (e.mode === 'crouch' || e.mode === 'dive' || e.mode === 'spit') e.mode = e.kind === 'polilla' ? 'return' : 'patrol';
    }
  }
  game.sfx('capture');
  setState(game, 'playing');
}

// ---------- what each friend does on their page ----------

// Joy: once on her page, when a monster comes close, her laugh makes the nearby ones float away.
function helpers(game) {
  const level = game.level;
  const pl = level.player;
  if (level.helper === 'amiga3' && !level.laughUsed) {
    const near = level.enemies.some((e) => e.state === 'alive' && !e.boss
      && Math.abs(e.x + e.w / 2 - (pl.x + pl.w / 2)) < 220 && Math.abs(e.y - pl.y) < 260);
    if (near) {
      level.laughUsed = true;
      for (const e of level.enemies) {
        if (e.state !== 'alive' || e.boss) continue;
        if (Math.abs(e.x - pl.x) > 700) continue;
        if (e.kind === 'nubarron') { calmCloud(game, e); e.state = 'gone'; continue; }
        if (e.hp > 1) { e.hurt = 0; hitEnemy(game, e, 'bubble'); continue; }
        e.state = 'bubble';
        e.t = 0;
        sparkle(game, e.x + e.w / 2, e.y + e.h / 2, '#f39a2e', 8);
      }
      sayQuality(game, 'amiga3', { es: '¡La risa de la Alegría!', en: 'Joy\'s laugh!' });
      game.sfx('capture');
      react(pl, 'cheer', 1.2);
    }
  }
}

// Drawn in the world, under the player: Courage's warnings, Imagination's glowing stars,
// Loyalty's chalk arrows.
function drawHelpers(ctx, game) {
  const level = game.level;
  const pl = level.player;
  const who = level.helper;
  if (!who) return;
  const t = game.time;
  if (who === 'amiga1') {
    // Courage goes first: a red sign over every monster just ahead.
    for (const e of level.enemies) {
      if (e.state !== 'alive' || e.boss) continue;
      const dx = e.x - pl.x;
      if (dx < 60 || dx > 720) continue;
      const bob = Math.sin(t * 6 + e.x) * 4;
      ctx.save();
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.95)';
      ctx.fillStyle = '#e8505b';
      ctx.strokeText('!', e.x + e.w / 2, e.y - 14 + bob);
      ctx.fillText('!', e.x + e.w / 2, e.y - 14 + bob);
      ctx.restore();
    }
  } else if (who === 'amiga4') {
    // Imagination: the hidden stars glow so they can be found.
    for (const st of level.stars) {
      if (st.taken) continue;
      const r = 46 + Math.sin(t * 3 + st.x) * 8;
      const g = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, r);
      g.addColorStop(0, 'rgba(255, 228, 120, 0.55)');
      g.addColorStop(1, 'rgba(255, 228, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(st.x, st.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (who === 'hermano') {
    // Loyalty: chalk arrows on the ground show the way, until the fight begins.
    const arena = level.def.arena ?? Infinity;
    for (let k = 1; k <= 3; k++) {
      const x = Math.round((pl.x + 60) / 240) * 240 + k * 240;
      if (x > arena - 160 || x > level.def.width - 200) break;
      const y = groundAt(level.terrainSegs, x, pl.y + pl.h);
      if (Math.abs(y - (pl.y + pl.h)) > 220) continue;
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = '#fdfbf3';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 30, y - 8);
      ctx.lineTo(x + 26, y - 8);
      ctx.moveTo(x + 10, y - 20);
      ctx.lineTo(x + 28, y - 8);
      ctx.lineTo(x + 10, y + 4);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ---------- particles ----------

function sparkle(game, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * 160;
    game.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.7, max: 0.7, color, star: true });
  }
}

function splat(game, x, y) {
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * Math.random();
    const s = 80 + Math.random() * 180;
    game.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, color: '#1f2a52', star: false });
  }
}

function dust(game, x, y) {
  for (let i = 0; i < 10; i++) {
    const dir = i % 2 ? 1 : -1;
    game.particles.push({ x: x + dir * Math.random() * 8, y, vx: dir * (40 + Math.random() * 90), vy: -20 - Math.random() * 40,
      g: 0, drag: 4, life: 0.5, max: 0.5, color: 'rgba(230, 215, 190, 1)', kind: 'dust' });
  }
}

function mote(game, x, y, color = '#ffe08a') {
  game.particles.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40,
    g: -10, drag: 1, life: 0.9, max: 0.9, color, kind: 'mote' });
}

function updateParticles(game, dt) {
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.g ?? 500) * dt;
    if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

// ---------- camera and render ----------

// Draws the whole game for the current state.
export function render(ctx, game, viewW) {
  // Only the playing camera zooms; every other screen maps 1:1.
  game.viewZoom = 1;
  game.viewY = 0;
  if (game.state === 'title') {
    draw.titleScreen(ctx, viewW, game.time, game.easy, game.touch);
    // Without the film, your friend from last time waits for you on the cover.
    // With the film the Blot is never a friend: what you draw at the end is the new world.
    const face = film.hasFilm() ? null : finale.savedFace();
    if (face) finale.friendBlot(ctx, viewW - 120, WORLD_H - 92 - Math.abs(Math.sin(game.time * 3)) * 6, 120, true, face);
    return;
  }
  if (game.state === 'story') return finale.renderStory(ctx, game, viewW);
  if (game.state === 'film') return film.renderScene(ctx, game, viewW);
  if (game.state === 'redraw') return finale.renderRedraw(ctx, game, viewW);
  if (game.state === 'ending') return finale.renderEnding(ctx, game, viewW);
  if (game.state === 'sky') return finale.renderSky(ctx, game, viewW);
  if (game.state === 'gift') return finale.renderGift(ctx, game, viewW);
  if (game.state === 'credits') return finale.renderCredits(ctx, game, viewW, draw.background);
  if (game.state === 'keepsake') {
    finale.renderSky(ctx, { stateTime: SKY_TIME, time: game.time, face: game.face, stars: game.stars }, viewW);
    ctx.fillStyle = 'rgba(20, 12, 35, 0.5)';
    ctx.fillRect(0, 0, viewW, WORLD_H);
    return;
  }
  if (game.state === 'gameover') return draw.endScreen(ctx, viewW, game.time, 'gameover');
  if (game.state === 'arcadeOver') {
    renderPlaying(ctx, game, viewW);
    return draw.arcadeOver(ctx, viewW, game.arcade, game.stateTime);
  }
  renderPlaying(ctx, game, viewW);
}

function renderPlaying(ctx, game, viewW) {
  if (game.state === 'win') return draw.endScreen(ctx, viewW, game.time, 'win');

  const level = game.level;
  const pl = level.player;
  const learn = pageMove(game);
  // On short screens (phones) the camera moves closer, so Garabato and the drawings
  // are big enough for a finger, and it follows him up and down too.
  const z = game.zoom || 1;
  const vw = viewW / z, vh = WORLD_H / z;
  const ease = 1 - Math.exp(-(game.frameDt || 0.016) * 5);
  // Camera: eases towards the player with a little look-ahead, at the same pace on any screen.
  const ahead = pl.face * vw * 0.08 + pl.vx * 0.15;
  const focus = game.state === 'help' ? (game.help || level.safe).x : pl.x;
  const target = Math.max(0, Math.min(focus - vw * 0.42 + ahead, level.def.width - vw));
  game.camX += (target - game.camX) * ease;
  if (level.def.width <= vw) game.camX = 0;
  const focusY = game.state === 'help' ? (game.help || level.safe).y : pl.y + pl.h / 2;
  const targetY = Math.max(0, Math.min(focusY - vh * 0.6, WORLD_H - vh));
  game.camY = z === 1 ? 0 : (game.camY ?? targetY) + (targetY - (game.camY ?? targetY)) * ease;
  game.viewZoom = z;
  game.viewY = game.camY;

  ctx.save();
  ctx.scale(z, z);
  ctx.translate(0, -game.camY);
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake * 30, (Math.random() - 0.5) * game.shake * 30);
  draw.background(ctx, level.def.theme, game.camX, vw, game.levelIndex, game.time, level.def.width, level.def.world, level.def.worldEnd);
  ctx.save();
  ctx.translate(-game.camX, 0);
  // Castle hints belong to one part of the fight: once the friends come, they step aside.
  const phase = level.finale?.phase;
  draw.hints(ctx, level.def.hints.filter((h) => !h.phase || h.phase === phase), game.touch, game.time);
  if (learn && level.def.moveHint && level.learnedAt) {
    const h = draw.moveHint(learn);
    if (h) draw.hints(ctx, [{ ...level.def.moveHint, ...h }], game.touch);
  }
  if (!level.def.finale) draw.blotPeek(ctx, game.camX, vw, level.color ?? 1, game.time);
  for (const t of level.def.terrain) draw.terrain(ctx, t, level.def.theme, level.def.world);
  if (level.guide) draw.guide(ctx, level.guide, game.time);
  for (const th of level.def.thorns) draw.thorns(ctx, th);
  for (const sw of level.switches) draw.runeStone(ctx, sw, game.time);
  for (const g of level.gates) { g.openT = g.open ? Math.min(1, g.openT + (game.frameDt || 0.016) * 2) : 0; draw.gate(ctx, g, game.time); }
  if (level.portal) draw.portal(ctx, level.portal, game.time);
  for (const m of level.movers) draw.mover(ctx, m, level.def.theme, game.time);
  // The Blot has eaten the colours: the page starts grey and comes back to life as you go.
  draw.washOut(ctx, game.camX, vw, level.color ?? 1);
  for (const st of level.stars) if (!st.taken) draw.hiddenStar(ctx, st, game.time);
  for (const d of level.drops) if (!d.taken) draw.inkDrop(ctx, d, game.time);
  for (const s of level.strokes) draw.stroke(ctx, s, game.time);
  if (game.drawing) draw.liveStroke(ctx, game.drawing.points, game.time, previewKind(game));
  for (const w of level.winds) draw.wind(ctx, w, game.time);
  if (level.dragon) draw.dragon(ctx, level.dragon, game.time);
  if (level.wizard) {
    draw.wizard(ctx, level.wizard, level.color ?? 1, game.time);
    // The first time Garabato reaches him awake, he says who he is.
    if (level.wizard.woke === undefined && (level.color ?? 1) > 0.82
      && Math.abs(level.player.x - level.wizard.x) < 420) level.wizard.woke = game.time;
    if (level.wizard.woke !== undefined) draw.wizardSays(ctx, level.wizard, game.time - level.wizard.woke);
  }
  if (game.state !== 'help') drawFriends(ctx, game, game.time);
  if (game.state === 'playing') drawHelpers(ctx, game);
  for (const e of level.enemies) draw.enemy(ctx, e, game.time);
  if (level.finale?.rainbow) {
    const boss = level.enemies.find((e) => e.boss);
    if (boss) draw.rainbowBubble(ctx, boss, level.finale.t, FRIEND_RING.map((r) => r.color));
  }
  for (const s of level.shots) draw.inkShot(ctx, s, game.time);
  if (game.state === 'help') drawHelp(ctx, game);
  else if (pl.invuln <= 0 || Math.floor(game.time * 12) % 2 === 0) draw.player(ctx, pl, game.time);
  if (game.chispa && game.state !== 'help') draw.chispa(ctx, game.chispa, game.time);
  if (game.friendsRun) draw.friendsRun(ctx, game.friendsRun, game.camX, vw, (kid, x, y, t) => drawKidRun(ctx, kid, x, y, t));
  for (const p of game.particles) draw.particle(ctx, p);
  ctx.restore();
  draw.foreground(ctx, level.def.theme, game.camX, vw, game.levelIndex, level.def.width);
  ctx.restore();

  const theme = level.def.theme;
  const lights = sceneLights(game, viewW);
  // Page 5: the night lifts a little on the grey shore, so the sea and the boats can be seen.
  const shore = level.def.worldEnd ? Math.max(0, Math.min(1, (game.camX + vw * 0.5 - level.def.worldEnd.from) / 700)) : 0;
  if (theme === 'lair') fx.lighting(ctx, viewW, 0.5 * (1 - 0.65 * shore), '#0c0620', lights);
  else fx.lighting(ctx, viewW, 0, '#000', lights);
  // Phones skip the two full-screen passes: the paintings already carry the colour.
  if (!game.touch) {
    fx.grade(ctx, theme, viewW);
    fx.bloom(ctx, { forest: 0.3, clouds: 0.18, lair: 0.7 }[theme]);
  }
  draw.finish(ctx, viewW);
  if (game.drawing) draw.spellTint(ctx, viewW);

  draw.hud(ctx, viewW, level.ink / INK_MAX, -1, level.def, game.stars, Boolean(game.arcade));
  if (game.arcade) draw.arcadeHud(ctx, viewW, arcadeScore(game), game.arcade.best, game.lives);
  // The page's title, only when the page begins (not again after each fall).
  const sincePage = game.time - (level.bornAt ?? game.time);
  if (sincePage < 2.2 && game.state === 'playing') draw.pageTitle(ctx, viewW, level.def, sincePage);
  // Playing together: a reminder of who does what, after the title.
  else if (game.together && sincePage < 6 && game.state === 'playing') draw.togetherNote(ctx, viewW, sincePage - 2.2);
  if (learn && level.learnedAt && game.state === 'playing') {
    draw.moveCard(ctx, viewW, learn, game.time - level.learnedAt - 0.6, game.touch, friendKind(level));
  }
  const fin = level.finale;
  if (fin && (fin.phase === 'friends' || fin.phase === 'circle') && game.state === 'playing') {
    draw.friendColors(ctx, viewW, FRIEND_RING.map((r) => r.color), fin.colors, game.time);
    if (fin.t < 4) {
      const msg = fin.phase === 'friends'
        ? tr({ es: '¡Han venido tus amigos! Toca a cada uno', en: 'Your friends are here! Touch each one' })
        : tr({ es: '¡Todos juntos! Rodea al Borrón con un círculo', en: 'All together! Draw a circle round the Blot' });
      draw.banner(ctx, viewW, msg, Math.min(fin.t, 4 - fin.t));
    }
  }
  // A friend's quality: when they join, when they help, when they give their colour.
  const q = game.quality;
  if (q && game.state === 'playing' && game.time - q.t < 3) {
    const age = game.time - q.t;
    // Below the battle's own banner when that one is showing, so they never overlap.
    const busyTop = fin && (fin.phase === 'friends' || fin.phase === 'circle') && fin.t < 4;
    draw.banner(ctx, viewW, q.text, Math.min(age, 3 - age), busyTop ? 310 : 240, q.color);
  }
  // Paused: Chispa's page (HTML) says what you can do; the page just dims behind it.
  if (game.state === 'paused') { ctx.fillStyle = 'rgba(25, 18, 50, 0.35)'; ctx.fillRect(0, 0, viewW, WORLD_H); }
  if (game.state === 'pageTurn') draw.pageTurn(ctx, viewW, game.stateTime / 1.4);
  if (game.state === 'blank') {
    // The page goes blank around the Blot.
    ctx.fillStyle = `rgba(251, 246, 234, ${Math.min(1, game.stateTime / 1.4)})`;
    ctx.fillRect(0, 0, viewW, WORLD_H);
  }
}

// Light sources in screen space: the wand, magic strokes, ink drops, the portal and moths.
function sceneLights(game, viewW) {
  const level = game.level;
  const cam = game.camX;
  const z = game.viewZoom || 1, camY = game.viewY || 0;
  const lights = [];
  // Lights are in screen space, so they follow the camera's zoom.
  const add = (x, y, r, color) => {
    const sx = (x - cam) * z, sy = (y - camY) * z, sr = r * z;
    if (sx > -sr && sx < viewW + sr) lights.push({ x: sx, y: sy, r: sr, color });
  };
  const pl = level.player;
  if (game.state !== 'dead') {
    add(pl.x + pl.w / 2 + pl.facing * 16, pl.y + 2, 170, 'rgba(255, 210, 120, 0.35)');
  }
  const po = level.portal;
  if (po) add(po.x, po.y - 50, 230, 'rgba(190, 140, 255, 0.4)');
  for (const d of level.drops) if (!d.taken) add(d.x, d.y, 80, 'rgba(160, 110, 255, 0.3)');
  for (const s of level.strokes) {
    const step = Math.max(6, Math.ceil(s.points.length / 3));
    for (let i = 0; i < s.points.length; i += step) add(s.points[i].x, s.points[i].y, 90, 'rgba(255, 200, 90, 0.18)');
  }
  if (game.drawing && game.drawing.points.length) {
    const tip = game.drawing.points[game.drawing.points.length - 1];
    add(tip.x, tip.y, 120, 'rgba(255, 220, 140, 0.45)');
  }
  for (const e of level.enemies) if (e.kind === 'polilla') add(e.x + e.w / 2, e.y + e.h / 2, 70, 'rgba(200, 150, 255, 0.25)');
  return lights;
}

function drawHelp(ctx, game) {
  // A later fall plays the same calm scene a little faster.
  const speed = HELP_TIME / (game.helpTime || HELP_TIME);
  const scene = game.help || { ...game.level.safe, dir: 1, pit: false, who: 'hermano' };
  drawHelpScene(ctx, scene, Math.min(HELP_TIME, game.stateTime * speed), HELP_TIME, game.time);
}

// Pauses or resumes the page.
export function togglePause(game) {
  if (game.state === 'playing') setState(game, 'paused');
  else if (game.state === 'paused') setState(game, 'playing');
}

// Starts the current page again.
export function restartPage(game) {
  if (game.state === 'playing' || game.state === 'paused') {
    game.stars = game.starsAtPage ?? game.stars;
    if (game.arcade) {
      game.arcade.score = game.arcade.base;
      startArcadePageNow(game);
    } else {
      startLevel(game, game.levelIndex);
    }
  }
}

// ---------- moves learned page by page ----------

// Every page teaches one new move, and it stays learned for the rest of the story.
export const MOVES = [
  { id: 'walk', page: 0 },
  { id: 'double', page: 1 },
  { id: 'glide', page: 2 },
  { id: 'dash', page: 3 },
  { id: 'pound', page: 4 },
  { id: 'super', page: 5 },
];

// Does Garabato know this move here (learned on this page or an earlier one)?
export function knowsMove(game, id) {
  const m = MOVES.find((mv) => mv.id === id);
  if (!m) return false;
  if (game.allMoves || game.levelIndex > m.page || m.page === 0) return true;
  // On its own page, a move is learned from the friend who waits there.
  return game.levelIndex === m.page && Boolean(game.level?.learnedAt);
}

// The move this page teaches, if any.
export function pageMove(game) {
  if (game.arcade) return null;
  const m = MOVES.find((mv) => mv.page === game.levelIndex);
  return m && m.id !== 'walk' ? m.id : null;
}

// Landing a star stomp sends a ring of light that lifts nearby monsters away in bubbles.
function poundWave(game, x, y) {
  const level = game.level;
  buzz(game, 35);
  game.sfx('land');
  dust(game, x - 20, y);
  dust(game, x + 20, y);
  for (let i = 0; i < 14; i++) sparkle(game, x + (i - 7) * 14, y - 4, '#f7d04a', 1);
  game.shake = 0.25;
  for (const e of level.enemies) {
    if (e.state !== 'alive' || e.boss) continue;
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
    if (Math.abs(ex - x) < POUND_REACH + e.w / 2 && Math.abs(ey - y) < 120 + e.h / 2) {
      if (e.hp > 1) { hitEnemy(game, e, 'bubble'); continue; }
      if (e.kind === 'nubarron') calmCloud(game, e);
      e.state = 'bubble';
      e.t = 0;
      game.sfx('capture');
      sparkle(game, ex, ey, '#c9a227', 14);
    }
  }
}

// ---------- colour, Chispa and Garabato's little reactions ----------

function react(pl, pose, time) {
  pl.react = { pose, t: time };
}

// Who taught the move, for the card: "a present from your friend / your brother".
function friendKind(level) {
  const f = level.friends.find((fr) => fr.demo);
  if (!f) return 'amiga';
  return f.who === 'hermano' ? 'hermano' : f.who.startsWith('amigo') ? 'amigo' : 'amiga';
}

// Colour comes back as you go further, and with a big wave when you meet your friend.
function updateColor(game, dt) {
  const level = game.level;
  const pl = level.player;
  level.maxX = Math.max(level.maxX || 0, pl.x);
  const met = level.friends.length ? level.friends.filter((f) => f.met).length / level.friends.length : 1;
  const target = Math.min(1, 0.15 + 0.55 * (level.maxX / level.def.width) + 0.3 * met);
  level.color = level.color ?? 0.15;
  level.color += (target - level.color) * (1 - Math.exp(-dt * 1.4));
}

// Chispa, the little spark, flies with Garabato. When a hidden star is near, she goes
// and waits by it, glowing, so little players can find them.
function updateChispa(game, dt) {
  const level = game.level;
  const pl = level.player;
  if (!game.chispa) game.chispa = { x: pl.x - 30, y: pl.y - 30, dir: 1, seek: null };
  const c = game.chispa;
  const px = pl.x + pl.w / 2, py = pl.y;
  let near = null, best = 240;
  for (const st of level.stars) {
    if (st.taken) continue;
    const d = Math.hypot(st.x - px, (st.y - py) * 1.3);
    if (d < best) { best = d; near = st; }
  }
  c.seek = near;
  // A drawn guide over a gap comes first: Chispa waits where the line should start.
  const g = level.guide;
  if (g) { near = { x: g.points[0].x, y: g.points[0].y - 30 }; }
  const tx = near ? near.x + Math.cos(game.time * 3) * 22 : px - pl.facing * 42 + Math.sin(game.time * 1.7) * 10;
  const ty = near ? near.y - 10 + Math.sin(game.time * 3) * 12 : py - 22 + Math.sin(game.time * 2.3) * 9;
  const k = 1 - Math.exp(-dt * (near ? 3 : 4.5));
  const nx = c.x + (tx - c.x) * k;
  if (Math.abs(nx - c.x) > 0.2) c.dir = Math.sign(nx - c.x);
  c.x = nx;
  c.y += (ty - c.y) * k;
  if (Math.random() < dt * (near ? 14 : 6)) mote(game, c.x, c.y + 6);
}

// ---------- Goterones, Nubarrones, Sombritas and little bosses ----------

// One hit on an enemy: little bosses take three, and flash and jump back between them.
function hitEnemy(game, e, how) {
  if (e.hurt > 0) return;
  e.hp -= 1;
  game.hitStop = 0.07;
  buzz(game, e.hp > 0 ? 25 : 40);
  if (e.hp > 0) {
    e.hurt = 0.8;
    game.sfx('stomp');
    sparkle(game, e.x + e.w / 2, e.y + e.h / 2, '#f7d04a', 14);
    e.vx = (e.x + e.w / 2 < game.level.player.x ? -1 : 1) * 200;
    e.mode = e.kind === 'polilla' ? 'return' : 'patrol';
    return;
  }
  if (e.big) {
    game.shake = 0.3;
    for (const c of ['#ff6b6b', '#f7d04a', '#5cc9a7', '#6b8cff', '#b06bff']) sparkle(game, e.x + e.w / 2, e.y + e.h / 2, c, 8);
  }
  if (e.kind === 'nubarron') { calmCloud(game, e); e.state = 'gone'; return; }
  if (how === 'bubble') { e.state = 'bubble'; e.t = 0; game.sfx('capture'); return; }
  e.state = 'squashed';
  game.sfx('stomp');
  e.t = 0;
  splat(game, e.x + e.w / 2, e.y + e.h);
}

// Phones buzz a little when you hit something (where the browser allows it).
function buzz(game, ms) {
  if (game.touch && navigator.vibrate) {
    try { navigator.vibrate(ms); } catch { /* not allowed */ }
  }
}

// A calmed storm cloud turns white and happy, and stays as a cloud you can stand on.
function calmCloud(game, e) {
  const level = game.level;
  const w = Math.max(110, e.w * 1.1);
  const m = { x: e.x + e.w / 2 - w / 2, y: e.y + e.h * 0.55, w, dx: 0, dy: -8, period: 3, skin: 'nubarron-6' };
  level.movers.push({ ...m, cx: m.x, cy: m.y });
  sparkle(game, e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 20);
  game.sfx('capture');
}

// Storm cloud: drifts above, frowns, then rains ink for a moment.
function updateStorm(game, e, dt, dx, dy) {
  e.x = e.baseX + Math.sin(e.t * 0.6) * (e.range || 120);
  e.y = e.baseY + Math.sin(e.t * 1.7) * 8;
  e.dir = Math.cos(e.t * 0.6) > 0 ? 1 : -1;
  if (e.mode === 'patrol') {
    setAnim(e, 'fly');
    if (e.cooldown <= 0 && Math.abs(dx) < 260) { e.mode = 'warn'; setAnim(e, 'warn'); }
  } else if (e.mode === 'warn') {
    if (e.animT > 0.7) { e.mode = 'rain'; setAnim(e, 'rain'); }
  } else if (e.mode === 'rain') {
    e.drip = (e.drip || 0) + dt;
    while (e.drip > 0.09) {
      e.drip -= 0.09;
      game.level.shots.push({ x: e.x + 12 + Math.random() * (e.w - 24), y: e.y + e.h * 0.8, vx: 0, vy: 120, r: e.big ? 7 : 5, life: 3, msg: DEATH_BY.nubarron, rain: true });
    }
    if (e.animT > (e.big ? 2 : 1.4)) { e.mode = 'patrol'; e.cooldown = e.big ? 1.6 : 2.6; }
  }
}

// Shadow cat: prowls, bristles when you come near, then pounces.
function updatePounce(game, e, dt, dx, dy, level) {
  if (e.mode === 'arch') {
    e.vx = 0;
    if (e.animT > (e.big ? 0.45 : 0.6)) {
      e.mode = 'leap';
      e.vy = -430;
      e.vx = e.dir * (e.big ? 360 : 300);
      e.onGround = false;
      setAnim(e, 'jump');
      game.sfx('hop');
    }
  } else if (e.mode === 'leap') {
    if (e.onGround && e.vy >= 0) { e.mode = 'patrol'; e.cooldown = e.big ? 1.2 : 2; setAnim(e, 'walk'); }
  } else {
    e.vx = e.dir * (e.big ? 90 : 75);
    setAnim(e, 'walk');
    if (e.cooldown <= 0 && e.onGround && Math.abs(dx) < 220 && Math.abs(dy) < 90) {
      e.dir = dx > 0 ? 1 : -1;
      e.mode = 'arch';
      setAnim(e, 'arch');
    }
  }
  const keep = e.vx;
  stepBody(e, dt, level.segments);
  if (e.mode === 'leap' && !e.onGround) e.vx = keep;
  if (e.mode !== 'patrol') return;
  if (e.hitWall) e.dir = -e.dir;
  else if (e.x < e.minX) e.dir = 1;
  else if (e.x + e.w > e.maxX) e.dir = -1;
}

// ---------- the rainbow dragon ----------

// Waits hovering; touch it and it carries you along its path, then flies away.
// Returns true while you are riding, so the usual controls rest.
function updateDragon(game, dt) {
  const level = game.level;
  const d = level.dragon;
  const pl = level.player;
  d.t += dt;
  if (d.state === 'wait') {
    d.cx = d.x;
    d.cy = d.y + Math.sin(d.t * 2) * 8;
    if (Math.abs(pl.x + pl.w / 2 - d.cx) < 60 && Math.abs(pl.y + pl.h - d.cy) < 70) {
      d.state = 'ride';
      d.t = 0;
      game.sfx('spring');
      sparkle(game, d.cx, d.cy, '#f7d04a', 16);
      react(pl, 'cheer', 1);
    }
    return false;
  }
  if (d.state === 'ride') {
    const u = Math.min(1, d.t / d.time);
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const pos = bezier(d.path, e);
    d.cx = pos.x;
    d.cy = pos.y + Math.sin(d.t * 6) * 4;
    Object.assign(pl, { x: d.cx - pl.w / 2 - 6, y: d.cy - pl.h - 6, vx: 0, vy: 0, onGround: true, facing: 1, coyote: 0 });
    pl.runMix = 0;
    pl.airMix = 0;
    game.input.jumpPressed = false;
    if (Math.random() < dt * 30) mote(game, d.cx - 40, d.cy + 10, ['#ff9a9a', '#ffe08a', '#9ae6c4', '#9ab8ff'][Math.floor(Math.random() * 4)]);
    for (const st of level.stars) {
      if (!st.taken && rectsOverlap(pl, { x: st.x - 22, y: st.y - 22, w: 44, h: 44 })) {
        st.taken = true;
        game.stars += 1;
        game.sfx('capture');
        sparkle(game, st.x, st.y, '#f7d04a', 16);
      }
    }
    updateEnemies(game, dt);
    updateColor(game, dt);
    updateChispa(game, dt);
    if (u >= 1) {
      d.state = 'leave';
      d.t = 0;
      pl.onGround = false;
      pl.vy = -200;
    }
    return true;
  }
  // Flies away, up into the sky.
  d.cx += 260 * dt;
  d.cy -= 160 * dt;
  if (d.t > 3) level.dragon = null;
  return false;
}

function bezier(pts, t) {
  let ps = pts;
  while (ps.length > 1) {
    const next = [];
    for (let i = 0; i < ps.length - 1; i++) next.push({ x: ps[i].x + (ps[i + 1].x - ps[i].x) * t, y: ps[i].y + (ps[i + 1].y - ps[i].y) * t });
    ps = next;
  }
  return ps[0];
}

// ---------- spiral of wind and heart of friends ----------

const WIND_PAGE = 2;
const HEART_PAGE = 4;
const WIND_TIME = 4.5;

// A spiral becomes a little whirlwind: it lifts Garabato high and blows monsters away.
function makeWind(game, points) {
  const level = game.level;
  const b = bbox(points);
  level.winds.push({ x: b.minX + b.w / 2, top: b.minY - 220, bottom: b.maxY + 30, half: Math.max(45, b.w / 2), t: WIND_TIME });
  game.sfx('springMade');
  sparkle(game, b.minX + b.w / 2, b.minY, '#9ad8ff', 14);
  remember(game, points, b);
}

function updateWinds(game, dt) {
  const level = game.level;
  const pl = level.player;
  for (const w of level.winds) {
    w.t -= dt;
    const inside = (x, y) => Math.abs(x - w.x) < w.half && y > w.top && y < w.bottom + 60;
    if (inside(pl.x + pl.w / 2, pl.y + pl.h)) {
      pl.vy = Math.max(pl.vy - 3200 * dt, -430);
      pl.onGround = false;
      pl.pound = false;
    }
    for (const e of level.enemies) {
      if (e.state !== 'alive' || e.boss || !inside(e.x + e.w / 2, e.y + e.h / 2)) continue;
      if (e.hp > 1) { hitEnemy(game, e, 'bubble'); continue; }
      if (e.kind === 'nubarron') { calmCloud(game, e); e.state = 'gone'; continue; }
      e.state = 'bubble';
      e.t = 0;
      game.sfx('capture');
    }
  }
  level.winds = level.winds.filter((w) => w.t > 0);
  if (game.friendsRun) {
    game.friendsRun.t += dt;
    if (game.friendsRun.t > 3) game.friendsRun = null;
  }
}

// A heart calls every friend met so far: they run across the page together,
// the monsters float away in bubbles, and you get one more try. Once per page.
function callFriends(game, points) {
  const level = game.level;
  const b = bbox(points);
  level.heartUsed = true;
  if (game.arcade) game.arcade.heartUsed = true;
  const kids = LEVELS.slice(0, game.arcade ? LEVELS.length : game.levelIndex + 1).flatMap((def) => (def.friends || []).map((f) => f.who))
    .filter((k) => k !== heroOf(game));
  game.friendsRun = { t: 0, kids, y: level.player.y + level.player.h };
  game.lives = Math.min(5, game.lives + 1);
  for (const e of level.enemies) {
    if (e.state !== 'alive' || e.boss) continue;
    if (Math.abs(e.x - level.player.x) > 900) continue;
    if (e.hp > 1) { e.hurt = 0; hitEnemy(game, e, 'bubble'); continue; }
    if (e.kind === 'nubarron') { calmCloud(game, e); e.state = 'gone'; continue; }
    e.state = 'bubble';
    e.t = 0;
  }
  for (let i = 0; i < 6; i++) sparkle(game, b.minX + Math.random() * b.w, b.minY + Math.random() * b.h, '#ff7a9a', 4);
  game.sfx('capture');
  buzz(game, 60);
  react(level.player, 'cheer', 1.5);
  remember(game, points, b);
}

function drawKidRun(ctx, kid, x, y, t) {
  drawKid(ctx, kid, x, y, 92, t, { run: true });
}

// ---------- arcade ----------

const BEST_KEY = 'garabatos-record';

// The best arcade score saved on this device.
export function arcadeBest() {
  try { return Math.max(0, Number(localStorage.getItem(BEST_KEY)) || 0); } catch { return 0; }
}

function heroOf(game) {
  return game.arcade ? game.arcade.who : 'lucas';
}

// Starts an endless run with the chosen child: every move and drawing, three lives.
export function startArcade(game, who = 'lucas') {
  setHero(who);
  game.arcade = { who, page: 0, score: 0, base: 0, best: arcadeBest(), seed: Math.floor(Math.random() * 1e9) };
  game.allMoves = true;
  game.lives = START_LIVES;
  game.stars = 0;
  game.album = [];
  startArcadePageNow(game);
}

function startArcadePageNow(game) {
  const a = game.arcade;
  const def = arcadePage(a.page, a.seed);
  startLevel(game, a.page % 5, def);
  game.arcade = a;
  game.allMoves = true;
  a.base = a.score;
}

function nextArcadePage(game) {
  game.arcade.score += 300 + game.arcade.page * 50;
  game.arcade.page += 1;
  startArcadePageNow(game);
}

// The score shown: points earned plus how far you got on this page.
function arcadeScore(game) {
  const level = game.level;
  return game.arcade.score + Math.floor((level.maxX || 0) / 10);
}

// Losing a life in the arcade: a quick flash, then back on your feet at the last calm spot.
function arcadeHit(game) {
  const level = game.level;
  const pl = level.player;
  splat(game, pl.x + pl.w / 2, pl.y + pl.h / 2);
  game.sfx('die');
  game.drawing = null;
  game.lives -= 1;
  game.hitStop = 0.25;
  if (game.lives <= 0) {
    const a = game.arcade;
    a.final = arcadeScore(game);
    a.record = a.final > a.best;
    if (a.record) {
      a.best = a.final;
      try { localStorage.setItem(BEST_KEY, String(a.final)); } catch { /* not kept */ }
    }
    setState(game, 'arcadeOver');
    return;
  }
  getUp(game);
}

// A tap after the first second skips the friends' help scene.
export function skipHelp(game) {
  if (game.state === 'help' && game.stateTime > 1) getUp(game);
}

// ---------- what your drawing will become ----------

// Which later drawings are known right now.
function knownShapes(game) {
  const level = game.level;
  return {
    spiral: Boolean(game.allMoves || game.levelIndex >= WIND_PAGE),
    heart: Boolean((game.allMoves || game.levelIndex >= HEART_PAGE) && !level.heartUsed && !(game.arcade && game.arcade.heartUsed)),
  };
}

// While the finger is still drawing, guess what the line will turn into, so the child
// can see it (and fix it) before letting go. Rechecked every few points, not every frame.
function previewKind(game) {
  const d = game.drawing;
  if (!d || d.face || d.points.length < 4) return null;
  if (d.previewAt !== d.points.length && (d.previewAt === undefined || d.points.length - d.previewAt >= 3)) {
    d.previewAt = d.points.length;
    d.preview = guessStroke(resample(d.points, 6), game.easy, knownShapes(game));
  }
  return d.preview || null;
}

// ---------- a guide for the gap that keeps winning ----------

// Each fall into a gap is counted where it happens. After three falls at the same gap
// (two for little ones) a dotted rainbow appears from edge to edge: just draw over it.
function noteFall(game, scene) {
  const level = game.level;
  if (!scene || game.arcade) return;
  const edge = scene.x + 11 + scene.dir * 46;
  const key = Math.round(edge / 150);
  level.fallSpots = level.fallSpots || {};
  level.fallSpots[key] = (level.fallSpots[key] || 0) + 1;
  if (level.fallSpots[key] < (game.easy ? 2 : 3) || level.guide) return;
  const feet = scene.y + 46;
  // The first ground on the far side, within reach of a drawn bridge.
  let land = null;
  for (let d = 70; d <= 560; d += 10) {
    const x = edge + scene.dir * d;
    let best = null;
    for (const s of level.segments) {
      if (s.wall) continue;
      const y = segmentYAt(s, x);
      if (y !== null && y > feet - 230 && y < feet + 140 && (best === null || y < best)) best = y;
    }
    if (best !== null) { land = { x: x + scene.dir * 30, y: best }; break; }
  }
  if (!land) return;
  const a = { x: edge, y: feet - 2 };
  const top = Math.min(a.y, land.y) - 50 - Math.abs(land.x - a.x) * 0.12;
  const points = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    points.push({
      x: a.x + (land.x - a.x) * t,
      y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * top + t * t * land.y,
    });
  }
  level.guide = { points, born: game.time };
}

// A film scene whose painting has not arrived yet holds its clock (the words fade in, the
// scene does not run) until the painting is here, so a slow phone never plays a dark film:
// the picture then fades in and gets its whole time. After 20 s it gives up and moves on.
const PAINTING_PATIENCE = 20;
function sceneMissing(game) {
  const s = game.scenes[game.sceneIndex];
  return Boolean(s && !s.img && s.name && !img(s.name));
}
function holdForPainting(game, dt) {
  if (!sceneMissing(game)) { game.filmWait = 0; return; }
  game.filmWait = (game.filmWait || 0) + dt;
  if (game.filmWait < PAINTING_PATIENCE) game.stateTime = Math.min(game.stateTime, 0.9);
  want(game.scenes[game.sceneIndex].name);
}
function waitingForPainting(game) {
  return sceneMissing(game) && (game.filmWait || 0) < PAINTING_PATIENCE;
}
// For the film's "loading" sign.
export function filmLoading(game) {
  return game.state === 'film' && game.scenes ? sceneMissing(game) && (game.filmWait || 0) > 0.4 : false;
}
