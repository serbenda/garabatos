import {
  WORLD_H, createGame, startGame, update, render,
  beginStroke, extendStroke, endStroke, undoStroke, togglePause, restartPage,
} from './game.js';
import { loadAssets } from './assets.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
loadAssets();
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
  if (game.state === 'title' || game.state === 'gameover' || game.state === 'win') {
    startGame(game);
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
canvas.addEventListener('pointermove', (e) => {
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of events) extendStroke(game, toWorld(ev), e.pointerId);
});
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => endStroke(game, e.pointerId));
}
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

// ---------- loop ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(game, dt);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  render(ctx, game, viewW);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
