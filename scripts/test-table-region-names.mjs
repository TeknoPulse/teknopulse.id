import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const baseUrl = process.env.TABLE_REGION_BASE_URL ?? 'http://127.0.0.1:4321';
const postsDir = new URL(process.env.TABLE_REGION_POSTS_DIR ?? '../dist/posts/', import.meta.url);
const viewportSizes = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];
const tableSelector = '.prose-table-wrap';
const comparisonPath = '/posts/chatgpt-vs-gemini-vs-claude-2026/';

test('published articles have uniquely named table regions', async (t) => {
  const paths = readdirSync(postsDir, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && existsSync(new URL(`${entry.name}/index.html`, postsDir))
    )
    .filter((entry) =>
      readFileSync(new URL(`${entry.name}/index.html`, postsDir), 'utf8').includes(
        'data-pagefind-body'
      )
    )
    .map((entry) => `/posts/${entry.name}/`)
    .sort();
  assert.ok(paths.length > 0, `Expected published articles in ${fileURLToPath(postsDir)}`);

  const browser = await chromium.launch();
  t.after(() => browser.close());

  for (const viewport of viewportSizes) {
    await t.test(`${viewport.width}px`, async (t) => {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      t.after(() => page.close());
      await page.addInitScript(() =>
        globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
      );

      const failures = [];
      let tableArticles = 0;
      for (const path of paths) {
        const response = await page.goto(new URL(path, baseUrl).href, {
          waitUntil: 'domcontentloaded',
        });
        assert.equal(response?.status(), 200, path);
        await page.addScriptTag({ content: axe.source });
        const results = await page.evaluate(async (selector) => {
          const { violations } = await globalThis.axe.run({ runOnly: ['landmark-unique'] });
          const labels = Array.from(globalThis.document.querySelectorAll(selector), (region) =>
            region.getAttribute('aria-label')?.trim()
          );
          return { violations: violations.length, labels };
        }, tableSelector);
        const { violations, labels } = results;
        if (labels.length) {
          tableArticles++;
          t.diagnostic(
            `${path} ${labels.length} regions; ${violations} landmark-unique violations`
          );
          if (labels.some((label) => !label) || new Set(labels).size !== labels.length) {
            failures.push(`${path} missing or duplicate table names: ${labels.join(', ')}`);
          }
        }
        if (violations) failures.push(`${path} ${violations} landmark-unique violations`);
      }
      t.diagnostic(`scanned ${paths.length} articles (${tableArticles} with Markdown tables)`);
      assert.ok(tableArticles > 0, 'Expected a preview with Markdown table regions');
      assert.deepEqual(failures, []);
    });
  }
});

test('Tab and ArrowRight still work on an overflowing article table', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: viewportSizes[0], reducedMotion: 'reduce' });
  await page.addInitScript(() =>
    globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
  );
  const response = await page.goto(new URL(comparisonPath, baseUrl).href);
  assert.equal(response?.status(), 200);
  await page.evaluate(() => globalThis.document.fonts.ready);

  const wrapper = page.locator(tableSelector).nth(1);
  const overflow = await wrapper.evaluate((region) => region.scrollWidth - region.clientWidth);
  assert.ok(overflow > 0, 'Expected the comparison table to overflow at 390px');
  const isFocused = () =>
    wrapper.evaluate((region) => region === globalThis.document.activeElement);
  for (let i = 0; i < 100 && !(await isFocused()); i++) {
    await page.keyboard.press('Tab');
  }
  assert.ok(await isFocused(), 'Tab must reach the overflowing table');

  const initialScroll = await wrapper.evaluate((region) => region.scrollLeft);
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(
    ({ selector, initialScroll }) =>
      globalThis.document.querySelectorAll(selector)[1].scrollLeft > initialScroll,
    { selector: tableSelector, initialScroll },
    { timeout: 3_000 }
  );
  assert.ok(await isFocused(), 'ArrowRight must preserve focus on the table');
  t.diagnostic(`Tab focused the table; ArrowRight scrolled it (overflow: ${overflow}px)`);
});
