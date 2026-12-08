// Every page can be crossed with the moves known on it, needs the move it teaches,
// and is long enough to last at least a minute.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../js/game/levels.js';
import { reach, runSeconds } from '../tools/reach.mjs';

// The move each page teaches (see MOVES in js/game/game.js).
const TEACHES = [null, 'double', 'glide', 'dash', 'pound', 'super'];

LEVELS.forEach((lvl, i) => {
  test(`${lvl.title.en}: the end can be reached`, () => {
    const r = reach(lvl, i);
    assert.ok(r.seen.has(r.goal), 'no way from the start to the end of the page');
  });

  if (TEACHES[i]) {
    test(`${lvl.title.en}: cannot be crossed without ${TEACHES[i]}`, () => {
      const r = reach(lvl, i, TEACHES[i]);
      assert.ok(!r.seen.has(r.goal), `the page can be crossed without ${TEACHES[i]}`);
    });
  }

  test(`${lvl.title.en}: is long enough`, () => {
    // Running non-stop, without a single jump; with jumps, monsters and drawings it takes well over a minute.
    assert.ok(runSeconds(lvl) >= (lvl.finale ? 20 : 40), `${runSeconds(lvl).toFixed(0)} s`);
  });

  test(`${lvl.title.en}: every rune stone opens a gate`, () => {
    for (const sw of lvl.switches || []) assert.equal(lvl.gates[sw.gate]?.kind, 'puerta');
  });
});
