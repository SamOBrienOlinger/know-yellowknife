import { learningSections, sources, reviewedAt } from '../assets/data/content.js';
import { journeys } from './journey-data.mjs';

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const reviewedDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${reviewedAt}T00:00:00Z`));
const topicLabels = { place: 'Place & history', peoples: 'Peoples & governments', language: 'Language', belonging: 'Belonging', participate: 'Participate' };

const journeyCards = journeys.map(journey => `
  <article class="card journey-card">
    <p class="eyebrow">${escape(journey.duration)}</p>
    <h3><a href="journey-${escape(journey.slug)}.html">${escape(journey.title)}</a></h3>
    <p>${escape(journey.summary)}</p>
    <p class="small-note"><strong>You’ll leave with:</strong> ${escape(journey.outcome)}</p>
    <a class="text-link" href="journey-${escape(journey.slug)}.html">Start this journey <span class="sr-only">— ${escape(journey.title)}</span><span aria-hidden="true"> →</span></a>
  </article>`).join('');

const topics = learningSections.map(section => `
  <section id="${escape(section.id)}" class="learning-section" aria-labelledby="${escape(section.id)}-heading">
    <div class="learning-section-header">
      <p class="eyebrow">Learning topic</p>
      <h2 id="${escape(section.id)}-heading">${escape(section.title)}</h2>
      <p>${escape(section.intro)}</p>
    </div>
    <div class="learning-grid">${section.items.map(item => {
      const source = sources[item.source];
      const sourceLabel = source.title.startsWith(source.publisher) ? source.title : `${source.publisher} — ${source.title}`;
      return `
      <article class="learning-card">
        <span class="scope-tag">${escape(item.scope)}</span>
        <h3>${escape(item.title)}</h3>
        <p>${escape(item.body)}</p>
        <p class="source-line">Source: <a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(sourceLabel)}<span class="sr-only"> (opens in a new tab)</span></a><br>Source review: <time datetime="${escape(reviewedAt)}">${escape(reviewedDate)}</time></p>
      </article>`;
    }).join('')}
    </div>
    <a class="back-top" href="#topics">Back to learning topics <span aria-hidden="true">↑</span></a>
  </section>`).join('');

export default {
  title: 'Understand Yellowknife | Know Yellowknife',
  description: 'Take a short learning journey or browse source-led introductions to Yellowknife’s peoples, languages, history and civic life.',
  scripts: [],
  body: `
  <section class="page-intro">
    <div class="container narrow">
      <p class="eyebrow">Learning hub</p>
      <h1>Understand Yellowknife</h1>
      <p class="lede">Start a short journey or browse five topics, with Indigenous organizations and official public sources to guide further learning.</p>
      <nav class="learning-starts" aria-label="Choose how to learn"><a class="text-link" href="#journeys">Choose a short journey <span aria-hidden="true">→</span></a><a class="text-link" href="#topics">Browse all learning topics <span aria-hidden="true">→</span></a></nav>
      <details class="editorial-disclosure"><summary>Independent introductions · About the sources</summary><p class="notice">Not formally reviewed by communities. Follow the primary sources for authoritative information. Source review: <time datetime="${escape(reviewedAt)}">${escape(reviewedDate)}</time>. <a href="about.html#sources">Our editorial approach and sources</a>.</p></details>
    </div>
  </section>
  <section id="journeys" class="section container" aria-labelledby="journeys-heading">
    <div class="section-heading">
      <p class="eyebrow">A clear place to start</p>
      <h2 id="journeys-heading">Three short learning journeys</h2>
      <p>Each journey has three chapters and a next step. Reading times cover these introductions; take as long as you like with the sources.</p>
    </div>
    <div class="card-grid three">${journeyCards}</div>
    <p><a class="text-link" href="journeys.html">Compare all learning journeys <span aria-hidden="true">→</span></a></p>
  </section>
  <section id="topics" class="section container" aria-labelledby="topics-heading">
    <div class="section-heading">
      <p class="eyebrow">Explore at your own pace</p>
      <h2 id="topics-heading">Browse learning topics</h2>
      <p>Thirteen concise introductions, organized into five topics. Read them here, then continue with the linked sources.</p>
    </div>
    <nav class="topic-nav" aria-label="Learning topics">${learningSections.map(section => `<a href="#${escape(section.id)}">${escape(topicLabels[section.id])}</a>`).join('')}</nav>
    <div id="learning-content" class="learning-list">${topics}</div>
  </section>
  <section class="section section-tint">
    <div class="container call-to-quiz">
      <div><p class="eyebrow">Put learning into practice</p><h2>Ready to test your knowledge?</h2><p>Every answer includes an explanation and a link back to its source.</p></div>
      <a class="button" href="quiz.html">Take the quiz</a>
    </div>
  </section>`
};
