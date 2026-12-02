import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.LEAD_SAVE_BASE_URL ?? 'http://127.0.0.1:4321';

test('save and unsave the homepage lead', { timeout: 30_000 }, async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const homeUrl = new URL('/', baseUrl).href;

  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await t.test(`${width}×${height}`, { timeout: 15_000 }, async (t) => {
      const page = await browser.newPage({ viewport: { width, height } });
      t.after(() => page.close());
      await page.addInitScript(() =>
        globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
      );
      assert.equal((await page.goto(homeUrl))?.status(), 200);

      const lead = page.locator('.magazine-card--lead');
      const story = lead.getByRole('heading', { level: 1 }).getByRole('link');
      const title = await story.innerText();
      const href = await story.getAttribute('href');
      const saveOptions = { name: `Simpan ${title} ke Baca nanti`, pressed: false };
      const unsaveOptions = { name: `Hapus ${title} dari Baca nanti`, pressed: true };
      const save = lead.getByRole('button', saveOptions);
      const unsave = lead.getByRole('button', unsaveOptions);
      assert.equal(await save.count(), 1, 'Expected a save button on the lead itself');
      const bounds = await save.boundingBox();
      assert.ok(
        bounds && bounds.y >= 0 && bounds.y + bounds.height <= height,
        'Expected no scrolling'
      );

      const repeat = page.locator('#recent-index article').filter({
        has: page.getByRole('heading', { name: title, exact: true }),
      });
      const hasRepeat = (await repeat.count()) > 0;
      const savedPage = page.getByRole('banner').getByRole('link', { name: /^Baca nanti/ });
      const savedStory = page
        .locator('#saved-list')
        .getByRole('link', { name: title, exact: true });

      await save.click();
      await unsave.waitFor();
      if (hasRepeat) await repeat.getByRole('button', unsaveOptions).waitFor();
      await savedPage.click();
      await page.waitForURL('**/baca-nanti/');
      assert.equal(await savedStory.getAttribute('href'), href);

      await page.goto(homeUrl);
      await unsave.click();
      await save.waitFor();
      if (hasRepeat) await repeat.getByRole('button', saveOptions).waitFor();
      await savedPage.click();
      await page.waitForURL('**/baca-nanti/');
      await page.getByText('Belum ada artikel yang disimpan.', { exact: true }).waitFor();
      assert.equal(await savedStory.count(), 0);
    });
  }
});
