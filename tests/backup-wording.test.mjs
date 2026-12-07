import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = (p) => readFileSync(new URL(`../${p}/index.html`, import.meta.url), 'utf8').replace(/\s+/g, ' ');

// The app's scripts/cloud-care.sh deletes copies after KEEP_DAYS. These say how long.
test('both pages say how long a backup can hold a deleted account', () => {
  for (const p of ['privacy', 'delete-account']) {
    assert.match(page(p), /up to 30 days/);
    assert.doesNotMatch(page(p), /nothing is kept in a backup|no copy is kept/);
  }
});
