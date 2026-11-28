import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const postsUrl = new URL('/posts/', process.env.SKIP_LINK_BASE_URL ?? 'http://127.0.0.1:4321');
const screenshotDir = process.env.SKIP_LINK_SCREENSHOTS;

for (const viewport of [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`keyboard skip link at ${viewport.width}px`, { timeout: 25_000 }, async (t) => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport, colorScheme: 'light', reducedMotion: 'reduce' });
    page.setDefaultTimeout(10_000);
    await page.addInitScript(() =>
      globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
    );
    await page.goto(postsUrl.href);
    await page.evaluate(() => globalThis.document.fonts.ready);

    const skipLink = page.locator('a[href="#main-content"]');
    await page.keyboard.press('Tab');
    await screenshot('tab');
    await t.test('Tab focuses the skip link above the header', async () => {
      const { focused, topmost, hit } = await skipLink.evaluate((link) => {
        const { document } = globalThis;
        const { x, y, width, height } = link.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return {
          focused: document.activeElement === link,
          topmost: link.contains(hit),
          hit: hit?.tagName ?? 'nothing',
        };
      });
      assert.ok(focused, 'The first Tab should focus the skip link');
      assert.ok(topmost, `The skip link center is covered by ${hit}`);
    });

    await page.evaluate(() => globalThis.scrollTo({ top: 640, behavior: 'instant' }));
    assert.ok(
      await page.evaluate(() => globalThis.scrollY > 0),
      'The page must scroll before Enter'
    );
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#main-content');
    await screenshot('enter');
    await t.test('Enter focuses the target below the header', async () => {
      const { focused, targetTop, headerBottom } = await page
        .locator('#main-content')
        .evaluate((target) => ({
          focused: target.ownerDocument.activeElement === target,
          targetTop: target.getBoundingClientRect().top,
          headerBottom: target.ownerDocument.querySelector('body > header').getBoundingClientRect()
            .bottom,
        }));
      assert.ok(focused, 'Activating the skip link should move focus into the content');
      assert.ok(
        targetTop >= headerBottom,
        `The target starts at ${targetTop}px, above the header bottom at ${headerBottom}px`
      );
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
