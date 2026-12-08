# 1. Setup

## What you need

| Tool | Why | How to get it |
|---|---|---|
| A code editor | To read and change files | [Visual Studio Code](https://code.visualstudio.com/) (free) or any editor |
| Git | To get the code and save changes | macOS: `xcode-select --install` · Windows: [git-scm.com](https://git-scm.com/) · Linux: `sudo apt install git` |
| Python 3.10+ | Local web server and the asset tools | macOS: preinstalled or [python.org](https://www.python.org/) · Windows: `winget install Python.Python.3.12` · Linux: `sudo apt install python3 python3-pip` |
| Node.js 20+ | Running the tests | [nodejs.org](https://nodejs.org/) (LTS) |
| Pillow and NumPy | Processing pictures | `pip install pillow numpy` (add `--break-system-packages` on some Linux systems) |
| ffmpeg | Processing voice recordings | macOS: `brew install ffmpeg` · Windows: `winget install ffmpeg` · Linux: `sudo apt install ffmpeg` |
| Audacity (optional) | Recording the narrator | [audacityteam.org](https://www.audacityteam.org/) (free) |
| A GitHub account | Hosting and publishing | [github.com](https://github.com/) |

Check everything is there:

```bash
git --version          # 2.x
python3 --version      # 3.10 or newer
node --version         # v20 or newer
python3 -c "import PIL, numpy; print('ok')"
ffmpeg -version        # only needed for voices
```

## Get the code

```bash
git clone https://github.com/serbenda/garabatos.git
cd garabatos
git switch development        # all work happens here, never directly on main
```

## Run it on your computer

```bash
npm start                     # same as: python3 -m http.server 8000
```

Open <http://localhost:8000>. To try it on a phone on the same Wi-Fi, use your computer's local
address instead (for example `http://192.168.1.20:8000`; find it with `ipconfig getifaddr en0`
on macOS or `ipconfig` on Windows).

> The page must be served over HTTP. Opening `index.html` by double-clicking (a `file://` address)
> does not work: browsers block JavaScript modules from files.

Add `?debug` to the address (`http://localhost:8000/?debug`) to get the game's state in the browser
console as `window.__garabatos` (see [Reference](11-reference.md#url-options)).

## Run the tests

```bash
npm test
```

All tests must pass before any change is merged. See [Testing](08-testing.md).

## The daily workflow

1. `git switch development` and `git pull`.
2. Make the change.
3. If you changed any image, sound, script or style: `python3 tools/stamp_versions.py`
   (see [Release](09-release.md#91-cache-fingerprints)). The tests fail if you forget.
4. `npm test`, then try it in the browser, on a computer **and** on a phone.
5. Commit with your own name and a message that says what changed for the player:
   ```bash
   git add -A
   git commit -m "The jump button responds on phones held sideways"
   git push
   ```
6. Open a pull request from `development` to `main` on GitHub (one open at a time). When the
   checks are green, merge it. The site updates by itself a minute later.

## Folder map

```
index.html            the page: canvas, touch controls, menu, keepsake page
style.css             layout of everything that is HTML (menu, buttons, controls)
manifest.webmanifest  install as an app (name, icons, colours)
build.json            fingerprint of the current build (generated)
CNAME                 the custom domain for GitHub Pages
icons/                app icons
js/                   the game (see 02-how-the-game-works.md)
assets/               pictures, sounds and the lists that describe them
tests/                automatic tests (node:test)
tools/                scripts for assets, voices, versions and level checks
docs/                 this guide
.github/              CI workflow, pull request template, code owners
```
