import test from 'node:test';
import assert from 'node:assert/strict';
import learn from '../site/learn.mjs';
import { journeys } from '../site/journey-data.mjs';
import { sources } from '../assets/data/content.js';

test('learning content is complete before any browser script runs', () => {
  assert.equal((learn.body.match(/class="learning-card"/g) || []).length, 13);
  assert.doesNotMatch(learn.body, /Loading learning topics|aria-live|<script|<main|<header|<footer/);
  assert.deepEqual(learn.scripts, []);
  for (const id of ['place', 'peoples', 'language', 'belonging', 'participate']) {
    assert.match(learn.body, new RegExp(`id="${id}"`));
    assert.match(learn.body, new RegExp(`href="#${id}"`));
  }
  assert.match(learn.body, /not formally reviewed by communities/i);
  assert.match(learn.body, /<time datetime="2026-08-09">9 August 2026<\/time>/);
});

test('each short journey leads through attributed chapters to an existing next step', () => {
  const knownSources = new Set(Object.values(sources).map(source => source.url));
  assert.equal(journeys.length, 3);
  assert.equal(new Set(journeys.map(journey => journey.slug)).size, 3);
  for (const journey of journeys) {
    assert.match(journey.slug, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(journey.title && journey.summary && journey.duration && journey.outcome);
    assert.equal(journey.chapters.length, 3);
    assert.ok(['learn.html#place', 'learn.html#language', 'quiz.html'].includes(journey.next.href));
    assert.match(learn.body, new RegExp(`href="journey-${journey.slug}\\.html"`));
    for (const chapter of journey.chapters) {
      assert.ok(chapter.title && chapter.body);
      assert.doesNotMatch(chapter.body, /<[^>]*>/);
      assert.ok(chapter.links.length > 0);
      assert.ok(chapter.links.every(link => link.label && knownSources.has(link.href)));
    }
  }
});
