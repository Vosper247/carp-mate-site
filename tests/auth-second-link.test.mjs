import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// "Send again" makes a second email likely, and phones reuse the tab the first
// one opened: the page went on offering the first link, which was used up.
test('a second link opened in the same tab replaces the first', () => {
  const script = readFileSync(new URL('../auth/index.html', import.meta.url), 'utf8').match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const body = script.replace(/import .*?;\n/, '');
  const listeners = {};
  let reloads = 0;
  const element = () => ({ append() {}, textContent: '', hidden: false });
  new Function('addEventListener', 'location', 'view', 'platformOf', 'navigator', 'document', 'history', body)(
    (type, fn) => (listeners[type] = fn),
    { href: 'https://carpmateapp.com/auth/#type=email&token_hash=A', reload: () => (reloads += 1) },
    () => ({ title: '', lead: '', actions: [] }),
    () => 'ios',
    { userAgent: '' },
    { getElementById: element, createElement: element },
    { replaceState() {} }
  );
  assert.equal(reloads, 0);
  listeners.hashchange();
  assert.equal(reloads, 1);
});
