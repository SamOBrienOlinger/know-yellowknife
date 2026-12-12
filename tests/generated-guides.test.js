import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { visitorGuides, civicGuides } from '../site/guide-data.mjs';
const root=new URL('../',import.meta.url);
const names=(await readdir(root)).filter(name=>name.endsWith('.html'));
const documents=new Map(await Promise.all(names.map(async name=>[name,await readFile(new URL(name,root),'utf8')])));

test('all generated internal page anchors resolve to exactly one target',()=>{
 for(const [name,html] of documents){
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,`${name} has duplicate IDs`);
  for(const [,href] of html.matchAll(/\bhref="([^"]+)"/g)){
   if(/^(https?:|mailto:)/.test(href)||!href.includes('#'))continue;
   const [file,fragment]=href.split('#');
   const target=documents.get(file||name);
   if(!target||!fragment)continue;
   assert.ok([...target.matchAll(/\bid="([^"]+)"/g)].some(m=>m[1]===decodeURIComponent(fragment)),`${name}: ${href}`);
  }
 }
});

test('pilot guides include useful practical fields and accountable official handoffs',()=>{
 for(const guide of [...visitorGuides,...civicGuides]){
  for(const key of ['title','summary','estimatedTime','distance','season','transport','cost','hours','accessibility','responsibleBody','eligibility','deadline','whatHappensNext','statusNote'])assert.ok(guide[key]?.trim(),`${guide.id}: ${key}`);
  assert.ok(guide.steps.length>=3,guide.id);
  assert.ok(guide.sources.length,guide.id);
  assert.equal(new URL(guide.officialDestination.url).protocol,'https:');
  const html=documents.get(`guide-${guide.id}.html`);
  assert.ok(html,guide.id);
  assert.ok(html.includes('Sources and checks')&&html.includes(guide.officialDestination.url),guide.id);
  assert.match(html,/data-print hidden/);
 }
});

test('civic guides remain under participation rather than visitor planning',()=>{
 for(const guide of civicGuides){
  const html=documents.get(`guide-${guide.id}.html`);
  assert.match(html,/<body data-page="participate">/);
  assert.match(html,/Who can take part/);
  assert.match(html,/Timing and deadlines/);
 }
});
