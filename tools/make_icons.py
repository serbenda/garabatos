#!/usr/bin/env python3
"""Makes the app icons (icons/icon-180.png, icon-192.png, icon-512.png) from a picture.

Phones show the icon with rounded corners and may crop it a little, so keep what matters inside
the middle 80 % of the square.

Usage:  python3 tools/make_icons.py [picture] [--box X,Y,SIZE] [--out icons]
        python3 tools/make_icons.py                                   (the cover, centred square)
        python3 tools/make_icons.py assets/bg/portada-todos.jpg --box 520,260,560
--box chooses the square to cut, in pixels of the picture: left, top and side.
Then: python3 tools/stamp_versions.py
Needs: pip install pillow
"""
import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('picture', nargs='?', default=str(ROOT / 'assets' / 'bg' / 'portada-todos.jpg'))
    ap.add_argument('--box', help='X,Y,SIZE of the square to cut')
    ap.add_argument('--out', default=str(ROOT / 'icons'))
    args = ap.parse_args()
    im = Image.open(args.picture).convert('RGB')
    if args.box:
        x, y, side = (int(v) for v in args.box.split(','))
    else:
        side = min(im.size)
        x, y = (im.width - side) // 2, (im.height - side) // 2
    square = im.crop((x, y, x + side, y + side))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for size in (180, 192, 512):
        path = out / f'icon-{size}.png'
        square.resize((size, size), Image.LANCZOS).save(path, optimize=True)
        print(f'{path}: {size}x{size}')


if __name__ == '__main__':
    main()
