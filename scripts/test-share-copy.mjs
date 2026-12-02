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
      viewport: { width: 390, height: 844 },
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
    const manualCopy = page.getByLabel('Tautan artikel · salin manual');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    assert.ok(canonical);
    assert.equal(await status.textContent(), 'Salin tautan');
    assert.equal(await manualCopy.isVisible(), false);
    const pageError = page.waitForEvent('pageerror');
    await button.click();
    await Promise.race([button.getByText(message, { exact: true }).waitFor(), pageError]);
    assert.deepEqual(
      { status: await status.textContent(), errors },
      { status: message, errors: [] }
    );

    if (scenario === 'granted') {
      assert.equal(await page.evaluate(() => globalThis.navigator.clipboard.readText()), canonical);
      assert.equal(await manualCopy.isVisible(), false);
      await button.getByText('Salin tautan', { exact: true }).waitFor();
    } else {
      assert.ok(await manualCopy.isVisible(), 'Expected a visible manual-copy field');
      assert.equal(await manualCopy.inputValue(), canonical);
      assert.deepEqual(
        await manualCopy.evaluate((input) => ({
          focused: input === input.ownerDocument.activeElement,
          readOnly: input.readOnly,
          start: input.selectionStart,
          end: input.selectionEnd,
        })),
        { focused: true, readOnly: true, start: 0, end: canonical.length }
      );
      const { scrollWidth, clientWidth } = await page.locator('html').evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }));
      assert.equal(scrollWidth, clientWidth, 'The fallback must not overflow at 390px');
      assert.deepEqual(errors, []);
    }
  });
}
