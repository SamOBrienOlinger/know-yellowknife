import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const base='https://know-yellowknife.socialfabricsoftware.com/';
const digest=b=>createHash('sha256').update(b).digest('hex');
const paths=['index.html','learn.html','quiz.html','about.html','contact.html','privacy.html','accessibility.html','assets/css/styles.css','assets/images/social-fabric-wordmark-dark.svg','assets/js/privacy.js','assets/js/quiz.js'];
let verified=false;
const expected=await Promise.all(paths.map(async path=>[path,digest(await readFile(path))]));
for(let attempt=0;attempt<36;attempt++){
  try {
    await Promise.all(expected.map(async ([path,hash])=>{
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
console.log('PASS: published files, HTTPS and legacy redirects');
