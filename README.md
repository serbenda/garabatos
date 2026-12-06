# Garabatos

Un juego de plataformas de fantasía en el que **lo que dibujas se convierte en parte del mundo**.

El Borrón, una mancha de tinta glotona, se está comiendo las páginas de un libro de cuentos. Tú eres **Garabato**, un aprendiz de mago dibujado a lápiz, y con tu pluma mágica tienes que abrirte camino página a página hasta el portal del final.

## Cómo se juega

| Dibujas… | …y aparece |
|---|---|
| Una raya | Un **puente de tinta** sobre el que puedes andar |
| Un zigzag | Una **seta saltarina** que te lanza muy alto |
| Un círculo alrededor de un bicho | Una **burbuja mágica** que se lo lleva flotando |

- Mientras dibujas, el tiempo va a **cámara lenta** para que te dé tiempo a apuntar.
- Cada trazo gasta **tinta mágica**. Recógela en las gotas moradas.
- A los Tinteritos y a las polillas puedes saltarles encima; al **Borrón** no, solo una burbuja lo para.

### Controles

| Acción | Teclado | Móvil / tableta |
|---|---|---|
| Andar | ← → o A D | Botones ◀ ▶ |
| Saltar | ↑, W o espacio | Botón ⤒ |
| Dibujar | Arrastrar con el ratón | Arrastrar con el dedo |
| Deshacer el último trazo (devuelve media tinta) | Z o retroceso | Botón ↶ |
| Pausa / reiniciar página | P / R | — |

## Páginas

Cada página dura al menos un minuto y está hecha por tramos: el poder que enseña aparece en varios sitios donde hace falta, y los de las páginas anteriores siguen saliendo.

1. **El Bosque Encantado**: saltar, el arcoíris para cruzar, la seta saltarina y la burbuja.
2. **El Valle de los Arcoíris**: doble salto, nubes que te llevan y un acantilado de seta y doble salto.
3. **La Torre de las Estrellas**: planear con la capa sobre grandes vacíos y el remolino para subir.
4. **Las Islas del Cielo**: impulso de estrella para atravesar **zarzales** y el dragón arcoíris.
5. **El Bosque de las Sombras**: salto bomba sobre las **piedras rúnicas** que abren **puertas de piedra**.
6. **El Castillo del Borrón**: supersalto para subir al castillo y el Borrón en persona. Primero frenas tres bolas de tinta con rayas; entonces llegan **tus amigos**: tócalos uno a uno y cada uno te da su color. Con el arcoíris completo, rodea al Borrón con un círculo: los colores de todos forman una **burbuja arcoíris** que se lo lleva.

`npm test` comprueba que cada página se puede cruzar con los poderes que tienes en ella, que sin su poder nuevo no se pasa y que es larga. Para revisar una página nueva: `node tools/reach.mjs`.

## Ejecutarlo en local

Es HTML, CSS y JavaScript sin dependencias ni compilación. Los módulos de JavaScript necesitan un servidor, así que no basta con abrir el archivo:

```bash
git clone https://github.com/serbenda/garabatos.git
cd garabatos
python3 -m http.server 8000   # y abre http://localhost:8000
```

Tests de la lógica (clasificación de trazos, física y niveles), con Node 20 o superior:

```bash
npm test
```

## Estructura

```
index.html        página y controles táctiles
cover.jpg         ilustración de la portada
style.css
js/main.js        canvas, bucle y entrada (teclado, ratón, táctil)
js/game.js        estado del juego, reglas, enemigos y cámara
js/physics.js     gravedad y colisiones con trazos (suelos de un solo sentido y paredes)
js/geometry.js    reconoce si un trazo es raya, zigzag o círculo
js/levels.js      las seis páginas, construidas por tramos
tools/reach.mjs   simula los saltos y dice si cada página se puede cruzar
js/assets.js      carga las ilustraciones de assets/manifest.json
js/backdrop.js    escenarios pintados por capas (se pintan una vez y se desplazan)
js/draw.js        suelo, personajes, magia, carteles y pantallas
tests/            tests con node:test
tools/            prepare_assets.py para convertir imágenes generadas en recursos del juego
assets/           ilustraciones del juego (ver docs/ARTE.md)
```

## Arte pintado

El juego usa ilustraciones si están en `assets/` (fondos, personajes, enemigos, objetos y texturas). Si falta alguna, esa parte se dibuja con código. Qué imágenes generar y con qué prompts: [docs/ARTE.md](docs/ARTE.md).

Para añadir una imagen generada (quita el fondo verde o magenta, recorta, optimiza y la registra en `assets/manifest.json`):

```bash
python3 tools/prepare_assets.py ruta/a/la/imagen.png garabato-quieto
```

Necesita Python 3 con Pillow y NumPy.

## Publicarlo

Se puede publicar tal cual con GitHub Pages (Settings → Pages → rama `main`, carpeta `/`).
