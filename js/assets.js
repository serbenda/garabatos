// Painted artwork listed in assets/manifest.json (see docs/ARTE.md).
// Every image is optional: when one is missing the game draws that thing with code.

const images = {};

export async function loadAssets() {
  let manifest = {};
  try {
    const res = await fetch('assets/manifest.json', { cache: 'no-cache' });
    if (res.ok) manifest = await res.json();
  } catch {
    return;
  }
  const load = ([name, file]) => new Promise((resolve) => {
    if (typeof file !== 'string' || !/^[a-z]+\/[a-z0-9-]+\.(png|jpg)$/.test(file)) return resolve();
    const im = new Image();
    im.onload = () => { images[name] = im; resolve(); };
    im.onerror = resolve;
    im.src = `assets/${file}`;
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
