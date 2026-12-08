# 5. The narrator's voice

An old, kind wizard reads every line of the film. The recordings are plain audio files:

```
assets/voz/es/linea-01.m4a … linea-39.m4a   Spanish
assets/voz/en/linea-01.m4a … linea-39.m4a   English
```

`NN` is the scene number (two digits). Line 36, the dedication, is **silent on purpose**: there is
no `linea-36`. A missing file is not an error: the scene then shows its subtitle without a voice.

The game plays them through Web Audio (`js/story/narrator.js`): the music gets quieter while the
wizard speaks, the scene stays on screen until he has finished, the sound button silences him, and
a line that cannot load is skipped after 8 seconds.

## 5.1 The voice to aim for

An elderly, wise and kind wizard telling a bedtime story to young children. Deep, warm and gentle,
slightly raspy, slow and calm, tender and a little magical, with soft pauses. Loving, slightly
emotional, as if the story were about someone he loves very much. **Never scary.**

The text of each line is in [Story and film](03-story-and-film.md#33-every-line-in-film-order) and in
`js/story/scenes.js` (`LINES`). In the recordings, the hero is called **Garabato** in Spanish and
**Scribble** in English.

## 5.2 Recording it yourself (no AI)

### What you need

- A quiet room with soft things around (a wardrobe full of clothes is a good booth).
- A microphone. A USB microphone is best; a phone's voice memo app works too.
- [Audacity](https://www.audacityteam.org/) (free) and `ffmpeg` (see [Setup](01-setup.md)).

### Prepare a script

Print the lines from chapter 3 of this guide with their numbers. Read the whole story aloud once
before recording, so every line has the same mood.

### Record

1. In Audacity: *Edit → Preferences → Devices*, choose the microphone, **1 channel (mono)**.
   *Quality*: project rate 48000 Hz.
2. Keep the mouth a hand's width from the microphone, slightly to the side (fewer pops).
3. Set the level: speak a line and watch the meter; the loudest parts should reach about
   −12 dB, never the red.
4. Record **one take per line**, saying its number first if you like (you will cut it). Leave a
   second of silence before and after. Do three takes of the emotional lines (24, 25, 29–32).

### Clean up (Audacity)

For each line:

1. Select the best take and *File → Export → Export Selected Audio*.
2. Format WAV, name it with the scene number: `2.wav` or `linea-02.wav`.
3. Optional, if there is background hiss: select a second of silence, *Effect → Noise Removal and
   Repair → Noise Reduction → Get Noise Profile*, then select the whole line and apply it gently
   (12 dB).

Put all Spanish files in one folder and all English files in another.

### Convert them for the game

```bash
python3 tools/prepare_voice.py ~/Recordings/spanish es
python3 tools/prepare_voice.py ~/Recordings/english en
python3 tools/stamp_versions.py
```

`prepare_voice.py` trims the silence at both ends (leaving a short breath), evens out the
loudness so all lines sound equally loud (−26 LUFS, like the existing ones), and encodes mono AAC
at 24 kHz and 48 kbit/s, which plays in every browser. It writes
`assets/voz/<lang>/linea-NN.m4a`.

To do the same by hand with `ffmpeg`:

```bash
ffmpeg -i 2.wav -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.3,areverse,loudnorm=I=-26:TP=-3:LRA=11" -ac 1 -ar 24000 -c:a aac -b:a 48k assets/voz/es/linea-02.m4a
```

On macOS without ffmpeg, `afconvert` (built in) can encode, but does not trim or level:

```bash
afconvert -f m4af -d aac -b 48000 2.wav assets/voz/es/linea-02.m4a
```

### Check

Open the game with `?debug`, choose *Watch the film*, and listen to every line on a phone with the
sound on. Each scene must wait for its line and none should be much louder than the others.

## 5.3 Changing one line

1. Change the text in `js/story/scenes.js` (both languages).
2. Record the new line, convert it, replace the old `linea-NN.m4a` in both languages.
3. If you can't record it yet, **delete** the old files of that line so the voice never says
   something different from the subtitle.
4. Stamp and test.

## 5.4 Optional: generating the voice on a Mac (how the current voice was made)

The current recordings were generated on a Mac with Apple silicon, offline and for free, with
**MLX-Audio** and the **Qwen3-TTS** models, using `tools/voz_mago.py`. Copy it to `~/Downloads/`
(it reads and writes `~/Downloads/garabatos-voz/`).

```bash
# once
python3 -m venv ~/voz-mago-env
source ~/voz-mago-env/bin/activate
pip install -U mlx-audio
export HF_HUB_DISABLE_XET=1          # more reliable model downloads

# design candidate wizard voices from a written description (VoiceDesign model)
python3 ~/Downloads/voz_mago.py muestras      # mago-1..3
python3 ~/Downloads/voz_mago.py mas           # more candidates (from mago-4)
python3 ~/Downloads/voz_mago.py epicas        # epic ones (from mago-10)
python3 ~/Downloads/voz_mago.py doce          # loving variations of the epic voice 12 (mago-16…21)
# listen in ~/Downloads/garabatos-voz/muestras/ and choose one; the game uses number 19

# every line in both languages, cloning the chosen voice (Base model)
python3 ~/Downloads/voz_mago.py frases 19
```

- Models: `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit` (to design the voice) and
  `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-4bit` (to read the lines with it). A few GB downloaded once.
- The chosen voice, number 19, was described as: *an epic cinematic storyteller, deep and gravelly
  old wizard voice, intense and heroic, rising with excitement and then softening, like the narrator
  of a great adventure film; kind-hearted and loving, slightly emotional, as if the story were about
  someone he loves very much.* Its sample file
  `muestras/mago-19.wav` is the reference that every line copies; keep it safe.
- `frases` skips lines whose `.m4a` already exists, so it can be stopped and resumed. To redo a
  line, move its old file out of `garabatos-voz/es` and `garabatos-voz/en` first.
- Audio is encoded with macOS's `afconvert` at 48 kbit/s (96 kbit/s fails at 24 kHz mono).
- When the lines are done, copy `garabatos-voz/es/*.m4a` and `en/*.m4a` into `assets/voz/es` and
  `assets/voz/en`, then stamp.
- The lines in the script (`LINES` in `voz_mago.py`) must match `js/story/scenes.js` word for word.
- Without the Mac tools, everything in 5.2 still works.
