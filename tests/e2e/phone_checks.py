#!/usr/bin/env python3
"""Plays Garabatos in a real browser, as a phone and as a computer, and checks the things that
broke before on real phones. Run it before publishing anything players will touch.

Setup (once):  pip install playwright && python3 -m playwright install chromium
Run:           python3 tests/e2e/phone_checks.py            (starts its own local server)
Options:       --chrome /path/to/chrome   use an installed Chrome instead of Playwright's
               --shots folder             where screenshots go (default test-results/)

Each check prints OK or FAIL; the script exits with an error if any failed.
"""
import argparse
import os
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PORT = 8765
URL = f'http://127.0.0.1:{PORT}/?debug'
results = []


def check(name, ok, detail=''):
    results.append(ok)
    print(f"{'OK  ' if ok else 'FAIL'} {name}{' · ' + str(detail) if detail else ''}")


def open_game(browser, viewport, touch=True, lang='es'):
    ctx = browser.new_context(viewport=viewport, has_touch=touch, is_mobile=touch, device_scale_factor=2)
    page = ctx.new_page()
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(f'error: {e}'))
    page.on('console', lambda m: m.type == 'error' and page.problems.append(f'console: {m.text}'))
    page.on('response', lambda r: r.status >= 400 and page.problems.append(f'{r.status} {r.url}'))
    page.add_init_script(f"localStorage.setItem('garabatos-lang','{lang}')")
    # Keep a handle on the audio context, to check that sound comes back.
    page.add_init_script("""(() => { const C = window.AudioContext; if (!C) return;
      window.AudioContext = function (...a) { const c = new C(...a); window.__ac = c; return c; };
      window.AudioContext.prototype = C.prototype; })()""")
    page.goto(URL)
    page.wait_for_function("window.__garabatos && window.__garabatos.state === 'title'", timeout=30000)
    return ctx, page


def start_page(page, index):
    page.evaluate(f"""async () => {{ const g = await import('./js/game/game.js');
      g.startLevel(window.__garabatos, {index}); window.__garabatos.allMoves = true; }}""")
    page.wait_for_timeout(400)


class Touch:
    """Real multi-touch through the DevTools protocol."""
    def __init__(self, ctx, page):
        self.cdp = ctx.new_cdp_session(page)
        self.points = {}

    def _send(self, kind, pts):
        self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': pts})

    def down(self, i, x, y):
        self.points[i] = (x, y)
        self._send('touchStart', [{'x': a, 'y': b, 'id': k} for k, (a, b) in self.points.items()])

    def move(self, i, x, y):
        self.points[i] = (x, y)
        self._send('touchMove', [{'x': a, 'y': b, 'id': k} for k, (a, b) in self.points.items()])

    def up(self, i):
        x, y = self.points.pop(i)
        self._send('touchEnd', [{'x': x, 'y': y, 'id': i}])


def centre(page, sel):
    return page.evaluate(f"""(() => {{ const r = document.querySelector('{sel}').getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2]; }})()""")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--chrome')
    ap.add_argument('--shots', default=str(ROOT / 'test-results'))
    args = ap.parse_args()
    os.makedirs(args.shots, exist_ok=True)
    server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                              cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chrome, args=['--no-sandbox'])

            # 1. Cover, menu and first page on a computer.
            ctx, page = open_game(browser, {'width': 1280, 'height': 720}, touch=False)
            page.click('#btn-chispa')
            page.wait_for_timeout(300)
            check('desktop: the menu opens with Chispa', page.is_visible('#btn-start'))
            page.click('#btn-start')
            for _ in range(80):
                page.wait_for_timeout(500)
                state = page.evaluate('window.__garabatos.state')
                if state == 'film':
                    page.keyboard.press('Enter')
                if state == 'playing':
                    break
            check('desktop: the story reaches page 1', state == 'playing', state)
            page.screenshot(path=f'{args.shots}/desktop-page1.png')
            # Two keys for one move: letting go of one keeps walking while the other is held.
            page.keyboard.down('ArrowRight'); page.keyboard.down('KeyD'); page.keyboard.up('KeyD')
            page.wait_for_timeout(60)
            still = page.evaluate('window.__garabatos.input.right')
            page.keyboard.up('ArrowRight')
            page.wait_for_timeout(60)
            check('desktop: two keys for one move do not cut each other off',
                  still and not page.evaluate('window.__garabatos.input.right'))
            check('desktop: no errors or missing files', not page.problems, page.problems[:3])
            ctx.close()

            for name, vp in (('sideways', {'width': 844, 'height': 390}), ('upright', {'width': 390, 'height': 844})):
                ctx, page = open_game(browser, vp)
                touch = Touch(ctx, page)
                start_page(page, 3)  # page 4: every button is shown
                page.evaluate("document.body.dataset.dash = 'on'")
                page.wait_for_timeout(300)

                # 2. Nothing covers the touch buttons.
                for sel in ('#btn-jump', '#btn-dash', '#btn-undo'):
                    x, y = centre(page, sel)
                    top = page.evaluate(f'document.elementFromPoint({x}, {y})?.id')
                    check(f'{name}: {sel} receives its touch', top == sel[1:], top)

                # 3. The thumb stick walks, and survives a fall without lifting the thumb.
                start_page(page, 0)
                sx, sy = centre(page, '#stick')
                x0 = page.evaluate('window.__garabatos.level.player.x')
                touch.down(1, sx, sy)
                for d in (15, 30, 45):
                    touch.move(1, sx + d, sy)
                page.wait_for_timeout(600)
                x1 = page.evaluate('window.__garabatos.level.player.x')
                check(f'{name}: the stick walks', x1 > x0 + 40, f'{x0:.0f} → {x1:.0f}')
                page.evaluate("window.__garabatos.state = 'help'")
                page.wait_for_timeout(200)
                page.evaluate("window.__garabatos.state = 'playing'")
                touch.move(1, sx + 46, sy + 1)
                page.wait_for_timeout(150)
                check(f'{name}: after a fall the same thumb walks again', page.evaluate('window.__garabatos.input.right'))

                # 4. A second finger that comes and goes does not steal the stick.
                touch.down(2, sx - 20, sy - 30)
                page.wait_for_timeout(60)
                touch.up(2)
                touch.move(1, sx + 48, sy)
                page.wait_for_timeout(150)
                check(f'{name}: a second finger does not steal the stick', page.evaluate('window.__garabatos.input.right'))
                touch.up(1)
                page.wait_for_timeout(150)
                check(f'{name}: lifting the thumb stops', not page.evaluate('window.__garabatos.input.right'))
                page.screenshot(path=f'{args.shots}/{name}-controls.png')

                # 4b. Nothing stays stuck: buttons let go however the finger leaves.
                G = 'window.__garabatos'
                jx, jy = centre(page, '#btn-jump')
                touch.down(3, jx, jy)
                page.wait_for_timeout(100)
                check(f'{name}: the jump button holds', page.evaluate(f'{G}.input.jump'))
                touch.up(3)
                page.wait_for_timeout(100)
                check(f'{name}: the jump button lets go', not page.evaluate(f'{G}.input.jump'))
                # Thumb on the stick and finger on jump, both lifted in the same instant.
                touch.down(1, sx, sy)
                touch.move(1, sx + 46, sy)
                touch.down(3, jx, jy)
                page.wait_for_timeout(100)
                touch._send('touchEnd', [])
                touch.points.clear()
                page.wait_for_timeout(150)
                held = page.evaluate(f'[{G}.input.left, {G}.input.right, {G}.input.jump]')
                check(f'{name}: lifting all fingers at once lets go of everything', not any(held), held)
                # A film starts while the jump button is held: on the way back it works at once.
                touch.down(3, jx, jy)
                page.wait_for_timeout(100)
                page.evaluate(f"{G}.state = 'paused'")
                page.wait_for_timeout(150)
                page.evaluate(f"{G}.state = 'playing'")
                page.wait_for_timeout(100)
                stuck = page.evaluate(f"[{G}.input.jump, document.getElementById('btn-jump').classList.contains('pressed')]")
                check(f'{name}: a film or menu lets go of a held button', not any(stuck), stuck)
                touch.up(3)
                page.wait_for_timeout(100)
                touch.down(4, jx, jy)
                page.wait_for_timeout(60)
                pressed = page.evaluate(f'{G}.input.jump')
                touch.up(4)
                check(f'{name}: the next press jumps again', pressed)
                # A lift the phone never reports for the button: the next touchend still frees it.
                touch.down(5, jx, jy)
                page.wait_for_timeout(60)
                page.evaluate("window.dispatchEvent(new TouchEvent('touchend', { touches: [] }))")
                page.wait_for_timeout(60)
                check(f'{name}: a lost lift is caught by the next touch end', not page.evaluate(f'{G}.input.jump'))
                touch.up(5)

                # 5. Sound comes back after the phone stops it.
                page.touchscreen.tap(vp['width'] // 2, 100)
                page.wait_for_timeout(200)
                page.evaluate("""(() => { const ac = window.__ac; const r = ac.resume.bind(ac); let block = true;
                  ac.resume = () => block ? Promise.reject(new Error('no gesture')) : r();
                  window.__unblock = () => { block = false; }; ac.suspend(); })()""")
                page.wait_for_timeout(300)
                page.evaluate('window.__unblock()')
                page.touchscreen.tap(vp['width'] // 2, 100)
                page.wait_for_timeout(300)
                check(f'{name}: a tap brings the sound back', page.evaluate('window.__ac.state') == 'running')
                check(f'{name}: no errors or missing files', not page.problems, page.problems[:3])
                ctx.close()

            # 6. Swapped controls: the stick on the right walks.
            ctx, page = open_game(browser, {'width': 844, 'height': 390})
            page.evaluate("localStorage.setItem('garabatos-mandos', 'swap')")
            page.reload()
            page.wait_for_function("window.__garabatos && window.__garabatos.state === 'title'")
            start_page(page, 0)
            touch = Touch(ctx, page)
            sx, sy = centre(page, '#stick')
            x0 = page.evaluate('window.__garabatos.level.player.x')
            touch.down(1, sx, sy)
            for d in (15, 30, 45):
                touch.move(1, sx + d, sy)
            page.wait_for_timeout(600)
            check('swapped controls: the stick is on the right', sx > 844 / 2, round(sx))
            check('swapped controls: it walks', page.evaluate('window.__garabatos.level.player.x') > x0 + 40)
            ctx.close()

            # 7. No rescue loop: standing on a drawing that disappears, then falling.
            ctx, page = open_game(browser, {'width': 960, 'height': 540}, touch=False)
            info = page.evaluate("""async () => { const g = await import('./js/game/game.js'); const G = window.__garabatos;
              g.startLevel(G, 0); const L = G.level, pl = L.player;
              const grounds = L.def.terrain.filter(t => t.style === 'ground').map(t => [t.points[0].x, t.points[t.points.length - 1].x]);
              let gap = null; for (let i = 1; i < grounds.length; i++) if (grounds[i][0] - grounds[i - 1][1] > 300) { gap = [grounds[i - 1][1], grounds[i][0]]; break; }
              g.beginStroke(G, { x: gap[0] - 20, y: 440 }, 1);
              for (let x = gap[0] - 20; x <= gap[1] + 20; x += 10) g.extendStroke(G, { x, y: 440 }, 1);
              g.endStroke(G, 1);
              Object.assign(pl, { x: (gap[0] + gap[1]) / 2, y: 440 - pl.h - 2, vx: 0, vy: 0 });
              L.safe = { x: gap[0] - 200, y: 440 - pl.h }; return gap; }""")
            page.wait_for_timeout(1500)
            page.evaluate("""async () => { const g = await import('./js/game/game.js'); const G = window.__garabatos;
              G.level.strokes.length = 0; G.level.segments = G.level.terrainSegs.slice(); }""")
            falls, last = 0, None
            for _ in range(36):
                page.wait_for_timeout(500)
                st = page.evaluate('window.__garabatos.state')
                falls += st == 'help' and last != 'help'
                last = st
            check('no rescue loop after a drawing disappears', falls <= 1, f'{falls} falls in 18 s, gap {info}')

            # 8. Standing on a rune stone and pressing down opens its door.
            start_page(page, 4)
            page.evaluate("""(() => { const L = window.__garabatos.level, pl = L.player, sw = L.switches[0];
              Object.assign(pl, { x: sw.x - pl.w / 2, y: sw.y - pl.h - 1, vx: 0, vy: 0 }); })()""")
            page.wait_for_timeout(600)
            page.evaluate("(() => { const G = window.__garabatos; G.input.downPressed = true; G.input.down = true; })()")
            page.wait_for_timeout(1200)
            check('down on a rune stone opens its door',
                  page.evaluate('(() => { const L = window.__garabatos.level; return L.gates[L.switches[0].gate].open; })()'))
            ctx.close()
            browser.close()
    finally:
        server.kill()
    failed = results.count(False)
    print(f'\n{len(results) - failed} passed, {failed} failed')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
