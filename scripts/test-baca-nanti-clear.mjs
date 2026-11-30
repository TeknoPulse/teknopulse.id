import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const pageUrl = new URL('/baca-nanti/', process.env.BACA_NANTI_BASE_URL ?? 'http://127.0.0.1:4321');
const indexUrl = new URL('index.json', pageUrl).href;
const storageKey = 'teknopulse:read-later:v2';

async function openReadingList(t, getIds) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5_000);
  await page.addInitScript(
    ({ key, ids }) => globalThis.localStorage.setItem(key, JSON.stringify(ids)),
    { key: storageKey, ids: await getIds(page) }
  );
  return page;
}

async function clearReadingList(page) {
  const button = page.getByRole('button', { name: 'Hapus semua' });
  page.once('dialog', (dialog) => dialog.accept());
  await button.click();
  await page.getByText('Belum ada artikel yang disimpan.').waitFor();
  assert.equal(await page.getByRole('status').textContent(), '0 artikel tersimpan');
  assert.equal(await button.isVisible(), false);
  assert.equal(
    await page.evaluate((key) => globalThis.localStorage.getItem(key), storageKey),
    '[]'
  );
}

test(
  'saved IDs can be cleared while article details are unavailable',
  { timeout: 20_000 },
  async (t) => {
    const page = await openReadingList(t, () => ['saved-post']);
    let failIndex;
    const pending = new Promise((resolve) => {
      failIndex = resolve;
    });
    await page.route(indexUrl, async (route) => {
      await pending;
      await route.fulfill({ status: 503 });
    });

    const button = page.getByRole('button', { name: 'Hapus semua' });
    try {
      await page.goto(pageUrl.href);
      await page.getByText('Memuat artikel tersimpan…').waitFor();
      await t.test('the clear button is visible before the index responds', async () => {
        assert.equal(await button.isVisible(), true);
      });
    } finally {
      failIndex();
    }

    await page.getByText('Gagal memuat artikel tersimpan. Muat ulang halaman.').waitFor();
    assert.equal(await page.locator('#saved-list article').count(), 0);
    assert.equal(
      await button.isVisible(),
      true,
      'the clear button should remain visible after HTTP 503'
    );
    await clearReadingList(page);
  }
);

test(
  'a healthy index renders a saved article and can still clear it',
  { timeout: 20_000 },
  async (t) => {
    let title;
    const page = await openReadingList(t, async (page) => {
      const response = await page.request.get(indexUrl);
      assert.ok(response.ok());
      const [article] = await response.json();
      title = article.title;
      return [article.id];
    });

    await page.goto(pageUrl.href);
    await page.getByRole('heading', { name: title, exact: true }).waitFor();
    assert.equal(await page.getByRole('status').textContent(), '1 artikel tersimpan');
    await clearReadingList(page);
  }
);
