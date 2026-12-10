// Adds one rainbow to the shared "rainbows for Lucas" counter on garabatia.com
// when a player finishes the game and gives Lucas a drawing.
// Only from the real site: local copies and tests never touch the counter.
// The counter is anonymous: the request carries no data, and failures are ignored.

const API = 'https://api.garabatia.com/arcoiris';

export function countRainbow(loc = globalThis.location, send = globalThis.fetch) {
  if (!loc || loc.hostname !== 'garabatia.com' || typeof send !== 'function') return false;
  try {
    send(API, { method: 'POST', mode: 'cors', keepalive: true }).catch(() => {});
  } catch (e) { /* offline or blocked: the game goes on */ }
  return true;
}
