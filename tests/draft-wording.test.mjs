import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');

// From the independent review of build 24 (7 December 2026).
test('the policy names who sends the account emails', () => {
  const privacy = page('privacy/index.html');
  assert.match(privacy, /sent for us by Resend/);
  assert.match(privacy, /resend\.com\/legal\/privacy-policy/);
  assert.doesNotMatch(privacy, /Supabase sends the email/);
});

test('the policy does not say the app contains no analytics tools at all', () => {
  const privacy = page('privacy/index.html');
  assert.doesNotMatch(privacy, /the app contains none/);
  assert.match(privacy, /no analytics tools of our own/);
  assert.match(privacy, /Google’s own components built into the app/);
});

test('there are terms of use, and they refer to Google’s', () => {
  const terms = page('terms/index.html');
  assert.match(terms, /Google Maps\/Google Earth Additional Terms of Service/);
  assert.match(terms, /policies\.google\.com\/privacy/);
  assert.match(terms, /Open-Meteo\.com/);
  for (const p of ['index.html', 'privacy/index.html', 'support/index.html', 'delete-account/index.html', 'auth/index.html']) {
    assert.match(page(p), /href="\/terms\/"/);
  }
});

// The owner's edits on approval (8 December 2026).
test('the approved edits are in', () => {
  const privacy = page('privacy/index.html');
  const terms = page('terms/index.html');
  assert.doesNotMatch(privacy, /only you can/i);
  assert.equal(privacy.match(/no other user can read or change/g).length, 2);
  assert.match(privacy, /<h2>If you email us<\/h2>/);
  assert.match(privacy, /if you email us, your email address and message<\/td>/);
  assert.match(privacy, /We make no automated decisions about you\./);
  assert.match(terms, /Carp Mate is free at present, with no adverts\./);
  for (const p of [privacy, terms]) assert.doesNotMatch(p, /not legal advice/);
});

// Both pages carry a placeholder until the owner publishes them. This fails on
// purpose while it is there, so the draft cannot go live with it.
test('an effective date has been set on the policy and the terms', () => {
  for (const p of ['privacy/index.html', 'terms/index.html']) {
    assert.doesNotMatch(page(p), /SET THIS DATE/);
  }
});
