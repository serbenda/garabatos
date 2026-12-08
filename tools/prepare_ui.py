#!/usr/bin/env python3
"""Turns painted interface pieces on a flat green background into transparent WebP files in
assets/ui/ (menu papers, buttons, the thumb stick). These are used from style.css, not from the
manifest, so nothing is registered.

The pieces must stand in one row, left to right, not touching, on pure green (#00FF00).
Each piece is cut out, centred on a square (or kept at its own shape with --keep-shape),
scaled so its longest side is --size pixels, and saved as WebP (quality 88).
--round also trims each piece to a clean circle (for round buttons).

Usage:  python3 tools/prepare_ui.py <image> <name1,name2,...> [--size 256] [--round] [--keep-shape]
Example (the three action buttons, then the stick):
        python3 tools/prepare_ui.py buttons.png mando-saltar,mando-estrella,mando-deshacer --size 256 --round
        python3 tools/prepare_ui.py stick.png mando-base,mando-pomo --size 320 --round
Needs: pip install pillow numpy
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def key_green(path):
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    greenness = g - np.maximum(r, b)              # how much greener than the other channels
    a[..., 3] = np.clip(1 - (greenness - 40) / 90, 0, 1) * 255
    spill = greenness > 0                          # green fringe on soft edges
    a[..., 1] = np.where(spill, np.maximum(r, b) + np.clip(greenness, 0, None) * 0.15, g)
    return a


def pieces(a, min_gap=8):
    solid = a[..., 3] > 20
    cols = np.where(solid.any(0))[0]
    groups, start, prev = [], cols[0], cols[0]
    for c in cols[1:]:
        if c - prev > min_gap:
            groups.append((start, prev))
            start = c
        prev = c
    groups.append((start, prev))
    out = []
    for x0, x1 in groups:
        rows = np.where(solid[:, x0:x1 + 1].any(1))[0]
        out.append(a[rows[0]:rows[-1] + 1, x0:x1 + 1])
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('image')
    ap.add_argument('names')
    ap.add_argument('--size', type=int, default=256)
    ap.add_argument('--round', action='store_true')
    ap.add_argument('--keep-shape', action='store_true')
    args = ap.parse_args()
    names = args.names.split(',')
    found = pieces(key_green(args.image))
    if len(found) != len(names):
        raise SystemExit(f'Found {len(found)} pieces but {len(names)} names. Move the pieces apart or fix the list.')
    for arr, name in zip(found, names):
        im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        if not args.keep_shape:
            side = max(im.size)
            sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
            sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
            im = sq
        k = args.size / max(im.size)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        if args.round:
            px = np.asarray(im).copy()
            s = im.width
            yy, xx = np.mgrid[0:im.height, 0:s]
            r = np.hypot(xx - (s - 1) / 2, yy - (im.height - 1) / 2)
            radius = np.percentile(r[px[..., 3] > 128], 99.6)
            px[..., 3] = (px[..., 3] * np.clip(radius - r + 0.5, 0, 1)).astype(np.uint8)
            im = Image.fromarray(px)
        out = ROOT / 'assets' / 'ui' / f'{name}.webp'
        im.save(out, quality=88, method=6)
        print(f'{out.relative_to(ROOT)}: {im.size[0]}x{im.size[1]}, {out.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
