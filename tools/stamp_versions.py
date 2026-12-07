"""Stamps every file the game loads with a short fingerprint of its contents,
so a browser that kept an old copy fetches the new one as soon as it changes.

- assets/versions.json: one fingerprint per image (the game adds ?v=<fingerprint> to its address)
- index.html: style.css?v=..., js/main.js?v=..., and an import map that gives every
  JavaScript module its own ?v=..., plus that import map's hash in the page's security policy
- build.json and <meta name="build">: one fingerprint for the whole game. The page compares the
  two on start and when it comes back to the front; if the server has a newer build it reloads
  itself (index.html itself cannot carry a ?v=, so a phone could keep an old one)

Run it after changing any image, script or style:  python3 tools/stamp_versions.py
`npm test` fails if it was forgotten.
"""
import base64
import hashlib
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def fingerprint(path):
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()[:10]


def build():
    with open(os.path.join(ROOT, 'assets', 'manifest.json')) as f:
        manifest = json.load(f)
    files = sorted({v for v in manifest.values() if isinstance(v, str)})
    versions = {f: fingerprint(os.path.join('assets', f)) for f in files if os.path.exists(os.path.join(ROOT, 'assets', f))}
    versions['frames.json'] = fingerprint('assets/frames.json')
    # The wizard's recorded lines (assets/voz/<lang>/linea-NN.m4a), when there are any.
    voz = os.path.join(ROOT, 'assets', 'voz')
    if os.path.isdir(voz):
        for lang in sorted(os.listdir(voz)):
            folder = os.path.join(voz, lang)
            if not os.path.isdir(folder):
                continue
            for name in sorted(os.listdir(folder)):
                if re.fullmatch(r'linea-\d\d\.m4a', name):
                    versions[f'voz/{lang}/{name}'] = fingerprint(f'assets/voz/{lang}/{name}')

    # Every module under js/, folders included (js/engine, js/game, js/render, js/story).
    modules = sorted(
        os.path.relpath(os.path.join(d, m), ROOT).replace(os.sep, '/')
        for d, _, names in os.walk(os.path.join(ROOT, 'js')) for m in names if m.endswith('.js'))
    imports = {f'./{m}': f'./{m}?v={fingerprint(m)}' for m in modules}
    importmap = json.dumps({'imports': imports}, indent=2)
    digest = base64.b64encode(hashlib.sha256(importmap.encode()).digest()).decode()

    with open(os.path.join(ROOT, 'index.html')) as f:
        html = f.read()
    html = re.sub(r'href="style\.css(\?v=[0-9a-f]+)?"', f'href="style.css?v={fingerprint("style.css")}"', html)
    # Home-screen icon: a new picture gets a new address too.
    html = re.sub(r'href="icons/icon-180\.png(\?v=[0-9a-f]+)?"', f'href="icons/icon-180.png?v={fingerprint("icons/icon-180.png")}"', html)
    html = re.sub(r'\n  <script type="importmap">.*?</script>', '', html, flags=re.S)
    html = re.sub(r'  <script type="module" src="(\./)?js/main\.js(\?v=[0-9a-f]+)?"></script>',
                  f'  <script type="importmap">{importmap}</script>\n'
                  f'  <script type="module" src="{imports["./js/main.js"]}"></script>', html)
    html = re.sub(r"script-src 'self'( 'sha256-[^']+')?", f"script-src 'self' 'sha256-{digest}'", html)
    vtext = json.dumps(versions, separators=(',', ':'), sort_keys=True)
    whole = hashlib.sha256((importmap + fingerprint('style.css') + vtext).encode()).hexdigest()[:10]
    html = re.sub(r'\n  <meta name="build" content="[0-9a-f]*">', '', html)
    html = html.replace('  <meta name="referrer"', f'  <meta name="build" content="{whole}">\n  <meta name="referrer"', 1)
    return versions, html, json.dumps({'build': whole})


def main():
    versions, html, btext = build()
    check = '--check' in sys.argv
    vpath = os.path.join(ROOT, 'assets', 'versions.json')
    hpath = os.path.join(ROOT, 'index.html')
    vtext = json.dumps(versions, separators=(',', ':'), sort_keys=True)
    if check:
        with open(vpath) as f:
            same_v = f.read() == vtext
        with open(hpath) as f:
            same_h = f.read() == html
        bpath = os.path.join(ROOT, 'build.json')
        same_b = os.path.exists(bpath) and open(bpath).read() == btext
        if not (same_v and same_h and same_b):
            print('Out of date: run python3 tools/stamp_versions.py')
            sys.exit(1)
        print('Versions up to date')
        return
    with open(vpath, 'w') as f:
        f.write(vtext)
    with open(hpath, 'w') as f:
        f.write(html)
    with open(os.path.join(ROOT, 'build.json'), 'w') as f:
        f.write(btext)
    print(f'{len(versions)} files stamped')


if __name__ == '__main__':
    main()
