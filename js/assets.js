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
  await Promise.all(Object.entries(manifest).map(([name, file]) => new Promise((resolve) => {
    if (typeof file !== 'string' || !/^[a-z]+\/[a-z0-9-]+\.(png|jpg)$/.test(file)) return resolve();
    const im = new Image();
    im.onload = () => { images[name] = im; resolve(); };
    im.onerror = resolve;
    im.src = `assets/${file}`;
  })));
}

export function img(name) {
  return images[name] || null;
}
