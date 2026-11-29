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
