import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('aurora is homepage-only, decorative and preserves the original image', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /hero-yellowknife-graphic-novel\.webp/);
  assert.match(html, /width="1661" height="947"/);
  assert.match(html, /class="hero-aurora-overlay" aria-hidden="true" hidden/);
  assert.match(html, /<svg viewBox="0 0 1661 947" focusable="false"/);
  assert.match(html, /clip-path="url\(#kyk-aurora-sky\)"/);
  for (const name of ['learn', 'quiz', 'about', 'contact', 'privacy', 'accessibility']) {
    assert.doesNotMatch(await readFile(new URL('../'+name+'.html', import.meta.url), 'utf8'), /hero-aurora/);
  }
});

test('aurora lasts 1500ms with still-image and accessibility fallbacks', async () => {
  const css = await readFile(new URL('../assets/css/hero-aurora.css', import.meta.url), 'utf8');
  const js = await readFile(new URL('../assets/js/hero-aurora.js', import.meta.url), 'utf8');
  assert.match(css, /kyk-aurora-sky 1\.5s ease-in-out both/);
  assert.match(css, /kyk-aurora-landscape 1\.5s ease-in-out both/);
  assert.match(css, /0%, 100% \{ opacity: 0; \}/);
  assert.match(css, /0%, 100% \{ filter: none; \}/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /pointer-events: none/);
  assert.doesNotMatch(css, /infinite/);
  assert.match(js, /still\.decode\(\)/);
  assert.match(js, /animationend/);
  assert.match(js, /setTimeout\(\(\) => finish\(\), 1800\)/);
  assert.match(js, /scene\.classList\.remove\('aurora-running'\)/);
});
