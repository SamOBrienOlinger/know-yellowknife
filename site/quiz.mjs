export default {
  title: 'Quiz | Know Yellowknife',
  description: 'Try ten untimed questions about Yellowknife, learn from each explanation and review your answers with primary sources.',
  scripts: ['assets/js/quiz.js'],
  body: `<section class="page-intro quiz-hero"><div class="container narrow"><p class="eyebrow">A short knowledge check</p><h1>What will you discover about Yellowknife?</h1><p class="lede">Explore at your own pace. Every answer comes with an explanation and a source to follow.</p></div></section>
<section class="section container"><div id="quiz-app" class="quiz-shell">
  <section id="quiz-intro" class="quiz-panel" aria-labelledby="quiz-intro-heading">
    <h2 id="quiz-intro-heading">Ready to give it a try?</h2>
    <ul class="quiz-facts"><li>Ten questions, with a different mix when you try again.</li><li>No timer. Around five minutes is an estimate; take as long as you like.</li><li>An explanation after every answer, with all ten available to review at the end.</li></ul>
    <p class="quiz-intro-copy">Start here or <a href="journeys.html">follow a learning journey first</a>. You can use the quiz without saving a score.</p>
    <button id="start-quiz" class="button" type="button" disabled>Start the ten-question quiz</button>
    <p id="best-score-intro" class="small-note">No attempts yet. Your first result will appear here.</p>
    <noscript><p class="notice">The optional quiz needs JavaScript to check answers. You can still <a href="learn.html">read every learning topic</a> or <a href="journeys.html">follow a journey</a>.</p></noscript>
  </section>
  <section id="question-panel" class="quiz-panel" aria-labelledby="question-text" hidden>
    <div class="quiz-status"><p id="question-progress">Question 1 of 10</p><p>Score: <strong id="current-score">0</strong></p></div>
    <div class="progress-track" aria-hidden="true"><span id="progress-bar"></span></div>
    <p id="question-topic" class="eyebrow"></p><h2 id="question-text" tabindex="-1" aria-describedby="question-progress question-topic"></h2>
    <div id="answer-options" class="answer-grid" role="group" aria-labelledby="question-text"></div>
    <div id="quiz-announcement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
    <div id="feedback" class="feedback" role="region" aria-labelledby="quiz-feedback-heading" hidden></div>
    <button id="next-question" class="button" type="button" hidden>Next question</button>
  </section>
  <section id="results-panel" class="quiz-panel results" aria-labelledby="result-heading" hidden>
    <div class="quiz-result-summary"><p class="eyebrow">Quiz complete</p><p id="result-score" class="result-number"></p><h2 id="result-heading" tabindex="-1"></h2><p id="result-message"></p><p id="best-score-result" class="best-score"></p></div>
    <nav class="quiz-next-steps" aria-labelledby="quiz-next-heading"><h3 id="quiz-next-heading">Keep exploring</h3><ul id="quiz-journey-links" class="quiz-journey-links"></ul><p><a href="#quiz-review-heading">Review all ten answers below</a></p></nav>
    <div class="button-row centered"><button id="try-again" class="button" type="button">Try a new mix of questions</button><a class="button button-secondary" href="learn.html">Browse all learning topics</a></div>
    <section class="quiz-review" aria-labelledby="quiz-review-heading"><h3 id="quiz-review-heading" class="quiz-review-heading" tabindex="-1">Review your answers</h3><p>Open any question to see your answer, the correct answer, an explanation and the sources behind it.</p><ol id="quiz-review-list" class="quiz-review-list"></ol></section>
  </section>
  <p id="quiz-error" class="notice error" role="alert" tabindex="-1" hidden></p>
</div></section>`,
};
