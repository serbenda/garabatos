#!/usr/bin/env python3
"""Adds a painted film scene (or replaces one) and registers it in assets/manifest.json.

The film shows every scene at 16:9. This crops the picture to 16:9 around its centre, scales it
to 1280x720 and saves it as a progressive JPEG (quality 84, about 300 KB) in assets/bg/.

Usage:  python3 tools/add_scene.py <image> <name>
        python3 tools/add_scene.py ~/Desktop/library.png escena-38

Then give the scene a line in js/story/scenes.js (LINES) and a place in the film (prologueScenes,
CHAPTERS or the finale lists), and run:  python3 tools/stamp_versions.py
Needs: pip install pillow
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZE = (1280, 720)


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, name = Path(sys.argv[1]), sys.argv[2]
    if not all(c.isalnum() or c == '-' for c in name) or name != name.lower():
        sys.exit('The name may only use lowercase letters, digits and "-" (for example escena-40).')
    im = Image.open(src).convert('RGB')
    w, h = im.size
    if w / h > 16 / 9:  # too wide: trim the sides
        nw = round(h * 16 / 9)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:  # too tall: trim top and bottom
        nh = round(w * 9 / 16)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize(SIZE, Image.LANCZOS)
    out = ROOT / 'assets' / 'bg' / f'{name}.jpg'
    im.save(out, quality=84, optimize=True, progressive=True)
    manifest_path = ROOT / 'assets' / 'manifest.json'
    manifest = json.loads(manifest_path.read_text())
    manifest[name] = f'bg/{name}.jpg'
    manifest_path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + '\n')
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size // 1024} KB, registered as "{name}"')


if __name__ == '__main__':
    main()
