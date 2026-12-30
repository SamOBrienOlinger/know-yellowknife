import { escape, icon } from './components.mjs';
import { visitorGuides, civicGuides } from './guide-data.mjs';
import { learningSections } from '../assets/data/content.js';

const entries = items => items.map(({id, title}) => [id, title]);
const sections = [
  ['explore', 'Explore', 'Explore the city', [
    ['guides', 'All practical guides'],
    ...entries(visitorGuides),
  ]],
  ['learn', 'Understand', 'Understand Yellowknife', [
    ['journeys', 'Short learning journeys'],
    ...entries(learningSections),
  ]],
  ['participate', 'Get involved', 'Get involved in Yellowknife', [
    ...entries(civicGuides),
    ['indigenous-organizations', 'Indigenous organizations'],
  ]],
  ['quiz', 'Quiz', 'Knowledge quiz', [
    ['quiz-intro', 'How it works'],
    ['start-quiz', 'Start the quiz'],
    ['best-score-intro', 'Your best score'],
  ]],
  ['about', 'About', 'About this guide', [
    ['mission', 'Our mission'],
    ['editorial-approach', 'Editorial approach'],
    ['sam-tim-solutions', 'Social Fabric Software'],
    ['sources', 'Primary source register'],
    ['brand-status', 'Brand and status'],
  ]],
];

export function header(active, filename) {
  // Native disclosures keep every destination available without JavaScript.
  const groups = sections.map(([key, label, overview, links]) => {
    const page = key + '.html';
    return `<li><details class="nav-dropdown" name="site-sections">
      <summary${active === key ? ' class="current-section"' : ''}>${escape(label)}</summary>
      <ul class="nav-options" id="nav-${key}">
        <li><a href="${page}" data-nav="${key}"${filename === page ? ' aria-current="page"' : ''}>${escape(overview)}${icon('arrow-right')}</a></li>
        ${links.map(([id, title]) => `<li><a href="${page}#${escape(id)}">${escape(title)}</a></li>`).join('')}
      </ul>
    </details></li>`;
  }).join('');

  return `<a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header"><nav class="nav container" aria-label="Main navigation">
    <a class="brand" href="index.html" aria-label="KYK Know Yellowknife home"><span class="brand-mark" aria-hidden="true">KYK</span> <span>Know Yellowknife</span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-menu" hidden><span class="nav-toggle-label">Menu</span><span class="nav-toggle-icon" aria-hidden="true"><span class="icon-menu">${icon('list')}</span><span class="icon-close">${icon('x-lg')}</span></span></button>
    <ul id="site-menu" class="nav-list">${groups}</ul>
  </nav></header>`;
}
