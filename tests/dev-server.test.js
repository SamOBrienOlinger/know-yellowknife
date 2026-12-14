import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

test('local preview serves the approved footer SVG with its image media type and original bytes', {timeout: 15000}, async t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const child = spawn(process.execPath, ['scripts/dev-server.js', '--host', '127.0.0.1', '--port', '0'], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(child, 'exit');
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exited;
  });
  child.stderr.resume();
  const lines = createInterface({input: child.stdout});
  t.after(() => lines.close());
  const [line] = await once(lines, 'line', {signal: AbortSignal.timeout(5000)});
  const port = /^Know Yellowknife preview available on 127\.0\.0\.1:(\d+)$/.exec(line)?.[1];
  assert.ok(port && Number(port) > 0, 'preview must listen on its assigned ephemeral port');
  const path = 'assets/images/social-fabric-wordmark-dark.svg';
  const response = await fetch('http://127.0.0.1:' + port + '/' + path, {signal: AbortSignal.timeout(5000)});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/svg+xml');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL('../' + path, import.meta.url)));
});
