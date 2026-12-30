import { createHash } from 'node:crypto';
import test from'node:test';import assert from'node:assert/strict';import{readFile,readdir,access}from'node:fs/promises';import{resolve,dirname}from'node:path';import{fileURLToPath}from'node:url';const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');const pages=(await readdir(root)).filter(name=>name.endsWith('.html'));
test('required pages exist',()=>{for(const name of['index.html','learn.html','quiz.html','about.html','contact.html','privacy.html','accessibility.html','404.html'])assert.ok(pages.includes(name),name)});
for(const page of pages)test(`${page} has valid local file references`,async()=>{const html=await readFile(resolve(root,page),'utf8');const refs=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match=>match[1]).filter(ref=>!ref.startsWith('http')&&!ref.startsWith('#')&&!ref.startsWith('mailto:'));for(const ref of refs){const clean=ref.split('#')[0].split('?')[0];if(!clean)continue;await assert.doesNotReject(access(resolve(root,clean)),`${page} -> ${ref}`)}});
test('legacy subject text is absent from production pages',async()=>{for(const page of pages){const html=(await readFile(resolve(root,page),'utf8')).toLowerCase();assert.equal(html.includes('lgbt'),false,`${page} contains legacy subject text`)}});

test('homepage uses the responsive Yellowknife city and landscape illustration', async () => {
  const html = await readFile(resolve(root, 'index.html'), 'utf8');
  assert.match(html, /hero-yellowknife-graphic-novel\.webp/);
  assert.match(html, /width="1661" height="947"/);
  assert.match(html, /Graphic novel illustration of Yellowknife's skyline/);

  const image = await readFile(resolve(root, 'assets/images/hero-yellowknife-graphic-novel.webp'));
  assert.equal(image.subarray(0, 4).toString(), 'RIFF');
  assert.equal(image.subarray(8, 12).toString(), 'WEBP');
  assert.ok(image.length > 50_000, 'hero illustration should not be truncated');
});

test('site branding consistently uses KYK instead of YK', async () => {
  for (const page of pages) {
    const html = await readFile(resolve(root, page), 'utf8');
    assert.doesNotMatch(html, />YK</, `${page} contains the former YK brand mark`);
  }

  for (const name of ['index.html', 'learn.html', 'quiz.html', 'about.html', 'contact.html', 'privacy.html', 'accessibility.html']) {
    const html = await readFile(resolve(root, name), 'utf8');
    assert.match(html, /class="brand-mark" aria-hidden="true">KYK</, `${name} needs the KYK brand mark`);
  }
});

test('hidden quiz controls remain hidden despite component display styles', async () => {
  const css = await readFile(resolve(root, 'assets/css/styles.css'), 'utf8');
  assert.match(css, /\[hidden\]\{display:none!important\}/);
});

test('mobile navigation has a visible label and keyboard escape handling', async () => {
  for (const name of ['index.html', 'learn.html', 'quiz.html', 'about.html', 'contact.html', 'privacy.html', 'accessibility.html']) {
    const html = await readFile(resolve(root, name), 'utf8');
    assert.match(html, /class="nav-toggle-label">Menu</, `${name} needs a visible menu label`);
    assert.match(html, /assets\/js\/main\.js\?v=[\w-]+/, `${name} needs the versioned shared navigation module`);
    assert.match(html, /aria-controls="site-menu" hidden/, `${name} must not expose an inoperative menu button without JavaScript`);
  }
  const script = await readFile(resolve(root, 'assets/js/main.js'), 'utf8');
  assert.match(script, /event\.key === 'Escape'/);
  assert.match(script, /toggle\.focus\(\)/);
  assert.match(script, /translation\.js\?v=[\w-]+/);
});

test('homepage offers three useful task destinations without sequence numbers', async () => {
  const html = await readFile(resolve(root, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /class="card-number"/);
  const starts=html.match(/<nav class="start-links"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(starts, 'homepage needs a starting-point navigation');
  for(const [href,label] of [['explore.html','Explore the city'],['learn.html','Understand Yellowknife'],['participate.html','Get involved']]) {
    assert.ok(starts.includes(`href="${href}"`) && starts.includes(label), label);
  }
});

test('quiz introduction has no decorative number badge', async () => {
  const html = await readFile(resolve(root, 'quiz.html'), 'utf8');
  assert.doesNotMatch(html, /class="quiz-icon"/);
});

test('accessibility safeguards cover zoom, touch targets and user preferences', async () => {
  const css = await readFile(resolve(root, 'assets/css/styles.css'), 'utf8');
  assert.match(css, /text-size-adjust:100%/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /prefers-contrast:more/);
  assert.match(css, /forced-colors:active/);
});

test('responsive layout preserves gutters and compact component actions', async () => {
  const css = await readFile(resolve(root, 'assets/css/styles.css'), 'utf8');
  assert.match(css, /--gutter:clamp\(1rem,4vw,2rem\)/);
  assert.match(css, /\.container\{width:min\(calc\(100% - \(var\(--gutter\) \* 2\)\),var\(--max\)\)\}/);
  assert.match(css, /\.callout\{width:min\(calc\(100% - \(var\(--gutter\) \* 2\)\),var\(--max\)\);margin-block:2\.75rem;padding:1\.6rem/);
  assert.match(css, /\.callout h2\{font-size:clamp\(1\.8rem,7\.5vw,2\.1rem\);max-width:100%\}/);
  assert.match(css, /\.callout \.button\{width:auto;align-self:flex-start/);
  assert.match(css, /#question-text\{font-size:clamp\(1\.65rem,7vw,1\.9rem\)/);
});

test('about page uses the same accessible portfolio wordmark as the footer', async () => {
  const html = await readFile(resolve(root, 'about.html'), 'utf8');
  assert.match(html, /id="sam-tim-solutions">Social Fabric Software</);
  assert.match(html, /provides services in a private capacity in response to bespoke briefs/);
  assert.match(html, /educate and empower individuals, families and communities/);
  const article = html.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1];
  const footer = html.slice(html.indexOf('<footer'));
  const wordmark = footer.match(/<a class="developer-credit-logo[^>]*>.*?<\/a>/)[0];
  assert.ok(article.includes(wordmark));
  assert.doesNotMatch(article, /profile-links|LinkedIn|GitHub/);
});

test('every standard site footer uses the exact approved wordmark and copyright', async () => {
  const logo = await readFile(resolve(root, 'assets/images/social-fabric-wordmark-dark.svg'));
  const hash = createHash('sha1').update('blob ' + logo.length + '\0').update(logo).digest('hex');
  // The approved portfolio wordmark (979684021c8da5eaa22710c0f242c701fbdd38f6) with only its SVG title shortened.
  assert.equal(hash, '12a648befda1f26eeb502e6ca5ef8f0bcf3bc722', 'The footer logo must match the approved artwork and its accessible title');
  assert.equal(pages.length, 20, "Every generated public page must retain the approved footer");
  for (const name of pages) {
    const html = await readFile(resolve(root, name), 'utf8');
    const footer = html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer, name + ' needs a site footer');
    assert.equal(footer.split('class="developer-credit-logo notranslate"').length - 1, 1, name);
    assert.ok(footer.includes('href="https://www.socialfabricsoftware.com/#top"'), name + ' needs the exact portfolio link');
    assert.match(footer, /<img src="assets\/images\/social-fabric-wordmark-dark\.svg" width="2350" height="140" alt="Social Fabric Software"/);
    assert.ok(footer.includes('<span class="developer-credit-copyright">Copyright © 2026. All rights reserved</span>'), name + ' needs the requested notice');
    assert.doesNotMatch(footer, /Designed and developed by|href="about\.html#sam-tim-solutions"/);
  }
});

test('public pages omit the retired captions and em dashes', async () => {
  for (const name of [...pages, 'assets/data/content.js', 'assets/data/questions.js', 'assets/images/social-fabric-wordmark-dark.svg']) {
    const source = await readFile(resolve(root, name), 'utf8');
    assert.doesNotMatch(source, /\u2014|&mdash;|&#8212;|&#x2014;/i, name);
    assert.doesNotMatch(source, /An illustrated view of Yellowknife, between lake and city\.|Independent and source-led\./i, name);
  }
});

test('the homepage links to a standalone chart with 33 distinct flags and matching credits', async () => {
  const home = await readFile(resolve(root, 'index.html'), 'utf8');
  const chart = await readFile(resolve(root, 'assets/images/nwt-community-flags.svg'), 'utf8');
  const credits = await readFile(resolve(root, 'credits.html'), 'utf8');
  assert.match(home, /<a class="flag-chart" href="assets\/images\/nwt-community-flags.svg#full-size">\s*<img src="assets\/images\/nwt-community-flags.svg"/);
  assert.match(home, /href="credits.html#community-flags"/);
  assert.match(chart, /<svg id="full-size"/);
  assert.match(credits, /id="community-flags"/);
  const flags = [...chart.matchAll(/<image [^>]+href="data:image\/gif;base64,([^"]+)"\/>\s*<text y="120">([^<]+)<\/text>/g)];
  assert.equal(flags.length, 33);
  assert.equal(new Set(flags.map(([, data]) => data)).size, 33);
  const names = new Set(flags.map(([, , label]) => label));
  assert.equal(names.size, 33);
  for (const label of ['Dettah / Ndilǫ', 'Kátł’odeeche', 'Yellowknife']) assert.ok(names.has(label), label);
  for (const [, data, name] of flags) {
    const bytes = Buffer.from(data, 'base64');
    assert.match(bytes.subarray(0, 6).toString(), /^GIF8[79]a$/, name);
    assert.ok(credits.includes('translate="no">' + name + '</a>'), name + ' needs a source');
  }
});
