import {
  WORLD_H, createGame, startGame, update, render,
  beginStroke, extendStroke, endStroke, undoStroke, togglePause, restartPage,
  nextStoryPanel, nextScene, finishFace, clearFace, skipCredits, keepsakeImage, knowsMove,
  savedProgress, continueGame, startArcade, skipHelp, watchFilm, stopWatching,
} from './game/game.js';
import { loadAssets, assetUrl } from './engine/assets.js';
import * as audio from './engine/audio.js';
import { stopNarration } from './story/narrator.js';
import { t, getLang, setLang, setSwappedHands } from './engine/i18n.js';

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

// Upright screens (a phone held vertically) show the page as a wide band near the top,
// with the controls underneath it, so thumbs never cover the game.
const UPRIGHT_VIEW = 560;   // world units across when upright
let offY = 0;               // canvas pixels above the band
let bandBottom = Infinity;  // CSS pixels where the band ends

function upright() {
  return window.innerHeight > window.innerWidth * 1.05;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  if (upright()) {
    scale = canvas.width / UPRIGHT_VIEW;
    viewW = UPRIGHT_VIEW;
    const band = WORLD_H * scale;
    offY = Math.round(Math.max(0, (canvas.height - band) * 0.4));
    bandBottom = (offY + band) / dpr;
    game.zoom = 1;
  } else {
    scale = canvas.height / WORLD_H;
    viewW = canvas.width / scale;
    offY = 0;
    bandBottom = Infinity;
    // Phones in landscape are short: bring the camera closer so everything is finger-sized.
    game.zoom = Math.max(1, Math.min(1.4, 520 / window.innerHeight));
  }
  document.body.dataset.upright = upright() ? 'yes' : 'no';
  // Where the page band starts (upright), so Chispa can sit on its top corner while playing.
  document.documentElement.style.setProperty('--band-top', `${Math.round(offY / dpr)}px`);
  if (typeof cancelInput === 'function') cancelInput();
}
window.addEventListener('resize', resize);

function toWorld(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const sy = ((e.clientY - rect.top) / rect.height) * canvas.height - offY;
  const z = game.viewZoom || 1;
  return { x: sx / scale / z + game.camX, y: sy / scale / z + (game.viewY || 0) };
}

// On phones, try to play full screen (Android and iPad allow it). An iPhone only plays full screen
// when the game is opened from its home screen icon, so there the menu explains how to add it.
const installed = () => window.matchMedia?.('(display-mode: fullscreen)').matches
  || window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
const isFull = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement) || installed();
const canFull = () => Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function goFullscreen() {
  if (!game.touch || isFull()) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;
  // Both ways round are fine, so the screen is not locked.
  Promise.resolve(req.call(el, { navigationUI: 'hide' })).catch(() => {});
}

// The steps to add the game to the home screen, for phones that cannot go full screen from the page.
const fullHelp = document.getElementById('full-help');
function showFullHelp() {
  const h = t('html');
  document.getElementById('full-help-title').textContent = h.fullTitle;
  document.getElementById('full-help-ok').textContent = h.fullOk;
  const list = document.getElementById('full-help-steps');
  list.replaceChildren(...(isIos() ? h.fullIos : h.fullAndroid).map((s) => {
    const li = document.createElement('li');
    li.textContent = s;
    return li;
  }));
  fullHelp.hidden = false;
}
document.getElementById('full-help-ok').addEventListener('click', (e) => {
  e.stopPropagation();
  fullHelp.hidden = true;
});
fullHelp.addEventListener('pointerdown', (e) => e.stopPropagation());

// The menu button: full screen where the page can do it, the steps where it cannot.
const fullBtn = document.getElementById('btn-full');
function showFullButton() {
  fullBtn.hidden = !game.touch || isFull();
}
fullBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (canFull()) goFullscreen();
  else showFullHelp();
});
fullBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
document.addEventListener('fullscreenchange', showFullButton);
document.addEventListener('webkitfullscreenchange', showFullButton);

function startOrContinue() {
  audio.initAudio();
  if (game.state === 'story') { nextStoryPanel(game); return true; }
  if (game.state === 'film') { nextScene(game); return true; }
  if (game.state === 'help') { skipHelp(game); return true; }
  if (game.state === 'credits' || game.state === 'sky') { skipCredits(game); return true; }
  if (game.state === 'ending' || game.state === 'keepsake' || game.state === 'blank') return true;
  if (game.state === 'arcadeOver') {
    if (game.stateTime > 1) startArcade(game, game.arcade.who);
    return true;
  }
  if (game.state === 'gameover' || game.state === 'win') {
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

// Keys held right now: an action stays on while any of its keys is down (← and A both walk left),
// so letting go of one key never stops a move another key is still holding.
const keysDown = new Set();
const heldButtons = [];   // the on-screen hold buttons (filled in under "touch buttons")
function keyHeld(action) {
  for (const code of keysDown) if (KEYS[code] === action) return true;
  return false;
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const action = KEYS[e.code];
  if (action) {
    e.preventDefault();
    keysDown.add(e.code);
    if (action === 'jump' && !game.input.jump && !e.repeat) game.input.jumpPressed = true;
    if (action === 'down' && !game.input.down && !e.repeat) game.input.downPressed = true;
    game.input[action] = true;
  }
  if (e.repeat) return;
  if (DASH_KEYS.includes(e.code)) game.input.dashPressed = true;
  if (e.code === 'Enter') {
    if (game.state === 'title') { if (savedProgress()) continueBtn.click(); else startFromCover(); } else startOrContinue();
  }
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause(game);
  if (e.code === 'KeyZ' || e.code === 'Backspace') undoStroke(game);
  if (e.code === 'KeyR') restartPage(game);
  if (e.code === 'KeyM') toggleSound();
  if (e.code === 'KeyL') toggleLang();
});

window.addEventListener('keyup', (e) => {
  const action = KEYS[e.code];
  if (!action) return;
  keysDown.delete(e.code);
  // On a Mac, keys let go while ⌘ is held never send their keyup: with ⌘ up, nothing else is held.
  if (e.key === 'Meta') keysDown.clear();
  game.input[action] = keyHeld(action);
});
window.addEventListener('keyup', (e) => {
  if (e.key !== 'Meta') return;
  keysDown.clear();
  Object.assign(game.input, { left: false, right: false, jump: false, down: false });
});

// Leaving the window, hiding the tab or turning the phone: let go of everything,
// so nothing stays pressed and no half-drawn line is left hanging.
function cancelInput() {
  releaseStick();
  keysDown.clear();
  for (const b of heldButtons) b.let();
  Object.assign(game.input, { left: false, right: false, jump: false, down: false, jumpPressed: false, downPressed: false, dashPressed: false });
  if (game.drawing && !game.drawing.face) game.drawing = null;
}
window.addEventListener('blur', () => {
  cancelInput();
  if (game.state === 'playing') togglePause(game);
});
// ---------- always the newest game ----------
// index.html can't carry a fingerprint, so a phone (or a tab left open for days) may keep an old
// page. Ask the server which build is current; if it's newer, reload, but only on the cover,
// never in the middle of a page or the film.
const BUILD = document.querySelector('meta[name="build"]')?.content || '';
const buildTag = document.getElementById('build-tag');
if (buildTag && BUILD) buildTag.textContent = `v ${BUILD.slice(0, 6)}`;
let newerBuild = '';
async function checkBuild() {
  if (!BUILD || location.protocol === 'file:') return;
  try {
    const res = await fetch(`build.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { build } = await res.json();
    if (typeof build === 'string' && /^[0-9a-f]{6,}$/.test(build) && build !== BUILD) newerBuild = build;
  } catch { /* offline: keep playing what we have */ }
  reloadIfNewer();
}
// Never reload under a finger: wait until the cover has been left alone for a few seconds.
let lastTouch = 0;
window.addEventListener('pointerdown', () => { lastTouch = performance.now(); }, { capture: true, passive: true });
function reloadIfNewer() {
  if (!newerBuild || game.state !== 'title') return;
  if (performance.now() - lastTouch < 4000) return;
  // Only one try per build, so a server still sending the old page can't loop us.
  try {
    if (sessionStorage.getItem('garabatos-recarga') === newerBuild) return;
    sessionStorage.setItem('garabatos-recarga', newerBuild);
  } catch { return; }
  const url = new URL(location.href);
  url.searchParams.set('b', newerBuild);
  location.replace(url.toString());
}
checkBuild();
setInterval(reloadIfNewer, 2000);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkBuild();
  audio.setHidden(document.hidden);
  if (!document.hidden) return;
  cancelInput();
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
// Every finger that came down on the walking side and is still on the glass, with where it landed
// and where it is now. The stick follows one of them; when that one lifts (or a fall or a film let
// go of the stick) and another is still down, the next time it moves it picks the stick back up,
// so a thumb that never left the screen is never ignored.
const stickFingers = new Map();

function stickZone(e) {
  if (e.pointerType === 'mouse' || !game.touch || game.state !== 'playing') return false;
  // With the controls swapped, the walking side is the right one: measure from that edge.
  const x = swappedHands ? window.innerWidth - e.clientX : e.clientX;
  // Upright: the whole walking half under the page walks.
  if (bandBottom !== Infinity) return e.clientY > bandBottom && x < window.innerWidth * 0.6;
  return x < window.innerWidth * STICK_ZONE;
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
  // Only a clear push down counts (a resting thumb drifts a little).
  const down = dy > STICK_JUMP * 1.45;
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

// A finger still on the walking side takes the stick back, from where it first landed, as if it
// had never been let go. Only on a real move of that finger: a lift the phone forgot to report
// must never walk on its own.
function adoptStick(id) {
  const f = stickFingers.get(id);
  if (!f || game.state !== 'playing') return;
  // Already pushed up: keep holding the jump, without jumping again by surprise.
  const up = f.y - f.y0 < -STICK_JUMP;
  stick = { id, x0: f.x0, y0: f.y0, kx: 0, ky: 0, jumped: up };
  if (up) game.input.jump = true;
  moveStick(f.x, f.y);
  f.x0 = stick.x0;
}

function forgetFinger(id) {
  stickFingers.delete(id);
  if (stick && stick.id === id) releaseStick();
}

resize();

canvas.addEventListener('pointerdown', (e) => {
  if (startOrContinue()) return;
  if (game.state === 'paused') { togglePause(game); return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer may already be gone */ }
  if (stickZone(e)) {
    // A new thumb on the stick always takes over: if the old one's "lift" got lost
    // (an edge swipe, a notification, a sixth finger), the stick would otherwise stay stuck.
    if (stick) releaseStick();
    stickFingers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
    stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, kx: 0, ky: 0, jumped: false };
    placeStick();
    return;
  }
  // Under the page there is nothing to draw on.
  if (e.clientY > bandBottom) return;
  beginStroke(game, toWorld(e), e.pointerId);
});
let lastMove = null;
canvas.addEventListener('pointermove', (e) => {
  const finger = stickFingers.get(e.pointerId);
  if (finger) {
    finger.x = e.clientX;
    finger.y = e.clientY;
    if (stick && stick.id === e.pointerId) { moveStick(e.clientX, e.clientY); finger.x0 = stick.x0; }
    else if (!stick) adoptStick(e.pointerId);
    return;
  }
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
canvas.addEventListener('lostpointercapture', (e) => forgetFinger(e.pointerId));
// The phone's own count of fingers is the last word: none on the glass, nothing held.
for (const type of ['touchend', 'touchcancel']) {
  window.addEventListener(type, (e) => {
    // A held button with no finger left on it lets go, whatever the pointer events said.
    for (const b of heldButtons) {
      if (![...e.touches].some((t) => b.el.contains(t.target))) b.let();
    }
    // Same for the walking thumb: a stick finger with no touch left near where it last was has gone,
    // even if its own "lift" never arrived (phones drop it when several fingers lift together).
    for (const [id, f] of stickFingers) {
      const near = [...e.touches].some((t) => t.target === canvas && Math.hypot(t.clientX - f.x, t.clientY - f.y) < 90);
      if (!near) forgetFinger(id);
    }
    if (e.touches.length > 0) return;
    stickFingers.clear();
    releaseStick();
    if (game.drawing) endStroke(game, game.drawing.pointerId);
  }, { passive: true });
}
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => {
    if (stickFingers.has(e.pointerId)) { forgetFinger(e.pointerId); return; }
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
  if (audio.isMuted()) stopNarration();
  showSound();
}
soundBtn.addEventListener('click', toggleSound);
showSound();
window.addEventListener('keydown', () => audio.initAudio(), { once: true });
window.addEventListener('pointerdown', () => audio.initAudio(), { once: true });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- touch buttons ----------

// A held button lets go on every way a finger can leave it, including the ones phones forget to
// report: the button hiding under a film or a menu, the finger lifted with others at once, or the
// page losing focus. Otherwise the button stays "down" and the next press does nothing.
function holdButton(id, action) {
  const el = document.getElementById(id);
  const held = {
    el,
    pointer: null,
    let() {
      if (held.pointer === null && !el.classList.contains('pressed')) return;
      held.pointer = null;
      game.input[action] = keyHeld(action);
      el.classList.remove('pressed');
    },
  };
  heldButtons.push(held);
  const press = (e) => {
    e.preventDefault();
    if (startOrContinue()) return;
    // A press always starts fresh, even if the last lift was never reported.
    if (action === 'jump') game.input.jumpPressed = true;
    game.input[action] = true;
    held.pointer = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* the finger may already be gone */ }
    el.classList.add('pressed');
  };
  const release = (e) => {
    if (held.pointer !== null && e.pointerId !== held.pointer) return;
    e.preventDefault();
    held.let();
  };
  el.addEventListener('pointerdown', press);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, release);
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
  else if (!optionsBox.hidden) setOptions(false);
  document.body.dataset.state = game.state;
  document.body.dataset.watching = game.watching ? 'yes' : 'no';
  syncMenu();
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

// ---------- swapped controls: walk with the right thumb, jump with the left ----------
// For left-handed players and anyone who steers better with the right thumb. Remembered.

const handsBtn = document.getElementById('btn-hands');
const HANDS_KEY = 'garabatos-mandos';
let swappedHands = false;
try { swappedHands = localStorage.getItem(HANDS_KEY) === 'swap'; } catch { /* storage may be blocked */ }
function showHands() {
  document.body.dataset.hands = swappedHands ? 'swap' : 'normal';
  handsBtn.setAttribute('aria-pressed', String(swappedHands));
  setSwappedHands(swappedHands);
}
handsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  swappedHands = !swappedHands;
  try { localStorage.setItem(HANDS_KEY, swappedHands ? 'swap' : 'normal'); } catch { /* not kept */ }
  releaseStick();
  showHands();
});
handsBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
showHands();

// ---------- play together: one moves, the other draws ----------

const togetherBtn = document.getElementById('btn-together');
const TOGETHER_KEY = 'garabatos-juntos';
try { game.together = localStorage.getItem(TOGETHER_KEY) === '1'; } catch { /* storage may be blocked */ }
function showTogether() {
  togetherBtn.setAttribute('aria-pressed', String(Boolean(game.together)));
}
togetherBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  game.together = !game.together;
  try { localStorage.setItem(TOGETHER_KEY, game.together ? '1' : '0'); } catch { /* not kept */ }
  showTogether();
});
togetherBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
showTogether();

// ---------- cover menu: options folded away ----------

// Chispa holds the menu: touch her to unfold the page, touch her again to fold it away.
document.getElementById('menu-chispa').src = assetUrl('sprites/chispa-1.png');
const titleMenu = document.getElementById('title-menu');
const chispaBtn = document.getElementById('btn-chispa');
function setMenuOpen(open, quiet = false) {
  titleMenu.classList.toggle('closed', !open);
  chispaBtn.setAttribute('aria-expanded', String(open));
  chispaBtn.setAttribute('aria-label', open ? t('html').menuClose : t('html').menuOpen);
  if (!open && !optionsBox.hidden) setOptions(false);
  if (quiet) return;
  audio.initAudio();
  audio.play(open ? 'chime' : 'pop');
}
chispaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  // In the game she pauses (and the page opens); paused, she lets you carry on.
  if (game.state === 'playing' || game.state === 'paused') { togglePause(game); return; }
  setMenuOpen(titleMenu.classList.contains('closed'));
});
// The page follows the game: open while paused, folded while playing and on arriving at the cover.
let menuState = null;
function syncMenu() {
  if (game.state === menuState) return;
  const was = menuState;
  menuState = game.state;
  if (game.state === 'paused') setMenuOpen(true, true);
  else if (game.state === 'playing' || (game.state === 'title' && was !== null)) setMenuOpen(false, true);
}
// Pause page: keep playing, start the page again (asks twice), back to the cover (asks twice).
function confirmTap(btn, label, action) {
  let timer = 0;
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (btn.classList.contains('confirm')) {
      clearTimeout(timer);
      btn.classList.remove('confirm');
      btn.textContent = t('html')[label];
      action();
      return;
    }
    btn.classList.add('confirm');
    btn.textContent = t('html').sure;
    timer = setTimeout(() => { btn.classList.remove('confirm'); btn.textContent = t('html')[label]; }, 3000);
  });
}
const resumeBtn = document.getElementById('btn-resume');
resumeBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
resumeBtn.addEventListener('click', (e) => { e.stopPropagation(); if (game.state === 'paused') togglePause(game); });
confirmTap(document.getElementById('btn-page-again'), 'pageAgain', () => restartPage(game));
confirmTap(document.getElementById('btn-to-cover'), 'toCover', () => {
  game.arcade = null;
  game.drawing = null;
  game.state = 'title';
  game.stateTime = 0;
});
chispaBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
// The film: every painting of the story, one after another.
const filmBtn = document.getElementById('btn-film');
filmBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.initAudio();
  goFullscreen();
  watchFilm(game);
});
filmBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
const optionsBtn = document.getElementById('btn-options');
const optionsBox = document.getElementById('menu-options');
const menuSound = document.getElementById('menu-sound');
const menuLang = document.getElementById('menu-lang');
optionsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setOptions(optionsBox.hidden);
});
function setOptions(open) {
  optionsBox.hidden = !open;
  optionsBtn.setAttribute('aria-expanded', String(open));
  document.getElementById('title-menu').classList.toggle('options-open', open);
  showMenuOptions();
}
// Call the toggles directly: the corner buttons they used to "click" are hidden on the cover
// and in the game, and some phones ignore a click sent to a hidden button.
menuSound.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); showMenuOptions(); });
menuLang.addEventListener('click', (e) => { e.stopPropagation(); toggleLang(); showMenuOptions(); });
for (const el of [optionsBtn, menuSound, menuLang]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
function showMenuOptions() {
  const h = t('html');
  optionsBtn.textContent = optionsBox.hidden ? h.options : `← ${h.back}`;
  document.getElementById('btn-film').textContent = h.watchFilm;
  document.getElementById('chispa-tag').textContent = h.menu;
  for (const [id, key] of [['btn-resume', 'resume'], ['btn-page-again', 'pageAgain'], ['btn-to-cover', 'toCover']]) {
    const el = document.getElementById(id);
    if (!el.classList.contains('confirm')) el.textContent = h[key];
  }
  document.getElementById('menu-hint').textContent = h.optionsHint;
  menuSound.textContent = h.soundLabel;
  menuSound.setAttribute('aria-pressed', String(!audio.isMuted()));
  menuLang.textContent = getLang() === 'es' ? 'English' : 'Español';
}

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
  im.dataset.who = who;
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
  // Pictures are set when the picker opens, once the image fingerprints have loaded.
  for (const im of kidsBox.querySelectorAll('img')) {
    const src = assetUrl(`sprites/${im.dataset.who}-gestos-1.png`);
    if (im.getAttribute('src') !== src) im.src = src;
  }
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
  if (game.watching) { stopWatching(game); return; }
  game.arcade = null;
  game.state = 'title';
  game.stateTime = 0;
});

// ↻ on touch screens: the first tap asks, a second tap within a few seconds starts the page again.
const restartBtn = document.getElementById('btn-restart');
let restartTimer = 0;
restartBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
restartBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (restartBtn.classList.contains('confirm')) {
    clearTimeout(restartTimer);
    restartBtn.classList.remove('confirm');
    restartBtn.textContent = '↻';
    restartPage(game);
    return;
  }
  restartBtn.classList.add('confirm');
  restartBtn.textContent = `↻ ${t('html').again}`;
  restartTimer = setTimeout(() => { restartBtn.classList.remove('confirm'); restartBtn.textContent = '↻'; }, 3000);
});

// "Carry on the story": shown on the cover when a chapter was reached before.
// Then the start button steps back and says "start again".
const continueBtn = document.getElementById('btn-continue');
const startBtn = document.getElementById('btn-start');
const fromStartBtn = document.getElementById('btn-from-start');
function showContinue() {
  const saved = savedProgress();
  continueBtn.hidden = !saved;
  if (saved) continueBtn.textContent = t('html').continue.replace('{n}', String(saved.level + 1));
  startBtn.textContent = t('html').startStory;
  fromStartBtn.hidden = !saved;
  fromStartBtn.textContent = t('html').startAgain;
}
// The cover starts only from its buttons (or Enter), so a stray tap never begins the story.
function startFromCover() {
  if (game.state !== 'title') return;
  audio.initAudio();
  goFullscreen();
  // An iPhone in Safari cannot go full screen from the page: the first time, say how to.
  let seen = false;
  try { seen = localStorage.getItem('garabatos-pantalla') === '1'; } catch { /* storage may be blocked */ }
  if (game.touch && !isFull() && !canFull() && !seen) {
    try { localStorage.setItem('garabatos-pantalla', '1'); } catch { /* not kept */ }
    showFullHelp();
  }
  startGame(game);
  audio.play('start');
}
startBtn.addEventListener('click', (e) => { e.stopPropagation(); startFromCover(); });
fromStartBtn.addEventListener('click', (e) => { e.stopPropagation(); startFromCover(); });
fromStartBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
startBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
continueBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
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
  set('btn-together', h.together);
  togetherBtn.title = h.togetherHint;
  set('btn-hands', h.hands);
  set('btn-full', h.full);
  showFullButton();
  handsBtn.title = h.handsHint;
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
  showMenuOptions();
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
let lastError = '';
function frame(now) {
  // Ask for the next frame first: one mistake must never freeze the game.
  requestAnimationFrame(frame);
  try {
    step(now);
  } catch (err) {
    const msg = String(err && err.stack || err);
    if (msg !== lastError) { lastError = msg; console.error(err); }
    game.drawing = null;
  }
}

function step(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(game, dt);
  // A fall, a film or a pause lets go of the stick; a thumb still down takes it back as soon as
  // it moves again (adoptStick), so there is no need to lift it and put it down.
  if (game.state !== 'playing') {
    if (stick) releaseStick();
    for (const b of heldButtons) b.let();
  }
  const music = {
    title: 'lucas', story: 'title', film: 'title', win: 'clouds', gameover: 'lair', blank: 'title', redraw: 'title',
    ending: 'lucasFull', sky: 'lucasFull', credits: 'lucasFull', gift: 'lucas', keepsake: 'lucas',
  }[game.state] || game.level?.def.theme;
  syncUi();
  audio.setMusic(music);
  audio.setCasting(Boolean(game.drawing));
  if (!game.drawing && lastMove) { lastMove = null; audio.scratch(0); }
  ctx.setTransform(scale, 0, 0, scale, 0, offY);
  render(ctx, game, viewW);
  if (offY > 0 || bandBottom !== Infinity) frameUpright();

}
requestAnimationFrame(frame);

// Fills above and below the band with a soft, blurred glow of the page itself
// (a tiny copy, stretched: cheap, and it follows the colours of every scene),
// then darkens the area under the page where the thumbs go.
const glowCopy = document.createElement('canvas');
glowCopy.width = 8;
glowCopy.height = 8;
const glowCtx = glowCopy.getContext('2d');
function frameUpright() {
  const w = canvas.width, h = canvas.height;
  const band = Math.round(WORLD_H * scale);
  const by = offY + band;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  glowCtx.drawImage(canvas, 0, offY, w, band, 0, 0, 8, 8);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  if (offY > 0) {
    ctx.drawImage(glowCopy, 0.5, 0.5, 7, 2, -w * 0.08, -offY * 0.2, w * 1.16, offY * 1.25);
    ctx.fillStyle = 'rgba(24, 16, 40, 0.25)';
    ctx.fillRect(0, 0, w, offY);
  }
  if (by < h) {
    ctx.drawImage(glowCopy, 0.5, 5.5, 7, 2, -w * 0.08, by - (h - by) * 0.05, w * 1.16, (h - by) * 1.25);
    const g = ctx.createLinearGradient(0, by, 0, h);
    g.addColorStop(0, 'rgba(24, 16, 40, 0.45)');
    g.addColorStop(1, 'rgba(24, 16, 40, 0.8)');
    ctx.fillStyle = g;
    ctx.fillRect(0, by, w, h - by);
  }
  // Soft shadows at the band's edges, like a page lying on the table.
  const edge = Math.round(18 * (w / 400));
  if (offY > 0) {
    const t = ctx.createLinearGradient(0, offY - edge, 0, offY);
    t.addColorStop(0, 'rgba(24, 16, 40, 0)');
    t.addColorStop(1, 'rgba(24, 16, 40, 0.25)');
    ctx.fillStyle = t;
    ctx.fillRect(0, offY - edge, w, edge);
  }
  const b = ctx.createLinearGradient(0, by, 0, by + edge);
  b.addColorStop(0, 'rgba(24, 16, 40, 0.35)');
  b.addColorStop(1, 'rgba(24, 16, 40, 0)');
  ctx.fillStyle = b;
  ctx.fillRect(0, by, w, edge);
  ctx.restore();
}
