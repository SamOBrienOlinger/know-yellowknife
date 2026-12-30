import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const base='https://know-yellowknife.socialfabricsoftware.com/';
const digest=b=>createHash('sha256').update(b).digest('hex');
const paths=["404.html","about.html","accessibility.html","assets/css/editorial.css","assets/css/hero-aurora.css","assets/css/navigation.css","assets/css/styles.css","assets/data/content.js","assets/data/questions.js","assets/icons/LICENSE","assets/icons/arrow-right.svg","assets/icons/arrow-up-right.svg","assets/icons/book.svg","assets/icons/check2.svg","assets/icons/clock.svg","assets/icons/compass.svg","assets/icons/geo-alt.svg","assets/icons/list.svg","assets/icons/people.svg","assets/icons/printer.svg","assets/icons/x-lg.svg","assets/images/hero-yellowknife-graphic-novel.webp","assets/images/nwt-community-flags.svg","assets/images/social-fabric-wordmark-dark.svg","assets/images/visitor-heritage-centre.jpg","assets/images/visitor-yellowknife-skyline.jpg","assets/js/contact.js","assets/js/hero-aurora.js","assets/js/learn.js","assets/js/main.js","assets/js/privacy.js","assets/js/quiz-engine.js","assets/js/quiz-review.js","assets/js/quiz.js","assets/js/translation.js","contact.html","credits.html","explore.html","guide-find-consultations.html","guide-frame-lake.html","guide-heritage-centre.html","guide-old-town-lookout.html","guide-understand-council.html","index.html","journey-civic-life.html","journey-language-and-belonging.html","journey-place-and-people.html","journeys.html","learn.html","participate.html","privacy.html","quiz.html"];
let verified=false;
const expected=await Promise.all(paths.map(async path=>[path,digest(await readFile(path))]));
for(let attempt=0;attempt<36;attempt++){
  try {
    // Bound concurrency while verifying the expanded 20-page guide.
    for(let offset=0;offset<expected.length;offset+=6) await Promise.all(expected.slice(offset,offset+6).map(async ([path,hash])=>{
      const url=new URL(path,base);
      url.searchParams.set('verify',process.env.GITHUB_SHA||'manual');
      const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
      assert.equal(response.status,200,path);
      assert.equal(digest(Buffer.from(await response.arrayBuffer())),hash,path+' differs from checkout');
    }));
    verified=true;break;
  } catch(error) {
    console.log('Publication not yet verified: '+error.message);
    await new Promise(resolve=>setTimeout(resolve,5000));
  }
}
assert.ok(verified,'Published files do not yet match the candidate');
const http=await fetch(base.replace('https:','http:'),{redirect:'manual',signal:AbortSignal.timeout(10000)});
assert.ok([301,302,307,308].includes(http.status));
assert.equal(new URL(http.headers.get('location'),base).href,base);
for(const path of ['', 'learn.html','quiz.html']){
  const legacy='https://samobrienolinger.github.io/know-yellowknife/'+path;
  const first=await fetch(legacy,{redirect:'manual',signal:AbortSignal.timeout(10000)});
  assert.ok([301,302,307,308].includes(first.status),legacy);
  const final=await fetch(legacy,{signal:AbortSignal.timeout(10000)});
  assert.equal(final.status,200);
  assert.equal(final.url,new URL(path,base).href);
}
console.log('PASS: published files, HTTPS and legacy redirects ('+paths.length+' exact files)');
