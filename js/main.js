import {
  WORLD_H, createGame, startGame, update, render,
  beginStroke, extendStroke, endStroke, undoStroke, togglePause, restartPage,
  nextStoryPanel, nextScene, finishFace, clearFace, skipCredits, keepsakeImage,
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

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = canvas.height / WORLD_H;
  viewW = canvas.width / scale;
}
window.addEventListener('resize', resize);
resize();

function toWorld(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
  return { x: sx / scale + game.camX, y: sy / scale };
}

function startOrContinue() {
  audio.initAudio();
  if (game.state === 'story') { nextStoryPanel(game); return true; }
  if (game.state === 'film') { nextScene(game); return true; }
  if (game.state === 'credits' || game.state === 'sky') { skipCredits(game); return true; }
  if (game.state === 'ending' || game.state === 'keepsake' || game.state === 'blank') return true;
  if (game.state === 'title' || game.state === 'gameover' || game.state === 'win') {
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
};

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const action = KEYS[e.code];
  if (action) {
    e.preventDefault();
    if (action === 'jump' && !game.input.jump && !e.repeat) game.input.jumpPressed = true;
    game.input[action] = true;
  }
  if (e.repeat) return;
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
  game.input.left = game.input.right = game.input.jump = false;
  if (game.state === 'playing') togglePause(game);
});

// ---------- drawing with mouse, pen or finger ----------

canvas.addEventListener('pointerdown', (e) => {
  if (startOrContinue()) return;
  if (game.state === 'paused') { togglePause(game); return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  beginStroke(game, toWorld(e), e.pointerId);
});
let lastMove = null;
canvas.addEventListener('pointermove', (e) => {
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
holdButton('btn-left', 'left');
holdButton('btn-right', 'right');
holdButton('btn-jump', 'jump');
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
function syncUi() {
  if (game.state === shownState) return;
  shownState = game.state;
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
function applyLang() {
  const h = t('html');
  document.documentElement.lang = getLang();
  document.title = t('gameTitle');
  langBtn.textContent = getLang() === 'es' ? 'EN' : 'ES';
  langBtn.setAttribute('aria-label', h.lang);
  easyBtn.textContent = h.easy;
  easyBtn.title = h.easyHint;
  showEasy();
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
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
    title: 'title', story: 'title', film: 'title', win: 'clouds', gameover: 'lair', blank: 'title', redraw: 'title',
    ending: 'clouds', sky: 'title', credits: 'forest', gift: 'title', keepsake: 'title',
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
