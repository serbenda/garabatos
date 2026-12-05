// Pure geometry helpers: no DOM, no canvas. Tested in tests/geometry.test.js.

export function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function pathLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) len += dist(points[i - 1], points[i]);
  return len;
}

export function bbox(points) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

// Keeps points at least `step` apart, so noisy input does not create tiny segments.
export function resample(points, step = 8) {
  if (points.length === 0) return [];
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    if (dist(out[out.length - 1], points[i]) >= step) out.push(points[i]);
  }
  const last = points[points.length - 1];
  if (out.length === 1 || out[out.length - 1] !== last) {
    if (dist(out[out.length - 1], last) > 0.5) out.push(last);
  }
  return out;
}

// Counts how many times the stroke turns back on itself, on whichever axis it does so most.
export function countReversals(points) {
  const pts = resample(points, 10);
  const count = (axis) => {
    let reversals = 0;
    let lastSign = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = pts[i][axis] - pts[i - 1][axis];
      if (Math.abs(d) < 2) continue;
      const sign = Math.sign(d);
      if (lastSign !== 0 && sign !== lastSign) reversals++;
      lastSign = sign;
    }
    return reversals;
  };
  return Math.max(count('x'), count('y'));
}

export function pointInPolygon(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) &&
        p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

// Decides what a finished stroke becomes:
//   'loop'   a closed shape (traps enemies inside it)
//   'spring' a zigzag (bounces the player high)
//   'line'   anything else (a platform you can stand on)
//   'none'   too short to count
// easy: more forgiving, for little hands (wider gap still counts as a loop, fewer zigzags).
export function classifyStroke(points, easy = false) {
  if (points.length < 2) return 'none';
  const len = pathLength(points);
  if (len < 30) return 'none';
  const b = bbox(points);
  const gap = dist(points[0], points[points.length - 1]);
  const gapOk = easy ? Math.max(60, len * 0.35) : Math.max(28, len * 0.18);
  if (len > (easy ? 90 : 120) && b.w > 30 && b.h > 30 && gap < gapOk) return 'loop';
  const diag = Math.hypot(b.w, b.h);
  if (countReversals(points) >= (easy ? 3 : 4) && len > diag * (easy ? 1.8 : 2.2)) return 'spring';
  return 'line';
}

// Turns a polyline into segments. Steep ones act as walls, the rest as floors.
export function toSegments(points, steepness = 1.6) {
  const segs = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (dist(a, b) < 0.5) continue;
    const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
    const left = a.x <= b.x ? a : b;
    const right = a.x <= b.x ? b : a;
    segs.push({ x1: left.x, y1: left.y, x2: right.x, y2: right.y, wall: dy > dx * steepness });
  }
  return segs;
}

// Height of a floor segment at x, or null if x is outside it.
export function segmentYAt(seg, x) {
  if (x < seg.x1 || x > seg.x2) return null;
  if (seg.x2 === seg.x1) return Math.min(seg.y1, seg.y2);
  const t = (x - seg.x1) / (seg.x2 - seg.x1);
  return seg.y1 + (seg.y2 - seg.y1) * t;
}

// X of a wall segment at height y, or null if y is outside it.
export function segmentXAt(seg, y) {
  const top = Math.min(seg.y1, seg.y2), bottom = Math.max(seg.y1, seg.y2);
  if (y < top || y > bottom) return null;
  if (seg.y2 === seg.y1) return seg.x1;
  const t = (y - seg.y1) / (seg.y2 - seg.y1);
  return seg.x1 + (seg.x2 - seg.x1) * t;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
