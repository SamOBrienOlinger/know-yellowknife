import { readFileSync } from 'node:fs';
import { escape, icon, photo } from './components.mjs';
import { journeys } from './journey-data.mjs';
const illustration = readFileSync(new URL('./hero-illustration.html',import.meta.url),'utf8').replace('</figure>','<figcaption>An illustrated view of Yellowknife, between lake and city.</figcaption></figure>');

const pathways = [
  {label:'Explore the city',text:'Practical guides for a thoughtful visit, with access details and official information.',href:'explore.html',icon:'compass'},
  {label:'Understand Yellowknife',text:'Short journeys into the place, its peoples, languages and civic stories.',href:'learn.html',icon:'book'},
  {label:'Get involved',text:'Find public consultations and learn how local council processes work.',href:'participate.html',icon:'people'}
];
export default {
  title:'Know Yellowknife | Explore, understand and take part',
  description:'Find practical city guides, short learning journeys and routes to public participation in Yellowknife. An independent, source-led guide.',
  styles:['assets/css/hero-aurora.css?v=20261212d'],
  scripts:['assets/js/hero-aurora.js?v=20261212d'],
  body:`<section class="home-hero"><div class="container hero-grid"><div class="hero-copy"><p class="eyebrow">A city worth knowing</p><h1>Get to know Yellowknife.</h1><p class="lede">Explore the city, understand its stories and find ways to take part.</p><nav class="start-links" aria-label="Choose a starting point">${pathways.map(p=>`<a href="${p.href}"><span class="path-icon">${icon(p.icon)}</span><span><strong>${p.label}</strong><span>${p.text}</span></span>${icon('arrow-right')}</a>`).join('')}</nav><p class="home-status">Independent and source-led. <a href="about.html">About this guide</a></p></div><div class="hero-art">${illustration}</div></div></section>
  <section class="section container" aria-labelledby="start-heading"><div class="section-heading"><p class="eyebrow">A little time, a clearer picture</p><h2 id="start-heading">Follow your curiosity.</h2><p>Three short learning journeys. No account, no required order — begin wherever you like.</p></div><div class="card-grid three">${journeys.map(j=>`<article class="card journey-card"><p class="eyebrow">${icon('clock')} ${escape(j.duration)}</p><h3><a href="journey-${escape(j.slug)}.html">${escape(j.title)}</a></h3><p>${escape(j.summary)}</p><a class="text-link" href="journey-${escape(j.slug)}.html">Start the journey ${icon('arrow-right')}</a></article>`).join('')}</div></section>
  <section class="section section-tint"><div class="container editorial-split">${photo()}<div><p class="eyebrow">Place before plans</p><h2>Make room for a different perspective.</h2><p>Yellowknife is situated in Chief Drygeese Territory. Start with the people and organizations whose own words offer a deeper understanding of this place.</p><div class="topic-links"><a href="learn.html#place">Place and history ${icon('arrow-right')}</a><a href="learn.html#peoples">Indigenous peoples and governments ${icon('arrow-right')}</a><a href="learn.html#language">Language and terminology ${icon('arrow-right')}</a></div></div></div></section>
  <section class="section container"><div class="quiz-invitation"><div><p class="eyebrow">Put a little learning into practice</p><h2>What will you discover?</h2><p>Ten untimed questions, an explanation after every answer, and a personal reading list to continue with.</p></div><a class="button" href="quiz.html">Try the knowledge quiz ${icon('arrow-right')}</a></div></section>`
};
