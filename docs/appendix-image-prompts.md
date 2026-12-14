# Appendix: the prompt for every picture

**All the pictures in the game were generated with ChatGPT**. Most film scenes now come from the Garabatia film itself, so the game and the film look the same (its image generation, in ordinary
ChatGPT conversations, attaching reference pictures). These are the exact prompts used, kept so any
picture can be made again the same way. **None of this is required**: every picture can be painted
by hand instead, following [Art](04-art.md). Each prompt says what the picture must show, so it is
also a brief for an illustrator.

The original working list, in the order the pictures were made (step 1 the lineup,
step 2 the hero, step 3 the backgrounds…), is kept in
[prompts-original-order.txt](prompts-original-order.txt). This appendix contains all of it,
plus the pictures made later.

## How to use them

1. **First the official character lineup.** New conversation, attach the original cover and the
   original lineup, paste the START MESSAGE, then the lineup prompt. Repeat until everyone is right.
   The tool tends to swap two boys' hair: the boy in the denim jacket is **BLOND**, the brother with
   the dinosaur T-shirt is **DARK-BROWN** and shorter. If they come out swapped:
   ```
   Keep this exact image and change only the hair colour of two boys: the boy in the denim jacket must have short golden BLOND hair, and the smaller boy in the green dinosaur t-shirt must have messy DARK-BROWN hair. Everything else stays exactly the same.
   ```
2. **Everything else:** new conversation, attach `hoja-oficial.jpg` and `fondo-bosque.jpg`, paste
   the START MESSAGE, then the prompts one at a time.
3. Save each picture with the name given, then put it in the game ([Art](04-art.md#45-putting-pictures-into-the-game)).
4. If the tool starts failing ("Something went wrong", or the answer disappears), the conversation
   is too long: open a new one and repeat step 2.
5. Backgrounds and platforms have no characters: any new conversation works, even with nothing attached.

Prompts marked **(rebuilt)** were written again from the finished picture, because the original prompt was not kept; they describe the picture in the game, but a new result will differ more than with the others.

## START MESSAGE (paste first in every conversation, with the pictures attached)

```
Use the attached official character lineup as the ONLY reference for faces, hair, clothes and heights, and the attached cover as the reference for art style. Every character must look exactly like in the lineup in every image of this conversation. Follow the hair colours and clothes written below exactly.

STYLE: Traditional children's storybook illustration in watercolour and gouache with fine warm-brown ink outlines, soft paper texture, warm golden light, gentle magical sparkles, pastel lavender, pink and peach skies, rainbows, rosy cheeks and freckles, big friendly eyes, gentle smiles. The world is Garabatia, a fantasy kingdom inside a storybook: floating islands, waterfalls, storybook castles, paper dragons, rivers of rainbow. Beautiful, cosy, hopeful and moving, like a classic fantasy film. No text, no letters, no logos, no watermark.

CHARACTERS:
- The hero: 7-year-old boy, messy golden blond hair, freckles, light-blue hoodie with a small rainbow, jeans, light-blue sneakers, glowing yellow magic pencil. Inside the book he also wears a short navy cape with little golden stars.
- Girl one: long wavy dark-brown hair, red headband, cream sweater, denim dungarees, red backpack.
- Girl two: dark-brown ponytail with pink scrunchie, pink hoodie, denim shorts, teal backpack.
- Girl three: long dark-brown hair with a lilac flower clip, lilac floral dress.
- The blond boy: short golden blond hair, denim jacket over a cream hoodie, red backpack, brown trousers, red sneakers.
- The brother: a younger boy with messy DARK-BROWN hair and brown eyes, green dinosaur t-shirt, khaki shorts, green backpack, green sneakers.
- The little girl: 3 years old, light-blonde short bob with a clip, pastel yellow dress with tiny stars.
- The baby: the little girl's baby brother, a smiling chubby baby about 1 year old, a little tuft of soft hair, rosy cheeks, a soft pastel onesie with tiny stars. He is always close to the little girl.
Heights: the three girls and the blond boy are the tallest; the hero is about the same; the brother is clearly shorter than them but taller than the little girl; the baby is the smallest of all.
- Chispa: a tiny glowing origami paper bird made from a child's rainbow drawing.
- The Blot: the real villain, a huge purple-black ink monster with drippy edges, glowing eyes and a sharp grin, menacing but suitable for children.

SPRITE SHEET RULES (when I ask for a sheet): flat pure green #00FF00 background (magenta #FF00FF if I say so), full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow.

SCENE RULES (when I ask for a scene): wide 16:9 cinematic storybook scene, emotional film lighting, depth of field.

Reply only "OK" to this message; I will ask for each image next.
```

Two endings repeat in many prompts below; they are written out in full every time so each prompt can
be copied alone:

- **Sheet ending:** `Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.`
- **Scene ending:** `Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.`

## Characters

### Official character lineup → `hoja-oficial.png`
```
Create the official character lineup for this story: all the characters standing side by side in one row on a plain warm cream paper background, full body, facing the viewer, relaxed friendly pose, same scale so their real heights can be compared. From left to right: the hero, girl one, girl two, girl three, the blond boy, the brother, the little girl, and the baby sitting on the ground next to the little girl, holding her hand. Chispa the paper bird flies above the hero's shoulder. Clean and clear, every face, hairstyle and outfit easy to read.
```

### The hero: running → `hoja-lucas-correr.png`
```
Sprite sheet of the hero: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The hero: gestures → `hoja-lucas-gestos.png`
```
Sprite sheet of the hero, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The hero: falling and getting up → `hoja-lucas-caido.png`
```
Sprite sheet of the hero, 6 frames: tripping, sitting on the ground a bit sad, looking up, reaching one hand up, being pulled up, standing happy again. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl one (headband): running → `hoja-amiga1-correr.png`
```
Sprite sheet of girl one: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl one: gestures → `hoja-amiga1-gestos.png`
```
Sprite sheet of girl one, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl two (ponytail): running → `hoja-amiga3-correr.png`
```
Sprite sheet of girl two: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl two: gestures → `hoja-amiga3-gestos.png`
```
Sprite sheet of girl two, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl three (lilac dress): running → `hoja-amiga4-correr.png`
```
Sprite sheet of girl three: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Girl three: gestures → `hoja-amiga4-gestos.png`
```
Sprite sheet of girl three, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The crayon boy: running and gestures → `hoja-amigo2-correr.png`, `hoja-amigo2-gestos.png`
Made in the Garabatia film's conversation (film lineup and cover attached), so he matches the film.
```
SPRITE SHEET (not a scene): the crayon boy (curly golden-blond hair, freckles, denim jacket over a grey hoodie, red backpack, brown cargo trousers, red sneakers), exactly as in the lineup, holding his big wooden box of wax crayons under one arm, running cycle, 8 frames in ONE row. Strict SIDE VIEW in profile, facing right, like a classic platform game. Flat pure green #00FF00 background, full body, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow, no motion lines, no scenery. Wide landscape image.
```
```
SPRITE SHEET (not a scene): the crayon boy (same description), exactly as in the lineup, with his big wooden box of wax crayons, 8 frames in ONE row, strict SIDE VIEW in profile facing right, like a classic platform game: 1 standing hugging the box, 2 same with a small breath, 3 waving one hand up with the box under the other arm, 4 waving hand down, 5 crouching before a jump, 6 jumping up holding the box, 7 falling, 8 landing with knees bent. Flat pure green #00FF00 background, full body, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow, no motion lines, no puffs, no scenery. Wide landscape image.
```

### The brother: running → `hoja-hermano-correr.png`
```
Sprite sheet of the brother: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure magenta #FF00FF background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The brother: gestures → `hoja-hermano-gestos.png`
```
Sprite sheet of the brother, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure magenta #FF00FF background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The brother: giving his hand → `hoja-hermano-mano.png`
```
Sprite sheet of the brother, 6 frames: running in, slowing down, bending forward, reaching one hand down to help someone up, pulling up, smiling proudly. Flat pure magenta #FF00FF background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The littlest girl: running → `hoja-amiga5-correr.png`
```
Sprite sheet of the little girl: 8-frame smooth running cycle (contact, down, passing, up, contact other leg, down, passing, up), arms swing opposite to legs, hair and clothes bounce gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The littlest girl: gestures → `hoja-amiga5-gestos.png`
```
Sprite sheet of the little girl, 8 frames: idle breathing 1, idle breathing 2, waving hand up, waving hand down, crouching before a jump, jumping up, falling, landing with knees bent. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The baby → `hoja-bebe.png`
```
Sprite sheet of the baby, 6 frames: sitting and smiling, clapping hands, reaching up with both arms, laughing with eyes closed, crawling, waving. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The baby in his wagon → `hoja-bebe-carrito.png`
```
Sprite sheet: a little wooden wagon full of flowers with the baby sitting inside, smiling and clapping, the little girl walking beside it holding its edge, side view facing right. 4 frames: wheels turning slightly, baby bouncing gently. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Chispa → `hoja-chispa.png`
```
Sprite sheet of Chispa, 8 frames: flying loop of wing beats, perched, happy flutter. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Chispa the dragon → `hoja-dragon.png`
```
Sprite sheet: Chispa grown into a big friendly paper dragon made of colourful folded storybook pages, rainbow-striped wings, kind golden eyes, long tail, big enough for children to ride. 8 frames: flying loop, then gliding. Flat pure magenta #FF00FF background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### The Old Drawing Wizard → `hoja-mago.png`
```
Sprite sheet: the Old Drawing Wizard, a kind very old man with long white beard, round spectacles, ink-stained fingers, robe of patched storybook pages, folded-paper cap, quill behind his ear. 4 poses: asleep and faded grey, waking up, handing over a starry cape, smiling with arms open. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```
Keep this sheet: attach it whenever the wizard appears in a scene, and add *"The wizard must look exactly like the attached wizard"* (otherwise the tool tends to give him a pointed hat).

### The Blot → `hoja-borron.png`
```
Sprite sheet of the Blot, 8 frames: idle looming, walking 1, walking 2, roaring, spitting a blob of ink, erasing with a huge swipe, hurt, shrinking into a tiny drop. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Tinteritos → `hoja-tinterito.png`
```
Sprite sheet: a small round dark-blue ink blob with a curled top and cheeky grin, a minion of the Blot. 6 frames: idle wobble, crouch, jump, in the air, landing splat, attack. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Goterones → `hoja-goteron.png`
```
Sprite sheet: a round shiny ink drop with a grumpy face, a minion of the Blot. 8 frames rolling, then squash and splash. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Polillas (moths) → `hoja-polilla.png`
```
Sprite sheet: a fluffy dark-violet ink moth with paper-like wings and glowing golden veins, a minion of the Blot. 8 frames of wing-flapping loop, plus diving. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Nubarrón (storm cloud) → `hoja-nubarron.png`
```
Sprite sheet: a grumpy dark-grey storm cloud with a frowning face, dripping ink rain, a minion of the Blot. 6 frames: floating, puffing up, raining, hurt, shrinking, turning into a small white happy cloud. Flat pure magenta #FF00FF background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

### Sombritas (shadow kittens) → `hoja-sombrita.png`
```
Sprite sheet: a small sneaky kitten made of purple smoke with glowing yellow eyes, a minion of the Blot. 8 frames: 6-frame sneaking walk, hissing, fading away in light. Flat pure green #00FF00 background, full body, side view facing right, all frames in ONE row, evenly spaced, NOT touching, same size and scale, feet on the same line, no floor shadow. Wide landscape image. Characters exactly as in the official lineup.
```

## World backgrounds

### The Enchanted Forest → `fondo-bosque.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: an enchanted forest with giant kind trees, glowing mushrooms, fireflies, red flowers. Same watercolour storybook style. Wide landscape image.
```

### The Valley of Rainbows → `fondo-valle.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: rolling green hills under big rainbows, orange flower meadows, little waterfalls, a winding river of rainbow. Same watercolour storybook style. Wide landscape image.
```

### The Tower of Stars → `fondo-torre.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: a tall whimsical tower where stars are made, golden workshops, clouds and sunbeams, yellow lanterns. Same watercolour storybook style. Wide landscape image.
```

### The Sky Islands → `fondo-islas.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: floating islands with waterfalls and stone bridges in a pink-gold sky, green meadows, distant paper dragons. Same watercolour storybook style. Wide landscape image.
```

### The grey shore (end of page 5) → `fondo-orilla.jpg`
The last stretch of page 5 fades from the Forest of Shadows into this painting (`worldEnd` in `levels.js`).
```
Wide landscape side-scrolling game background, panorama 16:9, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle. At night, the left side is the edge of a dark blue night forest with glowing blue crystals and will-o-wisps; towards the right the trees open onto a quiet beach where the sea has lost its colour: grey sand, still grey water, little white paper boats stranded on the sand, a big pale moon over the grey sea. Mysterious and a little sad but not scary. Traditional children's storybook illustration in watercolour and gouache, fine warm-brown ink outlines, soft paper texture. No text.
```

### The Forest of Shadows → `fondo-sombras.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: a dark blue night forest with glowing blue crystals, will-o-wisps and a big moon, mysterious but not scary. Same watercolour storybook style. Wide landscape image.
```

### The Blot's Castle → `fondo-castillo.jpg`
```
Wide landscape side-scrolling game background, panorama, no characters, bottom fifth is a flat strip of ground to walk on, open sky in the middle: a looming violet castle dripping with ink under a stormy sky, colours fading to grey around it, a hint of golden light far away. Same watercolour storybook style. Wide landscape image.
```

### The final hill → `fondo-colina.jpg` (rebuilt)
```
Wide landscape storybook painting, no characters: a soft grassy hill with little flowers in the lower part, its top a little left of the centre, under a huge open pastel sky of lavender, pink and peach with soft clouds, plenty of empty sky above for stars and a rainbow. Same watercolour storybook style. Wide 16:9 image.
```

### The cover → `portada-todos.jpg`
```
Wide 16:9 cover: all the children sitting together on a grassy hill drawing in a giant open storybook, the baby on a blanket beside the little girl, rainbows rising into a sky of floating islands, the paper dragon flying above, empty space at the top centre for the title. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

## Platforms

### Enchanted Forest → `plataformas-bosque.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of mossy logs, tree roots and wide mushroom caps, matching an enchanted forest. Same watercolour storybook style. Wide landscape image.
```

### Valley of Rainbows → `plataformas-valle.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of flowery hill tops, rainbow stone arches and round orange stepping stones, matching a rainbow valley. Same watercolour storybook style. Wide landscape image.
```

### Tower of Stars → `plataformas-torre.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of golden star-shaped tiles, wooden balconies and cloud ledges with lanterns, matching a tower of stars. Same watercolour storybook style. Wide landscape image.
```

### Sky Islands → `plataformas-islas.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of floating grassy rocks with dangling roots, fluffy cloud platforms and rope bridges, matching sky islands. Same watercolour storybook style. Wide landscape image.
```

### Forest of Shadows → `plataformas-sombras.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of glowing blue crystal rocks, giant blue mushrooms and moonlit stones, matching a night forest. Same watercolour storybook style. Wide landscape image.
```

### Blot's Castle → `plataformas-castillo.png`
```
Platform sheet on flat pure magenta #FF00FF, side view, pieces not touching: one long, one short, one tiny platform, one bridge plank, one small floating piece, flat walkable tops, soft shadow underneath, made of ink-stained castle bricks, violet stained-glass ledges and broken stone stairs, matching a dark ink castle. Same watercolour storybook style. Wide landscape image.
```

### Moving clouds → `plataformas-nubes.png`
```
Platform sheet on flat pure magenta #FF00FF: fluffy magical clouds tinted with soft rainbow colours, flat on top, tiny sparkles, 5 sizes, not touching. Same watercolour storybook style. Wide landscape image.
```

## Gates and rune stones

### Bramble gate → `zarza-1..3`, `zarza-abierta` (rebuilt)
```
Sprite sheet on flat pure magenta #FF00FF, side view, 4 pieces not touching, same scale: a tall wall of magical thorny brambles made of dark violet ink with tiny glowing purple thorns and a few grey leaves, three slightly different versions, and a fourth one torn open in the middle with golden star sparkles where it was broken. Same watercolour storybook style. Wide landscape image.
```

### Stone door → `puerta-piedra` (rebuilt)
```
A tall heavy stone door in an ancient arch, carved with a faint star rune, mossy edges, front view, full height. Flat pure magenta #FF00FF background, no shadow. Same watercolour storybook style.
```

### Rune stone → `runa-apagada`, `runa-encendida` (rebuilt)
```
Two pieces in one row, not touching: a low round stepping stone with a carved star rune, first grey and asleep, then the same stone with the rune glowing golden and tiny sparkles. Flat pure magenta #FF00FF background, side view, no shadow. Same watercolour storybook style. Wide landscape image.
```

## Film scenes

Every scene ends with the **scene ending**, written out here. The line each scene illustrates is in
[Story and film](03-story-and-film.md#33-every-line-in-film-order).

### 01 · The two brothers → `escena-01.jpg`
```
Scene: a cosy sunny bedroom, the hero and his brother lying on the floor side by side drawing a big rainbow together on a large sheet of paper, crayons everywhere, laughing, the brother leaning his head on the hero's shoulder. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 02 · The bookshop → `escena-02.jpg`
```
Scene: a stormy night, the hero enters an old cosy bookshop full of candles and finds a glowing book with no title. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 03 · The book opens → `escena-03.jpg`
```
Scene: the hero opens the book; the drawings come alive and rise from the pages: floating islands, a castle, paper dragons, rivers of rainbow. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 38 · The friends arrive at the bookshop → `escena-38.jpg`
```
Scene: inside the cosy candle-lit old bookshop on a stormy afternoon, the hero holds the glowing open book on a big wooden table; all his friends have just run in, wet from the rain, and crowd around him, leaning over the pages with wide eyes and open mouths; the brother stands right next to the hero; magical light and tiny drawings float up from the book onto their faces. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 04 · The Blot arrives → `escena-04.jpg`
```
Scene: inside the book, the Blot spreads like a huge purple ink shadow over the kingdom, turning its colours grey. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 05 · Chispa is born → `escena-05.jpg`
```
Scene: Chispa rises glowing from the rainbow drawing the hero made with his brother; the hero looks at it in wonder. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 06 · The old wizard comes out of the book → `escena-06.jpg`
Attach the wizard's sprite sheet (or a picture of him) and the previous version of the scene.
```
Scene: in the cosy candle-lit old bookshop on a stormy afternoon, the glowing open book lies on the wooden table; from between its pages rises the Old Drawing Wizard, faded and greyish as if half erased, only his kind eyes and golden quill still in colour; he leans out of the book and gently places a short navy cape with little golden stars on the hero's shoulders and hands him a glowing yellow magic pencil; Chispa the little paper bird flutters between them; the friends watch from behind the hero in wonder, the little girl next to her baby brother. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style. The wizard must look exactly like the attached wizard: long white beard, round spectacles, folded-paper cap with a red feather, red scarf, robe of patched storybook pages with little drawn castles and dragons. No pointed hat.
```

### 07 · Jumping into the book together → `escena-07.jpg`
```
Scene: the hero, with his starry cape, and all his friends holding hands in a long chain, jumping together into a giant open book full of light, laughing and brave; the brother holds the hero's hand; Chispa the little paper bird leads the way; below them the pages show the colourful kingdom of Garabatia, and at the edges a purple ink shadow starts to creep in. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 08 · The forest without red → `escena-08.jpg`
```
Scene: the hero and Chispa arrive at the enchanted forest; the trees have sleepy faces and every red flower is grey; little ink blobs watch from the bushes. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 09 · Red is back → `escena-09.jpg`
```
Scene: girl one is trapped in a grey bubble; the hero draws colours around it, it bursts, red light floods the forest, they hug and laugh. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 10 · The brave one → `escena-10.jpg`
```
Scene: girl one, brave and determined, leads the way across a glowing red rainbow bridge she just drew over a dark ink river, looking back and reaching out to the hero; Chispa following, the forest glowing red behind them. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 39 · The valley without orange → `escena-39.jpg`
```
Scene: the hero and girl one, hand in hand, step out of the enchanted forest onto a hill above the rainbow valley; the rolling hills, flower meadows and little waterfalls below have lost their orange: the flowers are grey and the river of rainbow has a dull grey stripe; little ink drops roll down the hills; Chispa flies ahead, looking back at them. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 11 · Orange is back → `escena-11.jpg`
```
Scene: girl two is freed from the grey; orange light bursts across the rainbow valley, the children jump for joy. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 12 · The runaway mushrooms → `escena-12.jpg`
```
Scene: girl two, laughing, draws one bouncy mushroom and suddenly there are hundreds bouncing everywhere out of control; she bounces highest of all, the hero, girl one and Chispa bouncing around her, everyone laughing, funny and magical. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 13 · The tower of stars → `escena-13.jpg`
```
Scene: inside the tower where stars are made, ink moths eat the golden light; the hero climbs inside glowing bubbles. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 14 · Yellow is back → `escena-14.jpg`
```
Scene: at the top of the tower girl three is freed; thousands of yellow stars fly out into the sky. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 15 · The dreamer → `escena-15.jpg`
```
Scene: girl three, dreamy and gentle, stands at a tower balcony lighting little star lanterns one by one and sending them into the night sky, the hero and the other girls watching in wonder. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 16 · The fall → `escena-16.jpg`
```
Scene: a grumpy storm cloud breaks the stone bridge between floating islands; the hero falls into the sky. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 17 · The paper dragon → `escena-17.jpg`
```
Scene: Chispa grows into a huge rainbow paper dragon and catches the hero in mid-air; epic and joyful, sunlight breaking through clouds. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 18 · Green is back → `escena-18.jpg`
```
Scene: on a floating island the little girl gently strokes the paper dragon's nose and it purrs happily; she rides at the very front of the dragon, laughing, the other children behind her; green light spreads over the islands. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 19 · The littlest ones guide the dragon → `escena-19.jpg` (rebuilt)
The first version of this scene had no characters (*"the paper dragon flies over the whole kingdom at
sunset, wide and calm"*, see the original list); it was painted again with the little girl and her
brother when line 19 was written for them. This prompt describes the current picture.
```
Scene: the little girl and her baby brother sit together at the very front of the rainbow paper dragon, the baby in her arms, both laughing and pointing the way, the other children holding on behind them, flying over the sky islands at sunset. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 20 · Lost in the dark → `escena-20.jpg`
```
Scene: the hero alone in a dark blue forest; shadow kittens with glowing eyes circle him. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 21, 40, 22, 41 · The crayon boy on the grey shore → `escena-21/40/22/41.jpg`
Taken from the Garabatia film (pictures `pel-34-a`, `pel-35-b`, `pel-36-a`, `pel-37-a`); their prompts are in the film's prompt list.

### 23 · The Blot → `escena-23.jpg`
```
Scene: the Blot, enormous, erases everything in front of his dripping violet castle; all the children stand together, small but brave. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 37 · The brother at the castle gate → `escena-37.jpg` (rebuilt)
```
Scene: at the great gate of the Blot's dripping violet castle, the brother in his green dinosaur t-shirt waits alone, small but brave, holding a crayon like a sword; he sees the hero arriving and his face lights up; a little warm light around the two of them in the grey. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 24 · The brother's hand → `escena-24.jpg`
```
Scene: the hero has fallen in the grey ink; his brother runs in and reaches out his hand, all the friends behind him, warm golden light breaking through. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 25 · The heart → `escena-25.jpg`
```
Scene: all the children together draw a giant glowing heart in the air, each child adding their own colour to it: red, orange, yellow, green, blue and violet; its warm rainbow light fills everything and the Blot shrinks into a tiny drop and vanishes. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 26 · The blank page → `escena-26.jpg`
```
Scene: everything is white like a blank page; only a tiny glowing light floats in the middle, Chispa beside it, the children looking at it. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 27 · Garabatia is born again → `escena-27.jpg`
```
Scene: from a child's drawing the whole kingdom blooms back to life in full colour, the children laughing. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 28 · The new guardian → `escena-28.jpg`
```
Scene: in a cosy room made of books, the Old Drawing Wizard smiles and gently places a glowing golden quill in the hero's hand, naming him the new Guardian of the Colours; the wizard settles peacefully into an armchair of books, at rest; warm golden light, Chispa the paper dragon watching proudly. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 29 · The brothers' hug → `escena-29.jpg`
```
Scene: at the foot of a complete rainbow, the hero hugs his brother tightly, both smiling with eyes closed; the friends watch with tenderness, golden evening light. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 30 · The door back home → `escena-30.jpg`
```
Scene: a door of light opens in a giant page; the friends walk through it back home, the brother and the blond boy looking back one last time; the hero stays in Garabatia, smiling and waving with Chispa the paper dragon beside him, the whole colourful kingdom behind him. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 31 · Lucas paints a rainbow → `escena-31.jpg`
```
Scene: in Garabatia, the hero stands on a hill above the clouds and paints a huge rainbow across the sky with his glowing pencil, smiling happily, his starry cape fluttering, Chispa flying along the rainbow. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 32 · The rainbow at home → `escena-32.jpg`
```
Scene: the real world after the rain, a quiet park with wet grass and puddles; the friends and the brother look up and point at a real rainbow in the sky, smiling with wonder; the little girl holds her baby brother's hand and he is the first to point up at it; soft golden light. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 33 · The hill → `escena-33.jpg`
```
Scene: at night the friends lie on a grassy hill looking up at stars shaped like children's drawings; the baby lies on a soft blanket next to the little girl, his big sister, pointing at the stars with his tiny hand; peaceful and tender. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 35 · The walk → `escena-35.jpg`
```
Scene: golden sunset, all the children walking together along a flowery path, the older ones pulling a little wooden wagon full of flowers with the baby inside, the little girl walking beside him holding his hand, laughing and clapping; the paper dragon flying above. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 34 · The wink → `escena-34.jpg`
```
Scene: at night in a child's bedroom, the glowing storybook rests on a shelf; on its cover the hero smiles and winks, a tiny rainbow shining above him. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

### 36 · The dedication background → `escena-36.jpg`
```
Scene: an open storybook resting on a hill under a deep blue starry sky, a soft rainbow fading into the stars, golden glow, the centre calm and empty with space for children's drawings to float in. No characters. Wide 16:9 cinematic storybook scene, emotional film lighting, depth of field. Characters exactly as in the official lineup, same watercolour style.
```

## Interface

### Menu papers and buttons → `menu-papel`, `menu-crema`, `menu-cinta`, `menu-lila`, `menu-verde`, `menu-sello`, `menu-sello-ok` (rebuilt)
Make each on flat green, one per picture (they are stretched with CSS, so borders matter and the
middle must be plain), then `tools/prepare_ui.py … --keep-shape`.
```
A tall sheet of old cream storybook paper with soft torn edges, a thin hand-painted golden border with tiny stars in the corners and small curls, the middle completely plain. Flat pure green #00FF00 background, front view, no shadow. Same watercolour storybook style.
```
```
A wide rounded button made of cream painted paper with a thin warm-brown ink outline and soft watercolour shading, plain in the middle. Flat pure green #00FF00 background, front view, no text. Same watercolour storybook style.
```
(the same prompt with *lilac* paper for `menu-lila` and *soft green* paper for `menu-verde`)
```
A wide golden ribbon banner with folded tails at both ends and a few tiny stars on the tails, plain in the middle, watercolour and gold ink. Flat pure green #00FF00 background, front view, no text.
```
```
Two small round wax-seal style circles side by side, not touching: one empty cream circle with a golden ink rim, and the same circle with a green tick painted in the middle. Flat pure green #00FF00 background, front view, no text.
```

### Touch controls → `mando-*`
Start with:
```
Use the attached storybook cover and the attached menu buttons as the ONLY reference for art style. I will ask for game control buttons for a phone game; they must look like they belong to the same set as the menu buttons.

STYLE: traditional children's storybook illustration in watercolour and gouache, fine warm-brown ink outlines, soft cream paper texture, warm golden light, gentle sparkles, pastel colours. Round buttons made of thick painted paper discs with a soft rim, slightly raised, friendly and easy to read for small children.

RULES: flat pure green #00FF00 background, each piece separate and NOT touching, all seen straight from the front, no shadows on the background, no text, no letters, no numbers, no logos, no watermark. Wide landscape image.

Reply only "OK".
```
Then `mando-saltar`, `mando-estrella`, `mando-deshacer`:
```
Create 3 round control buttons in ONE row, same size, evenly spaced:
1. JUMP: a sky-blue paper disc with a big white painted arrow pointing up and a tiny rainbow arc above it.
2. STAR DASH: a golden-yellow paper disc with a big glowing five-pointed star and two little motion streaks behind it.
3. UNDO: a soft lilac paper disc with a big curved arrow turning back to the left, drawn like a pencil stroke, with a tiny eraser crumb.
Each symbol bold, centred and clear even when small.
```
Then `mando-base`, `mando-pomo`:
```
Create 2 pieces in ONE row, NOT touching:
1. JOYSTICK BASE: a large flat round ring of cream paper with a soft watercolour rainbow border, four tiny painted arrow marks pointing up, down, left and right just inside the edge, and the centre almost empty and slightly transparent-looking.
2. JOYSTICK KNOB: a smaller round button like a puffy paper cloud disc, white and pale blue, with a soft golden glow and a tiny star in the middle, looking nice to press with a thumb.
The knob should be about half the width of the base.
```
Process: `python3 tools/prepare_ui.py buttons.png mando-saltar,mando-estrella,mando-deshacer --size 256 --round`
and `python3 tools/prepare_ui.py stick.png mando-base,mando-pomo --size 320 --round`.

## The signature of the dedication → `firma-es`, `firma-en`

Attach the cover, then:
```
Use the attached storybook cover ONLY as the reference for art style. I will ask you for two hand-lettered titles that must look like a matching pair: same letter style, same colours, same size and same decoration.

STYLE: the same traditional children's storybook illustration in watercolour and gouache as the cover, with fine warm-brown ink outlines and soft paper texture. Rounded, friendly, slightly playful hand-drawn letters, as if painted by a children's book illustrator, filled with soft watercolour washes in rainbow colours from red to violet, with warm golden light and gentle magical sparkles. A small rainbow arching softly over the words and a tiny glowing origami paper bird resting on the last letter.

LAYOUT: centred, on ONE line, with generous empty space around it. Flat pure green #00FF00 background, no shadows on the background, nothing else in the image. No other text, no logos, no watermark. Wide landscape image.

Reply only "OK".
```
```
Create the first title. It reads exactly: "Tus amigos de familia" — spelled exactly like that, in Spanish, with no other words.
```
```
Now create the second title, matching the first one exactly in style, colours, size and decoration. It reads exactly: "Your family friends" — spelled exactly like that, in English, with no other words.
```
If a letter is wrong: *Keep this exact image and fix only the lettering so it reads exactly "…". Everything else stays the same.*

## Extras outside the game

### Lucas under the rainbow, with his name (poster or phone wallpaper)
Attach `hoja-oficial.jpg`, `portada-todos.jpg` and the signature picture:
```
Use the attached official character lineup as the ONLY reference for the boy's face, hair and clothes, the attached cover as the reference for art style, and the attached "Tus amigos de familia" lettering as the reference for the lettering style.

Create an illustration in three parts, from top to bottom:

TOP: a big beautiful rainbow arching across the whole sky, painted in soft watercolour with gentle glowing edges, from red to violet, with soft pink and white clouds at both ends and little golden sparkles. Chispa, a tiny glowing origami paper bird, flies along the rainbow.

MIDDLE: the hero alone, a 7-year-old boy with messy golden blond hair, freckles, big friendly eyes and a warm happy smile, light-blue hoodie with a small rainbow, jeans, light-blue sneakers, a short navy cape with little golden stars, holding his glowing yellow magic pencil up towards the rainbow, standing on a soft grassy hill full of little flowers. Pastel lavender, pink and peach sky, warm golden light.

BOTTOM: the name "Lucas" hand-lettered in exactly the same style as the attached lettering: rounded, friendly, slightly playful letters filled with soft rainbow watercolour, fine warm-brown ink outlines, a cream paper border around the letters, a small golden star and gentle swirls underneath. Spell it exactly "Lucas", with no other words.

STYLE: traditional children's storybook illustration in watercolour and gouache with fine warm-brown ink outlines and soft paper texture, rosy cheeks, cosy, hopeful and tender, exactly like the cover. He must look exactly like the hero in the lineup.

Portrait format 4:5. No other text, no logos, no watermark.
```
For a phone wallpaper, replace `Portrait format 4:5` with `Tall portrait format 9:16`.
