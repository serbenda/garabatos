#!/usr/bin/env python3
"""Turns narrator recordings (your own voice, an actor's, or any tool's) into the files the film
plays: assets/voz/<lang>/linea-NN.m4a.

For each recording it trims the silence at both ends (keeping a short breath of air), evens out
the loudness so every line sounds equally loud (-26 LUFS, like the existing lines), and encodes
mono AAC at 24 kHz, 48 kbit/s (about 6 KB per second; plays in every browser).

Name the recordings after the scene number they belong to: 2.wav or linea-02.wav, 38.wav, ...
(any format ffmpeg reads: wav, aiff, m4a, mp3, flac).

Usage:  python3 tools/prepare_voice.py <folder with recordings> <es|en>
        python3 tools/prepare_voice.py ~/Recordings/spanish es
Then:   python3 tools/stamp_versions.py
Needs:  ffmpeg (macOS: brew install ffmpeg; Windows: winget install ffmpeg; Linux: apt install ffmpeg)
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILTER = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,'
          'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.3,areverse,'
          'loudnorm=I=-26:TP=-3:LRA=11')


def main():
    if len(sys.argv) != 3 or sys.argv[2] not in ('es', 'en'):
        sys.exit(__doc__)
    if not shutil.which('ffmpeg'):
        sys.exit('ffmpeg is not installed (see the top of this file).')
    src, lang = Path(sys.argv[1]).expanduser(), sys.argv[2]
    out_dir = ROOT / 'assets' / 'voz' / lang
    out_dir.mkdir(parents=True, exist_ok=True)
    done = 0
    for f in sorted(src.iterdir()):
        m = re.fullmatch(r'(?:linea-)?(\d{1,2})', f.stem)
        if not m or f.suffix.lower() not in ('.wav', '.aif', '.aiff', '.m4a', '.mp3', '.flac'):
            continue
        out = out_dir / f'linea-{int(m.group(1)):02d}.m4a'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-af', FILTER,
                        '-ac', '1', '-ar', '24000', '-c:a', 'aac', '-b:a', '48k', str(out)], check=True)
        print(f'{f.name} -> {out.relative_to(ROOT)}')
        done += 1
    if not done:
        sys.exit('No recordings named like 2.wav or linea-02.wav were found.')
    print(f'{done} lines ready. Now run: python3 tools/stamp_versions.py')


if __name__ == '__main__':
    main()
