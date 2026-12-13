// Run: node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { PROJECTS, functionUrl, parseLink, request, view } from '../moderate/logic.js';

const T = 'ab'.repeat(24);
const html = readFileSync(new URL('../moderate/index.html', import.meta.url), 'utf8');
const page = readFileSync(new URL('../moderate/page.js', import.meta.url), 'utf8');

test('reads the project and token from the "#" part only, for the two Carp Mate projects', () => {
  assert.deepEqual(parseLink(`#p=${PROJECTS[0]}&t=${T}`), { ref: PROJECTS[0], token: T });
  assert.deepEqual(parseLink(`#p=${PROJECTS[1]}&t=${T}`), { ref: PROJECTS[1], token: T });
  assert.equal(parseLink(`#p=evilprojectevilproj&t=${T}`), null, 'no other project');
  assert.equal(parseLink(`#p=${PROJECTS[0]}&t=<script>`), null);
  assert.equal(parseLink(''), null);
  assert.equal(functionUrl(PROJECTS[0]), `https://${PROJECTS[0]}.supabase.co/functions/v1/social-moderate`);
});

test('sends the token in a POST body, with no cookies, no referrer and no preflight', () => {
  const r = request(T, 'show');
  assert.equal(r.method, 'POST');
  assert.deepEqual(JSON.parse(r.body), { t: T, do: 'show' });
  assert.equal(r.headers['Content-Type'], 'text/plain');
  assert.equal(r.credentials, 'omit');
  assert.equal(r.referrerPolicy, 'no-referrer');
  assert.equal(r.cache, 'no-store');
});

test('shows the report, one confirm button, and what happened', () => {
  const v = view({ state: 'open', action: 'hide', button: 'Hide it for everyone', kind: 'comment', reported: '@dan', reporter: '@sam', reason: 'hate or harassment', note: null, reports: 2, text: '<img src=x onerror=alert(1)>', photo: null });
  assert.equal(v.title, 'Hide it for everyone?');
  assert.equal(v.what, 'Reported comment by @dan');
  assert.equal(v.who, 'Reported by @sam · 2 open reports');
  assert.equal(v.text, '<img src=x onerror=alert(1)>', 'kept as text; the page sets textContent');
  assert.equal(v.danger, true);
  assert.equal(view({ state: 'open', action: 'leave', button: 'Leave it up', reports: 1 }).danger, false);
  assert.equal(view({ state: 'open', button: 'x', photo: 'javascript:alert(1)' }).photo, null, 'only an inline JPEG');
  assert.equal(view({ state: 'done', message: 'Hidden for everyone.' }).lead, 'Hidden for everyone.');
  assert.equal(view({ state: 'open', button: 'x', edited_since: true }).edited, true, 'says when the author changed it after the report');
  assert.equal(view({ state: 'open', button: 'x' }).edited, false);
  assert.match(view({ state: 'used' }).title, /used or expired/);
  assert.match(view(null).title, /not valid/);
  assert.match(view({ state: 'offline' }).title, /Not available/);
});

test('the page: nothing inline runs, it puts data in as text only, and it hides itself inside a frame', () => {
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self';/);
  assert.match(html, /base-uri 'none'; form-action 'none'/);
  assert.match(html, /<meta name="referrer" content="no-referrer" \/>/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(html, /<html lang="en-GB" class="framed">/);
  assert.match(html, /html\.framed body \{ display: none; \}/);
  assert.doesNotMatch(html, /<script>(?!<\/script>)/, 'no inline script');
  assert.match(page, /if \(window\.top === window\.self\)/);
  assert.match(page, /history\.replaceState\(null, '', location\.pathname\)/);
  assert.doesNotMatch(page, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  assert.match(page, /\{ once: true \}/, 'the button acts once');
  assert.match(html, /\[hidden\] \{ display: none !important; \}/, 'nothing hidden shows, so no broken-image box without a photo');
  assert.doesNotMatch(page, /leaves? the browser history/, 'never claims the link leaves the browser history');
});
