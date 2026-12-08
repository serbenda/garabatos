# 7. Sound and music

Everything you hear, except the narrator, is **made by code** in `js/engine/audio.js` with the
browser's Web Audio API. There are no music or effect files to record or license.

## 7.1 How sound starts and stops

- Browsers only allow sound after the player touches the screen or presses a key, so
  `initAudio()` runs on the first gesture. It builds the sound chain:
  `effects + music + voice → master volume → compressor → speakers`, plus a small reverb.
- On iPhone, the game asks Safari (16.4+) to play like a video (`navigator.audioSession.type =
  'playback'`), so the ring/silent switch does not silence it. The game's own 🔊 button and the
  M key still mute everything (saved as `garabatos-muted`).
- When the page goes to the background, sound is paused; when it comes back, it resumes.
- Phones sometimes stop audio by themselves (a call, a notification, another app). Every tap or key
  brings it back, and the first tap after returning gives it a full restart.

## 7.2 Effects

`SFX` in `audio.js` lists them; the game calls `game.sfx('name')`:

| Name | When |
|---|---|
| `jump`, `land`, `hop` | jumping, landing hard, a monster hopping |
| `spring`, `springMade` | bouncing on a mushroom, drawing one |
| `lineMade` | a rainbow line is drawn |
| `capture` | monsters caught in a bubble, getting up after a fall, star dash |
| `stomp` | jumping on a monster |
| `drop` | taking a drop of colour |
| `dive`, `spit`, `blocked` | a moth diving, the Blot spitting, an ink ball blocked by a line |
| `die` | a fall or a hit |
| `portal` | reaching the end of a page, finishing a drawing at the end |
| `chime`, `pop` | the menu opening and folding |
| `start` | starting the story |

Each effect is a few lines combining two helpers:

- `tone({ freq, to, type, dur, vol, when, wet })`: an oscillator (`sine`, `triangle`, `square`,
  `sawtooth`) gliding from `freq` to `to` Hz, fading out over `dur` seconds; `wet` sends some to
  the reverb.
- `noise({ dur, vol, type, freq, to, q })`: filtered white noise (whooshes, splats).

`midi(n)` turns a note number into a frequency (60 = middle C, 69 = A 440 Hz). To change an effect,
change its numbers and listen; to add one, add a function to `SFX` and call `game.sfx('yours')`.

The pencil makes a soft scratching sound while drawing: looping noise whose volume follows the
drawing speed (`scratch(level)`).

## 7.3 Music

`SONGS` holds one entry per mood:

| Song | Used for | Feel |
|---|---|---|
| `lucas` | the cover, the gift drawing, the keepsake page | Lucas's own music-box tune, soft |
| `lucasFull` | the night sky, credits | the same tune with a second voice and bells |
| `title` | the film, the redraw | gentle |
| `forest` | pages with the `forest` theme (1, 2) | bright, 92 bpm |
| `clouds` | `clouds` theme (3, 4) and the win screen | airy, slower |
| `lair` | `lair` theme (5, 6) and game over | dark, slow, minor |

A song is `{ bpm, chords, scale, root, cutoff }`:

- `chords`: one chord per bar, as MIDI note numbers. Each bar plays a soft pad and a bass note.
- A **music box** improvises a melody on `scale` (steps above `root`): a gentle random walk, with
  more and higher notes while the player draws.
- `cutoff` is how bright the pads sound (Hz).
- Songs with `theme: true` play the written tune `THEME` instead of improvising: a list of
  `[note, length in eighth notes]`, `null` for a rest. That is Lucas's melody.

The scheduler (`schedule()`) runs every 25 ms and queues notes slightly ahead, so the music never
stutters. While the narrator speaks, the music drops to about a third (`duckMusic`).

To write a new tune: set `THEME` to your notes (for example `[[72, 2], [74, 2], [76, 4], [null, 2]]`)
and `THEME_CHORDS` to its chords, one per bar of eight eighth notes.
