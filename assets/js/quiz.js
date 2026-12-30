import { questions } from '../data/questions.js?v=20261230';
import { selectQuestions, validateQuestions } from './quiz-engine.js';
import { createAnswerRecord, readQuizHistory, recordQuizAttempt, quizAttemptMarker, suggestedJourneys } from './quiz-review.js';
import { privacy } from './privacy.js?v=20261212-guide';

const $ = id => document.getElementById(id);
const els = {
  intro: $('quiz-intro'), question: $('question-panel'), results: $('results-panel'),
  start: $('start-quiz'), retry: $('try-again'), next: $('next-question'),
  text: $('question-text'), topic: $('question-topic'), options: $('answer-options'),
  feedback: $('feedback'), announcement: $('quiz-announcement'),
  progress: $('question-progress'), bar: $('progress-bar'), score: $('current-score'),
  resultScore: $('result-score'), resultHeading: $('result-heading'), resultMessage: $('result-message'),
  bestIntro: $('best-score-intro'), bestResult: $('best-score-result'), error: $('quiz-error'),
  review: $('quiz-review-list'), journeys: $('quiz-journey-links'),
};
const scoreKey = 'kykQuizHighScore';
const markerKey = 'kykQuizSchema';
let session = [];
let records = [];
let index = 0;
let score = 0;
let answered = false;
let finished = false;
let visitHistory = { bestScore: null, attempts: 0 };

const savedHistory = () => readQuizHistory(privacy.get(scoreKey), privacy.get(markerKey));

function bestLabel() {
  const saved = savedHistory();
  if (!visitHistory.attempts && !saved.attempts) return 'No attempts yet. Your first result will appear here.';
  if (saved.bestScore !== null && (visitHistory.bestScore === null || saved.bestScore >= visitHistory.bestScore)) {
    return `Best score saved on this device: ${saved.bestScore}/10`;
  }
  return `Best score this visit: ${visitHistory.bestScore}/10 (not saved)`;
}

function refreshBest() {
  for (const element of [els.bestIntro, els.bestResult]) if (element) element.textContent = bestLabel();
}

window.addEventListener('siteprivacychange', refreshBest);
window.addEventListener('siteprivacyclear', () => {
  visitHistory = { bestScore: null, attempts: 0 };
  refreshBest();
});

function showOnly(panel) {
  [els.intro, els.question, els.results].forEach(element => { element.hidden = element !== panel; });

  // The introduction disappears during an attempt. Link to the visible
  // controls instead, without reloading the quiz or losing the current score.
  const navigation = $('nav-quiz');
  if (navigation) {
    const links = panel === els.question
      ? [['question-panel', 'Current question'], ['current-score', 'Current score']]
      : [['results-panel', 'Your result'], ['quiz-review-heading', 'Review your answers'], ['try-again', 'Try again']];
    navigation.replaceChildren(...links.map(([id, label]) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = label;
      item.append(link);
      return item;
    }));
  }
}

function sourceLink(record) {
  const link = document.createElement('a');
  link.href = record.sourceUrl;
  link.textContent = `Read the source · ${record.sourceTitle}`;
  if (record.sourceUrl.startsWith('http')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const note = document.createElement('span');
    note.className = 'sr-only';
    note.textContent = ' (opens in a new tab)';
    link.append(note);
  }
  return link;
}

function learningLink(record) {
  const link = document.createElement('a');
  link.href = record.learning.href;
  link.textContent = `Explore ${record.learning.title.toLowerCase()}`;
  return link;
}

function start() {
  try {
    session = selectQuestions(questions);
    records = [];
    index = 0;
    score = 0;
    finished = false;
    showOnly(els.question);
    render();
  } catch (error) {
    els.error.textContent = error.message;
    els.error.hidden = false;
    els.error.focus();
  }
}

function render() {
  answered = false;
  const item = session[index];
  els.progress.textContent = `Question ${index + 1} of ${session.length}`;
  els.bar.style.width = `${((index + 1) / session.length) * 100}%`;
  els.score.textContent = score;
  els.topic.textContent = item.topic;
  els.text.textContent = item.question;
  els.feedback.hidden = true;
  els.feedback.className = 'feedback';
  if (els.announcement) els.announcement.textContent = '';
  els.next.hidden = true;
  els.options.replaceChildren(...item.options.map((option, choice) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-button';
    button.textContent = option;
    button.addEventListener('click', () => answer(choice));
    return button;
  }));
  els.text.focus();
}

function answer(choice) {
  if (answered) return;
  answered = true;
  const record = createAnswerRecord(session[index], choice);
  records.push(record);
  if (record.correct) score++;
  els.score.textContent = score;
  [...els.options.children].forEach((button, option) => {
    button.disabled = true;
    if (option === session[index].correctIndex) button.classList.add('correct');
    else if (option === choice) button.classList.add('incorrect');
  });
  els.feedback.classList.add(record.correct ? 'correct' : 'incorrect');
  const heading = document.createElement('h3');
  heading.id = 'quiz-feedback-heading';
  heading.className = 'quiz-feedback-heading';
  heading.tabIndex = -1;
  heading.textContent = record.correct ? 'Correct!' : `The answer is ${record.correctAnswer}`;
  const explanation = document.createElement('p');
  explanation.textContent = record.explanation;
  const links = document.createElement('p');
  links.className = 'quiz-review-links';
  links.append(sourceLink(record), document.createElement('br'), learningLink(record));
  els.feedback.replaceChildren(heading, explanation, links);
  els.feedback.hidden = false;
  els.next.textContent = index === session.length - 1 ? 'See my result' : 'Next question';
  els.next.hidden = false;
  if (els.announcement) els.announcement.textContent = record.correct ? 'Answer checked. Correct.' : `Answer checked. The correct answer is ${record.correctAnswer}.`;
  // Keep the explanation as the next reading point instead of jumping to Next.
  heading.focus({ preventScroll: true });
  els.feedback.scrollIntoView({ block: 'nearest' });
}

function advance() {
  if (!answered) return;
  if (index < session.length - 1) {
    index++;
    render();
  } else finish();
}

function renderReview() {
  if (!els.review) return;
  els.review.replaceChildren(...records.map((record, position) => {
    const item = document.createElement('li');
    const details = document.createElement('details');
    details.className = 'quiz-review-item';
    const summary = document.createElement('summary');
    summary.className = 'quiz-review-summary';
    const result = document.createElement('span');
    result.className = 'quiz-review-result';
    result.textContent = record.correct ? 'Correct' : 'To revisit';
    summary.append(`Question ${position + 1}: ${record.question} `, result);
    const answers = document.createElement('dl');
    answers.className = 'quiz-answer-pair';
    for (const [label, value] of [['Your answer', record.selectedAnswer], ['Correct answer', record.correctAnswer]]) {
      const term = document.createElement('dt');
      term.textContent = label;
      const description = document.createElement('dd');
      description.textContent = value;
      answers.append(term, description);
    }
    const explanation = document.createElement('p');
    explanation.textContent = record.explanation;
    const links = document.createElement('p');
    links.className = 'quiz-review-links';
    links.append(sourceLink(record), document.createElement('br'), learningLink(record));
    details.append(summary, answers, explanation, links);
    item.append(details);
    return item;
  }));
  if (els.journeys) {
    els.journeys.replaceChildren(...suggestedJourneys(records).map(journey => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = journey.href;
      link.textContent = `Follow the ${journey.title.toLowerCase()} journey`;
      item.append(link);
      return item;
    }));
  }
}

function finish() {
  if (finished) return;
  finished = true;
  visitHistory = recordQuizAttempt(visitHistory, score);
  const saved = recordQuizAttempt(savedHistory(), score);
  saved.bestScore = Math.max(saved.bestScore, visitHistory.bestScore);
  privacy.set(scoreKey, String(saved.bestScore));
  privacy.set(markerKey, quizAttemptMarker(saved));
  showOnly(els.results);
  els.resultScore.textContent = `${score}/${session.length}`;
  els.resultHeading.textContent = score >= 8 ? 'A thoughtful foundation.' : score >= 5 ? 'A strong start.' : 'A good place to keep exploring.';
  const missed = session.length - score;
  els.resultMessage.textContent = missed
    ? `${missed} ${missed === 1 ? 'question offers' : 'questions offer'} a next step. Review any answer below, then choose a journey to explore the topics further.`
    : 'You answered every question correctly. Revisit the sources below or choose a journey to deepen your understanding.';
  renderReview();
  refreshBest();
  els.resultHeading.focus();
}

const errors = validateQuestions(questions);
if (errors.length) {
  els.error.textContent = `Question data error: ${errors.join('; ')}`;
  els.error.hidden = false;
  els.start.disabled = true;
} else if (els.start) els.start.disabled = false;
refreshBest();
els.start?.addEventListener('click', start);
els.next?.addEventListener('click', advance);
els.retry?.addEventListener('click', start);
