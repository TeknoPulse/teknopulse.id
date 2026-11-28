import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const searchUrl = new URL('/search/', process.env.SEARCH_BASE_URL ?? 'http://127.0.0.1:4321');
const fragment = '**/pagefind/fragment/*.pf_fragment';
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

test('typing a query displays Pagefind results', { timeout: 25_000 }, async (t) => {
  const page = await openSearch(t);
  await page.locator('#search-input').fill(oldQuery);
  await page.evaluate(() => globalThis.searchComplete);

  const { status, results } = await searchState(page);
  assert.ok(status.endsWith(`hasil untuk “${oldQuery}”.`), status);
  assert.ok(results.length > 0, 'The query should return real results');
});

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
