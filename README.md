<p align="center">
  <img src="assets/bg/portada-todos.jpg" alt="Garabatos: Garabato and his friends on the storybook cover" width="720">
</p>

<h1 align="center">Garabatos</h1>

<p align="center">
  A storybook platformer where <strong>whatever you draw becomes part of the world</strong>.<br>
  <a href="https://garabatia.com/game/"><strong>Play at garabatia.com/game</strong></a>
</p>

<p align="center">
  <a href="https://github.com/serbenda/garabatos/actions/workflows/ci.yml"><img src="https://github.com/serbenda/garabatos/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/HTML%20%2B%20JS-no%20dependencies-6a4c93" alt="No dependencies">
  <img src="https://img.shields.io/badge/languages-español%20%7C%20english-d9a93a" alt="Spanish and English">
</p>

---

The Blot, a greedy ink monster, is eating the colours of a storybook. **Garabato** (*Scribble*)
and his friends travel through its pages drawing bridges, mushrooms and bubbles to bring the
colours back. Between pages, an old wizard tells the story over hand-painted scenes.

- **Six pages**, each with a new move, and a final battle where every friend helps.
- **The film of the story:** every scene narrated, also on its own from the menu (*Watch the film*).
- **Arcade:** endless pages with the friend of your choice.
- **Play together:** one walks, the other draws.
- **Little ones mode:** endless ink, slower monsters, forgiving drawings.
- Works on **phones, tablets and computers**, sideways and upright, and installs as an app.

## How to play

| You draw… | …and you get |
|---|---|
| A line | a **rainbow bridge** to walk on |
| A zigzag | a **bouncy mushroom** that throws you high |
| A circle around a monster | a **bubble** that floats it away |
| A spiral (from page 3) | a **whirlwind** that lifts you |
| A heart (from page 5) | **all your friends** come running |

Time slows down while you draw. Drawing uses ink, which comes back with drops of colour and over time.

| Action | Keyboard | Phone / tablet |
|---|---|---|
| Walk | ← → · A D | left thumb: slide |
| Jump | ↑ · W · Space | ⤒ button or thumb up |
| Star stomp | ↓ in the air, or on a rune stone | thumb down |
| Star dash | X · K · Shift | ✦ button |
| Draw | drag with the mouse | drag with a finger |
| Undo the last drawing | Z · Backspace | ↶ button |
| Pause and menu | P · Esc | touch Chispa |
| Restart page · sound · language | R · M · L | in Chispa's menu |

Left-handed? *Options → Swap controls* moves the stick to the right.

## Run it

Plain HTML, CSS and JavaScript modules: no build, no runtime dependencies.

```bash
git clone https://github.com/serbenda/garabatos.git
cd garabatos
npm start       # python3 -m http.server 8000 → http://localhost:8000
npm test        # Node 20+ and Python 3
```

## Documentation

Everything needed to rebuild, change or maintain the game **without any AI tool** is in
[`docs/`](docs/README.md):

1. [Setup](docs/01-setup.md)
2. [How the game works](docs/02-how-the-game-works.md)
3. [Story and film](docs/03-story-and-film.md)
4. [Art](docs/04-art.md)
5. [Voice](docs/05-voice.md)
6. [Levels](docs/06-levels.md)
7. [Sound and music](docs/07-sound-and-music.md)
8. [Testing](docs/08-testing.md)
9. [Release](docs/09-release.md)
10. [Troubleshooting](docs/10-troubleshooting.md)
11. [Reference](docs/11-reference.md)

## Project layout

```
index.html · style.css · manifest.webmanifest · build.json · CNAME
js/
├── main.js        start-up, frame loop, input, menu, self-update
├── engine/        assets, audio, i18n, geometry, physics
├── game/          game rules, the six pages, arcade, friends, hero
├── render/        drawing, painted backdrops, light effects
└── story/         the film script, narrator, ending
assets/            pictures (bg/, sprites/, ui/), voice (voz/), manifest and versions
tests/             node:test
tools/             asset, voice, version and level tools
docs/              the complete guide
```

## Workflow

Work happens on `development`; changes reach `main` through a pull request once CI is green.
`main` is published at [garabatia.com/game](https://garabatia.com/game/): the [garabatia](https://github.com/serbenda/garabatia)
site copies this repository into `/game` when it deploys.
Visible changes go in the [changelog](CHANGELOG.md).

## Licence

© Sergio Santiago Bendaña Quesada. All rights reserved. The illustrations, characters, story and
voice are part of a personal gift and may not be reused without permission.
