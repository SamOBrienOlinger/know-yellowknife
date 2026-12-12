import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
const mode=process.argv[2];
const base=process.env.TEST_BASE_URL || 'http://127.0.0.1:4173/';
const browser=await ({chromium,firefox,webkit})[mode].launch();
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
      for(const path of ['index.html','learn.html','quiz.html','about.html','contact.html','privacy.html','accessibility.html']){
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
        await logo.evaluate(img=>img.decode());
        const layout=await brand.evaluate(link=>{
          const img=link.querySelector('img');
          const a=link.getBoundingClientRect(),b=img.getBoundingClientRect();
          return {height:a.height,width:b.width,imageHeight:b.height,left:b.left,right:b.right,viewport:document.documentElement.clientWidth,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight};
        });
        assert.ok(layout.height>=44,path+' footer link must have a 44px touch target');
        assert.ok(layout.width>0&&layout.imageHeight>0&&layout.left>=-1&&layout.right<=layout.viewport+1,path+' wordmark must fit the viewport');
        assert.ok(Math.abs(layout.width/layout.imageHeight-layout.naturalWidth/layout.naturalHeight)<.25,path+' wordmark aspect ratio');
        await brand.focus();
        assert.equal(await brand.evaluate(link=>document.activeElement===link),true,path+' footer link is keyboard focusable');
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
      const credit=page.locator('.site-footer .developer-credit');
      const brand=credit.getByRole('link',{name:'Social Fabric Software',exact:true});
      await brand.scrollIntoViewIfNeeded();
      await brand.locator('img').evaluate(img=>img.decode());
      assert.equal(await brand.getAttribute('href'),'https://www.socialfabricsoftware.com/#top');
      assert.equal(await credit.locator('.developer-credit-copyright').innerText(),'Copyright © 2026. All rights reserved');
      console.log('PASS '+mode+' '+(options.reducedMotion?'reduced motion':'JavaScript disabled')+' daytime fallback and footer branding');
    } finally {await context.close();}
  }
} finally {await browser.close();}
