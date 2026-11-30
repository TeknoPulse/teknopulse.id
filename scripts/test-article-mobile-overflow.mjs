/**
 * Automated regression check: article pages must not overflow horizontally at 390px.
 *
 * Requires Node.js 22+ for the built-in WebSocket client, a prior `pnpm build`
 * (reads `dist/`), and a local Chrome/Chromium binary (override via CHROME_PATH).
 * Zero external npm dependencies — drives Chromium via CDP.
 *
 * Usage:
 *   node scripts/test-article-mobile-overflow.mjs         # key articles (lead, table, long URL/token)
 *   node scripts/test-article-mobile-overflow.mjs --all   # all built articles in dist/posts/
 */

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const VIEWPORT_WIDTH = 390;
const VIEWPORT_HEIGHT = 844;
const CDP_TIMEOUT_MS = 15_000;

const DEFAULT_SLUGS = [
  'keamanan-perangkat-lunak-ai-cve-panduan',
  'claude-sonnet-55-rilis-lebih-cepat',
  '2026-08-20-unitree-melantai-bursa-saham-melonjak',
  'decision-models-ai-agent-panduan',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  for (const bin of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      const resolved = execFileSync('which', [bin], { encoding: 'utf-8' }).trim();
      if (resolved) return resolved;
    } catch {
      // continue
    }
  }

  const pwCache = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(pwCache)) {
    const dirs = fs
      .readdirSync(pwCache)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const dir of dirs) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const candidate = path.join(pwCache, dir, sub);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  throw new Error('No Chrome/Chromium binary found. Set CHROME_PATH to run this check.');
}

function startStaticServer(rootDir) {
  const resolvedRoot = path.resolve(rootDir);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath;
      try {
        urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      } catch {
        res.writeHead(400);
        res.end('Bad request');
        return;
      }
      const relativePath = urlPath.replace(/^\/+/, '');
      let filePath = path.resolve(resolvedRoot, relativePath);
      if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function launchChrome(chromePath) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      chromePath,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--remote-debugging-port=0',
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );
    let stderr = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timed out waiting for Chrome DevTools:\n${stderr}`));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        const port = Number(new URL(match[1]).port);
        resolve({ proc, port });
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited prematurely (${code}):\n${stderr}`));
    });
  });
}

async function createCdpClient(port) {
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`, {
    signal: AbortSignal.timeout(CDP_TIMEOUT_MS),
  }).then((r) => r.json());
  const pageTarget = targets.find((t) => t.type === 'page');
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'No page target found in Chrome DevTools');

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let nextId = 1;
  let transportError;
  const pending = new Map();

  function fail(error) {
    transportError ??= error;
    for (const { reject } of pending.values()) reject(transportError);
  }

  function waitFor(key, label) {
    if (transportError) return Promise.reject(transportError);
    return new Promise((resolve, reject) => {
      function settle(callback, value) {
        clearTimeout(timer);
        pending.delete(key);
        callback(value);
      }

      const timer = setTimeout(() => {
        settle(reject, new Error(`Timed out waiting for Chrome DevTools: ${label}`));
      }, CDP_TIMEOUT_MS);

      pending.set(key, {
        resolve: (value) => settle(resolve, value),
        reject: (error) => settle(reject, error),
      });
    });
  }

  ws.addEventListener('open', () => pending.get('open')?.resolve(), { once: true });
  ws.addEventListener('close', (event) => {
    fail(new Error(`Chrome DevTools WebSocket closed (code ${event.code})`));
  });
  ws.addEventListener('error', (event) => {
    fail(new Error('Chrome DevTools WebSocket error', { cause: event.error }));
  });
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(String(event.data));
    const waiter = pending.get(msg.id ?? msg.method);
    if (!waiter) return;
    if (msg.error) waiter.reject(new Error(msg.error.message));
    else waiter.resolve(msg.result ?? msg.params);
  });

  function send(method, params = {}) {
    if (transportError) return Promise.reject(transportError);
    const id = nextId++;
    const result = waitFor(id, method);
    try {
      ws.send(JSON.stringify({ id, method, params }));
    } catch (error) {
      fail(error);
    }
    return result;
  }

  async function navigate(url) {
    const loaded = waitFor('Page.loadEventFired', `Page.loadEventFired for ${url}`);
    const requested = send('Page.navigate', { url }).then(({ errorText }) => {
      if (errorText) throw new Error(`Chrome DevTools could not navigate to ${url}: ${errorText}`);
    });
    await Promise.all([loaded, requested]);
  }

  function close() {
    fail(new Error('Chrome DevTools WebSocket closed'));
    ws.close();
  }

  try {
    await waitFor('open', 'WebSocket connection');
  } catch (error) {
    close();
    throw error;
  }
  return { send, navigate, close };
}

async function main() {
  if (Number(process.versions.node.split('.')[0]) < 22 || typeof WebSocket !== 'function') {
    throw new Error(
      'The mobile overflow test requires Node.js 22+ with the built-in WebSocket enabled.'
    );
  }

  assert.ok(fs.existsSync(path.join(DIST, 'posts')), 'dist/posts missing — run `pnpm build` first');

  const checkAll = process.argv.includes('--all');
  const slugs = checkAll
    ? fs
        .readdirSync(path.join(DIST, 'posts'))
        .filter((name) => fs.existsSync(path.join(DIST, 'posts', name, 'index.html')))
        .sort()
    : DEFAULT_SLUGS;

  const chromePath = findChrome();
  const { server, baseUrl } = await startStaticServer(DIST);
  const { proc, port } = await launchChrome(chromePath);

  let cdp;
  try {
    cdp = await createCdpClient(port);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
      deviceScaleFactor: 1,
      mobile: true,
    });

    const failures = [];
    for (const slug of slugs) {
      await cdp.navigate(`${baseUrl}/posts/${slug}/`);

      const { result } = await cdp.send('Runtime.evaluate', {
        expression: `(() => ({
          docWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
        }))()`,
        returnByValue: true,
      });

      const { docWidth, viewportWidth } = result.value;
      if (docWidth !== viewportWidth) {
        failures.push({ slug, docWidth, viewportWidth });
        console.log(
          `  FAIL  /posts/${slug}/ — docWidth=${docWidth}px (expected ${viewportWidth}px)`
        );
      } else if (!checkAll) {
        console.log(
          `  PASS  /posts/${slug}/ — docWidth=${docWidth}px === viewport=${viewportWidth}px`
        );
      }
    }

    if (failures.length > 0) {
      console.error(
        `\n${failures.length}/${slugs.length} article(s) overflowed at ${VIEWPORT_WIDTH}px.`
      );
      process.exitCode = 1;
    } else {
      console.log(
        `\nPASS: ${slugs.length}/${slugs.length} article(s) have document.documentElement.scrollWidth === ${VIEWPORT_WIDTH}px.`
      );
    }
  } finally {
    cdp?.close();
    proc.kill('SIGTERM');
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
