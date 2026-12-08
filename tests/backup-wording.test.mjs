import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = (p) => readFileSync(new URL(`../${p}/index.html`, import.meta.url), 'utf8').replace(/\s+/g, ' ');

// Supabase's Pro plan: daily database backups, kept seven days, without photos
// (supabase.com/docs/guides/platform/backups, read 8 Dec 2026). A plan change means new wording.
test('both pages say how long a backup can hold a deleted account', () => {
  for (const p of ['privacy', 'delete-account']) {
    assert.match(page(p), /daily backup of the database/);
    assert.match(page(p), /in a backup for up to seven days/);
    assert.match(page(p), /[Pp]hotos are not in those backups/);
    assert.doesNotMatch(page(p), /weekly backup|Once a week|our own encrypted computer/);
    assert.doesNotMatch(page(p), /nothing is kept in a backup|no copy is kept/);
  }
});
