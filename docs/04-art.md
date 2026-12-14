# 4. Art

Every picture in Garabatos is optional: if one is missing, the game draws that thing with code.
So art can be replaced one piece at a time, by hand, by a commissioned illustrator, or with any tool.

## 4.1 The style

**Traditional children's storybook illustration in watercolour and gouache**, with fine warm-brown
ink outlines and visible paper texture.

- Light: warm and golden; soft magical sparkles.
- Skies: pastel lavender, pink and peach. Rainbows everywhere.
- Characters: rosy cheeks, freckles, big friendly eyes, gentle smiles. Never scary; the villains
  are mischievous rather than frightening.
- The world, **Garabatia**, is a kingdom inside a storybook: floating islands, waterfalls,
  storybook castles, paper dragons, rivers of rainbow.
- No text, letters or logos inside pictures (except the hand-lettered signature).

The rainbow colours used in code for the six chapters (`RAINBOW` in `js/story/scenes.js`):

| Red | Orange | Yellow | Green | Blue | Violet |
|---|---|---|---|---|---|
| `#e8584f` | `#f39a3c` | `#f5cf45` | `#6cc36a` | `#4f9be0` | `#9a6ad6` |

The reference pictures to keep everyone consistent are `assets/bg/portada-todos.jpg` (the cover,
for style) and `assets/bg/hoja-oficial.jpg` (the official character lineup, for faces, clothes and
heights). Keep them next to you when painting anything new.

## 4.2 The characters

| Character | Look | Height |
|---|---|---|
| The hero (Garabato / Lucas) | messy golden-blond hair, freckles, hoodie with a small rainbow (lilac in the film, light blue in the lineup: pick one and keep it), jeans, sneakers, glowing yellow pencil; inside the book a short navy cape with golden stars | tall |
| Girl one, the brave one | long wavy dark-brown hair, red headband, cream sweater, denim dungarees, red backpack | tall |
| Girl two, the funny one | dark-brown ponytail with a pink scrunchie, pink hoodie, denim shorts, teal backpack | tall |
| Girl three, the dreamer | long dark-brown hair with a lilac flower clip, lilac floral dress | tall |
| The crayon boy, Generosity | golden-blond hair, denim jacket over a cream hoodie, red backpack, a big box of wax crayons | tall |
| The brother | messy **dark-brown** hair, green dinosaur T-shirt, khaki shorts, green backpack | shorter |
| The littlest girl | 3 years old, light-blonde bob with a clip, yellow dress with little stars | small |
| The baby | her baby brother, about 1 year old, soft onesie with stars | smallest |
| Chispa | a tiny glowing origami paper bird made from a child's rainbow drawing | |
| The dragon | Chispa grown big: a paper dragon of folded storybook pages, rainbow-striped wings, kind golden eyes | |
| The old wizard | very old, long white beard, round glasses, folded-paper cap with a red feather, red scarf, robe of patched storybook pages with drawn castles and dragons, ink-stained fingers | |
| The Blot (el Borrón) | huge purple-black ink monster, drippy edges, glowing eyes, sharp grin; menacing but child-safe | |
| Tinterito | small round dark-blue ink blob with a curled top and a cheeky grin | |
| Goterón | round shiny ink drop with a grumpy face | |
| Polilla | fluffy dark-violet ink moth with paper wings and golden veins | |
| Nubarrón | grumpy dark-grey storm cloud dripping ink | |
| Sombrita | small sneaky kitten of purple smoke with yellow eyes | |

## 4.3 Technical rules for every picture

| Kind | Canvas | Background | Format in the game |
|---|---|---|---|
| Film scene | 16:9, at least 1280×720 (paint bigger, e.g. 2560×1440) | full picture | JPEG 1280×720 |
| World background | wide panorama, about 16:9 or wider, bottom fifth a flat strip of ground | full picture, no characters | JPEG, up to 1080 px tall |
| Character / enemy / object | anything, figure large | **flat pure green `#00FF00`**, or magenta `#FF00FF` if the figure has lots of green, or a transparent layer | PNG, trimmed |
| Sprite sheet (animation) | wide, all frames in **one row**, not touching, same scale, feet on the same line | flat green / magenta / transparent | one PNG per frame |
| Platform set | pieces in one row, flat walkable tops | flat magenta | PNG per piece |
| Interface piece (menu, buttons, stick) | pieces in one row, not touching | flat green | WebP |
| Signature lettering | wide, one line | flat green | WebP |

Side-view characters always **face right** (the game flips them). No floor shadows on sprites.

## 4.4 Making pictures by hand

### Traditional (paper)

1. Paint on watercolour paper (hot-press is easiest to scan). Use the lineup as reference.
2. Scan at 600 dpi (a phone scanner app is fine for backgrounds, not for sprites).
3. Open in [GIMP](https://www.gimp.org/) or [Krita](https://krita.org/) (both free):
   - Fix the levels so the paper is warm white, not grey.
   - For sprites and interface pieces: select the figure, delete the paper around it and fill the
     background with pure green `#00FF00` (or leave it transparent and export PNG with alpha).
4. Export PNG.

### Digital (tablet)

1. Use Krita, Procreate or Photoshop with watercolour and gouache brushes, plus a paper texture layer.
2. Ink outlines in warm brown (around `#5a3a22`), not black.
3. Paint each sprite on its own transparent layer; export PNG with transparency.

### Commissioning an illustrator

Give them this chapter, `hoja-oficial.jpg`, `portada-todos.jpg` and the list of pictures you need
from 4.6 with the exact names. Ask for PNG files (transparent or flat green for figures).

## 4.5 Putting pictures into the game

All tools are in `tools/` and print their own help when run without arguments.
They need `pip install pillow numpy` (and `scipy` for sheets whose figures touch).

| What | Command |
|---|---|
| A single sprite, background or texture | `python3 tools/prepare_assets.py <image> <name>` |
| A row of sprites in one image | `python3 tools/prepare_assets.py <image> --sheet name1,name2,name3` |
| The same, cutting at given x positions | `… --sheet names --cuts x1,x2` |
| Animation sheets (`hoja-*.png`) in bulk | `python3 tools/import_sheets.py <folder>` |
| After any new animation frames | `python3 tools/fit_frames.py` (writes `assets/frames.json`) |
| A film scene | `python3 tools/add_scene.py <image> escena-NN` |
| Interface pieces | `python3 tools/prepare_ui.py <image> name1,name2 --size 256 [--round]` |

Then **always** `python3 tools/stamp_versions.py` and check in the browser.

What `prepare_assets.py` does, by name:

| Name starts with | Result |
|---|---|
| `fondo-`, `historia-`, `portada` | JPEG up to 1080 px tall in `assets/bg/` |
| `tierra-` | 512×512 seamless texture JPEG |
| `cerca-`, `nube` | wide transparent PNG (up to 2400×500) |
| `firma-` | wide transparent PNG (up to 1400×400) |
| anything else | transparent PNG sprite (up to 400×320) |

For sprites it finds the background colour in the corners, removes it with soft edges, cleans the
coloured fringe, and trims. A PNG that is already transparent is kept as it is.

`import_sheets.py` knows every animation sheet and its frame count (`SHEETS` at the top of the
file): for example `hoja-lucas-correr.png` → `lucas-correr-1.png … lucas-correr-8.png`. It scales all
frames of a character the same (`SCALE` 0.85, so a child is about 400 px tall) and keeps monster frames
at full size, because monsters are drawn from their box size and big ones are drawn large. It also
drops the specks the green screen leaves and pale marks drawn beside a person (arrows, labels).
Keep the sheets: re-running the import at another scale needs them.

In the game every frame of a monster keeps one scale. For Goterón, Nubarrón and Sombrita one frame
sets the size (`ref` in `FRAMED`, `js/render/draw.js`) and the rest grow or shrink with their own
picture, so a crouch, a puddle or rain changes the shape and not the size. Nubarrón hangs from its
top, so its rain falls below it. Tinterito, Polilla and the Blot's little ones use `POSES` the same
way. Sombrita, Tinterito and the little Blots get a pale halo so they read on the night pages.

## 4.6 Every picture the game uses

Names are what the code asks for; files live under `assets/` as listed in `assets/manifest.json`.

### Characters and creatures (sprite sheets, one row, facing right)

| Sheet file | Frames → names | Poses, in order |
|---|---|---|
| `hoja-lucas-correr` | 8 → `lucas-correr-1..8` | running cycle: contact, down, passing, up, ×2 |
| `hoja-lucas-gestos` | 8 → `lucas-gestos-1..8` | idle ×2, wave up, wave down, crouch, jump up, fall, land |
| `hoja-lucas-caido` | 6 → `lucas-caido-1..6` | trip, sit sad, look up, reach up, pulled up, happy |
| `hoja-amiga1-correr`, `-gestos` | 8 + 8 | as the hero (girl one) |
| `hoja-amiga3-correr`, `-gestos` | 8 + 8 | girl two |
| `hoja-amiga4-correr`, `-gestos` | 8 + 8 | girl three |
| `hoja-amiga5-correr`, `-gestos` | 8 + 8 | the littlest girl |
| `hoja-amigo2-correr`, `-gestos` | 8 + 8 | the blond boy |
| `hoja-hermano-correr`, `-gestos` | 8 + 8 | the brother (paint on magenta) |
| `hoja-hermano-mano` | 6 | runs in, slows, bends, reaches a hand down, pulls up, proud smile |
| `hoja-bebe` | 6 | sit and smile, clap, reach up, laugh, crawl, wave |
| `hoja-bebe-carrito` | 4 | wooden wagon of flowers with the baby, the little girl beside it |
| `hoja-chispa` | 8 | flying loop, perched, happy flutter |
| `hoja-dragon` | 8 | flying loop, gliding (magenta) |
| `hoja-mago` | 4 | asleep as grey stone, waking, handing over the cape, arms open |
| `hoja-borron` | 8 | looming, walk ×2, roar, spit, erase, hurt, shrink to a drop |
| `hoja-tinterito` | 6 | wobble, crouch, jump, in the air, land, attack |
| `hoja-goteron` | 8 | rolling, then squash and splash |
| `hoja-polilla` | 9 | wing-flap loop, dive |
| `hoja-nubarron` | 6 | float, puff up, rain, hurt, shrink, happy white cloud (magenta) |
| `hoja-sombrita` | 8 | sneaking walk ×6, hiss, fade in light |

Single pictures: `amigo-<id>` (a standing portrait of each friend), `amigo-hermano-mano`,
`bola-tinta` (the Blot's ink ball), `zarza-1..3` and `zarza-abierta` (bramble gate, closed and
torn open), `puerta-piedra` (stone door), `runa-apagada` / `runa-encendida` (rune stone, off/on).
Older fallbacks (`garabato-*`, `lucas-quieto`, `lucas-saltar`) are used only if the sheets are missing.

### Worlds

| Name | What | Notes |
|---|---|---|
| `fondo-bosque` | enchanted forest: giant kind trees, glowing mushrooms, fireflies | page 1 |
| `fondo-valle` | rolling hills under rainbows, flower meadows, a river of rainbow | page 2 |
| `fondo-torre` | a tower where stars are made, golden workshops, clouds | page 3 |
| `fondo-islas` | floating islands, waterfalls, stone bridges, pink-gold sky | page 4 |
| `fondo-sombras` | dark blue night forest, glowing crystals, big moon | page 5 |
| `fondo-castillo` | violet castle dripping ink under a stormy sky | page 6 |
| `fondo-colina` | grassy hill under an open sky, wide | the final night sky |
| `portada-todos` | the cover: all the children drawing in a giant book on a hill, space at the top for the title | cover and app icon |
| `hoja-oficial` | the official character lineup | reference only |

All backgrounds: no characters, the **bottom fifth a flat strip of ground**, open sky in the middle.

### Platforms

One sheet per world painted on magenta, pieces not touching: long, short, tiny, a bridge plank, a
small floating piece, with **flat walkable tops**. Cut with
`prepare_assets.py plataformas-bosque.png --sheet plat-bosque-1,plat-bosque-2,…`.
The game uses `plat-<world>-1` (long) and `plat-<world>-2` (short); `plat-nubes-2/3` are clouds.

After adding a platform picture, measure where its walkable top is: open the PNG, find the y of the
grass line, divide by the picture's height, and write it in `PLAT_TOP` in `js/render/draw.js`
(for example `'plat-bosque-1': 0.30`). If feet float above the platform, raise the number; if they
sink, lower it.

### Film scenes

`escena-01` … `escena-39`: see [Story and film](03-story-and-film.md#33-every-line-in-film-order)
for what each one shows. Wide 16:9, characters exactly as in the lineup, emotional film lighting.

### Interface (`assets/ui/`, used from `style.css`)

| File | What |
|---|---|
| `menu-papel.webp` | the menu's paper sheet (stretched with CSS `border-image`, so the middle must be plain) |
| `menu-crema` | cream paper for the ordinary menu buttons |
| `menu-cinta` | the golden ribbon of the main buttons (*Start the story*, *Continue*, *Keep playing*) |
| `menu-lila` | lilac paper of the *Arcade* button |
| `menu-verde` | green paper for an option that is switched on |
| `menu-sello`, `menu-sello-ok` | the round seal of an option, off and on |
| `mando-base`, `mando-pomo` | the thumb stick: base ring with arrows, and the cloud knob |
| `mando-saltar`, `mando-estrella`, `mando-deshacer` | round buttons: jump, star dash, undo |

Make them with `tools/prepare_ui.py` (round buttons with `--round`).

### Signature

`firma-es` ("Tus amigos de familia") and `firma-en` ("Your family friends"): hand-lettered in
rounded rainbow watercolour letters with a cream paper border, a small rainbow and Chispa.
`python3 tools/prepare_assets.py signature.png firma-es`, then convert to WebP for size:
`python3 -c "from PIL import Image; Image.open('assets/sprites/firma-es.png').save('assets/sprites/firma-es.webp', quality=88)"`
and point the manifest entry at the `.webp`.

### Icons

`icons/icon-180.png`, `icon-192.png`, `icon-512.png`: square crops of the cover (`favicon.svg` is a
small drawing in code). Make them with `python3 tools/make_icons.py` (centred square of the cover)
or choose the square: `python3 tools/make_icons.py assets/bg/portada-todos.jpg --box X,Y,SIDE`.
Keep important things inside the middle 80 % (phones round the corners).

## 4.7 How the painted menu stretches (CSS `border-image`)

Menu buttons change width with their text and the screen, but the painted paper must not look
stretched. CSS `border-image` cuts each picture into nine parts: the four corners stay as painted,
the edges stretch in one direction, the middle stretches both ways. In `style.css`:

```css
.menu-main {
  border-image: url("assets/ui/menu-cinta.webp") 30 170 44 170 fill / 10px 56px 15px 56px stretch;
}
```

- `30 170 44 170`: where to cut the picture, in its own pixels, from the top, right, bottom and
  left edges. Everything outside those lines (the ribbon's tails and stars) is never stretched.
- `fill`: also paint the middle part.
- `/ 10px 56px 15px 56px`: how big those border parts are drawn on screen.
- `stretch`: the edges and middle stretch (instead of repeating).

So when you paint a new button: keep decorations in the corners and ends, leave the middle plain,
and after replacing the picture, adjust the four cut numbers to where its decorations end (open it
in an image editor and read the pixel positions). The round option seals (`menu-sello`) and the
controls are plain `background` pictures and need no cutting.

## 4.8 Optional: generating pictures with ChatGPT

The current pictures were generated with **ChatGPT**, in its normal chat, attaching the lineup and the
cover as references. The prompt for every picture is in [the image prompts appendix](appendix-image-prompts.md).

In ChatGPT (or another image generator), attach `hoja-oficial.jpg` and `portada-todos.jpg` and start every
conversation with this message, then ask for one picture at a time:

```
Use the attached official character lineup as the ONLY reference for faces, hair, clothes and
heights, and the attached cover as the reference for art style. Every character must look exactly
like in the lineup in every image of this conversation.

STYLE: Traditional children's storybook illustration in watercolour and gouache with fine
warm-brown ink outlines, soft paper texture, warm golden light, gentle magical sparkles, pastel
lavender, pink and peach skies, rainbows, rosy cheeks and freckles, big friendly eyes, gentle
smiles. The world is Garabatia, a fantasy kingdom inside a storybook. No text, no letters, no
logos, no watermark.

SPRITE SHEET RULES: flat pure green #00FF00 background (magenta #FF00FF if I say so), full body,
side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale,
feet on the same line, no floor shadow.

SCENE RULES: wide 16:9 cinematic storybook scene, emotional film lighting, depth of field.
```

Common problems: hair colours swapped between the blond boy and the brother; the wizard drawn with a
pointed hat (attach his sprite sheet and ask for "exactly like the attached wizard"); misspelled
lettering (ask to fix only the lettering). If the tool starts failing, open a new conversation.
