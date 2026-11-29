import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.CONSENT_FOOTER_BASE_URL ?? 'http://127.0.0.1:4321';
const screenshotDir = process.env.CONSENT_FOOTER_SCREENSHOTS;
const analyticsHosts =
  /\.(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com|cloudflareinsights\.com)$/;

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 900 },
]) {
  test(`open consent banner leaves footer links reachable at ${viewport.width}px`, async (t) => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport, colorScheme: 'light', reducedMotion: 'reduce' });
    page.setDefaultTimeout(10_000);
    await page.route(
      (url) => analyticsHosts.test(`.${url.hostname}`),
      (route) => route.abort()
    );
    await page.goto(new URL('/', baseUrl).href);
    await page.evaluate(() => globalThis.document.fonts.ready);

    const banner = page.locator('#cookie-consent');
    assert.ok(await banner.isVisible(), 'The banner should open on a first visit');
    await screenshot('top');
    await t.test('the banner stays pinned to the bottom of the first screen', async () => {
      const { bottom, innerHeight } = await banner.evaluate((el) => ({
        bottom: el.getBoundingClientRect().bottom,
        innerHeight: globalThis.innerHeight,
      }));
      assert.equal(Math.round(bottom), innerHeight);
    });

    await page.evaluate(() =>
      globalThis.scrollTo({
        top: globalThis.document.documentElement.scrollHeight,
        behavior: 'instant',
      })
    );
    await screenshot('bottom');

    for (const name of ['Privasi', 'Ketentuan']) {
      await t.test(`${name} is visible and hittable when focused`, async () => {
        const link = page.locator('footer').getByRole('link', { name, exact: true });
        await link.focus();
        const result = await link.evaluate((el) => {
          const { document, innerHeight } = globalThis;
          const rect = el.getBoundingClientRect();
          const box = document.getElementById('cookie-consent').firstElementChild;
          const bannerRect = box.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
          return {
            focused: document.activeElement === el,
            inViewport: rect.top >= 0 && rect.bottom <= innerHeight,
            overlaps:
              rect.bottom > bannerRect.top &&
              rect.top < bannerRect.bottom &&
              rect.right > bannerRect.left &&
              rect.left < bannerRect.right,
            hit: el.contains(hit) ? 'link' : `${hit?.tagName}#${hit?.id}`,
          };
        });
        assert.ok(result.focused, `${name} should take focus`);
        assert.ok(result.inViewport, `${name} should be inside the viewport`);
        assert.equal(result.overlaps, false, `${name} sits under the open banner`);
        assert.equal(result.hit, 'link', `${name}'s center is covered by ${result.hit}`);
      });
    }
    await screenshot('focused');

    await t.test('Setuju still hides the banner and stores consent', async () => {
      await page.getByRole('button', { name: 'Setuju' }).click();
      assert.equal(await banner.isVisible(), false);
      const stored = await page.evaluate(() =>
        JSON.parse(globalThis.localStorage.getItem('teknopulse-consent-ga4'))
      );
      assert.equal(stored.decision, 'granted');
      await page.waitForFunction(
        () =>
          globalThis.getComputedStyle(globalThis.document.querySelector('footer')).paddingBottom ===
          '0px'
      );
      await page.reload();
      assert.equal(await banner.isVisible(), false);
    });

    async function screenshot(key) {
      if (screenshotDir) {
        await page.screenshot({
          path: join(screenshotDir, `${viewport.width}-${key}.png`),
          animations: 'disabled',
        });
      }
    }
  });
}
