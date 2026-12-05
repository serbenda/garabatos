"""Measures every animation frame so the game can draw them steadily.

For each numbered frame (name-1.png, name-2.png, ...) it writes to assets/frames.json:
  s:  extra scale, so a character keeps the same size between sheets (running vs standing)
  ax: where the body's middle sits, as a share of the frame height, so frames don't shuffle sideways
"""
import json, re, glob, os
from collections import defaultdict
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets')
KIDS = ['lucas', 'amiga1', 'amigo2', 'amiga3', 'amiga4', 'amiga5', 'hermano']
RUN_HEIGHT = 0.95  # a running child stands a little lower than a standing one

groups = defaultdict(list)
for path in glob.glob(os.path.join(ROOT, 'sprites', '*-[0-9]*.png')):
    m = re.match(r'(.+)-(\d+)\.png$', os.path.basename(path))
    if m:
        groups[m.group(1)].append(path)

def size(name):
    return Image.open(os.path.join(ROOT, 'sprites', name + '.png')).size

fit = {}
for group, paths in sorted(groups.items()):
    if len(paths) < 2:
        continue
    scale = 1.0
    who = group.split('-')[0]
    if who in KIDS and group.endswith('-correr'):
        stand = size(f'{who}-gestos-1')[1]
        mean = sum(Image.open(p).size[1] for p in paths) / len(paths)
        if mean / stand < 0.9:
            scale = round(RUN_HEIGHT * stand / mean, 3)
    for p in paths:
        im = Image.open(p).convert('RGBA')
        a = np.array(im.split()[3]) > 40
        h, w = a.shape
        band = a[int(h * 0.3):int(h * 0.7)]
        ys, xs = np.nonzero(band if band.any() else a)
        ax = (xs.mean() - w / 2) / h if len(xs) else 0
        fit['sprites/' + os.path.basename(p)] = [scale, round(float(ax), 4)]

with open(os.path.join(ROOT, 'frames.json'), 'w') as f:
    json.dump(fit, f, separators=(',', ':'), sort_keys=True)
print(len(fit), 'frames;', {k: v for k, v in fit.items() if v[0] != 1 and k.endswith('-1.png')})
