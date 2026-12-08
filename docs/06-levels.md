# 6. Levels (the pages of the book)

All six pages are built in code in **`js/game/levels.js`** and listed in `LEVELS` at its end.
Coordinates are world units: the page is 540 tall, x grows to the right, **y grows downwards**
(y = 440 is the usual ground height, y = 0 the top of the page).

## 6.1 A page, step by step

A page is laid out from left to right with the `Page` builder. `pg.x` is where the next piece
starts and `pg.y` the current ground height.

```js
function page7() {
  const pg = new Page();
  pg.ground(900, 30, 2);                 // 900 units of ground, hills 30 tall, 2 bumps
  pg.star(300, 330);                      // a hidden star
  pg.drop(420, 370);                      // a drop of colour (+25 ink)
  pg.gap(150);                            // a hole 150 wide (jumpable)
  let a = pg.ground(600, 20, 1);          // more ground; `a` = where it started
  pg.enemy({ kind: 'tinterito', x: a + 300, y: 370, minX: a + 150, maxX: a + 500 });
  const e = pg.x;
  pg.gap(380);                            // too wide to jump: needs a rainbow
  a = pg.ground(600, 18, 1);
  pg.bridge(e - 20, 440, a + 20, 440);    // tells the tests a drawn line crosses here
  pg.ground(160, 0);                      // flat ground for the portal
  const def = pg.done({
    name: { es: 'Página 7', en: 'Page 7' },
    title: { es: 'El Jardín', en: 'The Garden' },
    world: 'valle',                       // which painted world (background, platforms)
    theme: 'forest',                      // which code scenery and music: forest | clouds | lair
    start: p(80, 360),                    // where Garabato appears
    friends: [{ who: 'amiga1', x: 470, gift: 'colors' }],
  });
  def.portal = p(def.width - 140, 440);   // the glowing door to the next page
  return def;
}
```

### Builder methods

| Method | What it adds |
|---|---|
| `ground(len, amp, bumps)` | ground filled to the bottom, rolling hills `amp` tall |
| `cliff(low, top, len)` | walk `low` at the current height, then a floating ledge up at `top` (needs a mushroom or a double jump) |
| `float(style, len, y)` | a floating `'island'` or `'cloud'` at height `y` |
| `gap(w, y)` | a hole `w` wide; the next ground starts at height `y` |
| `bridge(x1, y1, x2, y2)` | records that a rainbow line is expected here (for the tests only) |
| `spring(x, y)` | records that a mushroom is expected here (tests only) |
| `wind(x, y)` | records that a whirlwind is expected here (tests only) |
| `star(x, y)` | a hidden star (painted in the sky at the end) |
| `drop(x, y)` | a drop of colour that refills ink |
| `enemy({...})` | a monster (see below) |
| `hint({...})` | a sign with a tip; `text` for keyboard, `touch` for phones, optional `shape` (`line`, `zigzag`, `circle`, `heart`) to show a little drawing, optional `phase` to show it only in one part of the final battle |
| `done(def)` | finishes the page |

You can also push directly:

| Field | Example | Meaning |
|---|---|---|
| `pg.movers` | `{ x, y, w: 130, dx: 340, dy: 0, period: 4.5 }` | a cloud that glides `dx`/`dy` and back every `period` seconds |
| `pg.thorns` | `{ x1, x2, y: 520 }` | a bed of ink thorns (falling in hurts) |
| `pg.gates` | `{ kind: 'zarzal', x }` | brambles: only the star dash breaks them |
| `pg.gates` | `{ kind: 'puerta', x }` | a stone door: opened by its rune stone |
| `pg.switches` | `{ x, y?, gate: 0 }` | a rune stone that opens `gates[gate]` (which must be a `puerta`) |
| `def.wizard` | `p(x, y)` | the stone wizard who wakes when the page is finished |
| `def.dragon` | `{ x, y, path: [points], time }` | the dragon that carries Garabato along a curve |

### Enemies

```js
pg.enemy({ kind: 'tinterito', x, y, minX, maxX });          // patrols between minX and maxX
pg.enemy({ kind: 'polilla', x, y: 120, range: 90 });         // flies around (x, y)
pg.enemy({ kind: 'goteron', big: true, hp: 3, x, y, minX, maxX }); // a small boss
pg.enemy({ kind: 'tinterito', big: true, hp: 2, gentle: true, … }); // a gentle first boss
```

Kinds: `tinterito`, `goteron`, `polilla`, `nubarron`, `sombrita`, and `borron` (the final boss,
with `boss: true`). See [How the game works](02-how-the-game-works.md#27-enemies).

### Friends

`friends: [{ who, x, gift: 'colors' }]`. `who` is one of `hermano`, `amiga1`, `amigo2`, `amiga3`,
`amiga4`, `amiga5`. Their height snaps to the ground when the page loads. Meeting the friend of a
page is how its new move is learned, so put them near the start.

## 6.2 Design rules the pages follow

- Each page lasts **at least a minute**, built in stretches: the new move gets several places where
  it is needed, and earlier moves keep coming back.
- Every page **needs its new move** to be finished, and can be finished with the moves known on it.
- Holes too wide to jump are crossed by **drawing**; the page says so with a sign the first time.
- Nothing is a trap for a small child: falling brings you back with a friend's help; the last
  battle cannot be lost.
- Hidden stars reward exploring (high islands, secret mushrooms), never block the way.

## 6.3 Checking a page

The tests simulate Garabato's jumps with the game's own physics and find every piece of ground he
can reach (`tools/reach.mjs`):

```bash
node tools/reach.mjs     # a report per page: reachable end, width, seconds, what is essential
npm test                 # the same checks as tests
```

`tests/levels.test.js` checks, for every page:

1. the end can be reached with the moves known on it;
2. it **cannot** be reached without the move it teaches;
3. running non-stop takes at least 40 s (20 s for the final page);
4. every rune stone opens a stone door.

Then play it: on a computer, and on a phone held both ways.

## 6.4 Adding a seventh page

1. Write `page7()` as above and add it to `LEVELS`.
2. In `js/game/game.js`, add its move to `MOVES` if it teaches one (and to `TEACHES` in
   `tests/levels.test.js` and `MOVES` in `tools/reach.mjs`).
3. In `js/story/scenes.js`, add an entry to `CHAPTERS` (its intro and outro scenes) and its world to
   `WORLD_COLOUR`.
4. Paint its background `fondo-<world>` and platforms `plat-<world>-1/2`, or reuse a world.
5. Add it to `WORLDS` in `js/engine/assets.js` so its art loads in page order.
6. Stamp, test, play.

## 6.5 The arcade pages

`js/game/arcade.js` builds endless pages from random stretches with a seeded random generator, from
the five worlds in `WORLDS` (world, theme, the story page whose title it borrows, its ground monster,
its flying monster). Every third page ends with a small boss. To change the difficulty, edit the
numbers in `arcadePage()`.
