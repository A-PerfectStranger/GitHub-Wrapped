import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createAppServer, parseArgs, helpText } from '../bin/github-wrapped.mjs';
import { generateSeaBundle } from '../scripts/build-release.mjs';

const execFileAsync = promisify(execFile);
const root = resolve(import.meta.dirname, '..');

test('CLI argument parser handles flags, defaults and invalid ports', () => {
  const defaults = parseArgs([]);
  assert.equal(defaults.open, false);
  assert.equal(defaults.demo, false);

  const parsed = parseArgs(['--port', '4123', '--host=0.0.0.0', '--demo', '--open']);
  assert.deepEqual(parsed, {
    port: 4123,
    host: '0.0.0.0',
    demo: true,
    open: true,
    help: false,
    version: false
  });

  assert.throws(() => parseArgs(['--port', '99999']), /Invalid port/);
  assert.throws(() => parseArgs(['--nope']), /Unknown option/);
  assert.match(helpText(), /github-wrapped \[options\]/);
});

test('CLI prints version and help text cleanly', async () => {
  const { version } = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
  const bin = resolve(root, 'bin/github-wrapped.mjs');

  const vOut = await execFileAsync(process.execPath, [bin, '--version']);
  assert.equal(vOut.stdout.trim(), version);

  const hOut = await execFileAsync(process.execPath, [bin, '--help']);
  assert.match(hOut.stdout, /GitHub Wrapped/);
});

test('CLI server serves public assets, mock API, and blocks non-public files', async () => {
  const server = createAppServer();
  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const home = await fetch(base + '/');
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type'), /text\/html/);
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');

    const api = await fetch(base + '/api/wrapped?user=demo&year=2025&mock=1');
    assert.equal(api.status, 200);
    const payload = await api.json();
    assert.equal(payload.user.login, 'demo');
    assert.equal(payload.year, 2025);

    const blockedPkg = await fetch(base + '/package.json');
    assert.equal(blockedPkg.status, 404);

    const blockedTraversal = await fetch(base + '/..%2Fpackage.json');
    assert.equal(blockedTraversal.status, 404);
  } finally {
    await new Promise(resolveClose => server.close(resolveClose));
  }
});

test('SEA release bundle generates valid CJS entry and embeds every public asset', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'gh-wrapped-sea-'));
  try {
    const { entryPath, configPath } = await generateSeaBundle(dir);
    await execFileAsync(process.execPath, ['--check', entryPath]);
    const config = JSON.parse(await readFile(configPath, 'utf8'));
    assert.equal(config.main, entryPath);
    assert.ok(config.assets['index.html']);
    assert.ok(config.assets['app.js']);
    assert.ok(config.assets['assets/ignicion.mp3']);
    assert.equal(config.assets['api/wrapped.js'], undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
