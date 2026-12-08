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
      await page.goto(base);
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
} finally {await browser.close();}
