# Arte de Garabatos: qué imágenes generar

El juego carga estas imágenes si existen. Si falta alguna, usa el dibujo por código, así que se pueden ir añadiendo poco a poco.

## Cómo generarlas

- No nombres personajes ni películas de otros (el generador puede copiarlos y no podríamos usarlos). Garabato es nuestro.
- Usa la **portada** (`cover.jpg`) como imagen de referencia en tu generador, para que todo tenga el mismo estilo y Garabato sea siempre el mismo niño.
- Empieza cada prompt con este **estilo base**:

  > Classic hand-painted 1940s animated film style, rich gouache and watercolor painted backgrounds, ink-and-paint cel look with clean dark outlines, enchanted and dreamlike mood, glowing magic sparkles, deep blues and purples with warm golden light, highly detailed.

- **Personajes y objetos:** vista lateral, cuerpo entero, centrados, **sobre fondo liso verde puro (#00FF00)**, sin sombra en el suelo y sin texto. Yo quito el verde.
  Si el objeto tiene mucho verde (hierba, árboles), pide **fondo magenta puro (#FF00FF)**.
- **Fondos:** lo más panorámicos que permita el generador (3:2 o 16:9), sin personajes y sin texto.
- Mándamelas por el chat diciendo qué imagen es cada una (por ejemplo, "garabato-correr-1"). Yo las recorto, las optimizo y las meto en el juego.

## Imprescindibles (con estas ya cambia todo)

| Nombre | Prompt (después del estilo base) |
|---|---|
| `garabato-quieto` | The same boy wizard as in the reference: messy brown hair, freckles, big blue starry wizard hat with a curled tip, blue cloak with gold trim, brown boots, holding a wooden wand with a glowing golden tip. Full body, side view facing right, standing happily. Solid pure green background. |
| `garabato-correr-1` | Same boy wizard, full body, side view facing right, running, left leg forward, cloak flowing behind. Solid pure green background. |
| `garabato-correr-2` | Same boy wizard, full body, side view facing right, running, right leg forward, cloak flowing behind. Solid pure green background. |
| `garabato-saltar` | Same boy wizard, full body, side view facing right, jumping in the air, knees up, wand raised with sparkles. Solid pure green background. |
| `tinterito` | A small cute mischievous creature made of living dark blue ink, round blob body, two big shiny eyes, tiny ink drips, side view. Solid pure green background. |
| `polilla` | A small magical moth made of ink, dark body, purple translucent wings with glowing golden dots, cute big eyes, side view, wings open. Solid pure green background. |
| `borron` | A big menacing but kid-friendly ink monster, dark purple-black blob, angry eyebrows, white jagged teeth, dripping ink, side view. Solid pure green background. |
| `fondo-bosque` | Enchanted storybook forest at golden hour, distant fairy-tale castle on a hill, soft hills, big round lush trees with hanging lanterns, fireflies, side-scrolling game background, wide panorama, empty ground area at the bottom. |
| `fondo-nubes` | Kingdom above the clouds at sunset, tall fairy tower on a floating island with a waterfall, more small floating islands with trees, sea of fluffy pink and golden clouds, side-scrolling game background, wide panorama. |
| `fondo-guarida` | Dark magical lair at night, crescent moon, ruined castle silhouette with purple glowing windows, twisted dead trees, glowing cyan crystals, purple fog, dripping ink stalactites, side-scrolling game background, wide panorama, still readable and not too dark. |

## Para subir de nivel después

| Nombre | Prompt (después del estilo base) |
|---|---|
| `tierra-bosque` | Seamless tileable texture of rich brown earth with small embedded stones and roots, side cross-section view, square. |
| `tierra-guarida` | Seamless tileable texture of dark purple rock with tiny glowing crystals, side cross-section view, square. |
| `nube` | A long fluffy white cloud platform with a flat walkable top, lit by warm sunset light from above, side view, wide horizontal shape. Solid pure magenta background. |
| `gota` | A single magical ink drop, deep purple with a shiny highlight and a tiny golden sparkle. Solid pure green background. |
| `portal` | A magical portal: ancient stone arch with a swirling purple and golden vortex inside, sparkles, front view. Solid pure green background. |
| `seta` | A big red mushroom cap with white spots, seen from the side, cartoon storybook style, no stem. Solid pure green background. |
| `cartel` | A blank horizontal wooden signboard with two nails, no text, front view. Solid pure green background. |
| `cerca-bosque` | Foreground bushes, ferns and flowers along the bottom edge, wide horizontal strip, side-scrolling game foreground layer. Solid pure magenta background. |
| `cerca-guarida` | Foreground dark thorny brambles and glowing mushrooms along the bottom edge, wide horizontal strip. Solid pure green background. |

## Poses de los enemigos (para que se muevan de verdad)

Genera cada hoja con la hoja de enemigos como referencia y pásala con `--sheet` en este orden:

| Hoja | Nombres, de izquierda a derecha |
|---|---|
| Tinterito | `tinterito-preparar,tinterito-saltar,tinterito-aterrizar,tinterito-atacar` |
| Polilla | `polilla-arriba,polilla-abajo,polilla-picado` |
| Borrón | `borron-andar-1,borron-andar-2,borron-escupir,borron-herido,bola-tinta` |

```bash
python3 tools/prepare_assets.py hoja-tinterito.png --sheet tinterito-preparar,tinterito-saltar,tinterito-aterrizar,tinterito-atacar
```

## Historia sin palabras (opcional)

Tres viñetas que se ven al empezar, sin texto. Si existen, el juego las enseña antes de la primera página (se pasan tocando la pantalla). Genera cada una con la portada como referencia, formato panorámico, y añádelas con `prepare_assets.py <imagen> historia-1` (2 y 3).

| Nombre | Prompt (después del estilo base) |
|---|---|
| `historia-1` | An open storybook on a wooden desk at night, lit by a candle; in the margin of the page, a tiny doodle of a boy wizard with a starry hat comes to life and waves, golden sparkles. No text. |
| `historia-2` | A crumpled drawing of a sad purple ink monster lying in a wastebasket beside the desk, a tear of ink on its face, moonlight. Tender and a little sad, not scary. No text. |
| `historia-3` | A big purple ink blot monster climbing out of the wastebasket and eating the pages of the open storybook, ink spreading over the illustrations, the tiny doodle wizard watching bravely with his wand raised. No text. |
