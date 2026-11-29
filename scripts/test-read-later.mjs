import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.READ_LATER_BASE_URL ?? 'http://127.0.0.1:4321';
const screenshotDir = process.env.READ_LATER_SCREENSHOTS;

test('Baca nanti buttons expose their saved state in the accessibility tree', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const paths = [
    ['home', '/'],
    ['posts', '/posts/'],
    ['category', '/category/ai/'],
    ['tag', '/tags/openai/'],
    ['author', '/authors/redaksi-teknopulse/'],
    ['article', null],
  ];
  let articlePath;

  for (const [template, path] of paths) {
    await t.test(template, { timeout: 15_000 }, async () => {
      const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' });
      try {
        await page.addInitScript(() =>
          globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
        );
        const response = await page.goto(new URL(path ?? articlePath, baseUrl).href);
        assert.equal(response?.status(), 200);
        const button = page.locator('button[data-readlater-bound="true"]').first();
        const title = await button.getAttribute('data-title');
        if (template === 'posts') {
          articlePath = `/posts/${await button.getAttribute('data-readlater-toggle')}/`;
        }
        const unsavedName = `Simpan ${title} ke Baca nanti`;
        const savedName = `Tersimpan. Hapus ${title} dari Baca nanti`;
        const matches = (name, pressed) =>
          button.and(page.getByRole('button', { name, exact: true, pressed })).count();

        t.diagnostic(`${template} unsaved: ${await button.ariaSnapshot()}`);
        assert.equal(await matches(unsavedName, false), 1);
        await screenshot(button, 'unsaved');

        await button.press('Space');
        const savedSnapshot = await button.ariaSnapshot();
        t.diagnostic(`${template} saved: ${savedSnapshot}`);
        await screenshot(button, 'saved');
        assert.equal(await matches(savedName, true), 1, 'Expected Tersimpan in the saved name');

        await button.press('Space');
        assert.equal(await matches(unsavedName, false), 1);
      } finally {
        await page.close();
      }

      async function screenshot(button, state) {
        if (!screenshotDir) return;
        await page.evaluate(() => globalThis.document.fonts.ready);
        await button.blur();
        await button.screenshot({
          path: join(screenshotDir, `${template}-${state}.png`),
          animations: 'disabled',
        });
      }
    });
  }
});
