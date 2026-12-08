# Garabatos: the complete guide

This folder explains how Garabatos is made, so that anyone can rebuild it, change it or keep it
alive **without any AI tool**. Every step that was once done with an AI (pictures, the narrator's
voice) has a manual way described next to it.

Read in this order the first time:

| # | Document | What you learn |
|---|---|---|
| 1 | [Setup](01-setup.md) | What to install, how to get the code, run it and work with branches |
| 2 | [How the game works](02-how-the-game-works.md) | Every file and system: loop, states, physics, drawing, moves, enemies, friends, camera, menu, controls, saving |
| 3 | [Story and film](03-story-and-film.md) | The whole story line by line, how the film is put together, how to change a line or add a scene |
| 4 | [Art](04-art.md) | The art style, every picture the game uses, how to paint or commission it, and how to process it |
| 5 | [Voice](05-voice.md) | Recording the narrator yourself (microphone, Audacity, export), or generating it |
| 6 | [Levels](06-levels.md) | How a page is built, how to design and test a new one |
| 7 | [Sound and music](07-sound-and-music.md) | How the music and effects are made with code, and how to change them |
| 8 | [Testing](08-testing.md) | Automatic tests and the hand-check list for phones and computers |
| 9 | [Release](09-release.md) | Cache fingerprints, pull requests, GitHub Pages, the custom domain |
| 10 | [Troubleshooting](10-troubleshooting.md) | Every real problem met so far and how it was fixed |
| 11 | [Reference](11-reference.md) | Lists: files, asset names, saved data, keyboard keys, URL options, constants |

Appendices:

| Appendix | What it holds |
|---|---|
| [Image prompts](appendix-image-prompts.md) | the prompt for every picture (optional, for image AIs; also a brief for illustrators) |
| [Every text](appendix-texts.md) | every text the player sees, Spanish and English, with where it lives (generated) |
| [Code map](appendix-code-map.md) | every function in `js/` with what it does (generated) |

## The game in one paragraph

Garabatos (*Scribbles*) is a storybook platformer that runs in a web browser on phones, tablets and
computers. Garabato, a boy with a magic pencil, crosses six pages of a book called Garabatia to
bring back the colours that the Blot (an ink monster) has eaten. Whatever the player draws becomes
part of the world: a line is a rainbow bridge, a zigzag a bouncy mushroom, a circle a bubble that
carries monsters away. Between pages, a film of painted scenes with a narrator tells the story.
The game is a gift in memory of a child, Lucas; his name appears only at the end.

## Principles to keep

- **No build step, no dependencies at runtime.** Plain HTML, CSS and JavaScript modules: what is in
  the repository is exactly what is published.
- **How the art was made.** The pictures were generated with ChatGPT from the prompts in
  [the image prompts appendix](appendix-image-prompts.md); the narrator's voice was generated on a
  Mac (see [Voice](05-voice.md)). Both can be redone by hand following this guide.
- **Every picture is optional.** If an image is missing, the game draws that thing with code.
  This lets art arrive little by little and keeps the game working while it loads.
- **Phones first.** Slow mobile data, small screens held either way, thumbs, the iPhone's rules for
  sound. Every feature is checked on a phone.
- **Gentle for small children.** No text needed to play, nothing scary, no way to get truly stuck.
- **Respect.** The story never mentions illness. Real names: only Lucas, and only at the end.
