import test from 'node:test';
import assert from 'node:assert/strict';
import { questions } from '../assets/data/questions.js';
import { createAnswerRecord, learningTarget, readQuizHistory, recordQuizAttempt, quizAttemptMarker, suggestedJourneys } from '../assets/js/quiz-review.js';

test('a fresh browser is distinct from a completed zero-score attempt', () => {
  assert.deepEqual(readQuizHistory(null, null), { bestScore: null, attempts: 0 });
  assert.deepEqual(readQuizHistory('0', '1'), { bestScore: 0, attempts: 1 });
  assert.deepEqual(readQuizHistory('0', null), { bestScore: 0, attempts: 1 });
  assert.deepEqual(readQuizHistory('', '1'), { bestScore: null, attempts: 0 });
});

test('completed attempts retain the best score and survive storage round trips', () => {
  let history = readQuizHistory(null, null);
  history = recordQuizAttempt(history, 0);
  assert.deepEqual(readQuizHistory(String(history.bestScore), quizAttemptMarker(history)), { bestScore: 0, attempts: 1 });
  history = recordQuizAttempt(history, 8);
  history = recordQuizAttempt(history, 3);
  assert.deepEqual(readQuizHistory(String(history.bestScore), quizAttemptMarker(history)), { bestScore: 8, attempts: 3 });
  assert.throws(() => recordQuizAttempt(history, 11), RangeError);
});

test('damaged storage never manufactures an attempt or exposes a nonsensical score', () => {
  for (const value of ['null', '-1', '11', '2.5', 'Infinity', '']) assert.deepEqual(readQuizHistory(value, '{broken'), { bestScore: null, attempts: 0 });
  assert.deepEqual(readQuizHistory('7', '{broken'), { bestScore: 7, attempts: 1 });
});

test('answer review preserves both choices, explanation and provenance without mutating the question', () => {
  const question = { ...questions[0], options: [...questions[0].options] };
  const original = JSON.stringify(question);
  const chosen = (question.correctIndex + 1) % question.options.length;
  const record = createAnswerRecord(question, chosen);
  assert.equal(record.correct, false);
  assert.equal(record.selectedAnswer, question.options[chosen]);
  assert.equal(record.correctAnswer, question.options[question.correctIndex]);
  assert.equal(record.explanation, question.explanation);
  assert.equal(record.sourceUrl, question.sourceUrl);
  assert.equal(JSON.stringify(question), original);
  question.options[chosen] = 'Changed later';
  assert.notEqual(record.selectedAnswer, question.options[chosen]);
  assert.throws(() => createAnswerRecord(question, -1), RangeError);
});

test('every question has a specific learning destination, including archives and air quality', () => {
  const anchors = new Set(['place', 'peoples', 'language', 'belonging', 'participate']);
  for (const question of questions) assert.ok(anchors.has(learningTarget(question).id), question.id);
  assert.equal(learningTarget(questions.find(question => question.id === 'archive-001')).href, 'learn.html#belonging');
  assert.equal(learningTarget(questions.find(question => question.id === 'air-001')).href, 'learn.html#participate');
});

test('next journeys prioritize missed topics and remain useful after a perfect attempt', () => {
  const record = (id, correct) => {
    const question = questions.find(question => question.id === id);
    return createAnswerRecord(question, correct ? question.correctIndex : (question.correctIndex + 1) % question.options.length);
  };
  const records = [record('place-001', true), record('language-001', false), record('terms-001', false), record('air-001', false)];
  assert.deepEqual(suggestedJourneys(records).map(journey => journey.href), ['journey-language-and-belonging.html', 'journey-civic-life.html']);
  assert.ok(suggestedJourneys([record('place-001', true)]).some(journey => journey.href === 'journey-place-and-people.html'));
});
