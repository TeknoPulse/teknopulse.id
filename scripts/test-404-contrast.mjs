import assert from 'node:assert/strict';
import { test } from 'node:test';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const baseUrl = process.env.NOT_FOUND_BASE_URL ?? 'http://127.0.0.1:4321';

test('404 numeral contrast on a missing URL', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await t.test(`${width}px`, async (t) => {
      const page = await browser.newPage({ viewport: { width, height } });
      t.after(() => page.close());
      await page.addInitScript(() =>
        globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
      );
      const response = await page.goto(new URL('/halaman-tidak-ada/', baseUrl).href);
      assert.equal(response?.status(), 404);
      const numeral = page.getByText('404', { exact: true });
      await numeral.waitFor({ state: 'visible' });
      await page.evaluate(() => globalThis.document.fonts.ready);
      await page.addScriptTag({ content: axe.source });
      const { passed, failures, violations } = await numeral.evaluate(async (element) => {
        const { passes, violations } = await globalThis.axe.run();
        return {
          passed: passes
            .find(({ id }) => id === 'color-contrast')
            ?.nodes.some(({ target }) => globalThis.document.querySelector(target[0]) === element),
          failures: violations
            .find(({ id }) => id === 'color-contrast')
            ?.nodes.map(({ failureSummary }) => failureSummary),
          violations: violations.map(({ id }) => id),
        };
      });
      t.diagnostic(`HTTP ${response.status()}; axe violations: ${violations.join(', ') || 'none'}`);
      assert.deepEqual(failures ?? [], [], 'Expected no color-contrast violations on the 404 page');
      assert.ok(passed, 'Expected axe to pass color-contrast on the visible 404 numeral');
    });
  }
});
