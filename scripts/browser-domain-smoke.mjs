import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { questions } from '../assets/data/questions.js';
import { learningTarget } from '../assets/js/quiz-review.js';
import { chromium, firefox, webkit } from 'playwright';
const mode=process.argv[2];
const base=process.env.TEST_BASE_URL || 'http://127.0.0.1:4173/';

// Bound waits in the Node test driver, not in the page: a context with
// JavaScript disabled must not rely on page timers, listeners or asynchronous
// page callbacks to settle an image test. Poll the actual DOM image only;
// do not change loading policy, fetch another image or retry its request.
async function bounded(operation, label, timeout=10000) {
  let timer;
  try {
    return await Promise.race([
      operation(),
      new Promise((_,reject) => {timer=setTimeout(()=>reject(new Error(label+' timed out')),timeout);})
    ]);
  } finally {clearTimeout(timer);}
}
async function verifyLogoDecoded(logo, {javascriptDisabled=false}={}) {
  await bounded(async () => {
    const deadline=Date.now()+10000;
    let state;
    do {
      state=await logo.evaluate(img=>({complete:img.complete,width:img.naturalWidth,height:img.naturalHeight,src:img.currentSrc}));
      if(state.complete && state.width>0 && state.height>0) return;
      await new Promise(resolve=>setTimeout(resolve,50));
    } while(Date.now()<deadline);
    throw new Error('Footer image did not load: '+JSON.stringify(state));
  },'Footer image load');
  if(!javascriptDisabled) {
    await bounded(()=>logo.evaluate(img=>img.decode()),'Footer image decode');
    return;
  }
  // With site JavaScript disabled, an asynchronous image.decode() promise
  // may never settle in a browser's page realm. Prove actual decode/render
  // synchronously instead, using the *existing loaded image* at its intrinsic
  // resolution. A broken, blank or wrong-colour image cannot pass; the
  // separate source-integrity and published-byte checks pin the entire SVG.
  const pixels=await bounded(()=>logo.evaluate(img=>{
    const canvas=img.ownerDocument.createElement('canvas');
    canvas.width=img.naturalWidth;
    canvas.height=img.naturalHeight;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    context.drawImage(img,0,0);
    const data=context.getImageData(0,0,canvas.width,canvas.height).data;
    const colors=[[237,244,255],[183,213,237],[127,168,201]];
    const counts=[0,0,0];
    let transparent=0;
    for(let i=0;i<data.length;i+=4) {
      if(data[i+3]===0) transparent++;
      if(data[i+3]<250) continue;
      for(let c=0;c<colors.length;c++) {
        if(colors[c].every((channel,j)=>Math.abs(data[i+j]-channel)<=2)) counts[c]++;
      }
    }
    const rect=img.getBoundingClientRect();
    return {width:canvas.width,height:canvas.height,counts,transparent,renderedWidth:rect.width,renderedHeight:rect.height};
  }),'JavaScript-disabled footer rasterization');
  assert.ok(pixels.width>0 && pixels.height>0 && pixels.renderedWidth>0 && pixels.renderedHeight>0,'Footer image must have intrinsic and rendered dimensions');
  assert.ok(pixels.transparent>0 && pixels.counts.every(count=>count>=20),'Actual footer SVG must rasterize with all three approved wordmark colours and transparent background: '+JSON.stringify(pixels));
  console.log('PASS '+mode+' JavaScript-disabled actual logo rasterization '+JSON.stringify(pixels));
}

const pagePaths=(await readdir(new URL('../',import.meta.url))).filter(name=>name.endsWith('.html')).sort();
assert.equal(pagePaths.length,20,'All generated pages must be tested');
const browser=await ({chromium,firefox,webkit})[mode].launch();
try {
  for (const width of [1440,390,320]) {
    const context=await browser.newContext({viewport:{width,height:900}});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{
      if(response.url().startsWith(base) && ['image','script','stylesheet','font'].includes(response.request().resourceType()) && response.status()>=400) errors.push('HTTP '+response.status()+' '+response.url());
    });
    try {
      await page.addInitScript(() => {
        const trace = window.__kykAuroraTrace = {};
        const observer = new MutationObserver(() => {
          const scene = document.querySelector('.hero-illustration[data-aurora-state]');
          if (!scene) return;
          if (scene.dataset.auroraState === 'running' && !trace.started) {
            trace.started = performance.now();
            const overlay = scene.querySelector('.hero-aurora-overlay');
            const image = scene.querySelector('img');
            const near = overlay.querySelector('.hero-aurora-near');
            trace.duration = getComputedStyle(overlay).animationDuration;
            trace.aligned = Math.abs(overlay.getBoundingClientRect().width - image.getBoundingClientRect().width) < 1 &&
              Math.abs(overlay.getBoundingClientRect().height - image.getBoundingClientRect().height) < 1;
            // Sample rendered frames rather than a single wall-clock timeout.
            // Slow CI browsers may deliver timers after the animation has progressed.
            trace.samples = 0;
            trace.peak = 0;
            trace.motion = [];
            trace.timeline = [];
            const sample = () => {
              if (scene.dataset.auroraState !== 'running') return;
              const opacity = Number(getComputedStyle(overlay).opacity);
              const filter = getComputedStyle(image).filter;
              const transform = getComputedStyle(near).transform;
              const time = near.getAnimations().find(animation => animation.animationName === 'kyk-aurora-near')?.currentTime;
              if (typeof time === 'number' && Number.isFinite(time) && !trace.timeline.includes(time)) trace.timeline.push(time);
              trace.samples++;
              if (opacity > trace.peak) {
                trace.peak = opacity;
                trace.mid = {opacity, filter, motion: transform};
              }
              if (opacity > .5 && transform !== 'none' && !trace.motion.includes(transform)) trace.motion.push(transform);
              requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
          }
          if (scene.dataset.auroraState === 'complete') {
            trace.ended = performance.now();
            observer.disconnect();
          }
        });
        observer.observe(document, {subtree:true,attributes:true,attributeFilter:['data-aurora-state']});
      });
      await page.goto(base);
      await page.waitForFunction(() => window.__kykAuroraTrace?.ended, null, {timeout: 10000});
      const trace = await page.evaluate(() => window.__kykAuroraTrace);
      assert.equal(trace.duration, '2.5s');
      assert.ok(trace.aligned, 'Aurora overlay must align with the artwork at '+width+'px');
      console.log('Aurora frame diagnostics '+mode+' '+width+'px '+JSON.stringify({samples:trace.samples,peak:trace.peak,mid:trace.mid,motionFrames:trace.motion?.length,timelineSamples:trace.timeline?.length,elapsed:trace.ended-trace.started}));
      assert.ok(trace.peak > .8, 'Night sky must be visible in rendered frames');
      assert.match(trace.mid.filter, /brightness\(/);
      assert.notEqual(trace.mid.motion, 'none');
      assert.ok(trace.timeline.length > 1 && trace.timeline.at(-1) > trace.timeline[0], 'The real aurora ribbon animation timeline must advance');
      // Actual visible-frame samples remain diagnostic: the runner can drop most
      // requestAnimationFrame callbacks. Independently check distinct transforms
      // at fixed visible points of the real CSS animation below, in every engine.
      assert.ok(trace.ended - trace.started  >= 2300 && trace.ended - trace.started < 4000, 'One-shot sequence should settle after 2.5 seconds');
      assert.equal(await page.locator('.hero-aurora-overlay').getAttribute('hidden'), '');
      assert.equal(await page.locator('.hero-illustration img').evaluate(img=>getComputedStyle(img).filter), 'none');
      assert.equal(await page.locator('.hero-illustration').getAttribute('data-aurora-state'), 'complete');
      console.log('PASS '+mode+' '+width+'px aurora timing, alignment and daytime restoration');
      await page.locator('#site-privacy-banner [data-reject]').click();
      if(width<=760) {
        const toggle=page.locator('.nav-toggle');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-expanded'),'true');
        await page.keyboard.press('Escape');
        assert.equal(await toggle.getAttribute('aria-expanded'),'false');
        await toggle.click();
      }
      const groups=page.locator('#site-menu .nav-dropdown');
      assert.equal(await groups.count(),5);
      for (const group of await groups.all()) {
        await group.locator('summary').click();
        assert.equal(await groups.locator('ul:visible').count(),1,'One dropdown at a time');
        const options=group.locator('ul');
        assert.ok(await options.locator('a[href*="#"]').count()>=2,'Section links are available');
        const box=await options.boundingBox();
        assert.ok(box && box.x>=-1 && box.x+box.width<=width+1,'Dropdown fits the viewport');
      }
      await page.keyboard.press('Escape');
      assert.equal(await groups.locator('ul:visible').count(),0);
      assert.equal(await groups.last().locator('summary').evaluate(el=>document.activeElement===el),true);
      const understand=groups.filter({has:page.locator('#nav-learn')}).locator('summary');
      await understand.focus();
      await page.keyboard.press('Enter');
      await page.locator('#site-menu a[data-nav="learn"]').click();
      assert.ok(page.url().endsWith('/learn.html'));
      if (width<=760) await page.locator('.nav-toggle').click();
      await understand.click();
      await page.locator('#nav-learn a[href="learn.html#language"]').click();
      await page.waitForURL('**/learn.html#language');
      await page.waitForFunction(()=>{
        const top=document.querySelector('#language').getBoundingClientRect().top;
        return top>=document.querySelector('.site-header').getBoundingClientRect().bottom && top<window.innerHeight;
      });
      assert.equal(await groups.locator('ul:visible').count(),0,'Selecting a destination closes the dropdown');
      assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'false');
      for(const path of pagePaths){
        const response=await page.goto(base+path);
        assert.equal(response.status(),200,path);
        assert.match(await page.title(),/Know Yellowknife/i);
        const metrics=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.scrollingElement.scrollWidth,broken:[...document.images].filter(img=>img.complete&&!img.naturalWidth&&img.getBoundingClientRect().width>0).map(img=>img.src)}));
        assert.ok(metrics.scroll<=metrics.width+2,path+' horizontal overflow');
        assert.deepEqual(metrics.broken,[],path+' broken images');
        const credit=page.locator('.site-footer .developer-credit');
        const brand=credit.getByRole('link',{name:'Social Fabric Software',exact:true});
        assert.equal(await brand.count(),1,path+' accessible footer logo');
        assert.equal(await brand.getAttribute('href'),'https://www.socialfabricsoftware.com/#top');
        assert.equal(await credit.locator('.developer-credit-copyright').innerText(),'Copyright © 2026. All rights reserved');
        await brand.scrollIntoViewIfNeeded();
        const logo=brand.locator('img');
        await verifyLogoDecoded(logo);
        for(const image of await page.locator('.editorial-photo img').all()) {
          await image.scrollIntoViewIfNeeded();
          await verifyLogoDecoded(image);
        }
        const layout=await brand.evaluate(link=>{
          const img=link.querySelector('img');
          const a=link.getBoundingClientRect(),b=img.getBoundingClientRect();
          return {height:a.height,width:b.width,imageHeight:b.height,left:b.left,right:b.right,viewport:document.documentElement.clientWidth,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight};
        });
        assert.ok(layout.height>=44,path+' footer link must have a 44px touch target');
        assert.ok(layout.width>0&&layout.imageHeight>0&&layout.left>=-1&&layout.right<=layout.viewport+1,path+' wordmark must fit the viewport');
        // WebKit can report the scaled size of a loaded SVG in whole CSS pixels.
        // Compare both measurements to the actual approved viewBox.
        const ratio=2349.5/140;
        assert.ok(Math.abs(layout.naturalHeight-layout.naturalWidth/ratio)<1,path+' wordmark intrinsic dimensions');
        assert.ok(Math.abs(layout.width/layout.imageHeight-ratio)<.25,path+' wordmark aspect ratio');
        await brand.focus();
        assert.equal(await brand.evaluate(link=>document.activeElement===link),true,path+' footer link is keyboard focusable');
        if(path==='contact.html') {
          assert.equal(await page.locator('#contact-form').count(),0,'Unconfigured contact form must not appear');
          assert.ok(await page.locator('a[href^="mailto:"]').count()>0,'Published email route must remain available');
          assert.ok((await page.locator('main').innerText()).includes('no on-site message submission at present'),'Contact delivery status must be truthful');
        }
      }
      await page.goto(new URL('quiz.html',base).href);
      await page.locator('#start-quiz').click();
      await page.locator('#question-panel').waitFor({state:'visible'});
      assert.equal(await page.locator('#nav-quiz a[href="#question-panel"]').count(),1,'Quiz navigation follows the active question');
      assert.ok((await page.locator('#question-text').innerText()).trim().length>0,'Quiz question missing');
      assert.ok(await page.locator('#answer-options button').count()>0,'Quiz answers missing');

      // A genuine completed zero must not be mistaken for an absent attempt.
      const seen=new Set(), expected=[];
      for(let i=0;i<10;i++) {
        assert.equal(await page.locator('#question-progress').innerText(),`Question ${i+1} of 10`);
        const prompt=(await page.locator('#question-text').innerText()).trim();
        const matches=questions.filter(q=>q.question===prompt);
        assert.equal(matches.length,1,'Rendered question must have unique source data');
        const q=matches[0];
        assert.ok(!seen.has(q.id),'Question repeated within one attempt');
        seen.add(q.id);
        const wrong=(q.correctIndex+1)%q.options.length;
        const buttons=page.locator('#answer-options button');
        assert.equal(await buttons.nth(wrong).innerText(),q.options[wrong]);
        await buttons.nth(wrong).click();
        assert.equal(await page.locator('#current-score').innerText(),'0');
        assert.ok((await page.locator('#feedback').innerText()).includes(q.explanation));
        expected.push({q,wrong});
        await page.locator('#next-question').click();
      }
      await page.locator('#results-panel').waitFor({state:'visible'});
      assert.equal(await page.locator('#nav-quiz a[href="#quiz-review-heading"]').count(),1,'Completed quiz links to answer review');
      assert.equal(await page.locator('#result-score').innerText(),'0/10');
      assert.equal(await page.locator('#best-score-result').innerText(),'Best score this visit: 0/10 (not saved)');
      const recap=page.locator('#quiz-review-list details');
      assert.equal(await recap.count(),10);
      for(let i=0;i<10;i++) {
        const {q,wrong}=expected[i];
        const entry=recap.nth(i);
        await entry.locator('summary').focus();
        await page.keyboard.press('Enter');
        assert.equal(await entry.getAttribute('open'),'');
        const answers=entry.locator('dd');
        assert.equal(await answers.nth(0).innerText(),q.options[wrong]);
        assert.equal(await answers.nth(1).innerText(),q.options[q.correctIndex]);
        assert.ok((await entry.innerText()).includes(q.explanation));
        assert.equal(await entry.locator('.quiz-review-links a').nth(0).getAttribute('href'),q.sourceUrl);
        assert.equal(await entry.locator('.quiz-review-links a').nth(1).getAttribute('href'),learningTarget(q).href);
      }
      assert.ok(await page.locator('#quiz-journey-links a').count()>0,'Suggested journeys must be available');
      assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('kykQuizHighScore'),localStorage.getItem('kykQuizSchema')]),[null,null],'Rejected optional storage must not retain quiz results');
      await page.locator('#try-again').click();
      assert.equal(await page.locator('#question-progress').innerText(),'Question 1 of 10');
      assert.equal(await page.locator('#current-score').innerText(),'0');
      const retryPrompt=(await page.locator('#question-text').innerText()).trim();
      const retryQuestion=questions.find(q=>q.question===retryPrompt);
      assert.ok(retryQuestion,'Retry question must come from the approved bank');
      await page.locator('#answer-options button').nth(retryQuestion.correctIndex).click();
      assert.equal(await page.locator('#current-score').innerText(),'1');
      console.log('PASS '+mode+' '+width+'px complete quiz, ten answer records, zero-score distinction, privacy and retry');

      assert.deepEqual(errors,[]);
      console.log('PASS '+mode+' '+width+'px rendering, navigation, privacy choice and quiz start');

      // A separate page exercises the actual application-started CSS animations.
      // Seek their native animation clocks while still in the running-state
      // observer, not by substituting CSS or modifying the production script.
      // Natural playback above remains untouched (including timing and cleanup).
      const motionPage=await context.newPage();
      try {
        await motionPage.bringToFront();
        await motionPage.addInitScript(() => {
          const observer = new MutationObserver(() => {
            const scene = document.querySelector('.hero-illustration[data-aurora-state="running"]');
            if (!scene) return;
            observer.disconnect();
            try {
              const overlay = scene.querySelector('.hero-aurora-overlay');
              const image = scene.querySelector('img');
              const near = overlay.querySelector('.hero-aurora-near');
              const far = overlay.querySelector('.hero-aurora-far');
              const targets = [[overlay,'kyk-aurora-sky'],[image,'kyk-aurora-landscape'],[near,'kyk-aurora-near'],[far,'kyk-aurora-far']];
              const animations = targets.map(([element,name]) => {
                const animation = element.getAnimations().find(candidate => candidate.animationName === name);
                if (!animation) throw new Error('Missing actual CSS animation '+name);
                return animation;
              });
              const durations = animations.map(animation => animation.effect.getComputedTiming().duration);
              for (const animation of animations) animation.pause();
              // All three times fall within the existing visible night plateau.
              const frames = [600,1100,1700].map(time => {
                for (const animation of animations) animation.currentTime = time;
                return {time,opacity:Number(getComputedStyle(overlay).opacity),
                  filter:getComputedStyle(image).filter,
                  near:getComputedStyle(near).transform,far:getComputedStyle(far).transform};
              });
              window.__kykControlledMotion = {durations,frames};
            } catch (error) {
              window.__kykControlledMotion = {error:String(error)};
            }
          });
          observer.observe(document,{subtree:true,attributes:true,attributeFilter:['data-aurora-state']});
        });
        await motionPage.goto(base);
        await motionPage.waitForFunction(() => !!window.__kykControlledMotion, null, {timeout:10000});
        const motion=await motionPage.evaluate(() => window.__kykControlledMotion);
        assert.equal(motion.error,undefined,'Actual CSS motion sampling must succeed');
        assert.deepEqual(motion.durations,[2500,2500,2500,2500]);
        assert.equal(motion.frames.length,3);
        for(const frame of motion.frames) {
          assert.ok(frame.opacity>.8,'Night must be visible at sampled animation time '+frame.time);
          assert.match(frame.filter,/brightness\(/);
          assert.notEqual(frame.near,'none');
          assert.notEqual(frame.far,'none');
        }
        assert.ok(new Set(motion.frames.map(frame=>frame.near)).size>1,'Aurora ribbons must move across visible frames');
        assert.ok(new Set(motion.frames.map(frame=>frame.far)).size>1,'Far aurora ribbon must also move across visible frames');
        console.log('PASS '+mode+' '+width+'px controlled visible aurora motion '+JSON.stringify(motion.frames));
      } finally {await motionPage.close();}

    } finally {await context.close();}
  }
  for (const options of [{reducedMotion:'reduce'}, {javaScriptEnabled:false}]) {
    const context=await browser.newContext({viewport:{width:390,height:844},...options});
    try {
      const page=await context.newPage();
      const fallback=options.reducedMotion?'reduced motion':'JavaScript disabled';
      console.log('START '+mode+' '+fallback+' fallback navigation');
      await page.goto(base);
      console.log('CHECK '+mode+' '+fallback+' fallback navigation completed');
      if(options.reducedMotion) {
        await page.waitForFunction(()=>document.querySelector('.hero-illustration')?.dataset.auroraState==='skipped');
      } else {
        assert.equal(await page.locator('.hero-illustration').getAttribute('data-aurora-state'),'loading','Site scripts must not start when JavaScript is disabled');
      }
      assert.equal(await page.locator('.hero-aurora-overlay').isVisible(), false);
      assert.equal(await page.locator('.hero-illustration img').isVisible(), true);
      assert.equal(await page.locator('.hero-illustration img').evaluate(img=>getComputedStyle(img).filter), 'none');
      const credit=page.locator('.site-footer .developer-credit');
      const brand=credit.getByRole('link',{name:'Social Fabric Software',exact:true});
      console.log('CHECK '+mode+' '+fallback+' daytime and footer elements');
      await brand.scrollIntoViewIfNeeded();
      console.log('CHECK '+mode+' '+fallback+' footer scrolled into view');
      await verifyLogoDecoded(brand.locator('img'),{javascriptDisabled:options.javaScriptEnabled===false});
      assert.equal(await brand.getAttribute('href'),'https://www.socialfabricsoftware.com/#top');
      assert.equal(await credit.locator('.developer-credit-copyright').innerText(),'Copyright © 2026. All rights reserved');
      console.log('PASS '+mode+' '+(options.reducedMotion?'reduced motion':'JavaScript disabled')+' daytime fallback and footer branding');
    } finally {await context.close();}
  }
  const reading=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  try {
    const page=await reading.newPage();
    await page.goto(new URL('learn.html',base).href);
    assert.equal(await page.locator('.learning-card').count(),13,'All learning entries must be available without scripts');
    await page.locator('#site-menu .nav-dropdown').filter({has:page.locator('#nav-learn')}).locator('summary').click();
    assert.equal(await page.locator('#site-menu a[data-nav="learn"]').isVisible(),true,'Mobile navigation must remain available without scripts');
    assert.equal(await page.locator('#nav-learn a[href="learn.html#place"]').isVisible(),true,'Deep links work without scripts');
    assert.equal(await page.getByText('Loading learning topics…').count(),0);
    for(const path of ['journey-place-and-people.html','journey-language-and-belonging.html','journey-civic-life.html']) {
      await page.goto(new URL(path,base).href);
      assert.equal(await page.locator('.chapter-list > li').count(),3,path+' chapters must be available without scripts');
    }
    console.log('PASS '+mode+' static learning, journey chapters and mobile navigation without JavaScript');
  } finally {await reading.close();}
} finally {await browser.close();}
