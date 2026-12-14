// Painted artwork listed in assets/manifest.json (see docs/04-art.md).
// Every image is optional: when one is missing the game draws that thing with code.

const images = {};
// Loaders by name, kept so a film scene can be asked for first or loaded again after release.
const loaders = {};
// A fingerprint per image (tools/stamp_versions.py): a changed picture gets a new address,
// so browsers that kept the old one download it again.
let versions = {};

// Is this file (path inside assets/) part of the game, according to assets/versions.json?
export function hasAsset(file) {
  return Boolean(versions[file]);
}

// Address of a file inside assets/, with its fingerprint (?v=…) so caches never serve an old copy.
export function assetUrl(file) {
  const v = versions[file];
  return v && /^[0-9a-f]+$/.test(v) ? `assets/${file}?v=${v}` : `assets/${file}`;
}

// Loads the manifest, the fingerprints and the frame measures, then the pictures needed to start; the rest keeps loading in the background in page order.
export async function loadAssets() {
  let manifest = {};
  try {
    const res = await fetch('assets/manifest.json', { cache: 'no-cache' });
    if (res.ok) manifest = await res.json();
  } catch {
    return;
  }
  try {
    const res = await fetch('assets/versions.json', { cache: 'no-cache' });
    if (res.ok) versions = await res.json();
  } catch { /* plain addresses */ }
  // How to steady each animation frame: extra scale and body centre (see tools/fit_frames.py).
  let fit = {};
  try {
    const res = await fetch('assets/frames.json', { cache: 'no-cache' });
    if (res.ok) fit = await res.json();
  } catch { /* frames just draw as painted */ }
  const load = ([name, file], priority = 'auto') => new Promise((resolve) => {
    if (typeof file !== 'string' || !/^[a-z]+\/[a-z0-9-]+\.(png|jpg|webp)$/.test(file)) return resolve();
    const im = new Image();
    // A film scene someone is waiting for goes first; the rest of the film loads gently.
    im.fetchPriority = priority;
    const f = fit[file];
    if (Array.isArray(f)) im.fit = { s: Number(f[0]) || 1, ax: Number(f[1]) || 0 };
    im.onload = () => { images[name] = im; resolve(); };
    im.onerror = resolve;
    im.src = assetUrl(file);
  });
  // Only the first page's art is needed to start playing. The later pages' paintings load next,
  // in page order, then the film scenes (big, and only needed between pages).
  const WORLDS = ['valle', 'torre', 'islas', 'sombras', 'castillo'];
  const pageOf = (name) => {
    const m = /^(?:fondo|plat)-([a-z]+)/.exec(name);
    if (m && m[1] === 'orilla') return WORLDS.indexOf('sombras');
    if (m && WORLDS.includes(m[1])) return WORLDS.indexOf(m[1]);
    if (/^(zarza|puerta-piedra|runa)/.test(name)) return 0;
    return -1;
  };
  const filmOrder = (name) => (/^escena-|^hoja-oficial|^fondo-colina|^firma-/.test(name) ? 1 : -1);
  const later = (name) => pageOf(name) >= 0 || filmOrder(name) > 0;
  const laterRank = (name) => (pageOf(name) >= 0 ? pageOf(name) : 10);
  const entries = Object.entries(manifest);
  for (const e of entries) loaders[e[0]] = (priority) => load(e, priority);
  // The first scenes of the film start loading straight away, alongside the game's drawings,
  // instead of queuing behind all of them (slow phones on mobile data).
  for (const e of entries.filter(([n]) => /^escena-(0[1-3]|38)$/.test(n))) loaders[e[0]]('high').then(() => {});
  await Promise.all(entries.filter(([n]) => !later(n)).map(load));
  const queue = entries.filter(([n]) => later(n)).sort((x, y) => laterRank(x[0]) - laterRank(y[0]));
  (async () => { for (const e of queue) if (!images[e[0]]) await load(e, 'low'); })();
}

// Is there a painting with this name (loaded or not)?
export function listed(name) {
  return Boolean(loaders[name]);
}

// Asks for a painting now (a film scene about to show); harmless if it is already here.
const asked = new Set();
// Asks for a picture now, with high priority, ahead of the background queue.
export function want(name) {
  if (images[name] || !loaders[name] || asked.has(name)) return;
  asked.add(name);
  loaders[name]('high').then(() => asked.delete(name));
}

// Lets go of a big painting already shown, so phones with little memory keep going.
// The first scene and the finale's scene stay: other parts of the game look at them.
const KEEP = new Set(['escena-01', 'escena-26']);
// Forgets a big picture already shown (film scenes), to save memory on phones.
export function release(name) {
  if (KEEP.has(name) || !images[name]) return;
  images[name].src = '';
  delete images[name];
}

// The loaded picture with this name, or null (then the caller draws a fallback with code).
export function img(name) {
  return images[name] || null;
}
