# 2. How the game works

This chapter walks through the code from the moment the page loads to the last screen.
File paths are relative to the repository root.

## 2.1 The big picture

```
index.html ──loads──► js/main.js ──► js/game/game.js ──► js/render/*  (draws)
                          │                 │        └─► js/story/*   (film, narrator, ending)
                          │                 └──────────► js/engine/*  (physics, shapes, assets…)
                          └─► js/engine/* (input helpers, sound, language, assets)
```

| Folder | Job | Knows about |
|---|---|---|
| `js/main.js` | Start-up, canvas size, the frame loop, keyboard/mouse/touch, the HTML menu, self-update | everything |
| `js/engine/` | Generic pieces: loading pictures, sound, languages, stroke shapes, physics | nothing about the story |
| `js/game/` | The rules: states, pages, moves, enemies, friends, arcade, the hero's pictures | engine, render, story |
| `js/render/` | Drawing on the canvas: scenery, characters, magic, signs, screens | engine, `game/hero.js` |
| `js/story/` | The film between pages, the narrator, the ending | engine, render, game |

The game world is drawn on one `<canvas>`. Everything else (menu, touch buttons, the keepsake page)
is ordinary HTML styled by `style.css`, shown or hidden according to the game state.

There is no framework and no build: the browser loads the modules exactly as they are in the
repository. An *import map* in `index.html` (written by `tools/stamp_versions.py`) adds a version
fingerprint to every module address so phones never mix old and new files.

## 2.2 Start-up (`js/main.js`)

1. **Canvas and size.** `resize()` measures the window. The world is always **540 units tall**
   (`WORLD_H`). Held sideways, the canvas fills the screen and the visible width depends on the
   screen shape. Held upright, the world keeps **560 units across** (`UPRIGHT_VIEW`) and sits in a
   band in the middle; the space above and below is filled with a blurred glow of the page and the
   thumbs use the space below. The CSS variable `--band-top` and `body[data-upright]` tell the
   stylesheet where the band is.
2. **Game object.** `createGame()` (in `js/game/game.js`) returns one plain object holding
   everything: state, current page, player, input, particles, album of drawings, stars found.
3. **Assets.** `loadAssets()` (in `js/engine/assets.js`) reads `assets/manifest.json` and
   `assets/versions.json`, then loads what the first page needs. The rest loads in the background
   (see 2.11).
4. **Input.** Keyboard, mouse, pen and touch handlers are attached (2.9).
5. **Self-update.** `checkBuild()` compares the page's `<meta name="build">` with `build.json` on
   the server and reloads, only on the cover and never under a finger, if a newer version exists.
6. **The loop** starts.

## 2.3 The frame loop

`frame()` in `main.js` runs once per screen refresh (usually 60 times a second):

1. It asks for the next frame **first**, then runs the step inside `try … catch`: one mistake can
   never freeze the game.
2. `update(game, dt)` advances the game (`dt` = seconds since the last frame, at most 0.1).
3. The music follows the state (title, film, page theme, ending).
4. `syncUi()` shows or hides HTML elements for the state.
5. `render(ctx, game, viewW)` draws the frame.

Inside `update`, the playing state advances in **fixed small steps of 1/120 s** (`DT`) so physics
behaves the same on slow and fast devices. While a finger is drawing, time runs at 35 %
(`SLOW_MOTION`) so the player can aim; playing together, at 75 %.

## 2.4 States

`game.state` decides what is updated and drawn. The HTML mirrors it in `body[data-state]`.

| State | What happens | Goes to |
|---|---|---|
| `title` | The cover with the menu (Chispa the paper bird opens it) | `film` (new story or continue), `playing` (arcade) |
| `film` | Painted scenes with subtitles and narrator | whatever the film was told to do next (`filmAfter`) |
| `story` | Old wordless picture story; only used if there is no film | `playing` |
| `playing` | A page of the book | `paused`, `help`, `pageTurn`, `blank` (Blot defeated) |
| `paused` | The screen dims, the menu opens | `playing`, `title` |
| `help` | A fall or a hit: a friend comes and helps Garabato up | `playing` |
| `pageTurn` | The page curls over (1.4 s) | `film` (chapter end) or the next page |
| `blank` | After the battle: the page goes white | `redraw` |
| `redraw` | The player draws a new face for the Blot | `film` (rebirth) |
| `sky` | Night sky: one star painted per hidden star found, the rainbow, the friends | `film` (home) |
| `credits` | The friends, one by one | `gift` |
| `gift` | The player draws a picture for Lucas | `film` (dedication) |
| `keepsake` | A page to save or print, with the player's drawings and name | `title` |
| `arcadeOver` | End of an arcade run, with the score | arcade again or `title` |
| `win`, `gameover`, `ending` | Fallbacks used when there is no film | `title` |

`game.watching` is true when the film is played from the menu (*Watch the film*): then nothing
is saved and the film returns to the cover.

The order of a full story:

```
title → film (prologue + chapter 1 intro) → page 1 → pageTurn → film (chapter 1 outro + chapter 2 intro)
      → page 2 → … → page 6 (battle) → blank → redraw → film (rebirth) → sky → film (home)
      → credits → gift → film (dedication) → keepsake → title
```

## 2.5 The player and physics (`js/engine/physics.js`, `js/game/game.js`)

The player is a box (`x, y, w, h`) with a speed (`vx, vy`). Each step:

- **Horizontal:** speed eases towards the target (`ACCEL` 1700, `DECEL` 2400, top speed
  `RUN_SPEED` 260 units/s).
- **Jump:** `JUMP_SPEED` 720 upwards; a short tap gives a short hop (speed is cut when the button
  is released). *Coyote time* allows a jump just after walking off an edge, and a *jump buffer*
  remembers a press made just before landing.
- **Gravity and collisions:** `stepBody()` moves the box and resolves it against **segments**.
  Every surface in the game (page ground, clouds, drawn lines) is a list of segments. A segment
  steeper than 1.6 is a **wall**; otherwise it is a **floor** you can stand on, walk up and down,
  and jump through from below (one-way).
- **Moving clouds** (`movers`) glide back and forth and carry the player.
- **Safe spot:** while standing calmly on the page's own ground (never on a drawing or a moving
  cloud), the spot is remembered. A fall brings the player back there.

### Moves learned page by page

Each page teaches one move from the friend who waits at its start (`MOVES` in `game.js`):

| Page | Move | Keyboard | Touch |
|---|---|---|---|
| 1 | Walk and jump | ← → and ↑ / Space | thumb stick, ⤒ button |
| 2 | Double jump | ↑ again in the air | ⤒ again in the air |
| 3 | Glide with the cape | hold ↑ while falling | hold ⤒ |
| 4 | Star dash (breaks brambles) | X, K or Shift | ✦ button |
| 5 | Star stomp (opens stone doors, scares monsters) | ↓ in the air, or ↓ standing on a rune stone | thumb down |
| 6 | Super jump | hold ↓ on the ground, then jump | thumb down, then ⤒ |

## 2.6 Drawing (`js/engine/geometry.js`, `js/game/game.js`)

A finger, pen or mouse on the page draws with the magic pencil.

1. `beginStroke` starts a stroke; `extendStroke` adds points and spends ink
   (`INK_PER_PX` 0.09 per unit; 100 is a full pencil).
2. While drawing, a faint preview shows what the shape will become.
3. `endStroke` resamples the points and `guessStroke` decides the shape:

| Shape | Recognised when | Becomes |
|---|---|---|
| `line` | anything that is not one of the others | a rainbow bridge you can walk on |
| `spring` (zigzag) | 4+ direction changes and long for its size | a bouncy mushroom (`SPRING_SPEED` 1150) |
| `loop` (circle) | closed and round enough | a bubble that carries the monsters inside away; refunds ink |
| `spiral` (from page 3) | turns round itself | a whirlwind that lifts Garabato and blows monsters away |
| `heart` (from page 5, once per page) | a heart | every friend met so far runs across the page; monsters float away |

The *Little ones* mode (`game.easy`) makes recognition more forgiving, ink endless and monsters
slower. The tests in `tests/geometry.test.js` check the recognition.

**Ink:** drawing spends it; drops of colour give 25; catching monsters in a bubble gives some
back; undo (Z or ↶) returns half of the last stroke. When ink is low it refills quickly up to 30 %,
then slowly up to full while not drawing. At most 24 strokes stay on a page; the oldest fades.


## Friends and their qualities

Each friend earns the name of a quality in the story. When you meet them on their page, a banner
says it ("Courage joins you!") and, for the rest of that page, they help in their own way:

| Page | Friend | How they help |
|---|---|---|
| 1 | Courage | goes first: a red **!** over every monster just ahead |
| 2 | Joy | once, when a monster comes close, her laugh makes the nearby ones float away |
| 3 | Imagination | the hidden stars glow so they can be found |
| 4 | Kindness and Curiosity | once, Chispa the dragon catches you before you fall into a gap |
| 5 | Generosity | shares his crayons: the ink comes back a little faster from this page on, and the heart calls everyone |
| 6 | Loyalty | chalk arrows on the ground show the way, until the fight |

In the final battle, each friend says the colour they give you ("Courage gives you red"). In the
credits each quality appears over its friend's head, and the keepsake page lists the seven
qualities in their colours.
All of it lives in `js/game/game.js` (`QUALITY`, `helpers()`, `drawHelpers()`).

## 2.7 Enemies

All are defined per page in `js/game/levels.js` and updated in `game.js`.

| Name | Behaviour | How to beat it |
|---|---|---|
| Tinterito (Inkling) | small ink blob that hops along a stretch | jump on it, or circle it |
| Polilla (moth) | flies, then dives at you | jump on it, circle it, or star-stomp near it |
| Goterón (big drop) | rolls along the ground | jump on it, or circle it |
| Nubarrón (storm cloud) | floats and rains ink | circle it: it turns into a happy white cloud |
| Sombrita (shadow kitten) | sneaks along and pounces | jump on it, or circle it |
| Borrón (the Blot) | the final boss on page 6 | see below |

Every enemy except the Blot can be jumped on. A star stomp sends a ring of light that lifts nearby
monsters away in bubbles, and a whirlwind blows them away.

A "big" enemy has more hit points and acts as a small boss at the end of a page.

### The final battle (page 6)

`level.finale.phase` goes through:

1. `fight`: the Blot spits ink balls; block three of them with drawn lines.
2. `friends`: every friend arrives, each with a colour.
3. `tired`: the Blot slows down.
4. `circle`: a circle drawn round the Blot traps it in a rainbow bubble.
5. `done`: the film of the brother's hand and the heart plays; then the page goes blank.

You cannot lose on this page: hits only push you back.

## 2.8 Friends, the hero and Chispa

- `js/game/friends.js`: the six children (`hermano` the brother, `amiga1`, `amigo2`, `amiga3`,
  `amiga4`, `amiga5` the littlest). Each waits on one page, says something kind and teaches that
  page's move. Their pictures are sprite sheets; without them, simple figures are drawn in code.
- `js/game/hero.js`: picks the hero's picture for each pose (`lucas-correr-1..8`,
  `lucas-gestos-1..8`, `lucas-caido-1..6`), or a friend's in the arcade.
- **Chispa**, the glowing paper bird, follows Garabato and becomes the rainbow **dragon** on page 4
  that flies him over the great gap.
- **The old wizard** sleeps as stone on page 3 and wakes up when the page has its colour back; a
  speech bubble explains who he is.
- **Rescues** (`help` state): after a fall or a hit, the friend of that page (the brother on page 6)
  walks over and helps Garabato up at the last safe spot. If he falls again right there, the
  friend takes him back to the start of the page.

## 2.9 Controls (`js/main.js`, `style.css`)

**Keyboard:** arrows or WASD to move, ↑/W/Space to jump, ↓/S down, X/K/Shift dash,
Z/Backspace undo, P/Esc pause, R restart the page, M sound, L language, Enter start/continue.

**Mouse or pen:** draw on the page.

**Touch:**
- **Thumb stick:** the left 30 % of the screen (sideways) or the left 60 % below the page (upright).
  It appears where the thumb lands. Up jumps, down is the stomp/super jump. Every finger on that
  side is tracked: if the phone forgets a lift, or a second finger steals the stick, the thumb that
  is still down takes it back on its next move.
- **Buttons:** ⤒ jump, ✦ dash (shown from page 4), ↶ undo. They hold their action while pressed.
- **Swap controls** (menu → Options): stick on the right, buttons on the left, for left-handed
  players. Stored as `garabatos-mandos`.
- Anywhere else, a finger draws.

Leaving the window, hiding the tab or turning the phone releases everything and pauses the game.

**Nothing stays stuck.** Phones sometimes forget to report a lifted finger, and then a button stays
"down" and the next press does nothing. So a held button or the stick lets go on every way out:
its own lift or cancel, losing the pointer, every `touchend` that has no finger left on it (several
fingers lifted at once), and the game leaving play (film, menu, fall). A new press always starts
fresh. Keys work the same way: a move stays on while any of its keys is held, and letting go of ⌘
on a Mac frees keys whose lift the Mac swallowed. The iPhone long-press bubble is turned off on the
buttons and the canvas. `tests/e2e/phone_checks.py` checks all of this.

## 2.10 The menu and HTML screens

`nav#title-menu` in `index.html`:

- **Chispa button** (`#btn-chispa`): opens and folds the menu. During a page it pauses the game.
- On the cover: *Continue the story* (if saved), *Start the story*, *Watch the film*, *Arcade*,
  *Options* (Little ones, Play together, Swap controls, Sound, Language, Start from the beginning).
- When paused: *Keep playing*, *Start the page again*, *Back to the cover* (asks twice).

The menu art is painted paper (`assets/ui/menu-*.webp`) used with CSS `border-image`.
`#arcade-pick` chooses who runs in the arcade. `#finale-ui` holds *Clear* and *Done* for the
drawing screens. `section#keepsake` is the final page to save or print.

## 2.11 Assets and loading (`js/engine/assets.js`)

`assets/manifest.json` maps a **name** to a **file**: `"fondo-bosque": "bg/fondo-bosque.jpg"`.
Code asks for pictures by name with `img('fondo-bosque')`, which returns the loaded image or
`null` (then the code draws a fallback).

Loading order, built for slow phones:

1. Before the cover: characters, enemies, the first page's art, and the first film scenes (high priority).
2. Then, in the background, one at a time: the art of pages 2–6 in page order, then the film scenes.
3. `want(name)` jumps the queue: the page about to start and the next film scenes ask for theirs.
4. `release(name)` frees film scenes already shown, to save memory on phones.

`assets/frames.json` (written by `tools/fit_frames.py`) stores, for every animation frame, a scale
and a centre offset so characters keep the same size and do not wobble between frames.

## 2.12 Rendering (`js/render/`)

Every frame, for a page:

1. **Backdrop** (`backdrop.js`): the painted background of the world (`fondo-<world>`) scrolled
   with parallax, or layers painted by code (hills, trees, clouds, castles) cached in offscreen
   canvases.
2. **World** (`draw.js`): ground and islands (painted platform images `plat-<world>-N` stretched to
   the walkable span, or code-drawn earth), clouds, brambles, stone doors and rune stones, drops,
   stars, drawn strokes as rainbows/mushrooms/bubbles, enemies, friends, the player, Chispa.
3. **Effects** (`fx.js`): bloom, light pools and colour grading per world; the page is grey until
   its colour comes back.
4. **HUD**: the ink bar (a rainbow), stars found, the page title, hints on signs.

`PLAT_TOP` in `draw.js` says, for each platform picture, how far down from its top edge the
walkable surface is, so feet touch the painted grass instead of floating.

## 2.13 Saving (`localStorage`)

| Key | What | When it is cleared |
|---|---|---|
| `garabatos-partida` | the page reached and the stars, to *Continue the story* | when the keepsake page is reached |
| `garabatos-face` | the Blot's new face drawn by the player | when a new story starts |
| `garabatos-record` | best arcade score | never |
| `garabatos-lang` | language | never |
| `garabatos-muted` | sound off | never |
| `garabatos-peques` | Little ones mode | never |
| `garabatos-juntos` | Play together | never |
| `garabatos-mandos` | swapped controls | never |
| `garabatos-recarga` (session) | the build already reloaded once, so it never loops | end of the browser session |

All saving is inside the player's own browser: there is no server and no personal data leaves
the device.

## 2.14 The arcade (`js/game/arcade.js`)

Endless pages made up as you go from the five worlds, a little harder each time, with every move
and drawing already learned and a small boss every third page. Pages are built from a seed, so a
page is the same while you play it. The player chooses which child runs. The best score is saved.

## 2.15 Languages (`js/engine/i18n.js`)

All interface text lives in `STRINGS.es` and `STRINGS.en`. `t('key', { name })` returns the text in
the current language, filling `{name}`. Texts that belong to one place (signs, story lines) are
written as `{ es: '…', en: '…' }` next to where they are used and read with `tr(obj)`. The
language follows the browser the first time and is then remembered.

## 2.16 Sound

All music and effects are made with code (Web Audio), see [Sound and music](07-sound-and-music.md).
The narrator's voice is recorded audio, see [Voice](05-voice.md).

## Full screen on phones

- **Android (and iPad):** the game asks for full screen when you start, and the Options menu has a
  **Full screen** button.
- **iPhone:** Safari does not let a page go full screen. The game plays full screen only when it is
  opened from its home screen icon. The first time you start in Safari, and from the **Full screen**
  button, the game shows the steps: Share → Add to Home Screen (with "Open as Web App" on) → open it
  from the icon.
- Installed from the home screen, the manifest asks for `fullscreen` (Android) and iOS uses the
  `apple-mobile-web-app-capable` page settings, so there is no address bar.
