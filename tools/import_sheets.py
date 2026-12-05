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
    'hoja-amigo2-farolillo': ('amigo2-farolillo', 6),
    'hoja-hermano-correr': ('hermano-correr', 8), 'hoja-hermano-gestos': ('hermano-gestos', 8),
    'hoja-hermano-mano': ('hermano-mano', 6),
    'hoja-bebe': ('bebe', 6), 'hoja-bebe-carrito': ('bebe-carrito', 4),
    'hoja-chispa': ('chispa', 8), 'hoja-dragon': ('dragon', 8), 'hoja-mago': ('mago', 4),
    'hoja-borron': ('borron', 8), 'hoja-tinterito': ('tinterito', 6), 'hoja-goteron': ('goteron', 8),
    'hoja-polilla': ('polilla', 9), 'hoja-nubarron': ('nubarron', 6), 'hoja-sombrita': ('sombrita', 8),
}
SCALE = 0.45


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
        # One fixed scale for every sheet: all sheets come from same-size images,
        # so a character keeps the same size from its running sheet to its gestures sheet.
        scale = SCALE
        for i, f in enumerate(frames, 1):
            if scale < 1:
                f = f.resize((max(1, round(f.width * scale)), max(1, round(f.height * scale))), Image.LANCZOS)
            rel = f'sprites/{name}-{i}.png'
            f = f.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
            f.save(pa.ASSETS / rel, optimize=True)
            pa.register(f'{name}-{i}', rel, f)


if __name__ == '__main__':
    main()
