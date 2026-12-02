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

async function openSearch(t, url = searchUrl) {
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
  await page.goto(url.href);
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
    status: (await page.locator('#search-status').textContent())?.trim(),
    results: await page.locator('#search-results a').allTextContents(),
  };
}

function parseHeaderRules(headers) {
  const rules = [];
  for (const line of headers.split(/\r?\n/)) {
    const value = line.trim();
    if (!value || value.startsWith('#')) continue;
    if (/^\S/.test(line)) rules.push({ pattern: value, directives: [] });
    else rules.at(-1)?.directives.push(value);
  }
  return rules;
}

test('header rules do not require blank lines between URL patterns', () => {
  const headers = [
    '/pagefind-v1/*',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '/pagefind-v1/*.pf_meta',
    '  ! Cache-Control',
    '  Cache-Control: public, max-age=31536000, immutable',
  ].join('\n');
  assert.deepEqual(parseHeaderRules(headers), [
    {
      pattern: '/pagefind-v1/*',
      directives: ['Cache-Control: public, max-age=0, must-revalidate'],
    },
    {
      pattern: '/pagefind-v1/*.pf_meta',
      directives: ['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable'],
    },
  ]);
});

test('Pagefind revalidates stable URLs and caches only hashed files immutably', async () => {
  const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  const rules = parseHeaderRules(headers);
  const cacheControl = (path) => {
    let values = [];
    for (const { pattern, directives } of rules) {
      const regex = pattern
        .split('*')
        .map((part) => part.replace(/[^a-z0-9/_-]/gi, '\\$&'))
        .join('.*');
      if (!new RegExp(`^${regex}$`).test(`${bundlePath}/${path}`)) continue;
      for (const directive of directives) {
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

async function waitForSearch(page, query) {
  await page.waitForFunction((query) => {
    const status = globalThis.document.querySelector('#search-status')?.textContent;
    return status?.endsWith(`hasil untuk “${query}”.`);
  }, query);
}

test('prefilled search results render as padded block links with dividers', async (t) => {
  const query = 'Claude';
  const page = await openSearch(t, new URL(`?q=${query}`, searchUrl));
  await waitForSearch(page, query);

  const rows = page.locator('#search-results > a');
  const { display, paddingTop, paddingBottom } = await rows.first().evaluate((row) => {
    const style = globalThis.getComputedStyle(row);
    return {
      display: style.display,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
    };
  });
  assert.equal(display, 'block');
  assert.ok(Number.parseFloat(paddingTop) > 0);
  assert.ok(Number.parseFloat(paddingBottom) > 0);
  assert.equal(
    await rows.nth(1).evaluate((row) => globalThis.getComputedStyle(row).borderTopWidth),
    '1px'
  );
});

test('matched words use white text on a cobalt highlight', async (t) => {
  const query = 'Claude';
  const page = await openSearch(t, new URL(`?q=${query}`, searchUrl));
  await waitForSearch(page, query);

  const colors = await page
    .locator('#search-results mark')
    .first()
    .evaluate((mark) => {
      const { color, backgroundColor } = globalThis.getComputedStyle(mark);
      return { color, backgroundColor };
    });
  assert.deepEqual(colors, {
    color: 'rgb(255, 255, 255)',
    backgroundColor: 'rgb(0, 111, 166)',
  });
});

test('editing a prefilled search preserves the query and results on reload', async (t) => {
  const url = new URL('?q=Pamer&utm_source=test#search', searchUrl);
  const query = 'Claude';
  const page = await openSearch(t, url);
  const input = page.locator('#search-input');
  await waitForSearch(page, 'Pamer');
  assert.equal(await input.inputValue(), 'Pamer');
  const historyLength = await page.evaluate(() => globalThis.history.length);

  await input.fill(`  ${query}  `);
  await waitForSearch(page, query);
  const edited = await searchState(page);
  assert.ok(edited.results.length > 0, 'The edited query should return real results');

  await page.reload();
  assert.equal(await input.inputValue(), query, 'Reload should restore the edited search');
  await waitForSearch(page, query);
  assert.deepEqual(await searchState(page), edited);
  url.searchParams.set('q', query);
  assert.equal(page.url(), url.href, 'The URL should preserve other parameters and the hash');

  await page.getByRole('button', { name: 'Muat hasil lainnya' }).click();
  await page.locator('#search-results a').nth(edited.results.length).waitFor();
  assert.equal(page.url(), url.href, 'Loading another batch should keep the search URL');
  assert.equal(await page.evaluate(() => globalThis.history.length), historyLength);
});

test('clearing the search removes only its query parameter', async (t) => {
  const url = new URL('?q=Pamer&utm_source=test#search', searchUrl);
  const page = await openSearch(t, url);
  await waitForSearch(page, 'Pamer');
  const input = page.locator('#search-input');

  await input.clear();
  url.searchParams.delete('q');
  assert.equal(page.url(), url.href);
  await page.reload();
  assert.equal(await input.inputValue(), '');
  assert.deepEqual(await searchState(page), { status: emptyStatus, results: [] });
});

test('prefill searches the value the search field actually displays', async (t) => {
  const page = await openSearch(t, new URL('?q=Cla%0Aude', searchUrl));
  assert.equal(await page.locator('#search-input').inputValue(), 'Claude');
  await page.waitForFunction(() =>
    globalThis.document.querySelector('#search-status')?.textContent?.includes('“')
  );
  const { status, results } = await searchState(page);
  assert.ok(status.endsWith('hasil untuk “Claude”.'), status);
  assert.ok(results.length > 0, 'The displayed query should return real results');
});

test('immediate reload after several quick edits keeps the latest query', async (t) => {
  const page = await openSearch(t, new URL('?q=Pamer', searchUrl));
  await page.evaluate(() => {
    const input = globalThis.document.querySelector('#search-input');
    for (const query of ['C', 'Cla', 'Claude']) {
      input.value = query;
      input.dispatchEvent(new globalThis.Event('input'));
    }
  });

  await page.reload();
  assert.equal(await page.locator('#search-input').inputValue(), 'Claude');
  await waitForSearch(page, 'Claude');
});

test('rapid edits keep the latest query within the browser history write quota', async (t) => {
  const page = await openSearch(t, new URL('?q=Pamer', searchUrl));
  await waitForSearch(page, 'Pamer');
  await page.evaluate(() => {
    const history = globalThis.history;
    const { replaceState } = history;
    let writes = 0;
    history.replaceState = function (...args) {
      if (++writes > 100) {
        throw new globalThis.DOMException('History write quota exceeded', 'SecurityError');
      }
      return replaceState.apply(this, args);
    };

    const input = globalThis.document.querySelector('#search-input');
    for (let i = 0; i <= 105; i++) {
      input.value = `Claude ${i}`;
      input.dispatchEvent(new globalThis.Event('input'));
    }
    input.value = 'Claude';
    input.dispatchEvent(new globalThis.Event('input'));
  });

  await waitForSearch(page, 'Claude');
  assert.equal(page.url(), new URL('?q=Claude', searchUrl).href);
  assert.ok((await searchState(page)).results.length > 0, 'The latest query should find results');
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
