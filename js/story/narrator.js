// The wizard who reads the story aloud: recorded lines generated on the Mac
// (tools/voz_mago.py → assets/voz/<lang>/linea-NN.m4a, listed in assets/versions.json
// by tools/stamp_versions.py). Without a recording the film just shows its subtitles.
// The browser's own voice can stand in (BROWSER_VOICE), but it sounds robotic, so it is off.
// Silent when the sound is off.

import { assetUrl, hasAsset } from '../engine/assets.js';
import { getLang } from '../engine/i18n.js';
import { isMuted, duckMusic, voiceOutput } from '../engine/audio.js';

let clip = null;       // the recorded line playing now (an AudioBufferSourceNode, or an <audio> fallback)
let speaking = false;  // anything being read right now
let token = 0;         // stops late callbacks from an earlier line
let guard = 0;         // timer that ends a line that never reports its end
// Recorded lines decoded through Web Audio: iOS lets these play after the first tap, unlike a
// new <audio> element per line. A few are kept, so going back and forth costs nothing.
const decoded = new Map();
const KEEP_DECODED = 6;
const LOAD_TIMEOUT = 8000;
const BROWSER_VOICE = false;

// Deep, calm voices that tend to exist on phones and computers, best first.
const PREFERRED = {
  es: ['Jorge', 'Diego', 'Juan', 'Enrique', 'Carlos', 'Pablo', 'Google español', 'Microsoft Alvaro', 'Microsoft Pablo'],
  en: ['Daniel', 'Arthur', 'Aaron', 'Rishi', 'Google UK English Male', 'Microsoft Ryan', 'Microsoft George'],
};

function pickVoice(lang) {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const voices = synth.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith(lang));
  for (const name of PREFERRED[lang] || []) {
    const v = voices.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return voices.find((v) => /es-ES|en-GB/i.test(v.lang)) || voices[0] || null;
}

function decode(file, ac) {
  if (decoded.has(file)) return decoded.get(file);
  const p = fetch(assetUrl(file))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('missing'))))
    .then((buf) => new Promise((resolve, reject) => ac.decodeAudioData(buf, resolve, reject)));
  p.catch(() => decoded.delete(file));
  decoded.set(file, p);
  while (decoded.size > KEEP_DECODED) decoded.delete(decoded.keys().next().value);
  return p;
}

function stopClip() {
  if (!clip) return;
  try { if (clip.stop) clip.stop(); else clip.pause(); } catch { /* already over */ }
  clip = null;
}

// Stops the narrator at once (and lets the music come back up).
export function stopNarration() {
  token += 1;
  speaking = false;
  clearTimeout(guard);
  stopClip();
  try { window.speechSynthesis?.cancel(); } catch { /* not available */ }
  duckMusic(false);
}

// Reads one line of the film: `n` is the scene number, `text` its subtitle.
export function narrate(n, text) {
  stopNarration();
  if (!text || isMuted()) return;
  const mine = token;
  const done = () => { if (mine === token) { clearTimeout(guard); speaking = false; duckMusic(false); } };
  const lang = getLang() === 'en' ? 'en' : 'es';
  const file = `voz/${lang}/linea-${String(n).padStart(2, '0')}.m4a`;
  if (!hasAsset(file) && !BROWSER_VOICE) return;
  speaking = true;
  duckMusic(true);
  if (hasAsset(file)) {
    // Never stuck "reading": a line that has not started after a while is given up.
    guard = setTimeout(done, LOAD_TIMEOUT);
    const voice = voiceOutput();
    if (voice) {
      decode(file, voice.ac).then((buffer) => {
        if (mine !== token) return;
        clearTimeout(guard);
        const src = voice.ac.createBufferSource();
        src.buffer = buffer;
        src.connect(voice.out);
        src.onended = done;
        clip = src;
        src.start();
        // Belt and braces for a context that is paused (page in the background) and resumed.
        guard = setTimeout(() => { if (mine === token && voice.ac.state === 'running') done(); }, (buffer.duration + 4) * 1000);
      }).catch(done);
      return;
    }
    const el = new Audio(assetUrl(file));
    el.onended = done;
    el.onerror = done;
    el.onplaying = () => clearTimeout(guard);
    clip = el;
    el.play().catch(done);
    return;
  }
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { done(); return; }
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, '...'));
  u.lang = lang === 'en' ? 'en-GB' : 'es-ES';
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  // An old wizard: low, unhurried, warm.
  u.pitch = 0.55;
  u.rate = lang === 'en' ? 0.86 : 0.84;
  u.volume = 1;
  u.onend = done;
  u.onerror = done;
  try { synth.speak(u); } catch { done(); }
}

// Is the narrator reading right now?
export function isNarrating() {
  return speaking;
}

// Some browsers load their voices late; asking once early helps the first line.
try { window.speechSynthesis?.getVoices(); } catch { /* not available */ }
