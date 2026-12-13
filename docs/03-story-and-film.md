# 3. Story and film

## 3.1 The story

Garabato, a fair-haired boy who fills everything with colour with his little brother, finds a
glowing book with no name in an old bookshop. Inside is Garabatia, a kingdom made of drawings, and
the Blot, an ink monster, is eating its colours. An old wizard gives him a starry cape and a magic
pencil. He and his friends jump into the book, but the Blot scatters them across the pages.

Each page brings back one colour of the rainbow and one friend:

| Page | World | Colour | Friend (who they are) | New move |
|---|---|---|---|---|
| 1 | The Enchanted Forest | red | girl one, Courage (`amiga1`) | walk, jump, the three drawings |
| 2 | The Valley of Rainbows | orange | girl two, Joy (`amiga3`) | double jump |
| 3 | The Tower of Stars | yellow | girl three, Imagination (`amiga4`); the wizard wakes | glide, spiral of wind |
| 4 | The Sky Islands | green | the littlest girl, Kindness, and her baby brother, Curiosity (`amiga5`); Chispa becomes a dragon | star dash |
| 5 | The Forest of Shadows (ends on the grey shore) | blue | the crayon boy, Generosity (`amigo2`) | star stomp, heart of friends |
| 6 | The Blot's Castle | violet | the brother, Loyalty (`hermano`), who gives him his hand | super jump |

After the battle, everything goes white like a new page; the player draws the first thing, and
Garabatia is born again. The wizard names Garabato the new guardian; his friends go home and he
stays in the book. Only then is his real name told: Lucas. *When you see a rainbow, it's Lucas
drawing for you from Garabatia.*

Rules the story keeps:

- It never mentions illness or death. The goodbye is told as staying in Garabatia.
- The only real name is **Lucas**, and only from line 31 on. Everyone else is described ("the littlest
  one", "his little brother"), and each friend earns the name of a quality: Courage, Joy, Imagination,
  Kindness, Generosity, Loyalty, Curiosity.
- No child is ever the bad one: what each friend overcomes comes from the Blot (it took the laughter,
  the colours) or is something everyone feels (the dark, shyness), never a fault.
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

Most pictures and lines come from the Garabatia film (same scenes, same narrator), so the game and the film tell the story the same way.

### Prologue (before page 1)

| # | Picture | Spanish | English |
|---|---|---|---|
| 1 | escena-01.jpg | Había una vez un niño rubio que lo llenaba todo de colores con su hermano pequeño… Sus amigos le llamaban Garabato. | Once upon a time there was a fair-haired boy who filled everything with colour with his little brother… His friends called him Scribble. |
| 2 | escena-02.jpg | A Garabato le encantaban los cuentos. Una tarde de tormenta, buscando uno nuevo para leer con su hermano, entró en una librería muy antigua… y encontró un libro sin nombre que brillaba entre los demás. | Scribble loved stories. One stormy afternoon, looking for a new one to read with his brother, he stepped into a very old bookshop… and found a book with no name, glowing among the others. |
| 3 | escena-03.jpg | Al abrirlo, los dibujos se levantaron de las páginas: era Garabatia, un reino hecho de dibujos. | When he opened it, the drawings rose from the pages: it was Garabatia, a kingdom made of drawings. |
| 44 | escena-44.jpg | Corrió a buscar a todos sus amigos: «¡Venid, tenéis que ver esto!». | He ran to fetch all his friends: “Come quick, you have to see this!” |
| 38 | escena-38.jpg | Fueron llegando todos. La niña de la diadema roja se quedó un momento en la puerta, porque dentro estaba muy oscuro. La niña de la coleta llegó empapada por la lluvia. La niña del vestido de flores traía un cuaderno, guardado como un tesoro. El niño de las ceras llegó con su caja enorme, cuidándola mucho. La más pequeña llegó de la mano de alguien, como siempre, con su hermanito escondido detrás. Y dentro, junto a Garabato, los esperaba su hermano, que no se separaba de él, como siempre. | One by one they all arrived. The girl with the red headband stayed at the door for a moment, because it was very dark inside. The girl with the ponytail arrived soaked by the rain. The girl in the flowery dress carried a notebook, kept like a treasure. The boy with the crayons arrived with his enormous box, taking great care of it. The littlest girl came holding someone's hand, as always, with her baby brother hiding behind her. And inside, right beside Scribble, his brother was waiting for them, never leaving his side, as always. |
| 4 | escena-04.jpg | Pero cuando se asomaron al libro, vieron que algo estaba borrando los colores: el Borrón. | But when they looked into the book, they saw that something was erasing the colours: the Blot. |
| 5 | escena-05.jpg | Del arcoíris que Garabato había pintado con su hermano, y que siempre llevaba consigo, nació una lucecita: Chispa. | From the rainbow Scribble had painted with his brother, the one he always carried with him, a little light was born: Chispa. |
| 6 | escena-06.jpg | De entre las páginas asomó un viejo mago, casi borrado: hacía tanto que nadie decía su nombre que ya nadie lo recordaba. Le dio a Garabato su capa de estrellas y su lápiz mágico: «Solo un niño que dibuja puede devolverle los colores». | From between the pages peeped an old wizard, almost erased: it had been so long since anyone said his name that nobody remembered it. He gave Scribble his starry cape and his magic pencil: “Only a child who draws can bring its colours back.” |
| 7 | escena-07.jpg | «Yo lo arreglo», dijo Garabato. Se dieron la mano y saltaron dentro del libro. Pero el Borrón sopló, los repartió por las páginas… y convirtió al viejo mago en piedra. | “I'll fix it,” said Scribble. They held hands and jumped into the book. But the Blot blew, scattered them across the pages… and turned the old wizard into stone. |

### Page 1 · The Enchanted Forest: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 8 | escena-08.jpg | El Borrón se había llevado el rojo del bosque. Allí tropezó la niña de la diadema roja, que aquel día tenía mucho miedo. | The Blot had taken the red from the forest. That is where the girl with the red headband tumbled down, and that day she was very scared. |

### Page 1: outro (red is back)

| # | Picture | Spanish | English |
|---|---|---|---|
| 9 | escena-09.jpg | Ella temblaba… pero se puso delante de las setas. Dio un paso. Y luego otro. ¡El rojo ha vuelto! | She was trembling… but she stood in front of the mushrooms. She took one step. And then another. The red is back! |
| 10 | escena-10.jpg | Tenía miedo, pero dio el primer paso. Desde ese día, en Garabatia la llaman Valentía. | She was scared, but she took the first step. Ever since that day, in Garabatia they call her Courage. |

### Page 2 · The Valley of Rainbows: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 39 | escena-39.jpg | Más allá del bosque, el valle de los arcoíris se había quedado sin naranja, y con él se habían ido las ganas de reír. A la niña de la coleta todo le salía mal, y estaba muy triste. | Beyond the forest, the valley of rainbows had lost its orange, and with it the wish to laugh had gone too. Everything went wrong for the girl with the ponytail, and she was very sad. |

### Page 2: outro (orange)

| # | Picture | Spanish | English |
|---|---|---|---|
| 45 | escena-45.jpg | Entonces la Valentía resbaló y acabó sentada en un charco. En vez de ponerse triste, se echó a reír de sí misma. | Then Courage slipped and landed sitting in a puddle. Instead of getting sad, she burst out laughing at herself. |
| 11 | escena-11.jpg | La niña de la coleta la miró… y se le escapó una risa. Luego otra. Y el valle entero se rio con ellas. ¡El naranja ha vuelto! | The girl with the ponytail looked at her… and a giggle slipped out. Then another. And the whole valley laughed with them. The orange is back! |
| 12 | escena-12.jpg | Descubrió que, cuando algo sale mal, reírse lo arregla casi todo. Desde ese día la llaman Alegría. | She found out that when something goes wrong, a laugh fixes almost everything. Ever since that day they call her Joy. |

### Page 3 · The Tower of Stars: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 13 | escena-13.jpg | Siguiendo el camino del arcoíris llegaron a la torre de las estrellas, en lo alto de una colina. Allí se fabricaban las estrellas del cielo, pero el Borrón se había llevado el amarillo: estaban apagadas y nadie recordaba sus nombres. Y allí, sentada sola entre las estrellas apagadas, encontraron a la niña del vestido de flores. Dibujaba algo en su cuaderno… y al verlos llegar, lo cerró con cuidado. | Following the rainbow path, they reached the tower of the stars at the top of a hill. That was where the stars of the sky were made, but the Blot had taken the yellow: they had gone out and nobody remembered their names. And there, sitting all alone among the dark stars, they found the girl in the flowery dress. She was drawing something in her notebook… and when she saw them coming, she gently closed it. |

### Page 3: outro (yellow)

| # | Picture | Spanish | English |
|---|---|---|---|
| 14 | escena-14.jpg | Abrió el cuaderno y leyó en voz alta un nombre para cada estrella. Y se fueron encendiendo, una a una. ¡El amarillo ha vuelto! | She opened the notebook and read out a name for every star. And they lit up, one by one. The yellow is back! |
| 15 | escena-15.jpg | Al fondo estaba el viejo mago de piedra. Ella le imaginó un nombre, el más bonito del cuaderno, y el mago despertó: «Hacía mucho que nadie me llamaba». Desde ese día a ella la llaman Imaginación. | At the back stood the old stone wizard. She imagined a name for him, the loveliest one in her notebook, and the wizard woke up: “It's been so long since anyone called me.” Ever since that day they call her Imagination. |

### Page 4 · The Sky Islands: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 16 | escena-16.jpg | Y entonces… el puente se rompió. | And then… the bridge broke. |
| 17 | escena-17.jpg | ¡Chispa! Se hizo grande, muy grande… hasta convertirse en un dragón de papel, y los recogió a todos antes de caer. Pero al verlo tan enorme, todos se asustaron. Todos menos ella. | Chispa! She grew big, very big… until she became a paper dragon, and caught them all before they fell. But seeing her so huge, everyone got scared. Everyone except her. |

### Page 4: outro (green)

| # | Picture | Spanish | English |
|---|---|---|---|
| 18 | escena-18.jpg | Se acercó despacito y le acarició el hocico. Su hermanito asomó la cabeza por detrás de ella, también por primera vez, y le ofreció al dragón una cera de colores. Y el dragón se puso a ronronear: era Chispa. ¡El verde ha vuelto! | She tiptoed closer and stroked its nose. Her baby brother peeked out from behind her, for the first time too, and offered the dragon a crayon. And the dragon began to purr: it was Chispa. The green is back! |
| 19 | escena-19.jpg | Por primera vez, era ella quien cuidaba. Desde ese día la llaman Ternura. Chispa volvió a hacerse pequeñita para caber en su mano, y el bebé se guardó la cera en el bolsillo. | For the first time, she was the one taking care. Ever since that day they call her Kindness. Chispa became tiny again to fit in her hand, and the baby tucked the crayon into his pocket. |

### Page 5 · The Forest of Shadows: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 20 | escena-20.jpg | Todo estaba oscuro… | Everything was dark… |

### Page 5: outro (blue, on the grey shore)

| # | Picture | Spanish | English |
|---|---|---|---|
| 21 | escena-21.jpg | En la orilla estaba el niño de las ceras, abrazado a su caja. Cuando llegó el Borrón, él había salvado todos los azules, y los cuidaba tanto que le daba miedo que se acabaran. | On the shore sat the boy with the crayons, hugging his box. When the Blot came, he had saved every blue, and he cared for them so much that he was afraid they would run out. |
| 40 | escena-40.jpg | Un barquito pequeño lo miraba. Él dudó… y sacó una cera azul. Pintó una ola. Luego otra. Y otra más. | A little boat was looking at him. He hesitated… and took out a blue crayon. He drew a wave. Then another. And another. |
| 22 | escena-22.jpg | Y pasó algo mágico: cuanto más pintaba, más ceras le quedaban en la caja. ¡El azul ha vuelto! | And something magical happened: the more he drew, the more crayons were left in his box. The blue is back! |
| 41 | escena-41.jpg | Descubrió que lo que se comparte no se acaba. Desde ese día lo llaman Generosidad. | He found out that what you share never runs out. Ever since that day they call him Generosity. |

### Page 6 · The Blot's Castle: intro

| # | Picture | Spanish | English |
|---|---|---|---|
| 23 | escena-23.jpg | El Borrón lo quería borrar todo. | The Blot wanted to erase everything. |
| 37 | escena-37.jpg | En la puerta del castillo, solo, esperaba el hermano pequeño de Garabato, abrazado a su dinosaurio. «Mi hermano siempre viene», se repetía. | At the castle gate, all alone, Scribble's little brother was waiting, hugging his dinosaur. “My brother always comes,” he kept telling himself. |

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
| 43 | escena-43.jpg | Garabato le dio a su hermano el lápiz mágico: «Ahora dibujas tú. Y vas tú delante». | Scribble gave his brother the magic pencil: “Now you draw. And you go first.” |
| 29 | escena-29.jpg | Le abrazó fuerte: «Ven a verme cuando quieras». | He hugged him tight: “Come and see me whenever you want.” |
| 30 | escena-30.jpg | Sus amigos volvieron a casa, cada uno con su cualidad, y esta vez el hermano pequeño iba el primero. Garabato se quedó en Garabatia: «Cada vez que abras el libro, estaré aquí». | His friends went home, each with their own quality, and this time the little brother led the way. Scribble stayed in Garabatia: “Every time you open the book, I'll be here.” |
| 31 | escena-31.jpg | Aquel niño que lo llenaba todo de colores se llamaba Lucas. | That boy who filled everything with colour was called Lucas. |

### Home (after the night sky)

| # | Picture | Spanish | English |
|---|---|---|---|
| 32 | escena-32.jpg | Cuando veas un arcoíris… es Lucas dibujando para ti desde Garabatia. | When you see a rainbow… it's Lucas drawing it for you from Garabatia. |
| 33 | escena-33.jpg | Y la Curiosidad fue la primera en señalar las estrellas. | And Curiosity was the first to point at the stars. |
| 35 | escena-35.jpg | Y siguieron caminando juntos, como siempre. | And they went on walking together, as always. |
| 34 | escena-34.jpg | Esta historia no se acaba nunca: sigue cada vez que alguien dibuja. | This story never ends: it carries on every time someone draws. |

### Dedication (after the drawing for Lucas; no voice)

| # | Picture | Spanish | English |
|---|---|---|---|
| 36 | escena-36.jpg | Lucas, cada vez que veamos un arcoíris sabremos que estás dibujando. Te queremos.|Tus amigos de familia | Lucas, every time we see a rainbow we'll know you're drawing. We love you.|Your family friends |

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
3. Give it a line in `LINES` (`46: { es: '…', en: '…' },`).
4. Put the number where it belongs: in `prologueScenes()`, in a chapter's `intro`/`outro` in
   `CHAPTERS`, or in one of the finale lists.
5. If it is one of the first scenes of the film, add it to the early-loading rule in
   `js/engine/assets.js` (the line that matches `escena-(0[1-3]|38)`).
6. Record the voice as `linea-46.m4a` in both languages.
7. Stamp, test, and watch the whole film once.

## 3.6 The ending in detail

After the Blot is caught in the rainbow bubble:

1. **Film:** the brother's hand (24), the heart of every colour (25), the white page (26).
2. **Redraw** (`js/story/finale.js`): the Blot, small and sad, waits for a new face. The player
   draws it; it is saved (`garabatos-face`) and the Blot becomes a friend.
3. **Film:** rebirth (27, 28, 43, 29, 30, 31). Line 31 names Lucas.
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
