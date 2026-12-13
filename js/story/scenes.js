// The film between the pages: painted scenes (assets escena-01 … escena-39) with a slow
// camera, letterbox bars and one line of subtitle each, plus a title card for every chapter.
// The whole script lives here so the story can be read, and changed, in one place.

import { img, listed, want } from '../engine/assets.js';
import { text, FONT } from '../render/draw.js';
import { t as tx, tr, getLang } from '../engine/i18n.js';
import { LEVELS } from '../game/levels.js';

const H = 540;

// One colour of the rainbow comes back in each chapter.
export const RAINBOW = ['#e8584f', '#f39a3c', '#f5cf45', '#6cc36a', '#4f9be0', '#9a6ad6'];

// Subtitles. {name} is the hero's name inside the story (Garabato / Scribble);
// Lucas is named only at the end.
const LINES = {
  1: { es: 'Había una vez un niño rubio que lo llenaba todo de colores con su hermano pequeño… Sus amigos le llamaban {name}.', en: 'Once upon a time there was a fair-haired boy who filled everything with colour with his little brother… His friends called him {name}.' },
  2: { es: 'A {name} le encantaban los cuentos. Una tarde de tormenta, buscando uno nuevo para leer con su hermano, entró en una librería muy antigua… y encontró un libro sin nombre que brillaba entre los demás.', en: '{name} loved stories. One stormy afternoon, looking for a new one to read with his brother, he stepped into a very old bookshop… and found a book with no name, glowing among the others.' },
  3: { es: 'Al abrirlo, los dibujos se levantaron de las páginas: era Garabatia, un reino hecho de dibujos.', en: 'When he opened it, the drawings rose from the pages: it was Garabatia, a kingdom made of drawings.' },
  38: { es: 'Fueron llegando todos. La niña de la diadema roja se quedó un momento en la puerta, porque dentro estaba muy oscuro. La niña de la coleta llegó empapada por la lluvia. La niña del vestido de flores traía un cuaderno, guardado como un tesoro. El niño de las ceras llegó con su caja enorme, cuidándola mucho. La más pequeña llegó de la mano de alguien, como siempre, con su hermanito escondido detrás. Y dentro, junto a {name}, los esperaba su hermano, que no se separaba de él, como siempre.', en: 'One by one they all arrived. The girl with the red headband stayed at the door for a moment, because it was very dark inside. The girl with the ponytail arrived soaked by the rain. The girl in the flowery dress carried a notebook, kept like a treasure. The boy with the crayons arrived with his enormous box, taking great care of it. The littlest girl came holding someone\'s hand, as always, with her baby brother hiding behind her. And inside, right beside {name}, his brother was waiting for them, never leaving his side, as always.' },
  39: { es: 'Más allá del bosque, el valle de los arcoíris se había quedado sin naranja, y con él se habían ido las ganas de reír. A la niña de la coleta todo le salía mal, y estaba muy triste.', en: 'Beyond the forest, the valley of rainbows had lost its orange, and with it the wish to laugh had gone too. Everything went wrong for the girl with the ponytail, and she was very sad.' },
  4: { es: 'Pero cuando se asomaron al libro, vieron que algo estaba borrando los colores: el Borrón.', en: 'But when they looked into the book, they saw that something was erasing the colours: the Blot.' },
  5: { es: 'Del arcoíris que {name} había pintado con su hermano, y que siempre llevaba consigo, nació una lucecita: Chispa.', en: 'From the rainbow {name} had painted with his brother, the one he always carried with him, a little light was born: Chispa.' },
  6: { es: 'De entre las páginas asomó un viejo mago, casi borrado: hacía tanto que nadie decía su nombre que ya nadie lo recordaba. Le dio a {name} su capa de estrellas y su lápiz mágico: «Solo un niño que dibuja puede devolverle los colores».', en: 'From between the pages peeped an old wizard, almost erased: it had been so long since anyone said his name that nobody remembered it. He gave {name} his starry cape and his magic pencil: “Only a child who draws can bring its colours back.”' },
  7: { es: '«Yo lo arreglo», dijo {name}. Se dieron la mano y saltaron dentro del libro. Pero el Borrón sopló, los repartió por las páginas… y convirtió al viejo mago en piedra.', en: '“I\'ll fix it,” said {name}. They held hands and jumped into the book. But the Blot blew, scattered them across the pages… and turned the old wizard into stone.' },
  8: { es: 'El Borrón se había llevado el rojo del bosque. Allí tropezó la niña de la diadema roja, que aquel día tenía mucho miedo.', en: 'The Blot had taken the red from the forest. That is where the girl with the red headband tumbled down, and that day she was very scared.' },
  9: { es: 'Ella temblaba… pero se puso delante de las setas. Dio un paso. Y luego otro. ¡El rojo ha vuelto!', en: 'She was trembling… but she stood in front of the mushrooms. She took one step. And then another. The red is back!' },
  10: { es: 'Tenía miedo, pero dio el primer paso. Desde ese día, en Garabatia la llaman Valentía.', en: 'She was scared, but she took the first step. Ever since that day, in Garabatia they call her Courage.' },
  11: { es: 'La niña de la coleta la miró… y se le escapó una risa. Luego otra. Y el valle entero se rio con ellas. ¡El naranja ha vuelto!', en: 'The girl with the ponytail looked at her… and a giggle slipped out. Then another. And the whole valley laughed with them. The orange is back!' },
  12: { es: 'Descubrió que, cuando algo sale mal, reírse lo arregla casi todo. Desde ese día la llaman Alegría.', en: 'She found out that when something goes wrong, a laugh fixes almost everything. Ever since that day they call her Joy.' },
  13: { es: 'Siguiendo el camino del arcoíris llegaron a la torre de las estrellas, en lo alto de una colina. Allí se fabricaban las estrellas del cielo, pero el Borrón se había llevado el amarillo: estaban apagadas y nadie recordaba sus nombres. Y allí, sentada sola entre las estrellas apagadas, encontraron a la niña del vestido de flores. Dibujaba algo en su cuaderno… y al verlos llegar, lo cerró con cuidado.', en: 'Following the rainbow path, they reached the tower of the stars at the top of a hill. That was where the stars of the sky were made, but the Blot had taken the yellow: they had gone out and nobody remembered their names. And there, sitting all alone among the dark stars, they found the girl in the flowery dress. She was drawing something in her notebook… and when she saw them coming, she gently closed it.' },
  14: { es: 'Abrió el cuaderno y leyó en voz alta un nombre para cada estrella. Y se fueron encendiendo, una a una. ¡El amarillo ha vuelto!', en: 'She opened the notebook and read out a name for every star. And they lit up, one by one. The yellow is back!' },
  15: { es: 'Al fondo estaba el viejo mago de piedra. Ella le imaginó un nombre, el más bonito del cuaderno, y el mago despertó: «Hacía mucho que nadie me llamaba». Desde ese día a ella la llaman Imaginación.', en: 'At the back stood the old stone wizard. She imagined a name for him, the loveliest one in her notebook, and the wizard woke up: “It\'s been so long since anyone called me.” Ever since that day they call her Imagination.' },
  16: { es: 'Y entonces… el puente se rompió.', en: 'And then… the bridge broke.' },
  17: { es: '¡Chispa! Se hizo grande, muy grande… hasta convertirse en un dragón de papel, y los recogió a todos antes de caer. Pero al verlo tan enorme, todos se asustaron. Todos menos ella.', en: 'Chispa! She grew big, very big… until she became a paper dragon, and caught them all before they fell. But seeing her so huge, everyone got scared. Everyone except her.' },
  18: { es: 'Se acercó despacito y le acarició el hocico. Su hermanito asomó la cabeza por detrás de ella, también por primera vez, y le ofreció al dragón una cera de colores. Y el dragón se puso a ronronear: era Chispa. ¡El verde ha vuelto!', en: 'She tiptoed closer and stroked its nose. Her baby brother peeked out from behind her, for the first time too, and offered the dragon a crayon. And the dragon began to purr: it was Chispa. The green is back!' },
  19: { es: 'Por primera vez, era ella quien cuidaba. Desde ese día la llaman Ternura. Chispa volvió a hacerse pequeñita para caber en su mano, y el bebé se guardó la cera en el bolsillo.', en: 'For the first time, she was the one taking care. Ever since that day they call her Kindness. Chispa became tiny again to fit in her hand, and the baby tucked the crayon into his pocket.' },
  20: { es: 'Todo estaba oscuro…', en: 'Everything was dark…' },
  21: { es: 'En la orilla estaba el niño de las ceras, abrazado a su caja. Cuando llegó el Borrón, él había salvado todos los azules, y los cuidaba tanto que le daba miedo que se acabaran.', en: 'On the shore sat the boy with the crayons, hugging his box. When the Blot came, he had saved every blue, and he cared for them so much that he was afraid they would run out.' },
  22: { es: 'Y pasó algo mágico: cuanto más pintaba, más ceras le quedaban en la caja. ¡El azul ha vuelto!', en: 'And something magical happened: the more he drew, the more crayons were left in his box. The blue is back!' },
  23: { es: 'El Borrón lo quería borrar todo.', en: 'The Blot wanted to erase everything.' },
  24: { es: 'Pero su hermano pequeño le tendió la mano, como siempre. ¡El violeta ha vuelto! Nadie se queda solo.', en: 'But his little brother held out his hand, as always. The violet is back! No one is ever left alone.' },
  25: { es: 'El Borrón puede quitar los colores… pero nunca podrá borrar a quienes queremos.', en: 'The Blot can take away colours… but it can never erase the ones we love.' },
  26: { es: 'Todo quedó en blanco, como una página nueva. Dibuja tú lo primero.', en: 'Everything went white, like a new page. You draw the first thing.' },
  27: { es: 'Y Garabatia volvió a nacer.', en: 'And Garabatia was born again.' },
  28: { es: 'El viejo mago le dio su pluma de oro: Garabatia tenía un nuevo guardián, {name}.', en: 'The old wizard gave him his golden quill: Garabatia had a new guardian, {name}.' },
  29: { es: 'Le abrazó fuerte: «Ven a verme cuando quieras».', en: 'He hugged him tight: “Come and see me whenever you want.”' },
  30: { es: 'Sus amigos volvieron a casa, cada uno con su cualidad, y esta vez el hermano pequeño iba el primero. {name} se quedó en Garabatia: «Cada vez que abras el libro, estaré aquí».', en: 'His friends went home, each with their own quality, and this time the little brother led the way. {name} stayed in Garabatia: “Every time you open the book, I\'ll be here.”' },
  31: { es: 'Aquel niño que lo llenaba todo de colores se llamaba Lucas.', en: 'That boy who filled everything with colour was called Lucas.' },
  32: { es: 'Cuando veas un arcoíris… es Lucas dibujando para ti desde Garabatia.', en: 'When you see a rainbow… it\'s Lucas drawing it for you from Garabatia.' },
  33: { es: 'Y la Curiosidad fue la primera en señalar las estrellas.', en: 'And Curiosity was the first to point at the stars.' },
  34: { es: 'Esta historia no se acaba nunca: sigue cada vez que alguien dibuja.', en: 'This story never ends: it carries on every time someone draws.' },
  35: { es: 'Y siguieron caminando juntos, como siempre.', en: 'And they went on walking together, as always.' },
  37: { es: 'En la puerta del castillo, solo, esperaba el hermano pequeño de {name}, abrazado a su dinosaurio. «Mi hermano siempre viene», se repetía.', en: 'At the castle gate, all alone, {name}\'s little brother was waiting, hugging his dinosaur. “My brother always comes,” he kept telling himself.' },
  36: { es: 'Lucas, cada vez que veamos un arcoíris sabremos que estás dibujando. Te queremos.|Tus amigos de familia', en: "Lucas, every time we see a rainbow we'll know you're drawing. We love you.|Your family friends" },
  40: { es: 'Un barquito pequeño lo miraba. Él dudó… y sacó una cera azul. Pintó una ola. Luego otra. Y otra más.', en: 'A little boat was looking at him. He hesitated… and took out a blue crayon. He drew a wave. Then another. And another.' },
  41: { es: 'Descubrió que lo que se comparte no se acaba. Desde ese día lo llaman Generosidad.', en: 'He found out that what you share never runs out. Ever since that day they call him Generosity.' },
  43: { es: '{name} le dio a su hermano el lápiz mágico: «Ahora dibujas tú. Y vas tú delante».', en: '{name} gave his brother the magic pencil: “Now you draw. And you go first.”' },
  44: { es: 'Corrió a buscar a todos sus amigos: «¡Venid, tenéis que ver esto!».', en: 'He ran to fetch all his friends: “Come quick, you have to see this!”' },
  45: { es: 'Entonces la Valentía resbaló y acabó sentada en un charco. En vez de ponerse triste, se echó a reír de sí misma.', en: 'Then Courage slipped and landed sitting in a puddle. Instead of getting sad, she burst out laughing at herself.' },
};

// Which scenes open and close each chapter.
// `burst`: which outro scene brings the colour back (the first one when not given).
const CHAPTERS = [
  { intro: [8], outro: [9, 10] },
  { intro: [39], outro: [45, 11, 12], burst: 1 },
  { intro: [13], outro: [14, 15] },
  { intro: [16, 17], outro: [18, 19] },
  { intro: [20], outro: [21, 40, 22, 41], burst: 2 },
  { intro: [23, 37], outro: [] },
];
const WORLD_COLOUR = { bosque: 0, valle: 1, torre: 2, islas: 3, sombras: 4, castillo: 5 };

function shot(n, extra = {}) {
  const line = LINES[n] ? tr(LINES[n]).replace('{name}', tx('character')) : '';
  const words = line.length;
  return {
    img: img(`escena-${String(n).padStart(2, '0')}`),
    name: `escena-${String(n).padStart(2, '0')}`,
    n,
    line,
    time: words ? Math.max(4.2, Math.min(8, 2.8 + words * 0.055)) : 4.5,
    ...extra,
  };
}

// The film is there when its first painting is listed; a slow download is waited for, not skipped.
export function hasFilm() {
  return listed('escena-01');
}

// The film before page 1.
export function prologueScenes() {
  return [1, 2, 3, 44, 38, 4, 5, 6, 7].map((n) => shot(n));
}

// A title card for the chapter, laid over its first scene (or its painted world).
export function chapterIntro(index) {
  if (index >= LEVELS.length) return [];
  const def = LEVELS[index];
  const scenes = CHAPTERS[index].intro.map((n) => shot(n));
  const card = {
    img: scenes.length ? scenes[0].img : img(`fondo-${def.world}`),
    name: scenes.length ? scenes[0].name : undefined,
    kicker: tr({ es: `Capítulo ${index + 1}`, en: `Chapter ${index + 1}` }),
    title: tr(def.title),
    colours: index,
    pulse: index,
    line: '',
    time: 4,
  };
  return [card, ...scenes];
}

// The film after page `index`: the colour comes back and the friend's scene.
export function chapterOutro(index) {
  const c = WORLD_COLOUR[LEVELS[index].world];
  const at = CHAPTERS[index].burst || 0;
  return CHAPTERS[index].outro.map((n, i) => shot(n, i === at ? { burst: RAINBOW[c], colours: c + 1 } : {}));
}

// 24: the brother's hand brings back the last colour, violet; 25: the heart, every colour.
export const finaleBattle = () => [24, 25, 26].map((n) => shot(n,
  n === 24 ? { colours: 6, burst: RAINBOW[5] } : n === 25 ? { colours: 6, burst: '#ffffff' } : {}));
// The film after the Blot gets its new face: Garabatia reborn, the new guardian, the pencil for the brother, the goodbye, the name.
export const finaleReborn = () => [27, 28, 43, 29, 30, 31].map((n) => shot(n));
// Home: the rainbow, the hill, the walk with the little one, and the wink from the book.
export const finaleHome = () => [32, 33, 35, 34].map((n) => shot(n, n === 34 ? { time: 7 } : {}));
// The last picture: the dedication and the painted signature in the player's language.
export const dedication = () => {
  want(getLang() === 'en' ? 'firma-en' : 'firma-es');
  return [shot(36, { time: 10, dedication: true })];
};

// A small rainbow arc: the colours already won are bright, the rest are faint.
function rainbowArc(ctx, cx, cy, r, won, pulse, time) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < RAINBOW.length; i++) {
    const lit = i < won;
    let alpha = lit ? 1 : 0.18;
    if (i === pulse) alpha = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(time * 4));
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = RAINBOW[i];
    ctx.lineWidth = 6;
    ctx.shadowColor = RAINBOW[i];
    ctx.shadowBlur = lit ? 10 : 0;
    ctx.beginPath();
    ctx.arc(cx, cy, r - i * 7, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Draws the current film card: the picture with a slow camera, letterbox bars, subtitle and chapter title.
export function renderScene(ctx, game, viewW) {
  const s = game.scenes[game.sceneIndex];
  ctx.fillStyle = '#140d26';
  ctx.fillRect(0, 0, viewW, H);
  if (!s) return;
  const t = game.stateTime;
  const fadeIn = Math.min(1, t * 1.2);
  const fadeOut = Math.min(1, Math.max(0, (s.time - t) * 1.4));

  // Slow film camera: zoom in and drift, alternating direction each scene.
  // A scene still on its way shows its words on the dark page until it arrives.
  const im = s.img || (s.name ? img(s.name) : null);
  if (im) {
    const zoom = 1.03 + t * 0.012;
    const sc = Math.max(viewW / im.width, H / im.height) * zoom;
    const w = im.width * sc, h = im.height * sc;
    const dir = game.sceneIndex % 2 ? 1 : -1;
    const drift = Math.min(w - viewW, 50) * dir * (t / s.time - 0.5);
    ctx.globalAlpha = fadeIn * fadeOut;
    ctx.drawImage(im, (viewW - w) / 2 + drift, (H - h) / 2, w, h);
    ctx.globalAlpha = 1;
  }
  // Still on its way (slow connection): a little twinkling sign so the dark page is clearly
  // waiting, not broken.
  if (!im && s.name && (game.filmWait || 0) > 0.4) {
    const pulse = 0.5 + Math.sin(game.time * 4) * 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(game.time * 4 - i * 0.8));
      ctx.fillStyle = '#f7d04a';
      ctx.beginPath();
      ctx.arc(viewW / 2 - 24 + i * 24, H * 0.42, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.6 + pulse * 0.3;
    text(ctx, tr({ es: 'Cargando la imagen…', en: 'Loading the picture…' }), viewW / 2, H * 0.42 + 40, 18, '#e6dcff', 'center', 'rgba(15,8,30,0.9)');
    ctx.globalAlpha = 1;
  }
  if (s.title) {
    ctx.fillStyle = `rgba(20, 12, 42, ${0.5 * fadeIn})`;
    ctx.fillRect(0, 0, viewW, H);
  }
  if (s.dedication) {
    ctx.fillStyle = `rgba(10, 8, 30, ${0.35 * fadeIn})`;
    ctx.fillRect(0, 0, viewW, H);
  }

  // A colour coming back washes the scene for a moment.
  if (s.burst) {
    const g = ctx.createRadialGradient(viewW / 2, H * 0.45, 10, viewW / 2, H * 0.45, viewW * 0.7);
    g.addColorStop(0, s.burst);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = Math.max(0, 0.5 - t * 0.25) * fadeOut;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, H);
    ctx.globalAlpha = 1;
  }

  // Letterbox bars, like a film.
  ctx.fillStyle = '#0c0718';
  ctx.fillRect(0, 0, viewW, 30);
  ctx.fillRect(0, H - 30, viewW, 30);

  const small = viewW < 760;
  const words = Math.min(1, Math.max(0, (t - 0.6) * 1.3)) * fadeOut;
  ctx.globalAlpha = words;
  if (s.title) {
    rainbowArc(ctx, viewW / 2, 170, 64, s.colours, s.pulse, t);
    text(ctx, s.kicker, viewW / 2, 210, small ? 17 : 21, '#e6dcff', 'center', 'rgba(15,8,30,0.9)');
    text(ctx, s.title, viewW / 2, 268, small ? 34 : 50, '#f7d04a', 'center', '#2b1d4f');
  } else if (s.colours) {
    rainbowArc(ctx, viewW / 2, 112, 54, s.colours, -1, t);
  }
  if (s.dedication) {
    const [msg, sign] = s.line.split('|');
    wrap(ctx, msg, viewW / 2, H * 0.36, Math.min(viewW - 80, 760), small ? 24 : 32, '#fff8e6');
    const appear = Math.min(1, Math.max(0, t - 2.5));
    ctx.globalAlpha = words * appear;
    // The painted lettering, in the reader's language; plain text while it is still loading.
    const painted = img(getLang() === 'en' ? 'firma-en' : 'firma-es');
    if (painted) {
      const w = Math.min(viewW * 0.86, 640);
      const h = (w * painted.height) / painted.width;
      const rise = (1 - appear) * 10;
      ctx.drawImage(painted, viewW / 2 - w / 2, H * 0.67 - h / 2 + rise, w, h);
    } else {
      text(ctx, sign, viewW / 2, H * 0.66, small ? 22 : 28, '#f7d04a', 'center', 'rgba(15,8,30,0.9)');
    }
  } else if (s.line) {
    const band = ctx.createLinearGradient(0, H - 150, 0, H - 30);
    band.addColorStop(0, 'rgba(15, 8, 30, 0)');
    band.addColorStop(1, 'rgba(15, 8, 30, 0.72)');
    ctx.fillStyle = band;
    ctx.fillRect(0, H - 150, viewW, 120);
    wrap(ctx, s.line, viewW / 2, H - 82, Math.min(viewW - 60, 900), small ? 19 : 25, '#fff8e6');
  }
  ctx.globalAlpha = 1;
}

// Centred text over as many lines as it needs.
function wrap(ctx, str, cx, y, maxW, size, color) {
  ctx.save();
  ctx.font = `${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  ctx.restore();
  const lh = size * 1.3;
  const top = y - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => text(ctx, l, cx, top + i * lh, size, color, 'center', 'rgba(15,8,30,0.9)'));
}
