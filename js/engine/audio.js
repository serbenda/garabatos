// All sound is made here with the Web Audio API: no audio files.
// A soft music box and pads play a little storybook tune per page; effects are short synth sounds.

let ac = null, master, musicBus, sfxBus, reverb, noiseBuf, scratchGain, scratchFilter;
let muted = false;
try { muted = localStorage.getItem('garabatos-muted') === '1'; } catch { /* storage may be blocked */ }

// Is the sound switched off by the player?
export function isMuted() { return muted; }

// Switches the sound off or on, and remembers it.
export function setMuted(value) {
  muted = value;
  try { localStorage.setItem('garabatos-muted', value ? '1' : '0'); } catch { /* ignore */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05);
}

// Phones stop the sound on their own: a call, a notification, the lock screen, another app
// playing (iOS calls that 'interrupted'), or a resume refused because it did not come from a tap.
// Any of those left the game silent until a menu button happened to restart it. Now every tap or
// key brings the sound back if it is not running, and after the page comes back from the
// background the first tap also gives it a kick (WebKit can report 'running' and stay mute).
let pausedByUs = false;   // we silenced it because the page went to the background
let kick = false;         // first tap after coming back: restart the output for sure

function wake() {
  if (!ac || pausedByUs || ac.state === 'closed') return;
  const restart = () => { nextTime = ac.currentTime + 0.1; };
  if (ac.state !== 'running') {
    ac.resume().then(restart).catch(() => {});
  } else if (kick) {
    ac.suspend().then(() => ac.resume()).then(restart).catch(() => {});
  }
  kick = false;
}

if (typeof window !== 'undefined') {
  for (const type of ['pointerdown', 'touchend', 'keydown']) {
    window.addEventListener(type, wake, { capture: true, passive: true });
  }
}

// Must be called from a user gesture (browsers block sound until then).
export function initAudio() {
  if (ac) { wake(); return; }
  // iPhone: by default Web Audio follows the ring/silent switch, so with the phone on silent the
  // game was mute, and "sometimes it sounds, sometimes it doesn't". Play like a video instead
  // (Safari 16.4+); the game's own sound button still turns it off.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older browsers */ }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ac = new Ctx();
  const comp = ac.createDynamicsCompressor();
  comp.connect(ac.destination);
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(comp);
  musicBus = ac.createGain();
  musicBus.gain.value = 0.32;
  musicBus.connect(master);
  sfxBus = ac.createGain();
  sfxBus.gain.value = 0.7;
  sfxBus.connect(master);

  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // Small room reverb from decaying noise.
  reverb = ac.createConvolver();
  const len = ac.sampleRate * 2.2;
  const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  reverb.buffer = ir;
  const wet = ac.createGain();
  wet.gain.value = 0.35;
  reverb.connect(wet);
  wet.connect(master);

  // Pencil scratch: looping filtered noise whose volume follows the drawing speed.
  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  scratchFilter = ac.createBiquadFilter();
  scratchFilter.type = 'bandpass';
  scratchFilter.frequency.value = 2600;
  scratchFilter.Q.value = 0.9;
  scratchGain = ac.createGain();
  scratchGain.gain.value = 0;
  src.connect(scratchFilter);
  scratchFilter.connect(scratchGain);
  scratchGain.connect(sfxBus);
  src.start();

  // If the phone takes the sound away while we are on screen, try to get it back at once;
  // when that is refused, the next tap does it (wake).
  ac.onstatechange = () => {
    if (ac.state !== 'running' && !pausedByUs && !document.hidden) ac.resume().catch(() => {});
  };

  setInterval(schedule, 25);
}

// The pencil scratching sound while drawing: `level` is the drawing speed (0 = silent).
export function scratch(level) {
  if (!ac) return;
  const t = ac.currentTime;
  scratchGain.gain.setTargetAtTime(Math.min(1, level) * 0.22, t, 0.03);
  scratchFilter.frequency.setTargetAtTime(2000 + level * 2500, t, 0.05);
}

// ---------- building blocks ----------

function tone({ freq, to = null, type = 'sine', dur = 0.2, vol = 0.2, attack = 0.005, when = 0, dest = sfxBus, wet = 0 }) {
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest);
  if (wet) {
    const s = ac.createGain();
    s.gain.value = wet;
    g.connect(s);
    s.connect(reverb);
  }
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise({ dur = 0.2, vol = 0.2, type = 'lowpass', freq = 800, to = null, q = 1, when = 0 }) {
  const t = ac.currentTime + when;
  const s = ac.createBufferSource();
  s.buffer = noiseBuf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  f.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(sfxBus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ---------- effects ----------

const SFX = {
  jump() { tone({ freq: 380, to: 760, type: 'triangle', dur: 0.14, vol: 0.18 }); },
  land() {
    noise({ dur: 0.12, vol: 0.35, freq: 320 });
    tone({ freq: 110, to: 55, dur: 0.14, vol: 0.25 });
  },
  spring() {
    tone({ freq: 160, to: 640, type: 'sine', dur: 0.32, vol: 0.3 });
    tone({ freq: 320, to: 1280, type: 'triangle', dur: 0.25, vol: 0.08, when: 0.03 });
  },
  drop() {
    [84, 88, 91, 96].forEach((n, i) => tone({ freq: midi(n), type: 'sine', dur: 0.5, vol: 0.13, when: i * 0.06, wet: 0.6 }));
  },
  capture() {
    tone({ freq: 300, to: 620, dur: 0.18, vol: 0.2 });
    [72, 76, 79, 84, 88, 91].forEach((n, i) => tone({ freq: midi(n), type: 'triangle', dur: 0.6, vol: 0.09, when: 0.08 + i * 0.05, wet: 0.7 }));
  },
  stomp() {
    tone({ freq: 620, to: 110, dur: 0.14, vol: 0.28 });
    noise({ dur: 0.1, vol: 0.2, freq: 900 });
  },
  hop() { tone({ freq: 260, to: 480, type: 'sine', dur: 0.12, vol: 0.1 }); },
  dive() { noise({ dur: 0.45, vol: 0.18, type: 'bandpass', freq: 700, to: 2600, q: 2 }); },
  spit() {
    noise({ dur: 0.25, vol: 0.3, freq: 600, to: 150 });
    tone({ freq: 160, to: 70, type: 'sawtooth', dur: 0.22, vol: 0.06 });
  },
  blocked() {
    noise({ dur: 0.15, vol: 0.25, freq: 1200 });
    tone({ freq: midi(95), dur: 0.35, vol: 0.08, wet: 0.5 });
  },
  die() {
    [72, 69, 65, 60].forEach((n, i) => tone({ freq: midi(n), type: 'triangle', dur: 0.3, vol: 0.16, when: i * 0.13, wet: 0.4 }));
  },
  portal() {
    [60, 64, 67, 71, 74, 76, 79, 83, 86].forEach((n, i) => tone({ freq: midi(n), type: 'triangle', dur: 1.2, vol: 0.1, when: i * 0.07, wet: 0.8 }));
    noise({ dur: 0.6, vol: 0.18, type: 'highpass', freq: 1500, to: 5000, when: 0.7 });
  },
  lineMade() {
    tone({ freq: midi(79), dur: 0.45, vol: 0.09, wet: 0.6 });
    tone({ freq: midi(86), dur: 0.55, vol: 0.07, when: 0.07, wet: 0.6 });
  },
  springMade() { tone({ freq: 220, to: 440, type: 'triangle', dur: 0.2, vol: 0.1 }); },
  // Chispa unfolds the menu (a little rising sparkle) or folds it (falling).
  chime() { [76, 79, 84].forEach((n, i) => tone({ freq: midi(n), type: 'sine', dur: 0.35, vol: 0.08, when: i * 0.06, wet: 0.6 })); },
  pop() { [79, 74].forEach((n, i) => tone({ freq: midi(n), type: 'sine', dur: 0.2, vol: 0.06, when: i * 0.06, wet: 0.5 })); },
  start() {
    [67, 72, 76, 79].forEach((n, i) => tone({ freq: midi(n), type: 'triangle', dur: 0.8, vol: 0.12, when: i * 0.09, wet: 0.7 }));
  },
};

// Plays one sound effect by name (see SFX).
export function play(name) {
  if (!ac || muted || !SFX[name]) return;
  SFX[name]();
}

// ---------- music ----------

// Chords as MIDI notes; one chord per bar of 8 eighth notes.
const SONGS = {
  title: { bpm: 80, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], scale: [0, 2, 4, 7, 9], root: 72, cutoff: 1800 },
  forest: { bpm: 92, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], scale: [0, 2, 4, 7, 9], root: 72, cutoff: 1800 },
  clouds: { bpm: 76, chords: [[62, 66, 69, 73], [64, 68, 71], [59, 62, 66, 69], [55, 59, 62, 66]], scale: [2, 4, 6, 9, 11], root: 74, cutoff: 2400 },
  lair: { bpm: 70, chords: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]], scale: [0, 3, 5, 7, 10], root: 69, cutoff: 900 },
};

// Lucas's theme: a little music box tune of its own. It plays softly on the cover
// and comes back whole, with a second voice, when the rainbow sky is painted at the end.
// Each note: [MIDI, length in eighths]; null is a rest.
const THEME = [
  [76, 2], [79, 2], [84, 3], [83, 1],
  [81, 4], [76, 2], [79, 2],
  [77, 2], [81, 2], [84, 2], [81, 2],
  [79, 6], [null, 2],
  [76, 2], [79, 2], [84, 3], [86, 1],
  [88, 4], [86, 2], [84, 2],
  [81, 2], [84, 2], [83, 2], [86, 2],
  [84, 8],
];
const THEME_CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [57, 60, 64], [55, 59, 62], [60, 64, 67]];
const THEME_AT = (() => {
  const at = new Map();
  let pos = 0;
  for (const [n, len] of THEME) { if (n !== null) at.set(pos, [n, len]); pos += len; }
  return at;
})();
SONGS.lucas = { bpm: 72, chords: THEME_CHORDS, theme: true, root: 72, scale: [0, 2, 4, 7, 9], cutoff: 1500 };
SONGS.lucasFull = { bpm: 76, chords: THEME_CHORDS, theme: true, full: true, root: 72, scale: [0, 2, 4, 7, 9], cutoff: 2200 };

let song = null, nextTime = 0, step = 0, casting = false, melody = 2;

// The wizard's voice goes through the same volume as everything else, so "sound off" silences it
// and a page in the background pauses it. Null until the first tap has started the sound.
let voiceBus = null;
// Where the narrator's voice goes: the audio context and a volume node on the master volume.
export function voiceOutput() {
  if (!ac) return null;
  if (!voiceBus) {
    voiceBus = ac.createGain();
    voiceBus.gain.value = 1;
    voiceBus.connect(master);
  }
  return { ac, out: voiceBus };
}

// While the wizard reads, the music steps back.
export function duckMusic(on) {
  if (!ac || !musicBus) return;
  musicBus.gain.setTargetAtTime(on ? 0.12 : 0.32, ac.currentTime, 0.25);
}

// Changes the song (see SONGS); the same song keeps playing without restarting.
export function setMusic(name) {
  if (!ac) return;
  const next = SONGS[name] || null;
  if (next === song) return;
  song = next;
  step = 0;
  nextTime = ac.currentTime + 0.1;
}

// While drawing, the music box plays more and higher notes.
export function setCasting(value) { casting = value; }

// The page went to the background: silence everything; back again: carry on.
export function setHidden(hidden) {
  if (!ac) return;
  if (hidden) {
    pausedByUs = true;
    if (ac.state === 'running') ac.suspend().catch(() => {});
    return;
  }
  pausedByUs = false;
  kick = true;
  // May be refused without a tap (iOS); then the first tap brings it back.
  ac.resume().then(() => { nextTime = ac.currentTime + 0.1; }).catch(() => {});
}

function schedule() {
  if (!song || muted || ac.state !== 'running') return;
  const eighth = 60 / song.bpm / 2;
  // After a stall (slow phone, tab in the background) don't rush out every missed note at once:
  // skip ahead to now, keeping the beat count.
  if (nextTime < ac.currentTime - 0.05) {
    const missed = Math.ceil((ac.currentTime - nextTime) / eighth);
    step += missed;
    nextTime += missed * eighth;
  }
  while (nextTime < ac.currentTime + 0.15) {
    playStep(step, nextTime - ac.currentTime, eighth);
    step++;
    nextTime += eighth;
  }
}

function playStep(s, when, eighth) {
  const bar = Math.floor(s / 8) % song.chords.length;
  const chord = song.chords[bar];
  const beat = s % 8;
  if (beat === 0) {
    // Pad and bass for the whole bar.
    for (const n of chord) pad(midi(n), when, eighth * 8);
    tone({ freq: midi(chord[0] - 12), dur: eighth * 6, vol: 0.12, when, dest: musicBus, attack: 0.02 });
  }
  if (beat === 4) tone({ freq: midi(chord[0] - 12), dur: eighth * 3, vol: 0.07, when, dest: musicBus, attack: 0.02 });
  if (song.theme) {
    const note = THEME_AT.get(s % 64);
    if (note) {
      const [n, len] = note;
      musicBox(midi(n), when, Math.max(1.1, len * eighth * 1.2));
      // The whole version: a second voice an octave below, and a soft bell above.
      if (song.full) {
        tone({ freq: midi(n - 12), type: 'triangle', dur: len * eighth, vol: 0.05, when, dest: musicBus, wet: 0.6 });
        if (len >= 3) tone({ freq: midi(n + 12), type: 'sine', dur: 1.4, vol: 0.02, when, dest: musicBus, wet: 0.8 });
      }
    }
    return;
  }
  // Music box melody: a gentle random walk on the scale, more notes while casting.
  const chance = casting ? 0.95 : beat % 2 === 0 ? 0.7 : 0.3;
  if (Math.random() < chance) {
    melody = Math.max(0, Math.min(9, melody + Math.round((Math.random() - 0.5) * 3)));
    const oct = Math.floor(melody / song.scale.length);
    const n = song.root + song.scale[melody % song.scale.length] + 12 * oct + (casting ? 12 : 0);
    musicBox(midi(n), when);
  }
}

function musicBox(freq, when, dur = 1.1) {
  tone({ freq, type: 'sine', dur, vol: 0.09, when, dest: musicBus, wet: 0.5 });
  tone({ freq: freq * 2, type: 'sine', dur: 0.35, vol: 0.025, when, dest: musicBus });
}

function pad(freq, when, dur) {
  const t = ac.currentTime + when;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = song.cutoff * (casting ? 1.8 : 1);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.1);
  f.connect(g);
  g.connect(musicBus);
  const s = ac.createGain();
  s.gain.value = 0.5;
  g.connect(s);
  s.connect(reverb);
  for (const det of [-6, 6]) {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    o.detune.value = det;
    o.connect(f);
    o.start(t);
    o.stop(t + dur * 1.15);
  }
}
