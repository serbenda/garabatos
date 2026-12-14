// Spanish and English. The language follows the browser the first time and is remembered.

const STRINGS = {
  es: {
    gameTitle: 'Garabatos',
    easyOn: 'Modo peques: tinta sin fin, monstruos lentos y dibujos que siempre salen',
    togetherOn: 'Jugando juntos: uno mueve a Garabato, el otro dibuja',
    character: 'Garabato',
    subtitle: 'El Borrón se está comiendo los colores del cuento. ¡Devuélveselos dibujando arcoíris!',
    shapes: 'Raya → puente de arcoíris   ·   Zigzag → seta saltarina   ·   Círculo → burbuja',
    controls: '← → andar · ↑ saltar · ↓ abajo · X impulso · ratón o dedo: dibujar · Z deshacer · P pausa',
    start: 'Pulsa Enter o toca la pantalla para empezar',
    startTouch: 'Toca la pantalla para empezar',
    controlsTouch: 'Pulgar izquierdo: andar · ⤒ saltar · con el dedo: dibujar · ↶ deshacer',
    dedication: 'Para {name}, que lo llenaba todo de arcoíris',
    pageTurn: 'Pasando página…',
    pause: 'Pausa — pulsa P para seguir',
    pauseTouch: 'Pausa — toca para seguir',
    saved: '¡El cuento ha recuperado sus colores!',
    floatsAway: 'El Borrón se aleja flotando dentro de una burbuja.',
    eaten: 'El Borrón se ha comido el cuento…',
    tryAgain: 'Pero aún te queda tinta para intentarlo otra vez.',
    restart: 'Pulsa Enter o toca para volver a empezar',
    sad: 'Está triste. Dibújale una cara nueva',
    drawWorld: 'Dibuja tú lo primero del nuevo mundo',
    nowFriend: '¡Ahora es tu amigo!',
    theEnd: 'Fin',
    sky1: 'Desde Garabatia pinta una estrella',
    sky2: 'por cada una que encontraste.',
    giftTitle: 'Haz un dibujo para {name}',
    giftHint: 'Lo que quieras: un sol, un corazón, a ti…',
    keepTitle: 'Un dibujo para {name}',
    keepFrom: 'Para {name}, de {from}',
    keepFromBlank: 'Para {name}, de',
    keepLine: 'Cuando veas un arcoíris o una estrella, es él dibujando para ti.',
    story: [
      '{name} lo llenaba todo de colores.',
      'Y lo que más le gustaba era dibujar con sus amigos.',
      'Pero un día, una mancha gris empezó a borrar los colores del cuento.',
      'Así que {name} cogió su lápiz mágico y entró en el libro con sus amigos… pero el Borrón los separó.',
    ],
    html: {
      keepH1: 'Tu página del cuento',
      keepLabel: '¿Cómo te llamas?',
      keepPlaceholder: 'Escribe tu nombre',
      keepSave: 'Guardar imagen',
      keepPrint: 'Imprimir',
      keepAgain: 'Volver a jugar',
      keepTip: 'En el móvil también puedes mantener el dedo sobre la imagen para guardarla.',
      faceClear: 'Borrar',
      faceDone: '¡Listo!',
      rotate: 'Gira el móvil para jugar en horizontal',
      mute: 'Silenciar',
      unmute: 'Activar sonido',
      lang: 'Cambiar a inglés',
      easy: 'Peques',
      arcade: 'Arcade',
      again: '¿Otra vez?',
      pick: '¿Quién corre?',
      back: 'Volver',
      home: 'Portada',
      continue: 'Seguir · página {n}',
      startStory: 'Empezar el cuento',
      options: 'Opciones',
      watchFilm: 'Ver la película',
      resume: 'Seguir jugando',
      pageAgain: 'Empezar la página otra vez',
      toCover: 'Volver a la portada',
      sure: 'Toca otra vez para confirmar',
      menu: 'Menú',
      menuOpen: 'Abrir el menú',
      menuClose: 'Cerrar el menú',
      soundLabel: 'Sonido',
      optionsHint: 'Peques: tinta sin fin y dibujos que siempre salen. Jugar juntos: uno mueve a Garabato y otro dibuja. Mandos al revés: andar con el pulgar derecho.',
      startAgain: 'Empezar desde el principio',
      easyHint: 'Modo para los más pequeños',
      together: 'Jugar juntos',
      togetherHint: 'Uno mueve a Garabato y otro dibuja',
      hands: 'Mandos al revés',
      handsHint: 'Andar con el pulgar derecho y saltar con el izquierdo',
      full: 'Pantalla completa',
      fullTitle: 'Jugar a pantalla completa',
      fullIos: [
        'Toca el botón Compartir de Safari (el cuadrado con una flecha hacia arriba).',
        'Elige «Añadir a pantalla de inicio» y deja activado «Abrir como app web».',
        'Abre Garabatos desde su icono: se verá a pantalla completa, sin la barra de la dirección.',
      ],
      fullAndroid: [
        'Toca el menú del navegador (los tres puntos).',
        'Elige «Añadir a pantalla de inicio» o «Instalar aplicación».',
        'Abre Garabatos desde su icono: se verá a pantalla completa.',
      ],
      fullOk: 'Entendido',
    },
  },
  en: {
    gameTitle: 'Scribbles',
    easyOn: 'Little ones mode: endless ink, slow monsters and drawings that always work',
    togetherOn: 'Playing together: one moves Scribble, the other draws',
    character: 'Scribble',
    subtitle: "The Blot is eating the story's colours. Bring them back by drawing rainbows!",
    shapes: 'Line → rainbow bridge   ·   Zigzag → bouncy mushroom   ·   Circle → bubble',
    controls: '← → walk · ↑ jump · ↓ down · X dash · mouse or finger: draw · Z undo · P pause',
    start: 'Press Enter or tap the screen to start',
    startTouch: 'Tap the screen to start',
    controlsTouch: 'Left thumb: walk · ⤒ jump · finger: draw · ↶ undo',
    dedication: 'For {name}, who filled everything with rainbows',
    pageTurn: 'Turning the page…',
    pause: 'Paused — press P to continue',
    pauseTouch: 'Paused — tap to continue',
    saved: 'The story has its colours back!',
    floatsAway: 'The Blot floats away inside a bubble.',
    eaten: 'The Blot ate the story…',
    tryAgain: 'But you still have ink to try again.',
    restart: 'Press Enter or tap to start again',
    sad: "It's sad. Draw it a new face",
    drawWorld: 'Draw the first thing of the new world',
    nowFriend: "Now it's your friend!",
    theEnd: 'The End',
    sky1: 'From Garabatia he paints a star',
    sky2: 'for every one you found.',
    giftTitle: 'Make a drawing for {name}',
    giftHint: 'Anything you like: a sun, a heart, you…',
    keepTitle: 'A drawing for {name}',
    keepFrom: 'For {name}, from {from}',
    keepFromBlank: 'For {name}, from',
    keepLine: "When you see a rainbow or a star, it's him drawing for you.",
    story: [
      '{name} filled everything with colour.',
      'And what he loved most was drawing with his friends.',
      'But one day, a grey blot began to wipe the colours from the story.',
      'So {name} picked up his magic pencil and stepped into the book with his friends… but the Blot split them up.',
    ],
    html: {
      keepH1: 'Your storybook page',
      keepLabel: "What's your name?",
      keepPlaceholder: 'Type your name',
      keepSave: 'Save picture',
      keepPrint: 'Print',
      keepAgain: 'Play again',
      keepTip: 'On a phone you can also press and hold the picture to save it.',
      faceClear: 'Clear',
      faceDone: 'Done!',
      rotate: 'Turn your phone sideways to play',
      mute: 'Mute',
      unmute: 'Turn sound on',
      lang: 'Cambiar a español',
      easy: 'Little ones',
      arcade: 'Arcade',
      again: 'Again?',
      pick: 'Who runs?',
      back: 'Back',
      home: 'Cover',
      continue: 'Carry on · page {n}',
      startStory: 'Start the story',
      options: 'Options',
      watchFilm: 'Watch the film',
      resume: 'Keep playing',
      pageAgain: 'Start this page again',
      toCover: 'Back to the cover',
      sure: 'Tap again to confirm',
      menu: 'Menu',
      menuOpen: 'Open the menu',
      menuClose: 'Close the menu',
      soundLabel: 'Sound',
      optionsHint: 'Little ones: endless ink and drawings that always work. Play together: one moves Scribble, the other draws. Swap controls: walk with your right thumb.',
      startAgain: 'Start from the beginning',
      easyHint: 'Mode for the youngest players',
      together: 'Play together',
      togetherHint: 'One moves Scribble, the other draws',
      hands: 'Swap controls',
      handsHint: 'Walk with your right thumb and jump with your left',
      full: 'Full screen',
      fullTitle: 'Play full screen',
      fullIos: [
        'Tap Safari\'s Share button (the square with an arrow pointing up).',
        'Choose “Add to Home Screen” and keep “Open as Web App” switched on.',
        'Open Scribbles from its icon: it fills the whole screen, with no address bar.',
      ],
      fullAndroid: [
        'Tap the browser menu (the three dots).',
        'Choose “Add to Home screen” or “Install app”.',
        'Open Scribbles from its icon: it fills the whole screen.',
      ],
      fullOk: 'Got it',
    },
  },
};

const KEY = 'garabatos-lang';

function initial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch { /* storage may be blocked */ }
  const nav = typeof navigator !== 'undefined' ? navigator.language || '' : '';
  return nav.toLowerCase().startsWith('en') ? 'en' : 'es';
}

let lang = initial();

// The current language: "es" or "en".
export function getLang() { return lang; }

// Changes the language and remembers it.
export function setLang(value) {
  lang = value === 'en' ? 'en' : 'es';
  try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
}

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

// With the controls swapped (walk with the right thumb), the hints say so.
let swapped = false;
// With the controls swapped, hints say "right thumb" instead of "left thumb".
export function setSwappedHands(value) { swapped = Boolean(value); }
const handed = (s) => (swapped && typeof s === 'string'
  ? s.replace('Pulgar izquierdo', 'Pulgar derecho').replace('Left thumb', 'Right thumb')
  : s);

// t('key', { name }) for strings; t('story') gives the array.
export function t(key, vars = {}) {
  const v = STRINGS[lang][key] ?? STRINGS.es[key];
  if (Array.isArray(v)) return v.map((s) => handed(fill(s, vars)));
  return typeof v === 'string' ? handed(fill(v, vars)) : v;
}

// Level texts are either plain strings or { es, en }.
export function tr(v) {
  return handed(v && typeof v === 'object' ? v[lang] ?? v.es : v);
}

// A date written in words in the current language (for the keepsake page).
export function dateText(d = new Date()) {
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}
