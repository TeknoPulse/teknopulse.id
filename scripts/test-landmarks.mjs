import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const baseUrl = process.env.LANDMARKS_BASE_URL ?? 'http://127.0.0.1:4321';
const paths = [
  '/',
  '/posts/',
  '/baca-nanti/',
  '/category/',
  '/category/ai/',
  '/category/studi-kasus/',
  '/tags/',
  '/tags/openai/',
  '/authors/',
  '/authors/redaksi-teknopulse/',
  '/about/',
];

test('listing page landmarks', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  for (const path of paths) {
    await t.test(path, { timeout: 15_000 }, async () => {
      const response = await page.goto(new URL(path, baseUrl).href);
      assert.equal(response?.status(), 200);
      const banner = page.getByRole('banner');
      assert.equal(await banner.count(), 1, 'Expected one banner landmark');
      const main = page.getByRole('main');
      assert.equal(await main.count(), 1, 'Expected one main landmark');
      assert.equal(
        await main.getByRole('heading', { level: 1 }).count(),
        1,
        'Expected the page heading inside main'
      );
      assert.equal(
        await banner.getByRole('link', { name: 'RSS Feed', exact: true }).count(),
        1,
        'Expected the desktop masthead RSS link inside the banner'
      );
      assert.equal(
        await banner.getByRole('link', { name: 'TeknoPulse — beranda', exact: true }).count(),
        1,
        'Expected the desktop masthead brand inside the banner'
      );
      if (path === '/') {
        const h1 = main.getByRole('heading', { level: 1 });
        assert.match(await h1.innerText(), /Panduan teknologi dan AI/);
        assert.equal(
          await h1.getByRole('link').count(),
          0,
          'Homepage H1 should be the site heading'
        );
        const leadHref = await main
          .locator('.magazine-card--lead')
          .getByRole('heading', { level: 2 })
          .getByRole('link')
          .getAttribute('href');
        const latest = main.locator('#recent-index');
        const latestHrefs = await latest
          .getByRole('heading', { level: 3 })
          .getByRole('link')
          .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
        assert.ok(leadHref);
        assert.ok(latestHrefs.length > 0);
        assert.ok(!latestHrefs.includes(leadHref), 'Artikel terbaru should not repeat the lead');
      }
      if (path === '/about/') {
        for (const name of ['Misi kami', 'Cara kami menyusun panduan', 'Fokus konten']) {
          assert.equal(await main.getByRole('heading', { name, exact: true }).count(), 1);
        }
        assert.match(
          await main.locator('a[href="/category/ai/"]').innerText(),
          /Cara memakai alat AI untuk kerja dan belajar/
        );
        assert.match(
          await main.locator('a[href="/category/studi-kasus/"]').textContent(),
          /Studi Kasus/
        );
        assert.equal(await main.locator('a[href="/category/eksperimen/"]').count(), 0);
        for (const name of ['Sekilas', 'Tautan']) {
          assert.equal(await main.getByRole('heading', { name, exact: true }).count(), 0);
        }
        assert.equal(
          await main.getByRole('heading', { name: 'Sumber terbuka', exact: true }).count(),
          0
        );
        assert.doesNotMatch(
          await main.innerText(),
          /Kami menggunakan perangkat lunak sumber terbuka/
        );
        assert.equal(
          await main.getByRole('link', { name: 'Kontak', exact: true }).getAttribute('href'),
          '/contact/'
        );
        const description = await page.locator('meta[name="description"]').getAttribute('content');
        assert.match(description, /panduan dan tips/i);
        assert.doesNotMatch(
          description + (await main.innerText()),
          /agent-native|AI agents?|agen AI/i
        );
      }
      if (path === '/category/studi-kasus/') {
        assert.match(await main.getByRole('heading', { level: 1 }).innerText(), /^Studi Kasus/);
        assert.equal(
          await main.getByRole('link', { name: 'Ke halaman 2', exact: true }).count(),
          1,
          'Studi Kasus should paginate once rewritten Insights guides are indexable'
        );
      }
    });
  }
});
