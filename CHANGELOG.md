# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with [SemVer](https://semver.org/) versions.

## [Unreleased]
### Added
- The drawing for Lucas at the end of the game adds one rainbow to the shared counter on garabatia.com (anonymous, only from garabatia.com, ignored when offline).
- Complete guide in English in `docs/` to rebuild and maintain the game without AI: setup, how it works, story and film, art, voice (recording it yourself), levels, sound and music, testing, release, troubleshooting, reference.
- Tools `add_scene.py`, `prepare_ui.py` and `prepare_voice.py`; `prepare_assets.py` accepts already-transparent PNGs.
- New prologue scene of the friends in the bookshop, a new intro for page 2, the wizard scene redone, and the voice for every changed line.

### Fixed
- A child could get stuck falling again and again after standing on a drawing that disappeared.
- Standing on a rune stone and pressing down now stomps it.
- Sound on iPhone with the silent switch on.
- Story continuity: why he enters the bookshop, how the friends arrive, where the wizard and Chispa come from, the brother's hand, the wizard's stone.

### Changed
- The game now lives at garabatia.com/game; garabatos.bendi.dev redirects there and the `CNAME` file is gone.
- Code organised in layers (`js/engine`, `js/game`, `js/render`, `js/story`) and a new README.
- CI runs the tests on every pull request.

## [1.0.0] - 2026-12-07
### Added
- Six pages with a new move on each one and a final battle with all the friends.
- The story's film with 37 painted scenes and a narrator's voice in Spanish and English; *Watch the film* mode.
- Final scene with the painted sky and the watercolour rainbow.
- Chispa's fold-out menu, Arcade mode, Play together mode, install as an app.
- Updates itself when a new version is published.

### Fixed
- Jump button covered by the menu on phones held sideways.
- The film no longer skips the prologue on slow connections.
- Saved progress is kept until the keepsake page.
