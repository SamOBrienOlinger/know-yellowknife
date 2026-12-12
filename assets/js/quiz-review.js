const emptyHistory = () => ({ bestScore: null, attempts: 0 });

// Old schema "1" and an explicit legacy score both describe a completed quiz.
// In particular, a stored zero must not be confused with an absent score.
export function readQuizHistory(rawScore, rawMarker) {
  if (typeof rawScore !== 'string' || !/^\d+$/.test(rawScore.trim())) return emptyHistory();
  const bestScore = Number(rawScore);
  if (!Number.isInteger(bestScore) || bestScore < 0 || bestScore > 10) return emptyHistory();
  let attempts = 1;
  try {
    const marker = JSON.parse(rawMarker);
    if (marker?.version === 2 && Number.isSafeInteger(marker.attempts) && marker.attempts > 0) attempts = marker.attempts;
  } catch { /* Older scores remain valid when their marker is absent. */ }
  return { bestScore, attempts };
}

export function recordQuizAttempt(history, score) {
  if (!Number.isInteger(score) || score < 0 || score > 10) throw new RangeError('Quiz score must be between zero and ten.');
  return { bestScore: history.bestScore === null ? score : Math.max(history.bestScore, score), attempts: history.attempts + 1 };
}

export function quizAttemptMarker(history) {
  return JSON.stringify({ version: 2, attempts: history.attempts });
}

const learningTargets = Object.freeze({
  'Place & history': { id: 'place', title: 'Place and history', journey: 'place' },
  'Peoples & governments': { id: 'peoples', title: 'Indigenous peoples and governments', journey: 'place' },
  Language: { id: 'language', title: 'Language and terminology', journey: 'language' },
  'Civic life': { id: 'belonging', title: 'Communities and belonging', journey: 'civic' },
  History: { id: 'belonging', title: 'Archives and public memory', journey: 'place' },
  'Using this resource': { id: 'participate', title: 'Learning from primary sources', journey: 'civic' },
});

const journeys = Object.freeze({
  place: { title: 'Place and people', href: 'journey-place-and-people.html' },
  language: { title: 'Language and belonging', href: 'journey-language-and-belonging.html' },
  civic: { title: 'Civic life', href: 'journey-civic-life.html' },
});

export function learningTarget(question) {
  const target = question.id?.startsWith('air-')
    ? { id: 'participate', title: 'Public environmental information', journey: 'civic' }
    : learningTargets[question.topic] || learningTargets['Using this resource'];
  return { ...target, href: `learn.html#${target.id}` };
}

export function createAnswerRecord(question, selectedIndex) {
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) throw new RangeError('Choose an answer from this question.');
  return Object.freeze({
    id: question.id, topic: question.topic, question: question.question,
    selectedAnswer: question.options[selectedIndex], correctAnswer: question.options[question.correctIndex],
    correct: selectedIndex === question.correctIndex, explanation: question.explanation,
    sourceTitle: question.sourceTitle, sourceUrl: question.sourceUrl,
    learning: Object.freeze(learningTarget(question)),
  });
}

export function suggestedJourneys(records, limit = 2) {
  const missed = records.filter(record => !record.correct);
  const counts = new Map();
  for (const record of missed.length ? missed : records) {
    const key = record.learning.journey;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  if (!counts.size) counts.set('place', 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([key]) => ({ ...journeys[key] }));
}
