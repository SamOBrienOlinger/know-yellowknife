import test from 'node:test';
import assert from 'node:assert/strict';
import { header } from '../site/navigation.mjs';
import { civicGuides, visitorGuides } from '../site/guide-data.mjs';
import { learningSections } from '../assets/data/content.js';

test('five navigation disclosures lead to the page and its main sections', () => {
  const links = {
    explore: ['guides', ...visitorGuides.map(guide => guide.id)],
    learn: ['journeys', ...learningSections.map(topic => topic.id)],
    participate: [...civicGuides.map(guide => guide.id), 'indigenous-organizations'],
    quiz: ['quiz-intro', 'start-quiz', 'best-score-intro'],
    about: ['mission', 'editorial-approach', 'sam-tim-solutions', 'sources', 'brand-status'],
  };
  const nav = header('home', 'index.html');
  assert.match(nav, /aria-label="KYK Know Yellowknife home"/);
  const groups = [...nav.matchAll(/<details class="nav-dropdown"[^>]*>([\s\S]*?)<\/details>/g)];
  assert.equal(groups.length, Object.keys(links).length);
  for (const [, group] of groups) {
    assert.match(group, /<summary>[^<]+<\/summary>/);
    const key = group.match(/id="nav-([^"]+)"/)[1];
    const urls = [...group.matchAll(/href="([^"]+)"/g)].map(([, href]) => href);
    assert.deepEqual(urls, [key + '.html', ...links[key].map(id => key + '.html#' + id)]);
    delete links[key];
  }
  assert.deepEqual(links, {});
});

test('only the exact page gets aria-current, not a parent section', () => {
  const hub = header('learn', 'learn.html');
  assert.match(hub, /href="learn.html" data-nav="learn" aria-current="page"/);
  const journey = header('learn', 'journey-civic-life.html');
  assert.match(journey, /class="current-section">Understand</);
  assert.doesNotMatch(journey, /aria-current="page"/);
});
