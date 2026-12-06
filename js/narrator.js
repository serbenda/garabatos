// The wizard who reads the story aloud: recorded lines generated on the Mac
// (tools/voz_mago.py → assets/voz/<lang>/linea-NN.m4a, listed in assets/versions.json
// by tools/stamp_versions.py). Without a recording the film just shows its subtitles.
// The browser's own voice can stand in (BROWSER_VOICE), but it sounds robotic, so it is off.
// Silent when the sound is off.

import { assetUrl, hasAsset } from './assets.js';
import { getLang } from './i18n.js';
import { isMuted, duckMusic } from './audio.js';

let clip = null;       // the recorded line playing now
let speaking = false;  // anything being read right now
let token = 0;         // stops late callbacks from an earlier line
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

export function stopNarration() {
  token += 1;
  speaking = false;
  if (clip) { clip.pause(); clip = null; }
  try { window.speechSynthesis?.cancel(); } catch { /* not available */ }
  duckMusic(false);
}

// Reads one line of the film: `n` is the scene number, `text` its subtitle.
export function narrate(n, text) {
  stopNarration();
  if (!text || isMuted()) return;
  const mine = token;
  const done = () => { if (mine === token) { speaking = false; duckMusic(false); } };
  const lang = getLang() === 'en' ? 'en' : 'es';
  const file = `voz/${lang}/linea-${String(n).padStart(2, '0')}.m4a`;
  if (!hasAsset(file) && !BROWSER_VOICE) return;
  speaking = true;
  duckMusic(true);
  if (hasAsset(file)) {
    clip = new Audio(assetUrl(file));
    clip.onended = done;
    clip.onerror = done;
    clip.play().catch(done);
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

export function isNarrating() {
  return speaking;
}

// Some browsers load their voices late; asking once early helps the first line.
try { window.speechSynthesis?.getVoices(); } catch { /* not available */ }
