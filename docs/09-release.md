# 9. Release

## 9.1 Cache fingerprints

Phones keep old files for a long time. Every file the game loads therefore carries a fingerprint
of its contents, and a changed file gets a new address that no cache has seen.

```bash
python3 tools/stamp_versions.py
```

It writes:

- `assets/versions.json`: a short hash for every image and voice in `assets/manifest.json` and
  `assets/voz/` (asked for as `file?v=hash`);
- in `index.html`: `style.css?v=…`, the icon's `?v=…`, and an **import map** that gives every
  JavaScript module under `js/` its own `?v=…`, plus that import map's hash in the page's security
  policy (Content-Security-Policy);
- `build.json` and `<meta name="build">`: one fingerprint for the whole game. When a player opens the
  game (or comes back to it), it compares the two and reloads itself on the cover if the server has
  a newer build.

Run it after changing **any** image, sound, script or style. `npm test` fails if you forget.

Pictures used from CSS (`assets/ui/*.webp`) are not fingerprinted: give a changed one a **new
file name** and update `style.css`.

## 9.2 Branches and pull requests

- `main` is what is published. Nobody commits to it directly.
- All work goes to `development`. When it is ready, open a pull request `development → main`
  (keep one open at a time; if it was merged, open a new one).
- The pull request template asks what changed, why and how it was tested.
- CI must be green. The repository owner merges.

## 9.3 Publishing (GitHub Pages)

The repository is published by GitHub Pages from `main`, at the root, with the custom domain in
`CNAME` (`garabatos.bendi.dev`). Merging into `main` is enough: about a minute later the site
updates. Check *Actions → pages build and deployment* on GitHub if it doesn't.

To set it up from scratch on a new repository:

1. *Settings → Pages → Build and deployment*: Source *Deploy from a branch*, branch `main`, folder `/`.
2. Custom domain: write it in *Settings → Pages* (this creates `CNAME`) and, at your DNS provider,
   add a `CNAME` record from the subdomain to `<user>.github.io`.
3. Tick *Enforce HTTPS* once the certificate is ready.

## 9.4 Version numbers and the changelog

`package.json` holds the version (SemVer: `MAJOR.MINOR.PATCH`). Note visible changes in
`CHANGELOG.md` under *Unreleased*; when releasing, move them under a new version with the date.

## 9.5 Before every release

1. `python3 tools/stamp_versions.py`
2. `npm test`
3. The hand checks in [Testing](08-testing.md#82-testing-by-hand)
4. Pull request, green CI, merge
5. After a minute, open the live site in a private window and check the version tag in the
   bottom corner of the cover matches `build.json`.
