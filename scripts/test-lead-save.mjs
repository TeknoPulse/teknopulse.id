import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.LEAD_SAVE_BASE_URL ?? 'http://127.0.0.1:4321';

test('save the homepage lead and find it in Baca nanti', { timeout: 15_000 }, async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() =>
    globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
  );
  assert.equal((await page.goto(new URL('/', baseUrl).href))?.status(), 200);

  const lead = page.locator('.magazine-card--lead');
  const story = lead.getByRole('heading', { level: 1 }).getByRole('link');
  const title = await story.innerText();
  const href = await story.getAttribute('href');
  const save = lead.getByRole('button', { name: `Simpan ${title} ke Baca nanti`, pressed: false });
  assert.equal(await save.count(), 1, 'Expected a save button on the lead itself');
  const bounds = await save.boundingBox();
  assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 844, 'Expected no scrolling');

  await save.click();
  const savedName = `Hapus ${title} dari Baca nanti`;
  await lead.getByRole('button', { name: savedName, pressed: true }).waitFor();
  await page
    .locator('#recent-index')
    .getByRole('button', { name: savedName, pressed: true })
    .waitFor();

  await page.getByRole('banner').getByRole('link', { name: 'Baca nanti', exact: true }).click();
  await page.waitForURL('**/baca-nanti/');
  const savedStory = page.locator('#saved-list').getByRole('link', { name: title, exact: true });
  assert.equal(await savedStory.getAttribute('href'), href);
});
