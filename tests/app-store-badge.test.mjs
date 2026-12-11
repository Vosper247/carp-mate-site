import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const home = read('index.html').replace(/\s+/g, ' ');

// 1.0.0 released 11 December 2026.
test('the home page links to the App Store with Apple’s badge, and says nothing about not being there yet', () => {
  assert.match(home, /<a class="store-badge" href="https:\/\/apps\.apple\.com\/app\/id6833509165">/);
  assert.match(home, /src="\/badges\/download-on-the-app-store\.svg" alt="Download on the App Store"/);
  assert.doesNotMatch(home, /in testing|isn’t in the App Store|not yet|coming soon/i);
  assert.match(home, /Apple and the Apple logo are trademarks of Apple Inc\., registered in the U\.S\. and other countries\./);
});

test('the badge is Apple’s own artwork, unchanged, and loads nothing else', () => {
  const svg = read('badges/download-on-the-app-store.svg');
  assert.match(svg, /<title>Download_on_the_App_Store_Badge_US-UK_RGB_blk_4SVG_092917<\/title>/);
  assert.doesNotMatch(svg, /<script|href="http|xlink:href="http/);
});

test('the badge is at least 40px tall with clear space of a quarter of its height', () => {
  const css = read('style.css');
  const height = Number(css.match(/\.store-badge img \{[^}]*height: (\d+)px/)[1]);
  const margin = Number(css.match(/\.store-badge \{[^}]*margin: (\d+)px/)[1]);
  assert.ok(height >= 40);
  assert.ok(margin >= height / 4);
});
