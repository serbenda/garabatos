// Painted artwork listed in assets/manifest.json (see docs/ARTE.md).
// Every image is optional: when one is missing the game draws that thing with code.

const images = {};
// A fingerprint per image (tools/stamp_versions.py): a changed picture gets a new address,
// so browsers that kept the old one download it again.
let versions = {};

export function hasAsset(file) {
  return Boolean(versions[file]);
}

export function assetUrl(file) {
  const v = versions[file];
  return v && /^[0-9a-f]+$/.test(v) ? `assets/${file}?v=${v}` : `assets/${file}`;
}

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
  const load = ([name, file]) => new Promise((resolve) => {
    if (typeof file !== 'string' || !/^[a-z]+\/[a-z0-9-]+\.(png|jpg)$/.test(file)) return resolve();
    const im = new Image();
    const f = fit[file];
    if (Array.isArray(f)) im.fit = { s: Number(f[0]) || 1, ax: Number(f[1]) || 0 };
    im.onload = () => { images[name] = im; resolve(); };
    im.onerror = resolve;
    im.src = assetUrl(file);
  });
  // Film scenes are big and only needed between pages: they load in the background.
  const later = (name) => /^(escena-|portada-todos|hoja-oficial)/.test(name);
  const entries = Object.entries(manifest);
  await Promise.all(entries.filter(([n]) => !later(n)).map(load));
  (async () => { for (const e of entries.filter(([n]) => later(n))) await load(e); })();
}

export function img(name) {
  return images[name] || null;
}
