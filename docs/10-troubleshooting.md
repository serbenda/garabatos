# 10. Troubleshooting

Real problems met while making the game, and what fixed them. Start here when something odd happens.

## The phone shows old pictures or an old version

**Cause:** the phone's cache, or files changed without new fingerprints.
**Fix:** run `python3 tools/stamp_versions.py` before publishing (the tests check it). Players get
the new version automatically: the game compares `build.json` with its own build and reloads on the
cover. If code still points to an image that was removed (`cover.jpg`, `portada.jpg` once did), the
old picture keeps appearing; search the code for the old name.

## The film shows a dark screen on iPhone

**Cause:** the scene started before its large picture had downloaded on mobile data.
**Fix (in place):** the film waits for each picture (up to 20 s, with "Loading the picture…"),
the first scenes load with high priority, and the next three are requested ahead. If it returns,
check that new scenes are in `assets/manifest.json` and that early ones are in the high-priority
rule of `js/engine/assets.js`.

## No sound, or sound that sometimes works and sometimes doesn't

Causes found so far, all handled in `js/engine/audio.js`:

1. **iPhone silent switch:** Safari silences Web Audio when the phone is on silent. Fixed by
   playing as media (`navigator.audioSession.type = 'playback'`, Safari 16.4+).
2. **The phone stopped audio** (call, notification, lock screen, another app) and nothing restarted
   it. Fixed: every tap or key resumes it.
3. **Muted in the game:** check the 🔊 button (`garabatos-muted` in storage).
4. **The narrator only:** the file `assets/voz/<lang>/linea-NN.m4a` is missing (that scene is then
   silent on purpose) or is not in `assets/versions.json` (stamp again).

## Language or sound buttons don't work on iPhone

**Cause:** the menu called `.click()` on hidden buttons, which iOS ignores.
**Fix:** the menu calls the functions directly (`toggleSound()`, `toggleLang()`).

## The thumb stick gets stuck

Causes and fixes in `js/main.js`:

- The phone sometimes forgets to report a lifted finger → a new thumb always takes over, and when no
  finger is on the glass everything is released.
- After a fall, a pause or a film the stick was released while the thumb stayed down → every finger
  on the stick side is tracked and the one still down takes the stick back when it moves.
- A second finger (a palm) took the stick and, when lifted, left the first thumb ignored → same fix.

## The jump button doesn't respond (phone sideways)

**Cause:** the folded menu's invisible box covered the button.
**Fix:** the menu box lets touches through (`pointer-events: none`); only Chispa and the open menu
catch them. The end-to-end check: `document.elementFromPoint` at the button's centre must be the button.

## Garabato floats above platforms

**Cause:** the painted platform's walkable top is lower than the picture's top edge.
**Fix:** set the right fraction in `PLAT_TOP` (`js/render/draw.js`), see [Art](04-art.md#platforms).

## A child gets stuck falling again and again (rescue loop)

**Cause:** the "safe spot" was remembered on a drawn line; when the line disappeared, the friend
helped Garabato up onto nothing.
**Fix:** safe spots are only remembered on the page's own ground, and a second fall at the same
spot within seconds sends him back to the start of the page.

## Standing on a rune stone and pressing down does nothing

**Cause:** the star stomp only worked in the air.
**Fix:** pressing down while standing on a rune stone does a small hop and stomps it.

## No ink left on a computer

**Cause:** ink only came back up to 30 %, and the undo button (which refunds ink) is only on phones.
**Fix:** ink keeps refilling slowly to full while not drawing.

## GitHub Actions fails with "startup_failure" and nothing runs

Not a code problem: Actions could not start at all (account billing/spending limits, or a GitHub
incident). Check *github.com/settings/billing* and *githubstatus.com*, then re-run the workflow.
The site keeps the last published version meanwhile.

## The voice generation script fails (Mac)

- Model download stalls: `export HF_HUB_DISABLE_XET=1` and run again (it resumes).
- `afconvert` error: the bit rate must be 48000 for 24 kHz mono.
- A line was not regenerated: its old `.m4a` still exists in `~/Downloads/garabatos-voz/<lang>/`;
  move it away first.

## The page is blank when opened from the file

Open it through a web server (`npm start`), not by double-clicking `index.html`.
