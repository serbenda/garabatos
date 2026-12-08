# 8. Testing

## 8.1 Automatic tests

```bash
npm test          # node --test tests/*.test.js
```

| File | Checks |
|---|---|
| `tests/geometry.test.js` | stroke recognition: lines, gentle curves, closed loops, zigzags in any direction, tiny strokes ignored; point-in-polygon; walls vs floors; interpolation; resampling |
| `tests/physics.test.js` | landing on a floor, one-way floors, walking slopes, steep segments as walls; every page starts on the ground and ends with a portal or the Blot |
| `tests/levels.test.js` | every page can be finished, needs its new move, lasts long enough, and every rune stone opens a stone door (uses `tools/reach.mjs`) |
| `tests/versions.test.js` | the cache fingerprints are up to date (run `python3 tools/stamp_versions.py` after any change) |

The same tests run on GitHub for every pull request and every push to `development`
(`.github/workflows/ci.yml`, Node 22 and Python 3.12). A pull request must be green before merging.

## 8.2 Testing by hand

Automatic tests can't see or hear. Before merging anything a player will notice, check on a
**computer** and on a **real phone**, held **sideways and upright**. Use a private/incognito window
so nothing old is cached.

### Every change

- [ ] The cover shows the current painted cover, the menu opens and folds by touching Chispa.
- [ ] *Start the story*: the prologue plays with voice; the first page starts.
- [ ] Walk, jump, draw a line, a zigzag and a circle; undo; the ink bar refills.
- [ ] Pause with Chispa; *Keep playing*; *Start the page again*; *Back to the cover*.
- [ ] Sound and language buttons work, on the cover and while paused.
- [ ] No error in the browser console (computer: F12 → Console).

### Controls on a phone

- [ ] The thumb stick appears where the thumb lands; Garabato walks both ways and jumps with the
  thumb up.
- [ ] Hold the stick, fall into a hole: after the rescue, moving the thumb (without lifting it)
  walks again.
- [ ] Touch the stick area with a second finger and lift it: the first thumb still steers.
- [ ] Jump, ✦ and ↶ buttons respond; nothing covers them, sideways or upright.
- [ ] *Options → Swap controls*: the stick moves to the right and still works.

### The story (play through, or use *Watch the film*)

- [ ] Every scene has its picture, subtitle and voice; each waits for its voice to end.
- [ ] Chapter title cards show the right chapter and colours.
- [ ] Page 3: the wizard wakes and speaks. Page 4: the dragon flight. Page 5: brambles, rune stones
  (stand on one and press down), stone doors. Page 6: the battle in its phases.
- [ ] The ending: redraw the Blot, the night sky with the found stars and the rainbow, the credits,
  the drawing for Lucas, the dedication with the painted signature in the right language, the
  keepsake page (name, save, print).
- [ ] Afterwards *Continue the story* is gone; a new story starts from the prologue.

### Sound on iPhone

- [ ] With the silent switch **on**, the game still sounds.
- [ ] Lock the phone mid-page and unlock: after a tap, sound is back.
- [ ] Receive a notification mid-page: sound continues or comes back with a tap.

### Slow connections

In Chrome's developer tools (Network → *Slow 4G*), with *Disable cache*:

- [ ] The cover appears, the first page starts, the film never shows a dark screen (a "Loading the
  picture…" sign may appear for a moment).

## 8.3 Browser checks (phones simulated)

`tests/e2e/phone_checks.py` opens the game in Chromium as a computer and as a phone held sideways and
upright, with real multi-touch, and checks what broke before on real phones:

- the menu opens, the story reaches page 1, no errors or missing files;
- nothing covers the jump, dash and undo buttons;
- the thumb stick walks, keeps working after a fall without lifting the thumb, ignores a second
  finger that comes and goes, and stops when lifted;
- a tap brings the sound back after the phone stopped it;
- swapped controls work;
- no rescue loop after a drawing disappears;
- pressing down on a rune stone opens its door.

```bash
pip install playwright
python3 -m playwright install chromium
python3 tests/e2e/phone_checks.py          # screenshots go to test-results/
```

It is not part of `npm test` (it needs a browser); run it before publishing changes to controls,
the menu, sound or the page layout.

## 8.4 Debugging

- `?debug` in the address exposes `window.__garabatos` (the whole game object). Examples in the console:
  ```js
  __garabatos.state                         // current state
  __garabatos.level.ink = 100               // refill ink
  (await import('./js/game/game.js')).startLevel(__garabatos, 4)   // jump to page 5
  __garabatos.allMoves = true               // then know every move on it
  ```
- To test on a phone against your computer: run `npm start`, open `http://<computer-ip>:8000` on the
  phone (same Wi-Fi). For iPhone console logs, connect it to a Mac and use Safari → Develop.
- The automatic browser checks used during development are Playwright scripts (Python): open the
  page with `?debug`, drive it with simulated touches, read `window.__garabatos`, take screenshots.
