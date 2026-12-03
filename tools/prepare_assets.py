#!/usr/bin/env python3
"""Turn a generated image into a game asset and register it in assets/manifest.json.

Usage: python3 tools/prepare_assets.py <image file> <asset name>

The asset name decides what happens (see docs/ARTE.md):
  fondo-*   background: resized to 1080 px tall, saved as JPEG
  tierra-*  seamless texture: 512x512 JPEG
  anything else: sprite. The flat green (#00FF00) or magenta (#FF00FF) background
  is removed, green/magenta spill is cleaned, the image is trimmed and saved as PNG.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets'
NAME_CHARS = set('abcdefghijklmnopqrstuvwxyz0123456789-')


def key_color(rgb):
    h, w, _ = rgb.shape
    s = max(4, min(h, w) // 40)
    corners = [rgb[:s, :s], rgb[:s, -s:], rgb[-s:, :s], rgb[-s:, -s:]]
    return np.median(np.concatenate([c.reshape(-1, 3) for c in corners]), axis=0)


def remove_background(img):
    rgb = np.asarray(img.convert('RGB')).astype(np.float32)
    key = key_color(rgb)
    dist = np.sqrt(((rgb - key) ** 2).sum(axis=2))
    alpha = np.clip((dist - 70) / 90, 0, 1)
    edge = (alpha > 0) & (alpha < 1)
    near = np.zeros_like(edge)
    # Clean the colour spill of the key on soft edges.
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if key[1] > key[0] and key[1] > key[2]:          # green screen
        spill = edge | (g > np.maximum(r, b) + 40) & (alpha < 1)
        g[spill] = np.minimum(g[spill], np.maximum(r[spill], b[spill]))
    else:                                            # magenta screen
        spill = edge | near
        m = np.minimum(r[spill], b[spill])
        lim = g[spill] + 20
        r[spill] = np.where(m > lim, np.minimum(r[spill], lim), r[spill])
        b[spill] = np.where(m > lim, np.minimum(b[spill], lim), b[spill])
    out = np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    result = Image.fromarray(out, 'RGBA')
    box = result.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox()
    if box:
        pad = 6
        box = (max(0, box[0] - pad), max(0, box[1] - pad),
               min(result.width, box[2] + pad), min(result.height, box[3] + pad))
        result = result.crop(box)
    return result


def fit(img, max_w, max_h):
    scale = min(max_w / img.width, max_h / img.height, 1)
    if scale < 1:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    return img


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, name = Path(sys.argv[1]), sys.argv[2]
    if not set(name) <= NAME_CHARS:
        sys.exit('The asset name may only use a-z, 0-9 and "-".')
    img = Image.open(src)
    img.load()

    if name.startswith('fondo-'):
        out = fit(img.convert('RGB'), 3240, 1080)
        if out.height < 1080:
            out = out.resize((round(out.width * 1080 / out.height), 1080), Image.LANCZOS)
        rel = f'bg/{name}.jpg'
        (ASSETS / 'bg').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, quality=82, optimize=True, progressive=True)
    elif name.startswith('tierra-'):
        side = min(img.width, img.height)
        out = img.convert('RGB').crop((0, 0, side, side)).resize((512, 512), Image.LANCZOS)
        rel = f'tiles/{name}.jpg'
        (ASSETS / 'tiles').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, quality=85, optimize=True)
    else:
        out = remove_background(img)
        if name.startswith('cerca-') or name == 'nube':
            out = fit(out, 2400, 500)
        else:
            out = fit(out, 700, 700)
        rel = f'sprites/{name}.png'
        (ASSETS / 'sprites').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, optimize=True)

    manifest_path = ASSETS / 'manifest.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    manifest[name] = rel
    manifest_path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + '\n')
    size = (ASSETS / rel).stat().st_size // 1024
    print(f'{name} -> assets/{rel} ({out.width}x{out.height}, {size} KB)')


if __name__ == '__main__':
    main()
