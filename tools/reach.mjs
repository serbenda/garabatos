// Can a page be crossed with the moves known on it, without drawing anything?
// Simulates Garabato's jumps (same physics as the game) from every ground and cloud
// and finds which pieces of ground he can reach. Used by tests/levels.test.js and,
// from the command line, to check new pages:  node tools/reach.mjs
import { stepBody } from '../js/engine/physics.js';
import { toSegments, segmentYAt } from '../js/engine/geometry.js';

const RUN = 260, JUMP = 720, ACCEL = 1700, GLIDE_FALL = 100, DASH = 760, DASH_TIME = 0.2;
const SUPER = 1080;
// A drawn mushroom (or whirlwind) throws you up like this.
const LIFT = 1150;
const DT = 1 / 120;
// Page index → moves known there (each page teaches one, from the friend at its start).
const MOVES = ['walk', 'double', 'glide', 'dash', 'pound', 'super'];
export function movesFor(page) {
  return new Set(MOVES.slice(0, page + 1));
}

// Pieces you can stand on: terrain polylines, and every mover at a few points of its path.
function pieces(level) {
  // A cliff wall splits a piece of ground in two: the foot and the top are different places.
  const out = [];
  const walls = [];
  level.terrain.forEach((t, i) => {
    let k = 0, cur = [];
    const flush = () => {
      if (cur.length) out.push({ id: `t${i}.${k}`, segs: cur, xs: cur.flatMap((sg) => [sg.x1, sg.x2]) });
      cur = [];
      k += 1;
    };
    for (const sg of toSegments(t.points)) {
      if (sg.wall) { flush(); walls.push(sg); continue; }
      cur.push(sg);
    }
    flush();
  });
  out.push({ id: 'walls', segs: walls, xs: [], walls: true });
  (level.movers || []).forEach((m, i) => {
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const x = m.x + m.dx * k, y = m.y + m.dy * k;
      out.push({ id: `m${i}`, segs: toSegments([{ x, y }, { x: x + m.w, y }]), xs: [x, x + m.w], mover: true });
    }
  });
  // A dragon ride counts as a bridge from where it waits to where it lands.
  if (level.dragon) out.push({ id: 'dragon', segs: [], xs: [], dragon: level.dragon });
  // The rainbows the page expects you to draw.
  (level.drawn || []).forEach((d, i) => {
    if (d.shape === 'line') out.push({ id: `d${i}`, segs: toSegments([d.from, d.to]), xs: [d.from.x, d.to.x] });
  });
  return out;
}

// Gates you can't open yet are walls up past the top of the page.
function gateSegs(level, moves) {
  return (level.gates || [])
    .filter((g) => !(g.kind === 'zarzal' ? moves.has('dash') : moves.has('pound')))
    .flatMap((g) => toSegments([{ x: g.x, y: -600 }, { x: g.x + 1, y: (g.y || 440) + 4 }]));
}

// Gates split the ground: the two sides of a closed gate are different places.
let GATES = [];
const zone = (x) => GATES.filter((gx) => gx < x).length;

function pieceUnder(all, b) {
  const foot = b.y + b.h;
  const z = `|${zone(b.x + b.w / 2)}`;
  for (const p of all) {
    for (const s of p.segs) {
      if (s.wall) continue;
      for (const sx of [b.x + 4, b.x + b.w / 2, b.x + b.w - 4]) {
        const sy = segmentYAt(s, sx);
        if (sy !== null && Math.abs(sy - foot) < 1.5) return p.id + z;
      }
    }
  }
  return null;
}

// One try: from x on a piece, facing dir, with a plan of when to double jump, dash, glide.
function attempt(level, allSegs, all, x, y, dir, plan, moves) {
  const b = { x, y: y - 46, w: 22, h: 46, vx: plan.run ? dir * RUN : 0, vy: 0, onGround: true };
  if (plan.jump) b.vy = plan.lift ? -LIFT : plan.big ? -SUPER : -JUMP;
  if (plan.jump) b.onGround = false;
  let t = 0, dashT = 0, doubled = false, dashed = false;
  const floor = level.thornsY ?? 540;
  while (t < 4) {
    t += DT;
    b.vx += Math.max(-ACCEL * 0.65 * DT, Math.min(ACCEL * 0.65 * DT, dir * RUN - b.vx));
    if (plan.double != null && !doubled && moves.has('double') && t >= plan.double && b.vy > -JUMP * 0.6) {
      b.vy = -JUMP * 0.88; doubled = true;
    }
    if (plan.dash != null && !dashed && moves.has('dash') && t >= plan.dash) { dashT = DASH_TIME; dashed = true; }
    if (dashT > 0) { dashT -= DT; b.vx = dir * DASH; b.vy = Math.min(b.vy, 0) * 0.5; }
    if (plan.glide && moves.has('glide') && b.vy > 0) b.vy = Math.min(b.vy, GLIDE_FALL);
    stepBody(b, DT, allSegs);
    if (b.onGround && t > 0.05) return pieceUnder(all, b);
    if (b.y > floor) return null;
  }
  return null;
}

const PLANS = (() => {
  const plans = [{ run: true, jump: false }];
  for (const run of [true, false]) {
    plans.push({ run, jump: true });
    plans.push({ run, jump: true, glide: true });
    for (const d of [0.25, 0.35, 0.45, 0.55]) {
      plans.push({ run, jump: true, double: d });
      plans.push({ run, jump: true, double: d, glide: true });
      plans.push({ run, jump: true, double: d, dash: d + 0.1, glide: true });
    }
    for (const d of [0.15, 0.3, 0.45]) plans.push({ run, jump: true, dash: d, glide: true });
  }
  plans.push({ run: true, jump: true, big: true, double: 0.5, glide: true });
  return plans;
})();

// Returns the ids of the pieces reachable from the start, and the piece under the goal.
// without: a move to leave out, or 'drawing' to cross without drawing anything,
// to check that the page really needs it.
export function reach(level, page, without = null) {
  const moves = movesFor(page);
  if (without) moves.delete(without);
  if (without === 'drawing') level = { ...level, drawn: [] };
  const all = pieces(level);
  const allSegs = all.flatMap((p) => p.segs).concat(gateSegs(level, moves));
  const lifts = (level.drawn || []).filter((d) => d.shape !== 'line');
  GATES = (level.gates || []).map((g) => g.x).sort((u, v) => u - v);
  const start = { x: level.start.x, y: level.start.y };
  const b0 = { x: start.x, y: start.y, w: 22, h: 46, vx: 0, vy: 0, onGround: false };
  for (let i = 0; i < 240; i++) stepBody(b0, DT, allSegs);
  const first = pieceUnder(all, b0);
  const seen = new Set([first]);
  const queue = [first];
  while (queue.length) {
    const key = queue.shift();
    const [id, zs] = key.split('|');
    const z = Number(zs);
    const lo = z > 0 ? GATES[z - 1] + 2 : -Infinity, hi = z < GATES.length ? GATES[z] - 24 : Infinity;
    const mine = all.filter((p) => p.id === id);
    for (const piece of mine) {
      const x1 = Math.min(...piece.xs), x2 = Math.max(...piece.xs);
      // Both edges (where a player takes off), and a few spots in between.
      const a1 = Math.max(x1, lo), a2 = Math.min(x2, hi + 22);
      if (a2 - a1 < 22) continue;
      const spots = [a1 + 1, a2 - 23];
      for (let x = a1 + 60; x < a2 - 60; x += 90) spots.push(x);
      for (const x of spots) {
        const y = piece.segs.map((s) => segmentYAt(s, x + 11)).find((v) => v !== null && v !== undefined);
        if (y == null) continue;
        for (const dir of [1, -1]) {
          for (const plan of PLANS) {
            if (plan.big && !moves.has('super')) continue;
            const got = attempt(level, allSegs, all, x, y, dir, plan, moves);
            if (got && !seen.has(got)) { seen.add(got); queue.push(got); }
          }
        }
      }
    }
    // A drawn mushroom or whirlwind standing on this piece.
    for (const piece of mine) {
      for (const l of lifts) {
        const y = piece.segs.map((s) => segmentYAt(s, l.at.x)).find((v) => v !== null && v !== undefined);
        if (y == null || Math.abs(y - l.at.y) > 30 || l.at.x < lo || l.at.x > hi + 22) continue;
        for (const dir of [1, -1]) {
          for (const plan of PLANS) {
            if (!plan.jump || plan.big) continue;
            const got = attempt(level, allSegs, all, l.at.x - 11, y, dir, { ...plan, lift: true }, moves);
            if (got && !seen.has(got)) { seen.add(got); queue.push(got); }
          }
        }
      }
    }
    // The dragon carries you from its perch to the end of its path.
    const dr = all.find((p) => p.dragon);
    if (dr && piece0Near(mine, dr.dragon)) {
      const end = dr.dragon.path[dr.dragon.path.length - 1];
      const b = { x: end.x - 11, y: end.y - 100, w: 22, h: 46, vx: 0, vy: -200, onGround: false };
      for (let i = 0; i < 480 && !b.onGround; i++) stepBody(b, DT, allSegs);
      const got = b.onGround ? pieceUnder(all, b) : null;
      if (got && !seen.has(got)) { seen.add(got); queue.push(got); }
    }
  }
  const goal = level.portal || level.enemies.find((e) => e.boss);
  const gb = { x: goal.x - 11, y: (goal.y ?? 440) - 120, w: 22, h: 46, vx: 0, vy: 0, onGround: false };
  for (let i = 0; i < 480 && !gb.onGround; i++) stepBody(gb, DT, allSegs);
  return { seen, goal: pieceUnder(all, gb), pieces: all };
}

function piece0Near(mine, d) {
  // Can you touch the waiting dragon from this piece? (within a jump of it)
  return mine.some((p) => p.segs.some((s) => {
    const y = segmentYAt(s, d.x);
    return y !== null && y - d.y < 200 && y - d.y > -80;
  }) || (Math.min(...p.xs) < d.x + 200 && Math.max(...p.xs) > d.x - 200 && p.segs.some((s) => Math.abs(s.y1 - d.y) < 160)));
}

// Seconds to run the page at full speed, ignoring jumps: a floor for how long it lasts.
export function runSeconds(level) {
  return (level.portal ? level.portal.x - level.start.x : level.width) / RUN;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { LEVELS } = await import('../js/game/levels.js');
  LEVELS.forEach((lvl, i) => {
    const r = reach(lvl, i);
    const seenIds = new Set([...r.seen].map((k) => k.split('|')[0]));
    const missing = [...new Set(r.pieces.filter((p) => !p.dragon && !p.walls).map((p) => p.id))].filter((id) => !seenIds.has(id));
    const ok = r.seen.has(r.goal);
    const needs = ['drawing', ...movesFor(i)].filter((m) => m !== 'walk' && ((q) => !q.seen.has(q.goal))(reach(lvl, i, m)));
    console.log(`   imprescindible: ${needs.join(', ') || 'nada'}`);
    console.log(`${i + 1}. ${lvl.title.es}: ${ok ? 'se llega al final' : 'NO SE LLEGA AL FINAL'} · ancho ${lvl.width} · ${runSeconds(lvl).toFixed(0)} s corriendo sin parar${missing.length ? ` · sin alcanzar: ${missing.join(', ')}` : ''}`);
  });
}
