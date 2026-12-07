import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyStroke, pointInPolygon, toSegments, segmentYAt, segmentXAt, resample, pathLength,
} from '../js/engine/geometry.js';

const line = (x1, y1, x2, y2, n = 30) =>
  Array.from({ length: n + 1 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / n, y: y1 + ((y2 - y1) * i) / n }));

const circle = (cx, cy, r, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => ({
    x: cx + Math.cos((i / n) * Math.PI * 2) * r,
    y: cy + Math.sin((i / n) * Math.PI * 2) * r,
  }));

const zigzag = (x, y, teeth = 6, w = 60, h = 14) => {
  const pts = [];
  for (let i = 0; i <= teeth; i++) pts.push({ x: x + (i % 2 ? w : 0), y: y + i * h });
  return pts;
};

test('a straight stroke becomes a platform line', () => {
  assert.equal(classifyStroke(line(0, 100, 300, 120)), 'line');
});

test('a gentle curve is still a line', () => {
  const pts = Array.from({ length: 40 }, (_, i) => ({ x: i * 8, y: 100 + Math.sin(i / 8) * 20 }));
  assert.equal(classifyStroke(pts), 'line');
});

test('a closed shape becomes a loop', () => {
  assert.equal(classifyStroke(circle(200, 200, 50)), 'loop');
});

test('a zigzag becomes a spring, drawn upright or lying down', () => {
  assert.equal(classifyStroke(zigzag(100, 100)), 'spring');
  const lying = zigzag(100, 100).map((p) => ({ x: p.y, y: p.x }));
  assert.equal(classifyStroke(lying), 'spring');
});

test('a long gentle wave is not a spring', () => {
  const pts = Array.from({ length: 80 }, (_, i) => ({ x: i * 6, y: 200 + Math.sin(i / 6) * 25 }));
  assert.equal(classifyStroke(pts), 'line');
});

test('tiny strokes are ignored', () => {
  assert.equal(classifyStroke(line(0, 0, 10, 5, 3)), 'none');
  assert.equal(classifyStroke([{ x: 0, y: 0 }]), 'none');
});

test('pointInPolygon finds points inside a circle only', () => {
  const poly = circle(100, 100, 40);
  assert.equal(pointInPolygon({ x: 100, y: 100 }, poly), true);
  assert.equal(pointInPolygon({ x: 200, y: 100 }, poly), false);
});

test('toSegments marks steep segments as walls and orders x', () => {
  const segs = toSegments([{ x: 100, y: 0 }, { x: 0, y: 10 }, { x: 2, y: 200 }]);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].wall, false);
  assert.ok(segs[0].x1 <= segs[0].x2);
  assert.equal(segs[1].wall, true);
});

test('segmentYAt and segmentXAt interpolate and reject outside points', () => {
  const [floor] = toSegments([{ x: 0, y: 100 }, { x: 100, y: 200 }]);
  assert.equal(segmentYAt(floor, 50), 150);
  assert.equal(segmentYAt(floor, 150), null);
  const [wall] = toSegments([{ x: 10, y: 0 }, { x: 20, y: 100 }]);
  assert.equal(segmentXAt(wall, 50), 15);
  assert.equal(segmentXAt(wall, 150), null);
});

test('resample keeps the ends and drops close points', () => {
  const pts = line(0, 0, 100, 0, 100);
  const out = resample(pts, 10);
  assert.ok(out.length <= 12);
  assert.deepEqual(out[0], pts[0]);
  assert.deepEqual(out[out.length - 1], pts[pts.length - 1]);
  assert.ok(Math.abs(pathLength(out) - 100) < 1e-9);
});
