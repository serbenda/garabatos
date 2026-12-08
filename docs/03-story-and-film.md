# 3. Story and film

## 3.1 The story

Garabato, a fair-haired boy who fills everything with colour with his little brother, finds a
glowing book with no name in an old bookshop. Inside is Garabatia, a kingdom made of drawings, and
the Blot, an ink monster, is eating its colours. An old wizard gives him a starry cape and a magic
pencil. He and his friends jump into the book, but the Blot scatters them across the pages.

Each page brings back one colour of the rainbow and one friend:

| Page | World | Colour | Friend (who they are) | New move |
|---|---|---|---|---|
| 1 | The Enchanted Forest | red | girl one, the brave one (`amiga1`) | walk, jump, the three drawings |
| 2 | The Valley of Rainbows | orange | girl two, the funny one (`amiga3`) | double jump |
| 3 | The Tower of Stars | yellow | girl three, the dreamer (`amiga4`); the wizard wakes | glide, spiral of wind |
| 4 | The Sky Islands | green | the littlest girl and her baby brother (`amiga5`); Chispa becomes a dragon | star dash |
| 5 | The Forest of Shadows | blue | the blond boy, the light (`amigo2`) | star stomp, heart of friends |
| 6 | The Blot's Castle | violet | the brother (`hermano`), who gives him his hand | super jump |

After the battle, everything goes white like a new page; the player draws the first thing, and
Garabatia is born again. The wizard names Garabato the new guardian; his friends go home and he
stays in the book. Only then is his real name told: Lucas. *When you see a rainbow, it's Lucas
drawing for you from Garabatia.*

Rules the story keeps:

- It never mentions illness or death. The goodbye is told as staying in Garabatia.
- The only real name is **Lucas**, and only from line 31 on. Everyone else is described, never named
  ("the littlest one", "his little brother").
- The brother is the thread: at the start (they draw together), at the end of the battle (his hand)
  and at the goodbye.

## 3.2 How the film is built

The film lives in **`js/story/scenes.js`**:

- `LINES`: one subtitle per scene number, in Spanish and English. `{name}` becomes Garabato or
  Scribble. Line 36 (the dedication) has two parts split by `|`: the message and the signature.
- `CHAPTERS`: for each page, which scenes open it (`intro`) and close it (`outro`).
- `prologueScenes()`, `finaleBattle()`, `finaleReborn()`, `finaleHome()`, `dedication()`: the fixed
  sequences.
- `shot(n)` turns a scene number into a film card: picture `escena-NN`, its line, and how long it
  lasts (from the length of the text: between 4.2 and 8 seconds).

Each chapter also gets a **title card** ("Chapter 3 · The Tower of Stars") over its first picture,
with a little rainbow arc showing how many colours are back.

While a scene is on screen:

1. Its line is shown as a subtitle and the narrator reads `assets/voz/<lang>/linea-NN.m4a`.
2. The scene stays up **as long as the voice lasts** (its end keeps moving while the narrator speaks).
3. If its picture has not finished loading, the film waits (up to 20 s) with a "Loading the
   picture…" sign instead of showing a dark screen.
4. A tap moves on (after 0.6 s, so a double tap doesn't skip two scenes).

*Watch the film* (menu) plays everything from the prologue to the home scenes, without playing.

## 3.3 Every line, in film order

### Prologue (before page 1)

| # | Picture | Spanish | English |
|---|---|---|---|
| 1 | escena-01.jpg | Había una vez un niño rubio que lo llenaba todo de colores con su hermano pequeño… Sus amigos le llamaban Garabato. | Once upon a time there was a fair-haired boy who filled everything with colour with his little brother… His friends called him Scribble. |
| 2 | escena-02.jpg | A Garabato le encantaban los cuentos. Una tarde de tormenta, buscando uno nuevo para leer con su hermano, entró en una librería muy antigua… y encontró un libro sin nombre que brillaba entre los demás. | Scribble loved stories. One stormy afternoon, looking for a new one to read with his brother, he stepped into a very old bookshop… and found a book with no name, glowing among the others. |
| 3 | escena-03.jpg | Al abrirlo, los dibujos se levantaron de las páginas: era Garabatia, un reino hecho de dibujos. | When he opened it, the drawings rose from the pages: it was Garabatia, a kingdom made of drawings. |
| 38 | escena-38.jpg | Corrió a llamar a sus amigos: «¡Venid, tenéis que ver esto!» Y todos fueron llegando, hasta la pequeña y su hermanito. | He ran to call his friends: “Come quick, you have to see this!” And one by one they all arrived, even the littlest one and her baby brother. |
| 4 | escena-04.jpg | Pero cuando todos se asomaron, vieron que algo estaba borrando sus colores: el Borrón. | But when they all looked in, they saw that something was erasing its colours: the Blot. |
| 5 | escena-05.jpg | Del arcoíris que había pintado con su hermano, y que siempre llevaba consigo, nació una lucecita: Chispa. | From the rainbow he had painted with his brother, the one he always carried with him, a little light was born: Chispa. |
| 6 | escena-06.jpg | De entre las páginas asomó un viejo mago, casi borrado. Le dio una capa de estrellas y un lápiz mágico: «Solo un niño que dibuja puede devolverle los colores.» | From between the pages peeped an old wizard, almost erased. He gave him a starry cape and a magic pencil: “Only a child who draws can bring its colours back.” |
| 7 | escena-07.jpg | Garabato y sus amigos se dieron la mano y saltaron dentro del libro. Pero el Borrón sopló y los repartió por las páginas. | Scribble and his friends held hands and jumped into the book. But the Blot blew, and scattered them across the pages. |

### Page 1 · The Enchanted Forest: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 8 | escena-08.jpg | El Borrón se había llevado el rojo del bosque. | The Blot had taken the forest's red. |

### Page 1: outro (red is back)

| # | Picture | Spanish | English |
|---|---|---|---|
| 9 | escena-09.jpg | ¡El rojo ha vuelto! | The red is back! |
| 10 | escena-10.jpg | Ella siempre iba delante: la más valiente. | She always led the way: the bravest of all. |

### Page 2 · The Valley of Rainbows: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 39 | escena-39.jpg | Más allá del bosque, el valle de los arcoíris se había quedado sin naranja. | Beyond the forest, the valley of rainbows had lost its orange. |

### Page 2: outro (orange)

| # | Picture | Spanish | English |
|---|---|---|---|
| 11 | escena-11.jpg | ¡El naranja ha vuelto! | The orange is back! |
| 12 | escena-12.jpg | Con ella, hasta las setas se reían. | With her around, even the mushrooms laughed. |

### Page 3 · The Tower of Stars: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 13 | escena-13.jpg | Allí se fabricaban las estrellas del cielo. | That is where the stars of the sky were made. |

### Page 3: outro (yellow)

| # | Picture | Spanish | English |
|---|---|---|---|
| 14 | escena-14.jpg | ¡El amarillo ha vuelto! Y el viejo mago, al que el Borrón había convertido en piedra, despertó por fin. | The yellow is back! And the old wizard, whom the Blot had turned to stone, finally woke up. |
| 15 | escena-15.jpg | Ella conocía el nombre de cada estrella. | She knew the name of every star. |

### Page 4 · The Sky Islands: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 16 | escena-16.jpg | Y entonces… el puente se rompió. | And then… the bridge broke. |
| 17 | escena-17.jpg | ¡Chispa! | Chispa! |

### Page 4: outro (green)

| # | Picture | Spanish | English |
|---|---|---|---|
| 18 | escena-18.jpg | ¡El verde ha vuelto! La más pequeña acarició al dragón… y él se puso a ronronear. | The green is back! The littlest one stroked the dragon… and he began to purr. |
| 19 | escena-19.jpg | La pequeña y su hermanito guiaban al dragón: eran la ternura de todos. | The littlest one and her baby brother guided the dragon: they were everyone’s tenderness. |

### Page 5 · The Forest of Shadows: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 20 | escena-20.jpg | Todo estaba oscuro… | Everything was dark… |

### Page 5: outro (blue)

| # | Picture | Spanish | English |
|---|---|---|---|
| 21 | escena-21.jpg | …hasta que apareció una luz. ¡El azul ha vuelto! | …until a light appeared. The blue is back! |
| 22 | escena-22.jpg | Él era la luz: con él, hasta la noche se llenaba de estrellas. | He was the light: with him, even the night filled with stars. |

### Page 6 · The Blot's Castle: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 23 | escena-23.jpg | El Borrón lo quería borrar todo. | The Blot wanted to erase everything. |
| 37 | escena-37.jpg | En la puerta del castillo le esperaba su hermano pequeño, el de los dinosaurios. Juntos, como siempre. | At the castle gate his little brother was waiting, the one who loved dinosaurs. Together, as always. |

### After the battle

| # | Picture | Spanish | English |
|---|---|---|---|
| 24 | escena-24.jpg | Pero su hermano pequeño le tendió la mano, como siempre. ¡El violeta ha vuelto! Nadie se queda solo. | But his little brother held out his hand, as always. The violet is back! No one is ever left alone. |
| 25 | escena-25.jpg | El Borrón puede quitar los colores… pero nunca podrá borrar a quienes queremos. | The Blot can take away colours… but it can never erase the ones we love. |
| 26 | escena-26.jpg | Todo quedó en blanco, como una página nueva. Dibuja tú lo primero. | Everything went white, like a new page. You draw the first thing. |

### Rebirth (after drawing the Blot a new face)

| # | Picture | Spanish | English |
|---|---|---|---|
| 27 | escena-27.jpg | Y Garabatia volvió a nacer. | And Garabatia was born again. |
| 28 | escena-28.jpg | El viejo mago le dio su pluma de oro: Garabatia tenía un nuevo guardián, Garabato. | The old wizard gave him his golden quill: Garabatia had a new guardian, Scribble. |
| 29 | escena-29.jpg | Garabato abrazó a su hermano: «Ven a verme cuando quieras.» | Scribble hugged his brother: “Come and see me whenever you like.” |
| 30 | escena-30.jpg | Sus amigos volvieron a casa. Garabato se quedó en Garabatia: «Cada vez que abras el libro, estaré aquí.» | His friends went back home. Scribble stayed in Garabatia: “Every time you open the book, I will be here.” |
| 31 | escena-31.jpg | Aquel niño que lo llenaba todo de colores se llamaba Lucas. | That boy who filled everything with colour was called Lucas. |

### Home (after the night sky)

| # | Picture | Spanish | English |
|---|---|---|---|
| 32 | escena-32.jpg | Cuando veas un arcoíris… es Lucas dibujando para ti desde Garabatia. | When you see a rainbow… it's Lucas drawing for you from Garabatia. |
| 33 | escena-33.jpg | Y el más pequeño fue el primero en señalar las estrellas. | And the littlest one was the first to point at the stars. |
| 35 | escena-35.jpg | Y siguieron caminando juntos, como siempre. | And they kept walking together, as always. |
| 34 | escena-34.jpg | Esta historia no se acaba nunca: sigue cada vez que alguien dibuja. | This story never ends: it goes on every time someone draws. |

### Dedication (after the drawing for Lucas; no voice)

| # | Picture | Spanish | English |
|---|---|---|---|
| 36 | escena-36.jpg | Lucas, cada vez que veamos un arcoíris sabremos que estás dibujando. Te queremos. / Tus amigos de familia | Lucas, every time we see a rainbow we'll know you're drawing. We love you. / Your family friends |

## 3.4 How to change a line

1. Open `js/story/scenes.js` and change the text in `LINES` (Spanish **and** English).
2. Make the voice say the same: record or generate the line again ([Voice](05-voice.md)) and replace
   `assets/voz/es/linea-NN.m4a` and `assets/voz/en/linea-NN.m4a`.
   If you cannot record yet, **delete** the old recordings of that line: the scene then shows the
   subtitle without a voice, which is better than a voice saying something else.
3. Update the line in `tools/voz_mago.py` too, if you generate voices with it.
4. `python3 tools/stamp_versions.py`, `npm test`, and watch the scene on a phone held both ways to
   check the subtitle fits (three lines at most).

## 3.5 How to add a scene

1. Paint or obtain the picture (see [Art](04-art.md#film-scenes)): 16:9, at least 1280×720.
2. Add it: `python3 tools/add_scene.py my-picture.png escena-40`
   (crops to 16:9, resizes to 1280×720 JPEG and registers it in `assets/manifest.json`).
3. Give it a line in `LINES` (`40: { es: '…', en: '…' },`).
4. Put the number where it belongs: in `prologueScenes()`, in a chapter's `intro`/`outro` in
   `CHAPTERS`, or in one of the finale lists.
5. If it is one of the first scenes of the film, add it to the early-loading rule in
   `js/engine/assets.js` (the line that matches `escena-(0[1-3]|38)`).
6. Record the voice as `linea-40.m4a` in both languages.
7. Stamp, test, and watch the whole film once.

## 3.6 The ending in detail

After the Blot is caught in the rainbow bubble:

1. **Film:** the brother's hand (24), the heart of every colour (25), the white page (26).
2. **Redraw** (`js/story/finale.js`): the Blot, small and sad, waits for a new face. The player
   draws it; it is saved (`garabatos-face`) and the Blot becomes a friend.
3. **Film:** rebirth (27–31). Line 31 names Lucas.
4. **Sky:** night falls over the painted hill (`fondo-colina`); one star is painted for every
   hidden star the player found; a watercolour rainbow grows from the hill and Lucas climbs it
   while the friends wave.
5. **Film:** home (32, 33, 35, 34).
6. **Credits:** the friends, one by one.
7. **Gift:** the player draws a picture for Lucas.
8. **Film:** the dedication (36), with the painted signature `firma-es` / `firma-en`.
9. **Keepsake:** a printable page with the Blot's new face, Garabato and the player's drawings; the
   player can write their name, save the image or print it. Progress is cleared here, so the next
   time the story starts from the beginning.
