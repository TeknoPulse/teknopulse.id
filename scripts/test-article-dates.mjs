import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.ARTICLE_DATES_BASE_URL ?? 'http://127.0.0.1:4321';
const articles = [
  {
    slug: 'keamanan-perangkat-lunak-ai-cve-panduan',
    published: '2026-10-31T00:00:00.000Z',
    updated: '2026-11-24T00:00:00.000Z',
  },
  {
    slug: 'claude-sonnet-55-rilis-lebih-cepat',
    published: '2026-09-28T23:00:00.000Z',
    updated: null,
  },
];

test('article dates appear once for publication and retain update metadata', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    for (const { slug, published, updated } of articles) {
      await t.test(`${slug} at ${width}px`, async () => {
        const response = await page.goto(new URL(`/posts/${slug}/`, baseUrl).href);
        assert.equal(response?.status(), 200);
        const intro = page.locator('article > header.article-intro');
        const panel = page.locator('section[aria-labelledby="sekilas-artikel"]');
        const publishedDate = `time[datetime="${published}"]:visible`;
        assert.equal(await intro.locator(publishedDate).count(), 1);
        assert.match(await intro.locator(publishedDate).locator('..').innerText(), /Oleh/i);
        assert.equal(await panel.locator(publishedDate).count(), 0);
        assert.equal(await intro.getByText('Diperbarui').count(), updated ? 1 : 0);
        assert.equal(await panel.getByText('Diperbarui').count(), updated ? 1 : 0);
        if (updated) {
          const updatedDate = `time[datetime="${updated}"]:visible`;
          assert.equal(await intro.locator(updatedDate).count(), 1);
          assert.equal(await panel.locator(updatedDate).count(), 1);
        }

        const schema = await page
          .locator('script[type="application/ld+json"]')
          .evaluateAll((nodes) =>
            nodes
              .map((node) => JSON.parse(node.textContent))
              .find((entry) => entry['@type'] === 'Article')
          );
        assert.equal(schema.datePublished, published);
        assert.equal(schema.dateModified, updated ?? published);
        assert.equal(
          await page.locator('meta[property="article:published_time"]').getAttribute('content'),
          published
        );
        const modified = page.locator('meta[property="article:modified_time"]');
        assert.equal(await modified.count(), updated ? 1 : 0);
        if (updated) assert.equal(await modified.getAttribute('content'), updated);
      });
    }
    await page.close();
  }
});
