import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
const html=await readFile('index.html','utf8');
const css=await readFile('assets/css/hero-aurora.css','utf8');
const img=(await readFile('assets/images/hero-yellowknife-graphic-novel.webp')).toString('base64');
const figure=html.match(/<figure class="hero-illustration"[\s\S]*?<\/figure>/)[0].replace('assets/images/hero-yellowknife-graphic-novel.webp','data:image/webp;base64,'+img);
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:960,height:548},deviceScaleFactor:1});
  await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0}.hero-illustration{margin:0;overflow:hidden}.hero-illustration img{width:100%;height:auto;display:block}'+css+'</style>'+figure);
  await page.locator('img').evaluate(img=>img.decode());
  await page.evaluate(()=>{
    const scene=document.querySelector('.hero-illustration');
    const overlay=scene.querySelector('.hero-aurora-overlay');
    overlay.removeAttribute('hidden');
    overlay.getBoundingClientRect();
    scene.classList.add('aurora-running');
    scene.getBoundingClientRect();
    window.previewAnimations=scene.getAnimations({subtree:true});
    for(const animation of window.previewAnimations){animation.pause();animation.currentTime=0;}
  });
  const count=await page.evaluate(()=>window.previewAnimations.length);
  if(count!==4)throw Error('Expected all four CSS animations, found '+count);
  await mkdir('/tmp/aurora-frames',{recursive:true});
  // 0.5s lead-in, 1.5s actual animation, 1s restored daytime hold.
  for(let i=0;i<72;i++){
    const ms=Math.min(1500,Math.max(0,(i-12)*1000/24));
    await page.evaluate(ms=>{for(const a of window.previewAnimations)a.currentTime=ms;},ms);
    await page.screenshot({path:'/tmp/aurora-frames/'+String(i).padStart(3,'0')+'.png'});
  }
  console.log('Rendered 72 frames from the original artwork and actual CSS.');
} finally {await browser.close();}
