import { readFileSync } from 'node:fs';

export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function icon(name) {
  return readFileSync(new URL(`../assets/icons/${name}.svg`, import.meta.url), 'utf8')
    .replace(/\sclass="[^"]*"/, '')
    .replace('<svg ', '<svg class="icon" aria-hidden="true" focusable="false" ');
}
export const external = (label, url) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a>`;
export const intro = (eyebrow, title, summary, extra='') => `<section class="page-intro"><div class="container"><p class="eyebrow">${escape(eyebrow)}</p><h1>${escape(title)}</h1><p class="lede">${escape(summary)}</p>${extra}</div></section>`;
export function photo(kind='city') {
  if(kind==='museum') return `<figure class="editorial-photo"><img src="assets/images/visitor-heritage-centre.jpg" alt="The Prince of Wales Northern Heritage Centre with trees and broad steps in front." width="3888" height="1092" loading="lazy"><figcaption>Prince of Wales Northern Heritage Centre, 2008. Photo: ${external('WinterCity296 / WinterforceMedia, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Prince_of_Wales_Museum_Yellowknife_Northwest_Territories_Canada_15A.jpg')} · Public domain.</figcaption></figure>`;
  return `<figure class="editorial-photo"><img src="assets/images/visitor-yellowknife-skyline.jpg" alt="Snow-covered downtown Yellowknife buildings beneath a pale winter sky." width="3859" height="2573" loading="lazy"><figcaption>Yellowknife in November 2022. Photo: ${external('Quintin Soloviev, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Yellowknife,_Northwest_Territories.jpg')} · ${external('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')}.</figcaption></figure>`;
}
export const guideHref = guide => `guide-${guide.id}.html`;
export const isCivic = guide => guide.kind==='civic'||guide.kind==='participate';
export function guideCard(guide) {
  return `<article class="card guide-card" id="${escape(guide.id)}"><p class="eyebrow">${escape(isCivic(guide)?'Civic guide':'Practical guide')}</p><h3><a href="${guideHref(guide)}">${escape(guide.title)}</a></h3><p>${escape(guide.summary)}</p><p class="small-note">${icon('clock')} ${escape(guide.cardMeta||guide.planningTime||guide.estimatedTime)}</p><a class="text-link" href="${guideHref(guide)}">Read the guide<span class="sr-only">, ${escape(guide.title)}</span>${icon('arrow-right')}</a></article>`;
}
