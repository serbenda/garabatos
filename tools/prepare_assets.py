#!/usr/bin/env python3
"""Turn a generated image into a game asset and register it in assets/manifest.json.

Usage: python3 tools/prepare_assets.py <image file> <asset name>
       python3 tools/prepare_assets.py <sheet image> --sheet <name1,name2,...>
       python3 tools/prepare_assets.py <sheet image> --sheet <names> --cuts <x1,x2,...>

A sheet is several sprites in a row on one flat background; they are split left to right.

The asset name decides what happens (see docs/04-art.md):
  fondo-*, historia-*, portada   pictures: up to 1080 px tall, saved as JPEG
  tierra-*  seamless texture: 512x512 JPEG
  anything else: sprite. The flat green (#00FF00) or magenta (#FF00FF) background
  is removed, green/magenta spill is cleaned, the image is trimmed and saved as PNG.
  A PNG that is already transparent (painted on a transparent layer) is kept as it is.

Needs: pip install pillow numpy (and scipy for sheets whose figures touch).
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
    # Already transparent (exported from a painting app with no background): nothing to remove.
    if img.mode in ('RGBA', 'LA', 'P') and ('A' in img.mode or 'transparency' in img.info):
        rgba = img.convert('RGBA')
        a = np.asarray(rgba.getchannel('A'))
        s = max(4, min(a.shape) // 40)
        if max(a[:s, :s].mean(), a[:s, -s:].mean(), a[-s:, :s].mean(), a[-s:, -s:].mean()) < 8:
            return rgba
    rgb = np.asarray(img.convert('RGB')).astype(np.float32)
    key = key_color(rgb)
    dist = np.sqrt(((rgb - key) ** 2).sum(axis=2))
    alpha = np.clip((dist - 70) / 90, 0, 1)
    edge = (alpha > 0) & (alpha < 1)
    near = np.zeros_like(edge)
    # Clean the colour spill of the key on soft edges.
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if key[1] > key[0] and key[1] > key[2]:          # green screen
        # Glows blended with the green screen turn green: pull green back to the other channels.
        spill = g > np.maximum(r, b)
        g[spill] = np.maximum(r[spill], b[spill])
    else:                                            # magenta screen
        spill = edge | near
        m = np.minimum(r[spill], b[spill])
        lim = g[spill] + 20
        r[spill] = np.where(m > lim, np.minimum(r[spill], lim), r[spill])
        b[spill] = np.where(m > lim, np.minimum(b[spill], lim), b[spill])
    out = np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def trim(img, pad=6):
    box = img.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox()
    if not box:
        return img
    return img.crop((max(0, box[0] - pad), max(0, box[1] - pad),
                     min(img.width, box[2] + pad), min(img.height, box[3] + pad)))


def split_at(img, guesses, count, window=40):
    """Splits a sheet whose figures nearly touch (a waving hand over the next one).

    Each connected shape goes to the piece where its centre falls, using the emptiest
    column near each guessed x as the border, so no figure loses a hand or a foot."""
    from scipy import ndimage
    rgba = np.asarray(img)
    solid = rgba[..., 3] > 20
    used = solid.sum(axis=0)
    cuts = []
    for g in guesses:
        lo, hi = max(1, g - window), min(img.width - 1, g + window)
        cuts.append(lo + int(np.argmin(used[lo:hi])))
    edges = [0] + cuts + [img.width]
    if len(edges) - 1 != count:
        sys.exit(f'{len(cuts)} cuts give {len(edges) - 1} pieces, expected {count}.')
    labels, n = ndimage.label(solid, structure=np.ones((3, 3)))
    centres = ndimage.center_of_mass(solid, labels, range(1, n + 1))
    sizes = ndimage.sum(solid, labels, range(1, n + 1))
    spans = ndimage.find_objects(labels)
    piece_of = lambda x: sum(x >= e for e in edges[1:-1])
    # A shape inside one piece goes whole to it (a hand reaching past the border stays on);
    # two figures that touch form one shape that is cut along the border column instead.
    columns = np.array([piece_of(x) for x in range(img.width)])
    owner_px = np.full(labels.shape, -1)
    for i, ((_, cx), size, sl) in enumerate(zip(centres, sizes, spans), start=1):
        if size < 40:
            continue  # stray specks
        here = labels == i
        x0, x1 = sl[1].start, sl[1].stop - 1
        wide = (x1 - x0) > 1.4 * max(e2 - e1 for e1, e2 in zip(edges, edges[1:])) or \
            piece_of(x0) != piece_of(x1) and min(abs(c - cx) for c in cuts) < 60
        if wide:
            owner_px[here] = np.broadcast_to(columns, labels.shape)[here]
        else:
            owner_px[here] = piece_of(cx)
    pieces = []
    for k in range(count):
        mask = owner_px == k
        # Keep soft edges: grow the mask a little into the semi-transparent border.
        mask = ndimage.binary_dilation(mask, iterations=2) & (rgba[..., 3] > 0)
        out = rgba.copy()
        out[..., 3] = np.where(mask, rgba[..., 3], 0)
        pieces.append(trim(Image.fromarray(out, 'RGBA')))
    return pieces


def split_columns(img, count, min_gap=10):
    """Splits a keyed sheet into `count` pieces at the widest empty column gaps."""
    alpha = np.asarray(img.getchannel('A')) > 20
    used = alpha.any(axis=0)
    runs, start = [], None
    for x, u in enumerate(list(used) + [False]):
        if u and start is None:
            start = x
        elif not u and start is not None:
            runs.append([start, x])
            start = None
    merged = []
    for run in runs:
        if merged and run[0] - merged[-1][1] < min_gap:
            merged[-1][1] = run[1]
        else:
            merged.append(run)
    while len(merged) > count:
        gaps = [merged[i + 1][0] - merged[i][1] for i in range(len(merged) - 1)]
        i = gaps.index(min(gaps))
        merged[i][1] = merged[i + 1][1]
        del merged[i + 1]
    if len(merged) != count:
        sys.exit(f'Found {len(merged)} pieces in the sheet, expected {count}.')
    return [trim(img.crop((a, 0, b, img.height))) for a, b in merged]


def fit(img, max_w, max_h):
    scale = min(max_w / img.width, max_h / img.height, 1)
    if scale < 1:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    return img


def register(name, rel, out):
    manifest_path = ASSETS / 'manifest.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    manifest[name] = rel
    manifest_path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + '\n')
    size = (ASSETS / rel).stat().st_size // 1024
    print(f'{name} -> assets/{rel} ({out.width}x{out.height}, {size} KB)')


def check_name(name):
    if not name or not set(name) <= NAME_CHARS:
        sys.exit('Asset names may only use a-z, 0-9 and "-".')


def main():
    if len(sys.argv) in (4, 6) and sys.argv[2] == '--sheet':
        names = sys.argv[3].split(',')
        for n in names:
            check_name(n)
        sheet = remove_background(Image.open(sys.argv[1]))
        if len(sys.argv) == 6 and sys.argv[4] == '--cuts':
            pieces = split_at(sheet, [int(x) for x in sys.argv[5].split(',')], len(names))
        else:
            pieces = split_columns(sheet, len(names))
        # One shared scale for the whole sheet, so poses keep their relative sizes.
        scale = min(1, 320 / max(p.height for p in pieces))
        (ASSETS / 'sprites').mkdir(parents=True, exist_ok=True)
        for n, piece in zip(names, pieces):
            if scale < 1:
                piece = piece.resize((round(piece.width * scale), round(piece.height * scale)), Image.LANCZOS)
            rel = f'sprites/{n}.png'
            piece.save(ASSETS / rel, optimize=True)
            register(n, rel, piece)
        return
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, name = Path(sys.argv[1]), sys.argv[2]
    check_name(name)
    img = Image.open(src)
    img.load()

    if name.startswith(('fondo-', 'historia-')) or name == 'portada':
        out = fit(img.convert('RGB'), 3240, 1080)
        rel = f'bg/{name}.jpg'
        (ASSETS / 'bg').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, quality=84, optimize=True, progressive=True)
    elif name.startswith('tierra-'):
        side = min(img.width, img.height)
        out = img.convert('RGB').crop((0, 0, side, side)).resize((512, 512), Image.LANCZOS)
        rel = f'tiles/{name}.jpg'
        (ASSETS / 'tiles').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, quality=85, optimize=True)
    else:
        out = trim(remove_background(img))
        if name.startswith('cerca-') or name == 'nube':
            out = fit(out, 2400, 500)
        elif name.startswith('firma-'):  # painted lettering, shown wide on high-density screens
            out = fit(out, 1400, 400)
        else:
            out = fit(out, 400, 320)
        rel = f'sprites/{name}.png'
        (ASSETS / 'sprites').mkdir(parents=True, exist_ok=True)
        out.save(ASSETS / rel, optimize=True)

    register(name, rel, out)


if __name__ == '__main__':
    main()
