import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const searchUrl = new URL('/search/', process.env.SEARCH_BASE_URL ?? 'http://127.0.0.1:4321');
const bundlePath = '/pagefind-v1';
const fragment = `**${bundlePath}/fragment/*.pf_fragment`;
const oldQuery = 'xuanjie';
const latestQuery = 'XPeng';
const emptyStatus = 'Ketik minimal dua huruf untuk mulai mencari.';
const articleTitle = 'NVIDIA Pamer Arsitektur AI Baru, Model Claude Melesat dari 30% ke 100%';

async function openSearch(t) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: 'light',
  });
  page.setDefaultTimeout(10_000);
  await page.addInitScript(() => {
    globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied');
    // Track completion of the real input handler without a timing-based assertion.
    const { addEventListener } = globalThis.HTMLInputElement.prototype;
    globalThis.HTMLInputElement.prototype.addEventListener = function (type, listener, options) {
      if (this.id === 'search-input' && type === 'input' && typeof listener === 'function') {
        return addEventListener.call(
          this,
          type,
          function (event) {
            globalThis.searchComplete = listener.call(this, event);
          },
          options
        );
      }
      return addEventListener.call(this, type, listener, options);
    };
  });
  await page.goto(searchUrl.href);
  return page;
}

async function delayFirstFragment(page) {
  let release;
  const paused = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(
    fragment,
    async (route) => {
      await paused;
      await route.continue();
    },
    { times: 1 }
  );

  const request = page.waitForRequest(fragment);
  await page.locator('#search-input').fill(oldQuery);
  await request;
  // Capture the old handler's promise before a second input replaces it.
  const completion = await page.evaluateHandle(() => ({ done: globalThis.searchComplete }));
  return async () => {
    release();
    await completion.evaluate(({ done }) => done);
    await completion.dispose();
  };
}

async function searchState(page) {
  return {
    status: await page.locator('#search-status').textContent(),
    results: await page.locator('#search-results a').allTextContents(),
  };
}

test('Pagefind revalidates stable URLs and caches only hashed files immutably', async () => {
  const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  const rules = headers
    .replace(/^#.*\n/gm, '')
    .trim()
    .split(/\n\s*\n/);
  const cacheControl = (path) => {
    let values = [];
    for (const rule of rules) {
      const [pattern, ...directives] = rule.split('\n');
      const regex = pattern
        .split('*')
        .map((part) => part.replace(/[^a-z0-9/_-]/gi, '\\$&'))
        .join('.*');
      if (!new RegExp(`^${regex}$`).test(`${bundlePath}/${path}`)) continue;
      for (const directive of directives.map((line) => line.trim())) {
        if (directive === '! Cache-Control') values = [];
        if (directive.startsWith('Cache-Control: ')) {
          values.push(directive.slice('Cache-Control: '.length));
        }
      }
    }
    return values;
  };

  for (const path of [
    'pagefind.js',
    'pagefind-worker.js',
    'pagefind-component-ui.css',
    'pagefind-entry.json',
    'wasm.id.pagefind',
    'wasm.unknown.pagefind',
  ]) {
    assert.deepEqual(cacheControl(path), ['public, max-age=0, must-revalidate'], path);
  }
  for (const path of [
    'pagefind.id_f8fdbfa1a8.pf_meta',
    'index/id_c317e19.pf_index',
    'fragment/id_432d2d3.pf_fragment',
    'filter/id_432d2d3.pf_filter',
  ]) {
    assert.deepEqual(cacheControl(path), ['public, max-age=31536000, immutable'], path);
  }
});

test('the legacy Pagefind bundle URLs are no longer served', async (t) => {
  const page = await openSearch(t);
  for (const path of ['/pagefind/pagefind.js', '/pagefind/pagefind-entry.json']) {
    const response = await page.request.get(new URL(path, searchUrl).href);
    assert.equal(response.status(), 404, path);
  }
});

test('typing a query displays Pagefind results', { timeout: 25_000 }, async (t) => {
  const page = await openSearch(t);
  await page.locator('#search-input').fill(oldQuery);
  await page.evaluate(() => globalThis.searchComplete);

  const { status, results } = await searchState(page);
  assert.ok(status.endsWith(`hasil untuk “${oldQuery}”.`), status);
  assert.ok(results.length > 0, 'The query should return real results');
});

for (const query of ['melesat', 'berharga', 'menembus']) {
  test(`a first search for “${query}” finds Indonesian results`, async (t) => {
    const page = await openSearch(t);
    await page.locator('#search-input').fill(query);
    await page.evaluate(() => globalThis.searchComplete);

    const { status, results } = await searchState(page);
    assert.ok(results.length > 0, status);
    if (query === 'melesat') {
      assert.ok(results.some((result) => result.includes(articleTitle)));
    }
  });
}

for (const [part, query] of [
  ['headline', 'Pamer'],
  ['description', 'kekang'],
  ['body', 'FlashAttention'],
]) {
  test(`a word only in an article's ${part} finds that article`, async (t) => {
    const page = await openSearch(t);
    await page.locator('#search-input').fill(query);
    await page.evaluate(() => globalThis.searchComplete);
    const { results } = await searchState(page);
    assert.ok(
      results.some((result) => result.includes(articleTitle)),
      `“${query}” should find “${articleTitle}”; got ${JSON.stringify(results)}`
    );
  });
}

test(
  'broad queries fetch one parallel batch at a time in Pagefind order',
  { timeout: 25_000 },
  async (t) => {
    const page = await openSearch(t);
    const pageSize = 10;
    const links = page.locator('#search-results a');
    const more = page.getByRole('button', { name: 'Muat hasil lainnya' });
    let fragments = 0;
    let release;
    let releaseLast;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    const last = new Promise((resolve) => {
      releaseLast = resolve;
    });

    await page.route(fragment, async (route) => {
      const position = ++fragments;
      await gate;
      if (position === pageSize) await last;
      await route.continue();
    });
    let requested = 0;
    const firstBatch = page.waitForRequest(
      (request) => request.url().endsWith('.pf_fragment') && ++requested === pageSize
    );
    try {
      await Promise.all([page.locator('#search-input').fill('AI'), firstBatch]);
      assert.equal(await links.count(), 0, 'All ten requests start before any response');
      release();
      await links.first().waitFor();
      assert.equal(await links.count(), 1, 'The top result renders before the last fragment');
    } finally {
      release();
      releaseLast();
    }
    await page.evaluate(() => globalThis.searchComplete);

    const status = page.locator('#search-status');
    const match = (await status.textContent()).match(/^10 dari (\d+) hasil untuk “AI”\.$/);
    assert.ok(match && Number(match[1]) > pageSize, 'The first page announces the total hit count');
    const total = Number(match[1]);
    assert.equal(fragments, pageSize, 'Later fragments are not prefetched');
    assert.equal(await links.count(), pageSize);

    for (let shown = pageSize; shown < total; shown += pageSize) {
      await more.press('Enter');
      const nextCount = Math.min(shown + pageSize, total);
      await links.nth(nextCount - 1).waitFor();
      assert.equal(fragments, nextCount);
      assert.equal(await links.count(), nextCount);
      assert.equal(
        await links.nth(shown).evaluate((link) => link === globalThis.document.activeElement),
        true
      );
    }

    assert.equal(await status.textContent(), `${total} hasil untuk “AI”.`);
    assert.equal(await more.isVisible(), false);
    const rankedUrls = await page.evaluate(async (url) => {
      const pagefind = await import(url);
      const { results } = await pagefind.search('AI');
      const data = await Promise.all(results.map((result) => result.data()));
      return data.map(({ url }) => url);
    }, `${bundlePath}/pagefind.js`);
    assert.deepEqual(
      await links.evaluateAll((rows) => rows.map((row) => row.getAttribute('href'))),
      rankedUrls
    );
  }
);

test(
  'clearing while a Pagefind fragment is pending keeps the clear state',
  { timeout: 25_000 },
  async (t) => {
    const page = await openSearch(t);
    const finishOldSearch = await delayFirstFragment(page);

    const input = page.locator('#search-input');
    await input.clear();
    assert.deepEqual(await searchState(page), { status: emptyStatus, results: [] });
    await finishOldSearch();

    if (process.env.SEARCH_SCREENSHOT) {
      await page.screenshot({ path: process.env.SEARCH_SCREENSHOT, animations: 'disabled' });
    }
    assert.equal(await input.inputValue(), '');
    const state = await searchState(page);
    assert.equal(state.status, emptyStatus);
    assert.deepEqual(state.results, []);
  }
);

test(
  'retyping while a Pagefind fragment is pending keeps only the latest results',
  { timeout: 25_000 },
  async (t) => {
    const page = await openSearch(t);
    const finishOldSearch = await delayFirstFragment(page);

    await page.locator('#search-input').fill(latestQuery);
    await page.evaluate(() => globalThis.searchComplete);
    const latest = await searchState(page);
    assert.ok(latest.status.endsWith(`hasil untuk “${latestQuery}”.`), latest.status);
    assert.ok(latest.results.length > 0, 'The latest query should return real results');

    await finishOldSearch();
    assert.deepEqual(await searchState(page), latest);
  }
);

test('a superseded load-more batch cannot append results', { timeout: 25_000 }, async (t) => {
  const page = await openSearch(t);
  const input = page.locator('#search-input');
  await input.fill('AI');
  await page.evaluate(() => globalThis.searchComplete);

  const more = page.locator('#search-load-more');
  await more.evaluate((button) => {
    const loadNext = button.onclick;
    button.onclick = (event) => {
      globalThis.moreComplete = loadNext.call(button, event);
    };
  });
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(fragment, async (route) => {
    await gate;
    await route.continue();
  });

  const started = page.waitForRequest(fragment);
  try {
    await Promise.all([more.click(), started]);
    await input.clear();
    await page.evaluate(() => globalThis.searchComplete);
  } finally {
    release();
  }
  await page.evaluate(() => globalThis.moreComplete);
  assert.deepEqual(await searchState(page), { status: emptyStatus, results: [] });
  assert.equal(await more.isVisible(), false);
});
