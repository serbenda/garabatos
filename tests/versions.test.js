// Every image, script and style carries a fingerprint of its contents (tools/stamp_versions.py),
// so phones that kept an old copy fetch the new one. This fails if the stamps were not refreshed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

test('version stamps are up to date', () => {
  const out = execFileSync('python3', ['tools/stamp_versions.py', '--check'], { encoding: 'utf8' });
  assert.match(out, /up to date/);
});
