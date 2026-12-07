<p align="center">
  <img src="assets/bg/portada-todos.jpg" alt="Garabatos: Garabato y sus amigos en la portada del libro" width="720">
</p>

<h1 align="center">Garabatos</h1>

<p align="center">
  Un cuento de plataformas en el que <strong>lo que dibujas se convierte en parte del mundo</strong>.<br>
  <a href="https://garabatos.bendi.dev"><strong>Jugar en garabatos.bendi.dev</strong></a>
</p>

<p align="center">
  <a href="https://github.com/serbenda/garabatos/actions/workflows/ci.yml"><img src="https://github.com/serbenda/garabatos/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/HTML%20%2B%20JS-sin%20dependencias-6a4c93" alt="Sin dependencias">
  <img src="https://img.shields.io/badge/idiomas-español%20%7C%20english-d9a93a" alt="Español e inglés">
</p>

---

El Borrón, una mancha de tinta glotona, se está comiendo los colores de un libro de cuentos. **Garabato** y sus amigos recorren sus páginas dibujando puentes, setas y burbujas para devolverle los colores al mundo. Entre página y página, un viejo mago narra la historia con escenas pintadas a mano.

- **Seis páginas** con un poder nuevo en cada una, y una batalla final en la que todos los amigos ayudan.
- **Película del cuento**: todas las escenas narradas, también por separado desde el menú (*Ver la película*).
- **Arcade**: páginas sin fin con el amigo que elijas.
- **Juntos**: modo para jugar con alguien al lado, con cámara lenta y tinta extra.
- Funciona en **móvil, tableta y ordenador**, en horizontal y en vertical, y se puede instalar como app.

## Cómo se juega

| Dibujas… | …y aparece |
|---|---|
| Una raya | Un **puente arcoíris** por el que andar |
| Un zigzag | Una **seta saltarina** que te lanza muy alto |
| Un círculo alrededor de un bicho | Una **burbuja** que se lo lleva flotando |

Mientras dibujas, el tiempo va más despacio. Cada trazo gasta tinta, que se recupera con las gotas de colores.

| Acción | Teclado | Móvil / tableta |
|---|---|---|
| Andar | ← → · A D | Pulgar izquierdo: deslizar |
| Saltar | ↑ · W · espacio | Botón ⤒ o pulgar hacia arriba |
| Salto bomba (en el aire) | ↓ · S | Pulgar hacia abajo |
| Impulso de estrella | X · K · Mayús | Botón ✦ |
| Dibujar | Arrastrar con el ratón | Arrastrar con el dedo |
| Deshacer el último trazo | Z · retroceso | Botón ↶ |
| Pausa y menú | P · Esc | Tocar a Chispa |
| Repetir la página · sonido · idioma | R · M · L | En el menú de Chispa |

### Las páginas

| | Página | Poder nuevo |
|---|---|---|
| 1 | El Bosque Encantado | Arcoíris, seta y burbuja |
| 2 | El Valle de los Arcoíris | Doble salto |
| 3 | La Torre de las Estrellas | Planear con la capa |
| 4 | Las Islas del Cielo | Impulso de estrella (abre los zarzales) |
| 5 | El Bosque de las Sombras | Salto bomba (enciende las runas que abren las puertas) |
| 6 | El Castillo del Borrón | Supersalto y la batalla final con los amigos |

## Ejecutarlo en local

HTML, CSS y JavaScript con módulos ES, sin dependencias ni compilación. Solo hace falta un servidor estático:

```bash
git clone https://github.com/serbenda/garabatos.git
cd garabatos
npm start            # python3 -m http.server 8000 → http://localhost:8000
```

Con `?debug` en la dirección, el estado del juego queda en `window.__garabatos` para probarlo desde la consola.

## Tests

Requieren Node 20 o superior y Python 3:

```bash
npm test
```

- **Geometría**: reconoce rayas, zigzags y círculos.
- **Física**: colisiones con el suelo, las plataformas y los trazos.
- **Páginas**: cada página se puede cruzar con los poderes que tienes en ella, sin su poder nuevo no se pasa, y es lo bastante larga. Para revisar una página a mano: `node tools/reach.mjs`.
- **Versiones**: las huellas de caché están al día (ver abajo).

## Estructura

```
index.html            la página, los controles táctiles y el menú
style.css
js/
├── main.js           arranque: canvas, bucle, teclado, ratón, táctil y menú
├── engine/           lo que no sabe nada del cuento
│   ├── assets.js       carga de imágenes por prioridad (primera página antes de jugar)
│   ├── audio.js        música y efectos sintetizados con Web Audio
│   ├── geometry.js     reconoce el tipo de trazo
│   ├── i18n.js         textos en español e inglés
│   └── physics.js      gravedad y colisiones
├── game/             las reglas del juego
│   ├── game.js         estados, poderes, enemigos, cámara y la batalla final
│   ├── levels.js       las seis páginas, construidas por tramos
│   ├── arcade.js       páginas generadas sin fin
│   ├── hero.js         el protagonista y sus animaciones
│   └── friends.js      los amigos y lo que regalan
├── render/           cómo se pinta
│   ├── draw.js         suelo, personajes, magia, carteles y pantallas
│   ├── backdrop.js     fondos pintados por capas con paralaje
│   └── fx.js           brillo, luces y color
└── story/            el cuento
    ├── scenes.js       el guion de la película: escenas, capítulos y frases
    ├── narrator.js     la voz del mago
    └── finale.js       el cielo final, los créditos y la hoja para guardar
assets/
├── manifest.json     nombre → archivo de cada ilustración
├── versions.json     huella de cada archivo (generado)
├── bg/  sprites/  ui/
└── voz/es/  voz/en/  frases del narrador (linea-NN.m4a)
tests/                node:test
tools/                scripts de arte, voz y versiones
docs/                 arquitectura y guía de arte
```

Más detalle en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Arte, voz y caché

- **Ilustraciones.** Todas son opcionales: si falta una, esa parte se dibuja con código. Para añadir una imagen generada (quita el fondo, recorta, optimiza y la registra en el manifiesto): `python3 tools/prepare_assets.py ruta/imagen.png nombre`. Necesita Pillow y NumPy. Guía y prompts: [docs/ARTE.md](docs/ARTE.md).
- **Voz del narrador.** Se genera en un Mac con `tools/voz_mago.py` (MLX-Audio, Qwen3-TTS) y se guarda en `assets/voz/<idioma>/linea-NN.m4a`, una frase por escena.
- **Caché.** Después de cambiar cualquier imagen, script o estilo, ejecuta `python3 tools/stamp_versions.py`. Pone una huella a cada archivo para que los móviles descarguen la versión nueva, y la página se recarga sola cuando hay una versión publicada más reciente. `npm test` falla si se olvida.

## Flujo de trabajo

- Se trabaja en la rama `development`; los cambios llegan a `main` con una pull request.
- La CI ejecuta los tests en cada pull request.
- `main` se publica con GitHub Pages en [garabatos.bendi.dev](https://garabatos.bendi.dev).
- Los cambios visibles se anotan en el [CHANGELOG](CHANGELOG.md).

## Licencia

© Sergio Santiago Bendaña Quesada. Todos los derechos reservados. Las ilustraciones, los personajes, la historia y la voz son parte de un regalo personal y no se pueden reutilizar sin permiso.
