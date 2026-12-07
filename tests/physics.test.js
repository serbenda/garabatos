import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepBody } from '../js/engine/physics.js';
import { toSegments } from '../js/engine/geometry.js';
import { LEVELS } from '../js/game/levels.js';

const body = (x, y) => ({ x, y, w: 22, h: 46, vx: 0, vy: 0, onGround: false });
const run = (b, segs, seconds, vx = 0) => {
  for (let t = 0; t < seconds; t += 1 / 120) { b.vx = vx; stepBody(b, 1 / 120, segs); }
  return b;
};

test('a falling body lands on a floor', () => {
  const segs = toSegments([{ x: 0, y: 400 }, { x: 500, y: 400 }]);
  const b = run(body(100, 100), segs, 1);
  assert.equal(b.onGround, true);
  assert.ok(Math.abs(b.y + b.h - 400) < 0.01);
});

test('floors are one-way: jumping from below passes through', () => {
  const segs = toSegments([{ x: 0, y: 300 }, { x: 500, y: 300 }]);
  const b = body(100, 320);
  b.vy = -900;
  for (let i = 0; i < 20; i++) stepBody(b, 1 / 120, segs);
  assert.ok(b.y + b.h < 300, 'went through the platform upwards');
});

test('a body walks up and down a slope without falling through', () => {
  const segs = toSegments([{ x: 0, y: 400 }, { x: 200, y: 400 }, { x: 400, y: 330 }, { x: 600, y: 400 }, { x: 800, y: 400 }]);
  const b = run(body(20, 300), segs, 0.5);
  run(b, segs, 2.6, 260);
  assert.equal(b.onGround, true);
  assert.ok(b.x > 600);
  assert.ok(Math.abs(b.y + b.h - 400) < 1);
});

test('a steep segment stops the body like a wall', () => {
  const segs = toSegments([{ x: 0, y: 400 }, { x: 300, y: 400 }, { x: 302, y: 150 }, { x: 600, y: 150 }]);
  const b = run(body(100, 300), segs, 0.5);
  run(b, segs, 2, 260);
  assert.ok(b.x + b.w <= 302, `stopped at ${b.x + b.w}`);
});

test('every level starts on the ground and ends with a portal or the Blot', () => {
  for (const lvl of LEVELS) {
    const segs = lvl.terrain.flatMap((t) => toSegments(t.points));
    const b = run(body(lvl.start.x, lvl.start.y), segs, 1);
    assert.equal(b.onGround, true, `${lvl.name}: the player falls at the start`);
    if (lvl.finale) {
      assert.equal(lvl.portal, null, `${lvl.name}: the last page ends with the Blot, not a portal`);
      assert.ok(lvl.enemies.some((e) => e.boss), `${lvl.name}: the last page needs the Blot`);
    } else {
      assert.ok(lvl.portal.x > 0 && lvl.portal.x < lvl.width, `${lvl.name}: portal outside the page`);
    }
  }
});
