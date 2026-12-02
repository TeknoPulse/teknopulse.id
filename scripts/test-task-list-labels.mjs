import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const baseUrl = process.env.TASK_LIST_BASE_URL ?? 'http://127.0.0.1:4321';
const postsDir =
  process.env.TASK_LIST_POSTS_DIR ?? fileURLToPath(new URL('../dist/posts/', import.meta.url));
const checkboxSelector = '.task-list-item input[type="checkbox"][disabled]';

test('published article task-list checkbox labels', async (t) => {
  const slugs = readdirSync(postsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) =>
      readFileSync(join(postsDir, slug, 'index.html'), 'utf8').includes('class="task-list-item"')
    )
    .sort();
  assert.ok(slugs.length > 0, 'Expected at least one built article with a Markdown task list');

  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.addInitScript(() =>
    globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
  );

  for (const slug of slugs) {
    await t.test(`/posts/${slug}/`, { timeout: 15_000 }, async (t) => {
      const response = await page.goto(new URL(`/posts/${slug}/`, baseUrl).href);
      assert.equal(response?.status(), 200);
      await page.addScriptTag({ content: axe.source });
      const results = await page.evaluate(async (selector) => {
        const { violations, passes } = await globalThis.axe.run({ runOnly: ['label'] });
        const checkboxes = Array.from(globalThis.document.querySelectorAll(selector));
        const labeled = passes
          .flatMap((rule) => rule.nodes)
          .filter(({ target }) =>
            checkboxes.includes(globalThis.document.querySelector(target[0]))
          );
        return {
          checkboxes: checkboxes.length,
          labeled: labeled.length,
          violations: violations.flatMap((rule) => rule.nodes).length,
        };
      }, checkboxSelector);
      t.diagnostic(
        `${results.labeled}/${results.checkboxes} task checkboxes passed; ${results.violations} label violations`
      );
      assert.ok(results.checkboxes > 0, 'Expected task list checkboxes in this preview');
      assert.equal(results.violations, 0, 'Expected no axe label violations on the article');
      assert.equal(results.labeled, results.checkboxes, 'axe must pass every task checkbox');
    });
  }
});
