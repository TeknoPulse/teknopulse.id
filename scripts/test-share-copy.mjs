import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.SHARE_COPY_BASE_URL ?? 'http://127.0.0.1:4321';
const articleUrl = new URL('/posts/chatgpt-vs-gemini-vs-claude-2026/', baseUrl).href;

for (const [scenario, message] of [
  ['granted', 'Tersalin!'],
  ['denied by Permissions-Policy', 'Gagal menyalin'],
  ['clipboard API unavailable', 'Gagal menyalin'],
]) {
  test(`Salin tautan: ${scenario}`, { timeout: 20_000 }, async (t) => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({
      permissions: ['clipboard-read', 'clipboard-write'],
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(5_000);
    await page.addInitScript((missingClipboard) => {
      globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied');
      if (missingClipboard) {
        Object.defineProperty(globalThis.navigator, 'clipboard', { value: undefined });
      }
    }, scenario === 'clipboard API unavailable');
    if (scenario === 'denied by Permissions-Policy') {
      await page.route(articleUrl, async (route) => {
        const response = await route.fetch();
        await route.fulfill({
          response,
          headers: { ...response.headers(), 'permissions-policy': 'clipboard-write=()' },
        });
      });
    }

    const errors = [];
    page.on('pageerror', (error) => errors.push(`${error.name}: ${error.message}`));
    assert.equal((await page.goto(articleUrl))?.status(), 200);
    const button = page.getByRole('button', { name: 'Salin tautan artikel', exact: true });
    const status = button.locator('[aria-live="polite"]');
    assert.equal(await status.textContent(), 'Salin tautan');
    const pageError = page.waitForEvent('pageerror');
    await button.click();
    await Promise.race([button.getByText(message, { exact: true }).waitFor(), pageError]);
    assert.deepEqual(
      { status: await status.textContent(), errors },
      { status: message, errors: [] }
    );

    if (scenario === 'granted') {
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      assert.ok(canonical);
      assert.equal(await page.evaluate(() => globalThis.navigator.clipboard.readText()), canonical);
      await button.getByText('Salin tautan', { exact: true }).waitFor();
    }
  });
}
