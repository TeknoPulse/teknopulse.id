import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.BACA_NANTI_BASE_URL ?? 'http://127.0.0.1:4321';

for (const { label, count, removeIndex, targetIndex } of [
  { label: 'middle item moves focus to the next item', count: 3, removeIndex: 1, targetIndex: 2 },
  { label: 'last item moves focus to the previous item', count: 3, removeIndex: 2, targetIndex: 1 },
  { label: 'only item moves focus to the archive action', count: 1, removeIndex: 0 },
]) {
  test(`removing the ${label}`, { timeout: 25_000 }, async (t) => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(5_000);
    await page.addInitScript(() =>
      globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied')
    );
    await page.goto(new URL('/posts/', baseUrl).href);

    const saveButtons = page.locator('main [data-readlater-toggle]');
    for (let i = 0; i < count; i++) {
      const save = saveButtons.nth(i);
      await save.click();
      assert.equal(await save.getAttribute('aria-pressed'), 'true');
    }

    await page.goto(new URL('/baca-nanti/', baseUrl).href);
    const removers = page.locator('#saved-list [data-remove-saved]');
    await removers.nth(count - 1).waitFor();
    assert.equal(await removers.count(), count);
    const remove = removers.nth(removeIndex);
    const removedId = await remove.getAttribute('data-remove-saved');
    const targetId =
      targetIndex === undefined
        ? undefined
        : await removers.nth(targetIndex).getAttribute('data-remove-saved');
    const target = targetId
      ? page.locator(`#saved-list [data-remove-saved="${targetId}"]`)
      : page.getByRole('link', { name: 'Jelajahi arsip' });
    const isFocused = (locator) =>
      locator.evaluate((element) => element.ownerDocument.activeElement === element);

    for (let i = 0; i < 40 && !(await isFocused(remove)); i++) {
      await page.keyboard.press('Tab');
    }
    assert.ok(await isFocused(remove), 'Tab should reach the Hapus button');
    await page.keyboard.press('Enter');
    await page
      .locator(`#saved-list [data-remove-saved="${removedId}"]`)
      .waitFor({ state: 'detached' });

    assert.equal(await removers.count(), count - 1);
    assert.ok(await target.isVisible(), 'The intended focus target should be visible');
    const activeTag = await page.evaluate(() => globalThis.document.activeElement?.tagName);
    assert.ok(
      await isFocused(target),
      `Expected focus on ${targetId ?? 'Jelajahi arsip'}; active element is ${activeTag}`
    );
  });
}

const storageKey = 'teknopulse:read-later:v2';
const indexUrl = new URL('/baca-nanti/index.json', baseUrl).href;

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  for (const { label, accept, indexFails } of [
    { label: 'confirming moves focus to the archive action', accept: true },
    { label: 'cancelling keeps focus on Hapus semua', accept: false },
    {
      label: 'confirming during an index failure moves focus to the archive action',
      accept: true,
      indexFails: true,
    },
  ]) {
    test(`Hapus semua at ${viewport.width}px: ${label}`, { timeout: 25_000 }, async (t) => {
      const browser = await chromium.launch();
      t.after(() => browser.close());
      const page = await browser.newPage({ viewport });
      page.setDefaultTimeout(5_000);

      let ids = ['saved-post'];
      if (!indexFails) {
        const response = await page.request.get(indexUrl);
        assert.ok(response.ok());
        ids = (await response.json()).slice(0, 2).map((item) => item.id);
      }
      await page.addInitScript(
        ({ key, ids }) => {
          globalThis.localStorage.setItem('teknopulse-consent-ga4', 'denied');
          globalThis.localStorage.setItem(key, JSON.stringify(ids));
        },
        { key: storageKey, ids }
      );
      if (indexFails) await page.route(indexUrl, (route) => route.fulfill({ status: 503 }));

      await page.goto(new URL('/baca-nanti/', baseUrl).href);
      await page
        .getByText(
          indexFails ? 'Gagal memuat artikel tersimpan. Muat ulang halaman.' : '2 artikel tersimpan'
        )
        .waitFor();

      const clear = page.getByRole('button', { name: 'Hapus semua' });
      const archive = page.getByRole('link', { name: 'Jelajahi arsip' });
      const isFocused = (locator) =>
        locator.evaluate((element) => element.ownerDocument.activeElement === element);

      for (let i = 0; i < 40 && !(await isFocused(clear)); i++) {
        await page.keyboard.press('Tab');
      }
      assert.ok(await isFocused(clear), 'Tab should reach Hapus semua');

      page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
      await page.keyboard.press('Enter');

      const activeTag = () => page.evaluate(() => globalThis.document.activeElement?.tagName);
      if (accept) {
        await page.getByText('Belum ada artikel yang disimpan.').waitFor();
        assert.equal(await clear.isVisible(), false);
        assert.ok(
          await isFocused(archive),
          `Expected focus on Jelajahi arsip; active element is ${await activeTag()}`
        );
      } else {
        assert.equal(await clear.isVisible(), true);
        assert.equal(
          await page.locator('#saved-list [data-remove-saved]').count(),
          indexFails ? 0 : 2
        );
        assert.ok(
          await isFocused(clear),
          `Expected focus on Hapus semua; active element is ${await activeTag()}`
        );
      }
    });
  }
}
