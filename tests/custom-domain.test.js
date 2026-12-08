import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('custom-domain file and homepage canonical metadata agree', async () => {
  const domain = (await readFile(new URL('../CNAME', import.meta.url), 'utf8')).trim();
  assert.equal(domain, 'know-yellowknife.socialfabricsoftware.com');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="canonical" href="https://' + domain + '/"'));
});
