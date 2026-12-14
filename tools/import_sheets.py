#!/usr/bin/env python3
"""Cuts the generated sprite sheets into numbered frames (assets/sprites/<name>-<n>.png).

Usage: python3 tools/import_sheets.py <folder with hoja-*.png>
Each sheet has a known number of frames laid out left to right; frames that touch
are separated with prepare_assets.split_at. All frames of a sheet share one scale."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import prepare_assets as pa  # noqa: E402

SHEETS = {
    'hoja-lucas-correr': ('lucas-correr', 8), 'hoja-lucas-gestos': ('lucas-gestos', 8),
    'hoja-lucas-caido': ('lucas-caido', 6),
    'hoja-amiga1-correr': ('amiga1-correr', 8), 'hoja-amiga1-gestos': ('amiga1-gestos', 8),
    'hoja-amiga3-correr': ('amiga3-correr', 8), 'hoja-amiga3-gestos': ('amiga3-gestos', 8),
    'hoja-amiga4-correr': ('amiga4-correr', 8), 'hoja-amiga4-gestos': ('amiga4-gestos', 8),
    'hoja-amiga5-correr': ('amiga5-correr', 8), 'hoja-amiga5-gestos': ('amiga5-gestos', 8),
    'hoja-amigo2-correr': ('amigo2-correr', 8), 'hoja-amigo2-gestos': ('amigo2-gestos', 8),
    'hoja-hermano-correr': ('hermano-correr', 8), 'hoja-hermano-gestos': ('hermano-gestos', 8),
    'hoja-hermano-mano': ('hermano-mano', 6),
    'hoja-bebe': ('bebe', 6), 'hoja-bebe-carrito': ('bebe-carrito', 4),
    'hoja-chispa': ('chispa', 8), 'hoja-dragon': ('dragon', 8), 'hoja-mago': ('mago', 4),
    'hoja-borron': ('borron', 8), 'hoja-tinterito': ('tinterito', 6), 'hoja-goteron': ('goteron', 8),
    'hoja-polilla': ('polilla', 9), 'hoja-nubarron': ('nubarron', 6), 'hoja-sombrita': ('sombrita', 8),
}
# Sheets are cut from 2172x724 pictures. Characters keep 85% of that, monsters all of it:
# monsters are drawn by their box size, so their frames need every pixel to stay sharp on big screens.
SCALE = 0.85
MONSTERS = {'borron', 'tinterito', 'goteron', 'polilla', 'nubarron', 'sombrita'}


def clean(frame, people):
    """Drops what the green-screen cut leaves around a figure: specks of a few pixels and,
    on people, pale marks drawn beside them on the sheet (arrows, labels)."""
    from scipy import ndimage
    px = np.array(frame)
    solid = px[..., 3] > 20
    lab, n = ndimage.label(solid)
    if n < 2:
        return frame
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    biggest = sizes.max()
    for i, size in enumerate(sizes, 1):
        drop = size < 12
        if people and not drop and size < biggest * 0.03:
            rgb = px[lab == i][:, :3].astype(int)
            pale = (rgb.max(1) > 160).mean() > 0.6 and ((rgb.max(1) - rgb.min(1)) < 60).mean() > 0.6
            drop = pale
        if drop:
            px[lab == i, 3] = 0
    return Image.fromarray(px)


def cut(sheet, count):
    alpha = np.asarray(sheet.getchannel('A')) > 20
    cols = np.where(alpha.sum(axis=0) > 2)[0]
    x0, x1 = int(cols[0]), int(cols[-1])
    step = (x1 - x0) / count
    guesses = [round(x0 + step * i) for i in range(1, count)]
    return pa.split_at(sheet, guesses, count, window=max(10, int(step * 0.35)))


def main():
    src = Path(sys.argv[1])
    out_dir = pa.ASSETS / 'sprites'
    out_dir.mkdir(parents=True, exist_ok=True)
    for stem, (name, count) in SHEETS.items():
        path = src / f'{stem}.png'
        if not path.exists():
            print('falta', path.name)
            continue
        sheet = pa.remove_background(Image.open(path))
        frames = cut(sheet, count)
        # One fixed scale for every character sheet: all sheets come from same-size images,
        # so a character keeps the same size from its running sheet to its gestures sheet.
        scale = 1.0 if name in MONSTERS else SCALE
        for i, f in enumerate(frames, 1):
            f = clean(f, people=name not in MONSTERS and name.split('-')[0] not in ('chispa', 'dragon'))
            if scale < 1:
                f = f.resize((max(1, round(f.width * scale)), max(1, round(f.height * scale))), Image.LANCZOS)
            rel = f'sprites/{name}-{i}.png'
            f = f.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
            f.save(pa.ASSETS / rel, optimize=True)
            pa.register(f'{name}-{i}', rel, f)


if __name__ == '__main__':
    main()
