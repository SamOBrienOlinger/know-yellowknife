import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
const mode=process.argv[2];
const base=process.env.TEST_BASE_URL || 'http://127.0.0.1:4173/';
const browser=await ({chromium,firefox,webkit})[mode].launch();
const pagePaths=(await readdir(new URL('../',import.meta.url))).filter(name=>name.endsWith('.html'));
try {
  for (const width of [1440,390]) {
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
            trace.duration = getComputedStyle(overlay).animationDuration;
            trace.aligned = Math.abs(overlay.getBoundingClientRect().width - image.getBoundingClientRect().width) < 1 &&
              Math.abs(overlay.getBoundingClientRect().height - image.getBoundingClientRect().height) < 1;
            // Sample rendered frames rather than a single wall-clock timeout.
            // Slow CI browsers may deliver timers after the animation has progressed.
            trace.samples = 0;
            trace.peak = 0;
            trace.motion = [];
            const sample = () => {
              if (scene.dataset.auroraState !== 'running') return;
              const opacity = Number(getComputedStyle(overlay).opacity);
              const filter = getComputedStyle(image).filter;
              const transform = getComputedStyle(overlay.querySelector('.hero-aurora-near')).transform;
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
      console.log('Aurora frame diagnostics '+mode+' '+width+'px '+JSON.stringify({samples:trace.samples,peak:trace.peak,mid:trace.mid,motionFrames:trace.motion?.length,elapsed:trace.ended-trace.started}));
      assert.ok(trace.peak > .8, 'Night sky must be visible in rendered frames');
      assert.match(trace.mid.filter, /brightness\(/);
      assert.notEqual(trace.mid.motion, 'none');
      assert.ok(trace.motion.length > 1, 'Aurora ribbons must move across visible frames');
      assert.ok(trace.ended - trace.started  >= 2300 && trace.ended - trace.started < 4000, 'One-shot sequence should settle after 2.5 seconds');
      assert.equal(await page.locator('.hero-aurora-overlay').getAttribute('hidden'), '');
      assert.equal(await page.locator('.hero-illustration img').evaluate(img=>getComputedStyle(img).filter), 'none');
      assert.equal(await page.locator('.hero-illustration').getAttribute('data-aurora-state'), 'complete');
      console.log('PASS '+mode+' '+width+'px aurora timing, alignment and daytime restoration');
      await page.locator('#site-privacy-banner [data-reject]').click();
      if(width===390) {
        const toggle=page.locator('.nav-toggle');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-expanded'),'true');
        await page.keyboard.press('Escape');
        assert.equal(await toggle.getAttribute('aria-expanded'),'false');
        await toggle.click();
      }
      await page.locator('#site-menu a[data-nav="learn"]').click();
      assert.ok(page.url().endsWith('/learn.html'));
      for(const path of pagePaths){
        const response=await page.goto(base+path);
        assert.equal(response.status(),200,path);
        assert.match(await page.title(),/Know Yellowknife/i);
        const metrics=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.scrollingElement.scrollWidth,broken:[...document.images].filter(img=>img.complete&&!img.naturalWidth&&img.getBoundingClientRect().width>0).map(img=>img.src)}));
        assert.ok(metrics.scroll<=metrics.width+2,path+' horizontal overflow');
        assert.deepEqual(metrics.broken,[],path+' broken images');
      }
      await page.goto(new URL('quiz.html',base).href);
      await page.locator('#start-quiz').click();
      await page.locator('#question-panel').waitFor({state:'visible'});
      assert.ok((await page.locator('#question-text').innerText()).trim().length>0,'Quiz question missing');
      assert.ok(await page.locator('#answer-options button').count()>0,'Quiz answers missing');
      assert.deepEqual(errors,[]);
      console.log('PASS '+mode+' '+width+'px rendering, navigation, privacy choice and quiz start');
    } finally {await context.close();}
  }
  for (const options of [{reducedMotion:'reduce'}, {javaScriptEnabled:false}]) {
    const context=await browser.newContext({viewport:{width:390,height:844},...options});
    try {
      const page=await context.newPage();
      await page.goto(base);
      if(options.reducedMotion) {
        await page.waitForFunction(()=>document.querySelector('.hero-illustration')?.dataset.auroraState==='skipped');
      }
      assert.equal(await page.locator('.hero-aurora-overlay').isVisible(), false);
      assert.equal(await page.locator('.hero-illustration img').isVisible(), true);
      assert.equal(await page.locator('.hero-illustration img').evaluate(img=>getComputedStyle(img).filter), 'none');
      console.log('PASS '+mode+' '+(options.reducedMotion?'reduced motion':'JavaScript disabled')+' daytime fallback');
    } finally {await context.close();}
  }
  const reading=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  try {
    const page=await reading.newPage();
    await page.goto(new URL('learn.html',base).href);
    assert.equal(await page.locator('.learning-card').count(),13,'All learning entries must be available without scripts');
    assert.equal(await page.locator('#site-menu a[data-nav="learn"]').isVisible(),true,'Mobile navigation must remain available without scripts');
    assert.equal(await page.getByText('Loading learning topics…').count(),0);
    await page.goto(new URL('journey-place-and-people.html',base).href);
    assert.equal(await page.locator('.chapter-list > li').count(),3,'Journey chapters must be available without scripts');
    console.log('PASS '+mode+' static learning, journey chapters and mobile navigation without JavaScript');
  } finally {await reading.close();}
} finally {await browser.close();}
