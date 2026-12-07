# Arquitectura

Garabatos es una página estática: `index.html`, `style.css`, módulos ES en `js/` e ilustraciones en `assets/`. No hay compilación ni dependencias de ejecución; GitHub Pages sirve la rama `main` tal cual.

## Capas

```
main.js ──► game/ ──► render/
   │          │  └──► story/ ──► render/
   │          └──────► engine/
   └────────► engine/
```

| Carpeta | Responsabilidad | Depende de |
|---|---|---|
| `js/main.js` | Arranque, bucle de animación, entrada (teclado, ratón, táctil, joystick), menú HTML, autoactualización | todo |
| `js/engine/` | Piezas genéricas: carga de imágenes, audio, idiomas, geometría de trazos y física | nada del juego |
| `js/game/` | Reglas: estados, páginas, poderes, enemigos, amigos, arcade, cámara | `engine`, `render`, `story` |
| `js/render/` | Dibujo en el canvas: escenario, personajes, efectos y pantallas | `engine`, `game/hero` |
| `js/story/` | El cuento: guion de la película, narrador y final | `engine`, `render`, `game` (páginas, amigos y protagonista) |

`engine/geometry.js`, `engine/physics.js` y `game/levels.js` no tocan el DOM, así que se prueban con Node.

## Estados

`game.state` decide qué se actualiza y qué se pinta. El HTML lo refleja en `body[data-state]` para mostrar u ocultar el menú y los controles.

```
title ─► film (prólogo) ─► playing ⇄ paused
                             │
                             ├─► film (capítulo) ─► playing (siguiente página)
                             └─► redraw ─► film ─► sky ─► film ─► credits ─► gift ─► film ─► keepsake
```

Otros: `help` (rescate tras una caída), `gameover`, `arcadeOver`. `game.watching` marca el modo *Ver la película*.

## Película y narración

- `story/scenes.js` guarda el guion completo: una frase por escena (`LINES`) y qué escenas abren cada capítulo (`CHAPTERS`).
- La escena espera a que su imagen haya cargado (con paciencia limitada) y dura al menos lo que dura la voz.
- `story/narrator.js` decodifica `assets/voz/<idioma>/linea-NN.m4a` con Web Audio, por el mismo volumen que la música: se calla con el sonido apagado y se pausa con la página en segundo plano.

## Carga de recursos

1. `assets/manifest.json` dice qué ilustraciones hay. Todas son opcionales: si falta una, se dibuja con código.
2. Antes de jugar solo se carga el arte de la primera página y los personajes.
3. Después llegan, por orden, las páginas siguientes y luego las escenas de la película. La página o escena que va a mostrarse se pide con prioridad alta (`want`).
4. Las escenas ya vistas se liberan para ahorrar memoria en móviles.

## Caché y versiones

`tools/stamp_versions.py` calcula una huella de cada archivo y la escribe en:

- `assets/versions.json`: imágenes y voces, que se piden con `?v=<huella>`;
- el *import map* de `index.html`: cada módulo con su `?v=` (y el hash del import map en la política de seguridad);
- `build.json` y `<meta name="build">`: una huella del conjunto. La página la compara al arrancar y al volver al primer plano, y se recarga si hay una versión publicada más nueva.

`tests/versions.test.js` falla si las huellas no están al día.

## Seguridad

- Política de contenido estricta en `index.html`: solo recursos propios, sin `eval` ni scripts en línea salvo el import map (con su hash).
- No hay servidor, cuentas ni datos personales: el progreso y las preferencias se guardan en `localStorage` del propio navegador.
