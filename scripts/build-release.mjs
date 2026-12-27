// Builds a self-contained Node.js Single Executable Application (SEA) bundle
// with zero build-time npm dependencies. Pass --bundle-only to emit dist/ files
// without invoking postject, or pass --out <path> to produce a standalone binary.
import { mkdir, readFile, writeFile, copyFile, chmod } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { files } from './files.mjs';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const { version } = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));

function stripEsm(source) {
  return source
    .replace(/^\s*import\s+[^;]+;\s*$/gm, '')
    .replace(/^\s*export\s+\{[^}]+\}\s+from\s+['"][^'"]+['"];\s*$/gm, '')
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(?:async\s+)?function|const|let|var|class)/gm, '');
}

export async function generateSeaBundle(outDir = dist) {
  await mkdir(outDir, { recursive: true });
  const wordcloud = stripEsm(await readFile(resolve(root, 'viz/wordcloud.js'), 'utf8'));
  const stats = stripEsm(await readFile(resolve(root, 'viz/stats.js'), 'utf8'));
  const wrapped = stripEsm(await readFile(resolve(root, 'api/wrapped.js'), 'utf8'));

  const entrySource = `'use strict';
const { createSign } = require('node:crypto');
const { createServer } = require('node:http');
const { extname, resolve } = require('node:path');
const { accessSync } = require('node:fs');
const { spawn } = require('node:child_process');
const sea = require('node:sea');

const VERSION = ${JSON.stringify(version)};
const ALLOWED = new Set(${JSON.stringify(files)});
const MIME = {
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

// --- viz/wordcloud.js ---
${wordcloud}

// --- viz/stats.js ---
${stats}

// --- api/wrapped.js ---
${wrapped}

function parseArgs(argv) {
  const opts = {
    port: Number(process.env.PORT || 3000),
    host: process.env.HOST || '127.0.0.1',
    open: false,
    demo: false,
    help: false,
    version: false
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg === '-v' || arg === '--version') opts.version = true;
    else if (arg === '-o' || arg === '--open') opts.open = true;
    else if (arg === '-d' || arg === '--demo') opts.demo = true;
    else if (arg === '-p' || arg === '--port') {
      const next = Number(argv[++i]);
      if (!Number.isInteger(next) || next < 0 || next > 65535) throw new Error('Invalid port number.');
      opts.port = next;
    } else if (arg.startsWith('--port=')) {
      const next = Number(arg.slice(7));
      if (!Number.isInteger(next) || next < 0 || next > 65535) throw new Error('Invalid port number.');
      opts.port = next;
    } else if (arg === '-H' || arg === '--host') {
      opts.host = argv[++i] || opts.host;
    } else if (arg.startsWith('--host=')) {
      opts.host = arg.slice(7) || opts.host;
    } else {
      throw new Error('Unknown option: ' + arg);
    }
  }
  return opts;
}

function openBrowser(url) {
  const pair = process.platform === 'darwin'
    ? ['open', [url]]
    : process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : ['xdg-open', [url]];
  const child = spawn(pair[0], pair[1], { stdio: 'ignore', detached: true });
  child.on('error', () => {});
  child.unref();
}

function loadOptionalEnv() {
  const envPath = resolve(process.cwd(), '.env');
  try {
    accessSync(envPath);
    if (typeof process.loadEnvFile === 'function') process.loadEnvFile(envPath);
  } catch {}
}

let opts;
try {
  opts = parseArgs(process.argv.slice(2));
} catch (error) {
  console.error('Error: ' + error.message + '\\nRun "github-wrapped --help" for usage.');
  process.exit(1);
}

if (opts.help) {
  process.stdout.write(
    'GitHub Wrapped v' + VERSION + ' — Interactive year-in-review for GitHub profiles & orgs\\n\\n' +
    'Usage:\\n  github-wrapped [options]\\n\\n' +
    'Options:\\n' +
    '  -p, --port <number>   Port to listen on (default: 3000 or $PORT)\\n' +
    '  -H, --host <address>  Host interface to bind (default: 127.0.0.1)\\n' +
    '  -d, --demo            Open directly to the offline demo (?mock=1)\\n' +
    '  -o, --open            Launch the URL in your default browser\\n' +
    '  -v, --version         Print version number\\n' +
    '  -h, --help            Show this help message\\n'
  );
  process.exit(0);
}

if (opts.version) {
  console.log(VERSION);
  process.exit(0);
}

loadOptionalEnv();

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname === '/api/wrapped') return handler(req, res);
  try {
    const path = decodeURIComponent(url.pathname).replace(/^\\/+/, '') || 'index.html';
    if (!ALLOWED.has(path)) throw new Error('Not public');
    const raw = sea.getRawAsset(path);
    res.setHeader('Content-Type', MIME[extname(path)] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(Buffer.from(raw));
  } catch {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
  }
});

server.listen(opts.port, opts.host, () => {
  const { port } = server.address();
  const displayHost = opts.host === '0.0.0.0' ? 'localhost' : opts.host;
  const baseUrl = 'http://' + displayHost + ':' + port;
  const targetUrl = opts.demo ? baseUrl + '/?mock=1' : baseUrl;
  console.log('GitHub Wrapped v' + VERSION + ' (standalone)');
  console.log('  App  -> ' + baseUrl);
  console.log('  Demo -> ' + baseUrl + '/?mock=1');
  if (opts.open) openBrowser(targetUrl);
});
`;

  const entryPath = resolve(outDir, 'sea-entry.cjs');
  const blobPath = resolve(outDir, 'sea-prep.blob');
  const configPath = resolve(outDir, 'sea-config.json');

  const assets = Object.fromEntries(files.map(file => [file, resolve(root, file)]));
  const seaConfig = {
    main: entryPath,
    output: blobPath,
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: false,
    assets
  };

  await writeFile(entryPath, entrySource);
  await writeFile(configPath, JSON.stringify(seaConfig, null, 2) + '\n');
  return { entryPath, blobPath, configPath };
}

async function buildBinary(targetPath) {
  const { blobPath, configPath } = await generateSeaBundle(dist);
  execFileSync(process.execPath, ['--experimental-sea-config', configPath], { stdio: 'inherit' });

  const ext = process.platform === 'win32' ? '.exe' : '';
  const defaultName = `github-wrapped-${process.platform === 'darwin' ? 'macos' : process.platform === 'win32' ? 'win' : 'linux'}-${process.arch}${ext}`;
  const outBin = resolve(dist, targetPath || defaultName);
  await mkdir(dirname(outBin), { recursive: true });
  await copyFile(process.execPath, outBin);

  if (process.platform === 'darwin') {
    execFileSync('codesign', ['--remove-signature', outBin], { stdio: 'inherit' });
  }

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const postjectArgs = [
    '--yes', 'postject', outBin, 'NODE_SEA_BLOB', blobPath,
    '--sentinel-fuse', 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2'
  ];
  if (process.platform === 'darwin') postjectArgs.push('--macho-segment-name', 'NODE_SEA');
  execFileSync(npxCmd, postjectArgs, { stdio: 'inherit' });

  if (process.platform === 'darwin') {
    execFileSync('codesign', ['--sign', '-', outBin], { stdio: 'inherit' });
  } else if (process.platform !== 'win32') {
    await chmod(outBin, 0o755);
  }
  console.log(`Built standalone executable: ${outBin}`);
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename);
if (isDirectRun) {
  const args = process.argv.slice(2);
  if (args.includes('--bundle-only')) {
    const out = await generateSeaBundle(dist);
    console.log(`Generated SEA bundle at ${out.entryPath}`);
  } else {
    const outIdx = args.indexOf('--out');
    const target = outIdx >= 0 ? args[outIdx + 1] : undefined;
    await buildBinary(target);
  }
}
