import {
  WORLD_H, createGame, startGame, update, render,
  beginStroke, extendStroke, endStroke, undoStroke, togglePause, restartPage,
  nextStoryPanel, nextScene, finishFace, clearFace, skipCredits, keepsakeImage, knowsMove,
  savedProgress, continueGame, startArcade,
} from './game.js';
import { loadAssets } from './assets.js';
import * as audio from './audio.js';
import { t, getLang, setLang } from './i18n.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
loadAssets();
game.sfx = audio.play;
// Expose the game state only when asked (?debug), for automated checks.
if (new URLSearchParams(window.location.search).has('debug')) window.__garabatos = game;

let scale = 1;
let viewW = 960;
const coarse = window.matchMedia('(pointer: coarse)');
game.touch = coarse.matches;
coarse.addEventListener?.('change', () => { game.touch = coarse.matches; });

function portrait() {
  return game.touch && window.innerHeight > window.innerWidth;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = canvas.height / WORLD_H;
  viewW = canvas.width / scale;
  // Phones in landscape are short: bring the camera closer so everything is finger-sized.
  game.zoom = Math.max(1, Math.min(1.4, 520 / window.innerHeight));
  // Turned upright in the middle of a page: wait for the phone to come back.
  if (portrait() && game.state === 'playing') togglePause(game);
  releaseStick();
}
window.addEventListener('resize', resize);

function toWorld(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
  const z = game.viewZoom || 1;
  return { x: sx / scale / z + game.camX, y: sy / scale / z + (game.viewY || 0) };
}

// On phones, try to play full screen and sideways (Android allows it; iPhone ignores it).
function goFullscreen() {
  if (!game.touch || document.fullscreenElement) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;
  Promise.resolve(req.call(el, { navigationUI: 'hide' }))
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {});
}

function startOrContinue() {
  audio.initAudio();
  if (game.state === 'story') { nextStoryPanel(game); return true; }
  if (game.state === 'film') { nextScene(game); return true; }
  if (game.state === 'credits' || game.state === 'sky') { skipCredits(game); return true; }
  if (game.state === 'ending' || game.state === 'keepsake' || game.state === 'blank') return true;
  if (game.state === 'arcadeOver') {
    if (game.stateTime > 1) startArcade(game, game.arcade.who);
    return true;
  }
  if (game.state === 'title' || game.state === 'gameover' || game.state === 'win') {
    goFullscreen();
    startGame(game);
    audio.play('start');
    return true;
  }
  return false;
}

// ---------- keyboard ----------

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'down', KeyS: 'down',
};
const DASH_KEYS = ['KeyX', 'KeyK', 'ShiftLeft', 'ShiftRight'];

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const action = KEYS[e.code];
  if (action) {
    e.preventDefault();
    if (action === 'jump' && !game.input.jump && !e.repeat) game.input.jumpPressed = true;
    if (action === 'down' && !game.input.down && !e.repeat) game.input.downPressed = true;
    game.input[action] = true;
  }
  if (e.repeat) return;
  if (DASH_KEYS.includes(e.code)) game.input.dashPressed = true;
  if (e.code === 'Enter') startOrContinue();
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause(game);
  if (e.code === 'KeyZ' || e.code === 'Backspace') undoStroke(game);
  if (e.code === 'KeyR') restartPage(game);
  if (e.code === 'KeyM') toggleSound();
  if (e.code === 'KeyL') toggleLang();
});

window.addEventListener('keyup', (e) => {
  const action = KEYS[e.code];
  if (action) game.input[action] = false;
});

window.addEventListener('blur', () => {
  releaseStick();
  game.input.left = game.input.right = game.input.jump = game.input.down = false;
  if (game.state === 'playing') togglePause(game);
});

// ---------- drawing with mouse, pen or finger ----------

// ---------- thumb stick: on phones, the left part of the screen walks ----------
// Put your left thumb down anywhere on the left, slide it to walk, flick it up to jump.
// Everything else on the screen is for drawing, so walking and drawing never get in each other's way.

const stickEl = document.getElementById('stick');
const knobEl = stickEl.querySelector('.knob');
const STICK_ZONE = 0.3;   // share of the screen width, from the left
const STICK_DEAD = 12;    // px before Garabato starts walking
const STICK_REACH = 46;   // px the knob can travel
const STICK_JUMP = 38;    // px up for a jump
let stick = null;

function stickZone(e) {
  return e.pointerType !== 'mouse' && game.touch && game.state === 'playing' && e.clientX < window.innerWidth * STICK_ZONE;
}

function placeStick() {
  if (!stick) {
    stickEl.classList.remove('active');
    stickEl.style.removeProperty('left');
    stickEl.style.removeProperty('top');
    knobEl.style.transform = '';
    return;
  }
  stickEl.classList.add('active');
  stickEl.style.left = `${stick.x0}px`;
  stickEl.style.top = `${stick.y0}px`;
  knobEl.style.transform = `translate(${stick.kx}px, ${stick.ky}px)`;
}

function moveStick(x, y) {
  let dx = x - stick.x0;
  // The base follows the thumb if it slides far, so turning round is always quick.
  if (Math.abs(dx) > STICK_REACH) {
    stick.x0 = x - Math.sign(dx) * STICK_REACH;
    dx = x - stick.x0;
  }
  const dy = y - stick.y0;
  game.input.left = dx < -STICK_DEAD;
  game.input.right = dx > STICK_DEAD;
  if (dy < -STICK_JUMP && !stick.jumped) {
    stick.jumped = true;
    if (!game.input.jump) game.input.jumpPressed = true;
    game.input.jump = true;
  } else if (dy > -STICK_JUMP * 0.5 && stick.jumped) {
    stick.jumped = false;
    game.input.jump = false;
  }
  // Thumb down: star stomp in the air, gather light for a super jump on the ground.
  const down = dy > STICK_JUMP * 0.8;
  if (down && !game.input.down) game.input.downPressed = true;
  game.input.down = down;
  stick.kx = Math.max(-STICK_REACH, Math.min(STICK_REACH, dx));
  stick.ky = Math.max(-STICK_REACH, Math.min(STICK_REACH, dy));
  placeStick();
}

function releaseStick() {
  if (!stick) return;
  game.input.left = game.input.right = game.input.down = false;
  if (stick.jumped) game.input.jump = false;
  stick = null;
  placeStick();
}

resize();

canvas.addEventListener('pointerdown', (e) => {
  if (startOrContinue()) return;
  if (game.state === 'paused') { togglePause(game); return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  if (stickZone(e)) {
    if (stick) return;
    stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, kx: 0, ky: 0, jumped: false };
    placeStick();
    return;
  }
  beginStroke(game, toWorld(e), e.pointerId);
});
let lastMove = null;
canvas.addEventListener('pointermove', (e) => {
  if (stick && stick.id === e.pointerId) { moveStick(e.clientX, e.clientY); return; }
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of events) extendStroke(game, toWorld(ev), e.pointerId);
  // The pencil scratch follows how fast you draw.
  if (game.drawing && game.drawing.pointerId === e.pointerId) {
    const now = performance.now();
    if (lastMove) {
      const dt = Math.max(1, now - lastMove.t);
      const speed = Math.hypot(e.clientX - lastMove.x, e.clientY - lastMove.y) / dt;
      audio.scratch(Math.min(1, speed / 1.5));
    }
    lastMove = { x: e.clientX, y: e.clientY, t: now };
  }
});
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => {
    if (stick && stick.id === e.pointerId) { releaseStick(); return; }
    endStroke(game, e.pointerId);
    lastMove = null;
    audio.scratch(0);
  });
}

// ---------- sound button ----------

const soundBtn = document.getElementById('btn-sound');
function showSound() {
  soundBtn.textContent = audio.isMuted() ? '🔇' : '🔊';
  soundBtn.setAttribute('aria-label', audio.isMuted() ? t('html').unmute : t('html').mute);
}
function toggleSound() {
  audio.initAudio();
  audio.setMuted(!audio.isMuted());
  showSound();
}
soundBtn.addEventListener('click', toggleSound);
showSound();
window.addEventListener('keydown', () => audio.initAudio(), { once: true });
window.addEventListener('pointerdown', () => audio.initAudio(), { once: true });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- touch buttons ----------

function holdButton(id, action) {
  const el = document.getElementById(id);
  const press = (e) => {
    e.preventDefault();
    if (startOrContinue()) return;
    if (action === 'jump' && !game.input.jump) game.input.jumpPressed = true;
    game.input[action] = true;
    el.classList.add('pressed');
  };
  const release = (e) => {
    e.preventDefault();
    game.input[action] = false;
    el.classList.remove('pressed');
  };
  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}
holdButton('btn-jump', 'jump');
document.getElementById('btn-dash').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  game.input.dashPressed = true;
});
document.getElementById('btn-undo').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  undoStroke(game);
});

// ---------- finale: new face and keepsake page ----------

const finaleUi = document.getElementById('finale-ui');
const keepsake = document.getElementById('keepsake');
const keepsakeImg = document.getElementById('keepsake-img');
const keepsakeName = document.getElementById('keepsake-name');
const keepsakeSave = document.getElementById('keepsake-save');
let shownState = null;

function refreshKeepsake() {
  const name = keepsakeName.value.trim().slice(0, 40);
  const url = keepsakeImage(game, name);
  keepsakeImg.src = url;
  keepsakeSave.href = url;
}

// Shows the HTML parts that belong to the current state.
let shownDash = null;
function syncUi() {
  // The dash button appears once the dash has been learned.
  const dash = game.state === 'playing' && knowsMove(game, 'dash') ? 'on' : 'off';
  if (dash !== shownDash) { shownDash = dash; document.body.dataset.dash = dash; }
  if (game.state === shownState) return;
  shownState = game.state;
  if (game.state === 'title') showContinue();
  document.body.dataset.state = game.state;
  finaleUi.hidden = game.state !== 'redraw' && game.state !== 'gift';
  keepsake.hidden = game.state !== 'keepsake';
  if (game.state === 'keepsake') refreshKeepsake();
}

document.getElementById('face-clear').addEventListener('click', () => clearFace(game));
document.getElementById('face-done').addEventListener('click', () => finishFace(game));
let nameTimer = null;
keepsakeName.addEventListener('input', () => {
  clearTimeout(nameTimer);
  nameTimer = setTimeout(refreshKeepsake, 250);
});
// Inside claude.ai pages cannot download by themselves: ask the viewer to save it there.
keepsakeSave.addEventListener('click', async (e) => {
  const host = window.claude;
  if (!host || typeof host.use !== 'function') return; // normal browser: the link downloads
  e.preventDefault();
  const downloads = await host.use('downloads');
  if (!downloads) return;
  const b64 = keepsakeImg.src.split(',')[1] || '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  try {
    await downloads.save({ filename: 'garabatos-el-borron-redibujado.png', data: bytes });
  } catch {
    // Declined or not available here: the image can still be kept with a long press.
  }
});

document.getElementById('keepsake-print').addEventListener('click', () => {
  try { window.print(); } catch { /* printing may be blocked where the page is embedded */ }
});
document.getElementById('keepsake-again').addEventListener('click', () => {
  startGame(game);
  audio.play('start');
});

// ---------- language ----------

const langBtn = document.getElementById('btn-lang');
const easyBtn = document.getElementById('btn-easy');
const EASY_KEY = 'garabatos-peques';
try { game.easy = localStorage.getItem(EASY_KEY) === '1'; } catch { /* storage may be blocked */ }
function showEasy() {
  easyBtn.setAttribute('aria-pressed', String(game.easy));
}
easyBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  game.easy = !game.easy;
  try { localStorage.setItem(EASY_KEY, game.easy ? '1' : '0'); } catch { /* not kept */ }
  showEasy();
});
// ---------- arcade: choose who runs ----------

const ARCADE_KIDS = ['lucas', 'hermano', 'amiga1', 'amigo2', 'amiga3', 'amiga4', 'amiga5'];
const pick = document.getElementById('arcade-pick');
const kidsBox = document.getElementById('arcade-kids');
for (const who of ARCADE_KIDS) {
  const b = document.createElement('button');
  b.type = 'button';
  const im = document.createElement('img');
  im.src = `assets/sprites/${who}-gestos-1.png`;
  im.alt = '';
  b.append(im);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    pick.hidden = true;
    audio.initAudio();
    goFullscreen();
    startArcade(game, who);
    audio.play('start');
  });
  kidsBox.append(b);
}
document.getElementById('btn-arcade').addEventListener('click', (e) => {
  e.stopPropagation();
  pick.hidden = false;
  kidsBox.querySelector('button')?.focus();
});
document.getElementById('arcade-back').addEventListener('click', (e) => {
  e.stopPropagation();
  pick.hidden = true;
});
pick.addEventListener('pointerdown', (e) => e.stopPropagation());
document.getElementById('btn-home').addEventListener('click', (e) => {
  e.stopPropagation();
  game.arcade = null;
  game.state = 'title';
  game.stateTime = 0;
});

// "Carry on the story": shown on the cover when a chapter was reached before.
const continueBtn = document.getElementById('btn-continue');
function showContinue() {
  const saved = savedProgress();
  continueBtn.hidden = !saved;
  if (saved) continueBtn.textContent = t('html').continue.replace('{n}', String(saved.level + 1));
}
continueBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.initAudio();
  goFullscreen();
  continueGame(game);
  audio.play('start');
});

function applyLang() {
  const h = t('html');
  document.documentElement.lang = getLang();
  document.title = t('gameTitle');
  langBtn.textContent = getLang() === 'es' ? 'EN' : 'ES';
  langBtn.setAttribute('aria-label', h.lang);
  easyBtn.textContent = h.easy;
  easyBtn.title = h.easyHint;
  showEasy();
  showContinue();
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  set('btn-arcade', h.arcade);
  set('arcade-pick-title', h.pick);
  set('arcade-back', h.back);
  set('btn-home', h.home);
  set('keepsake-h1', h.keepH1);
  set('keepsake-label', h.keepLabel);
  set('keepsake-save', h.keepSave);
  set('keepsake-print', h.keepPrint);
  set('keepsake-again', h.keepAgain);
  set('keepsake-tip', h.keepTip);
  set('face-clear', h.faceClear);
  set('face-done', h.faceDone);
  set('rotate-hint', h.rotate);
  keepsakeName.placeholder = h.keepPlaceholder;
  showSound();
  if (game.state === 'keepsake') refreshKeepsake();
}
function toggleLang() {
  setLang(getLang() === 'es' ? 'en' : 'es');
  applyLang();
}
langBtn.addEventListener('click', toggleLang);
applyLang();

// ---------- loop ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(game, dt);
  const music = {
    title: 'lucas', story: 'title', film: 'title', win: 'clouds', gameover: 'lair', blank: 'title', redraw: 'title',
    ending: 'lucasFull', sky: 'lucasFull', credits: 'lucasFull', gift: 'lucas', keepsake: 'lucas',
  }[game.state] || game.level?.def.theme;
  syncUi();
  audio.setMusic(music);
  audio.setCasting(Boolean(game.drawing));
  if (!game.drawing && lastMove) { lastMove = null; audio.scratch(0); }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  render(ctx, game, viewW);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
