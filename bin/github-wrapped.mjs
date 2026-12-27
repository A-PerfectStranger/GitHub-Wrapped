#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { files } from '../scripts/files.mjs';
import handler from '../api/wrapped.js';

const root = resolve(import.meta.dirname, '..');
const { version } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

export const MIME_TYPES = {
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

export function parseArgs(argv) {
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
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

export function helpText() {
  return `GitHub Wrapped v${version} — Interactive year-in-review for GitHub profiles & orgs

Usage:
  github-wrapped [options]

Options:
  -p, --port <number>   Port to listen on (default: 3000 or $PORT)
  -H, --host <address>  Host interface to bind (default: 127.0.0.1)
  -d, --demo            Open directly to the offline demo (?mock=1)
  -o, --open            Launch the URL in your default browser
  -v, --version         Print version number
  -h, --help            Show this help message

Examples:
  github-wrapped
  github-wrapped --demo --open
  github-wrapped --port 8080 --host 0.0.0.0
`;
}

function openBrowser(url) {
  const [cmd, args] = process.platform === 'darwin'
    ? ['open', [url]]
    : process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : ['xdg-open', [url]];
  const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {});
  child.unref();
}

async function loadOptionalEnv() {
  const envPath = resolve(process.cwd(), '.env');
  const exists = await access(envPath).then(() => true, () => false);
  if (exists && typeof process.loadEnvFile === 'function') {
    try { process.loadEnvFile(envPath); } catch { /* ignore malformed .env */ }
  }
}

export function createAppServer({ assetReader } = {}) {
  const allowed = new Set(files);
  const readAsset = assetReader || (async (path) => {
    const full = resolve(root, path);
    if (!full.startsWith(root + sep)) throw new Error('Not public');
    return readFile(full);
  });

  return createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    if (url.pathname === '/api/wrapped') return handler(req, res);
    try {
      const path = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
      if (!allowed.has(path)) throw new Error('Not public');
      const data = await readAsset(path);
      res.setHeader('Content-Type', MIME_TYPES[extname(path)] || 'application/octet-stream');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found');
    }
  });
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}\nRun "github-wrapped --help" for usage.`);
    process.exit(1);
  }
  if (opts.help) {
    process.stdout.write(helpText());
    return;
  }
  if (opts.version) {
    console.log(version);
    return;
  }
  await loadOptionalEnv();
  const server = createAppServer();
  server.listen(opts.port, opts.host, () => {
    const { port } = server.address();
    const displayHost = opts.host === '0.0.0.0' ? 'localhost' : opts.host;
    const baseUrl = `http://${displayHost}:${port}`;
    const targetUrl = opts.demo ? `${baseUrl}/?mock=1` : baseUrl;
    console.log(`GitHub Wrapped v${version}`);
    console.log(`  App  -> ${baseUrl}`);
    console.log(`  Demo -> ${baseUrl}/?mock=1`);
    if (opts.open) openBrowser(targetUrl);
  });
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename);
if (isDirectRun) main();
