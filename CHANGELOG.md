# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/), con versiones [SemVer](https://semver.org/lang/es/).

## [Unreleased]
### Added
- Complete guide in English in `docs/` to rebuild and maintain the game without AI: setup, how it works, story and film, art, voice (recording it yourself), levels, sound and music, testing, release, troubleshooting, reference.
- Tools `add_scene.py`, `prepare_ui.py` and `prepare_voice.py`; `prepare_assets.py` accepts already-transparent PNGs.
- New prologue scene of the friends in the bookshop, a new intro for page 2, the wizard scene redone, and the voice for every changed line.

### Fixed
- A child could get stuck falling again and again after standing on a drawing that disappeared.
- Standing on a rune stone and pressing down now stomps it.
- Sound on iPhone with the silent switch on.
- Story continuity: why he enters the bookshop, how the friends arrive, where the wizard and Chispa come from, the brother's hand, the wizard's stone.
### Changed
- Código ordenado por capas (`js/engine`, `js/game`, `js/render`, `js/story`), README nuevo y documento de arquitectura.
- CI con los tests en cada pull request.

## [1.0.0] - 2026-12-07
### Added
- Seis páginas con un poder nuevo en cada una y batalla final con todos los amigos.
- Película del cuento con 37 escenas pintadas y narrador con voz propia en español e inglés; modo *Ver la película*.
- Escena final con el cielo pintado y el arcoíris de acuarela.
- Menú desplegable de Chispa, modo Arcade, modo Juntos, instalación como app.
- Autoactualización cuando se publica una versión nueva.

### Fixed
- Botón de saltar tapado por el menú en móviles en horizontal.
- La película ya no se salta el prólogo en conexiones lentas.
- La partida guardada se mantiene hasta la hoja final.
