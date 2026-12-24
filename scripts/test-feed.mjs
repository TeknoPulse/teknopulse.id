import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { onRequest } from '../functions/_middleware.js';
import { absolutizeFeedHtml } from '../src/utils/feed-html.ts';

const preview = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321';
const response = await fetch(new URL('/feed.json', preview));
assert.ok(response.ok, `GET /feed.json returned ${response.status}`);
const { items } = await response.json();

test('old category URLs redirect directly to the renamed rubrics', async () => {
  const renamed = [
    ['automation', 'otomasi'],
    ['developer', 'pemrograman'],
    ['devtools', 'pemrograman'],
    ['experiments', 'eksperimen'],
    ['insights', 'studi-kasus'],
    ['software', 'perangkat-lunak'],
  ];
  for (const [oldSlug, newSlug] of renamed) {
    for (const page of ['', '1', '2']) {
      for (const slash of ['', '/']) {
        for (const query of ['', '?ref=archive&sort=asc']) {
          const path = `/category/${oldSlug}${page ? `/${page}` : ''}${slash}${query}`;
          const response = await onRequest({
            request: new Request(`https://pr-preview.teknopulse-id.pages.dev${path}`),
            next: () => assert.fail(`No category redirect for ${path}`),
          });
          assert.equal(response.status, 301, path);
          const expected = `/category/${newSlug}/${page === '2' ? '2/' : ''}${query}`;
          assert.equal(response.headers.get('location'), expected, path);
        }
      }
    }
  }

  const sitemap = await fetch(new URL('/sitemap-0.xml', preview));
  assert.ok(sitemap.ok);
  const sitemapXml = await sitemap.text();
  for (const [slug, indexed] of [
    ['otomasi', true],
    ['pemrograman', true],
    ['eksperimen', false],
    ['studi-kasus', true],
    ['perangkat-lunak', false],
  ]) {
    const path = `/category/${slug}/`;
    const target = await fetch(new URL(path, preview), { redirect: 'manual' });
    assert.equal(target.status, 200, path);
    await target.body.cancel();
    assert.equal(sitemapXml.includes(`${path}</loc>`), indexed, path);
  }
  const studiKasusPage2 = await fetch(new URL('/category/studi-kasus/2/', preview), {
    redirect: 'manual',
  });
  assert.equal(studiKasusPage2.status, 404, '/category/studi-kasus/2/');
  await studiKasusPage2.body.cancel();
  assert.equal(sitemapXml.includes('/category/studi-kasus/2/</loc>'), false);
});

test('retired fragments and merged guides are not published and redirect to live content', async () => {
  const redirects = await readFile(new URL('../dist/_redirects', import.meta.url), 'utf8');
  const rules = new Set(redirects.split(/\r?\n/));
  const sitemap = await fetch(new URL('/sitemap-0.xml', preview));
  assert.ok(sitemap.ok);
  const sitemapXml = await sitemap.text();
  const retired = [
    [
      'aico-community-gelar-workshop-bikin-ai-dari-nol-untuk-400-peserta',
      '/posts/ai-agent-adalah/',
    ],
    ['cloud-gpu-pricing-comparison-in-2025-blog', '/category/ai/'],
    ['indonesia-harus-mandiri-kembangkan-ai-agar-tak-bergantung-teknologi-asing', '/category/ai/'],
    ['ai-2030-melampaui-imajinasi', '/posts/keterampilan-manusia-berharga-era-agen-ai/'],
    ['gemini-indonesia-launch', '/posts/chatgpt-vs-gemini-vs-claude-2026/'],
    [
      'implementing-spec-driven-development-with-agentic-ai',
      '/posts/64-konsep-ai-software-engineer-bagian-1/',
    ],
    ['investasi-global-ai-diproyeksi-capai-usd-100-miliar', '/category/ai/'],
    ['komdigi-gunakan-ai-untuk-patroli-siber-dan-deteksi-konten-negatif', '/category/ai/'],
    ['menko-airlangga-ai-jadi-mesin-pertumbuhan-baru-indonesia-menuju-2045', '/category/ai/'],
    [
      'cara-memanfaatkan-chatgpt-untuk-mempermudah-pekerjaan-sehari-hari',
      '/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/',
    ],
    [
      'cara-menggunakan-chatgpt-untuk-mempermudah-pekerjaan-sehari-hari',
      '/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/',
    ],
  ];

  for (const [slug, destination] of retired) {
    assert.ok(!items.some(({ id }) => id.endsWith(`/posts/${slug}/`)), slug);
    assert.ok(!sitemapXml.includes(`/posts/${slug}/</loc>`), slug);
    for (const prefix of ['', '/posts']) {
      for (const suffix of ['', '/']) {
        const path = `${prefix}/${slug}${suffix}`;
        const rule = `${path} ${destination} 301`;
        assert.ok(rules.has(rule), rule);
        const request = new Request(
          `https://pr-preview.teknopulse-id.pages.dev${path}?ref=archive`
        );
        const edge = await onRequest({
          request,
          next: () => assert.fail(`No middleware redirect for ${path}`),
        });
        assert.equal(edge.status, 301, path);
        assert.equal(edge.headers.get('location'), `${destination}?ref=archive`, path);
      }
    }
  }

  for (const destination of new Set(retired.map(([, path]) => path))) {
    const target = await fetch(new URL(destination, preview), { redirect: 'manual' });
    assert.equal(target.status, 200, destination);
    await target.body.cancel();
  }
});

test('robots.txt advertises only the primary XML sitemap', async () => {
  const robots = await fetch(new URL('/robots.txt', preview));
  assert.ok(robots.ok, `GET /robots.txt returned ${robots.status}`);
  const sitemaps = (await robots.text()).match(/^Sitemap: .+$/gm);
  assert.deepEqual(sitemaps, ['Sitemap: https://teknopulse.id/sitemap-index.xml']);
});

test('retired news redirects directly to published content without leaking preview traffic', async () => {
  const redirects = await readFile(new URL('../dist/_redirects', import.meta.url), 'utf8');
  const newsRules = redirects.split('# Artikel bergaya berita yang dipindahkan ke draf;')[1];
  assert.ok(newsRules, 'Expected retired news redirect rules');
  const retired = [...newsRules.matchAll(/^\/posts\/([^/\s]+) (\S+) 301$/gm)].map(
    ([, slug, path]) => [slug, path]
  );
  assert.ok(retired.some(([slug]) => slug === 'chatgpt-gpt6-intelligent-ui-gratis'));

  const sitemap = await fetch(new URL('/sitemap-0.xml', preview));
  assert.ok(sitemap.ok);
  const sitemapXml = await sitemap.text();
  async function assertRedirect(slug, destination) {
    for (const prefix of ['', '/posts']) {
      for (const suffix of ['', '/']) {
        const path = `${prefix}/${slug}${suffix}`;
        const edge = await onRequest({
          request: new Request(`https://pr-preview.teknopulse-id.pages.dev${path}?ref=archive`),
          next: () => assert.fail(`No middleware redirect for ${path}`),
        });
        assert.equal(edge.status, 301, path);
        assert.equal(edge.headers.get('location'), `${destination}?ref=archive`, path);
      }
    }
  }

  for (const [slug, destination] of retired) {
    assert.ok(!items.some(({ id }) => id.endsWith(`/posts/${slug}/`)), slug);
    assert.ok(!sitemapXml.includes(`/posts/${slug}/</loc>`), slug);
    await assertRedirect(slug, destination);
  }
  await assertRedirect('2026-08-26-hugging-face-dijual', '/category/ai/');

  for (const destination of new Set(retired.map(([, path]) => path))) {
    assert.ok(sitemapXml.includes(`${destination}</loc>`), destination);
    const target = await fetch(new URL(destination, preview), { redirect: 'manual' });
    assert.equal(target.status, 200, destination);
    await target.body.cancel();
  }
});

test('content_html contains rendered article markup', () => {
  assert.ok(items.length > 0, 'Expected published posts');
  for (const item of items) {
    assert.ok(
      typeof item.content_html === 'string' &&
        /^<(?:blockquote|h[1-6]|ol|p|pre|table|ul)\b/.test(item.content_html.trimStart()),
      `Expected rendered HTML: ${item.id}`
    );
  }
});

test('JSON Feed and RSS use Indonesian rubric labels and preserve explicit tags', async () => {
  const slug = 'n8n-untuk-pemula';
  const item = items.find(({ id }) => id.endsWith(`/posts/${slug}/`));
  assert.equal(item?.tags[0], 'Otomasi');
  assert.ok(item?.tags.includes('Automation'));
  const response = await fetch(new URL('/rss.xml', preview));
  assert.ok(response.ok);
  const entries = [...(await response.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)];
  const article = entries.find(([, entry]) => entry.includes(`/posts/${slug}/</link>`));
  assert.ok(article, slug);
  assert.match(article[1], /<category>Otomasi<\/category>/);
  assert.match(article[1], /<category>Automation<\/category>/);
});

test('content_html does not use root-relative href or src URLs', () => {
  for (const { id, content_html } of items) {
    const relative = content_html.match(/\s(?:href|src)="\/(?!\/)[^"]*"/);
    assert.ok(!relative, `${id} contains ${relative?.[0].trim()}`);
  }
});

test('feed HTML rebases URL attributes without changing anchors or other URL types', () => {
  const html = [
    '<a href="/post/?one=1&amp;two=2">Post</a>',
    '<a href="#section">Section</a>',
    '<img src="//cdn.example/cover.png">',
    '<img src="/cover.png" srcset="/one.png, /two.png 2x,//cdn.example/three.png 3x">',
    '<img src="cover.png" srcset="data:image/png;base64,AAAA 1x,/four.png 2x">',
    '<code>&lt;img src="/example.png"&gt;</code>',
  ].join('');
  assert.equal(
    absolutizeFeedHtml(html, 'https://example.com'),
    [
      '<a href="https://example.com/post/?one=1&amp;two=2">Post</a>',
      '<a href="#section">Section</a>',
      '<img src="//cdn.example/cover.png">',
      '<img src="https://example.com/cover.png" srcset="https://example.com/one.png, https://example.com/two.png 2x,//cdn.example/three.png 3x">',
      '<img src="cover.png" srcset="data:image/png;base64,AAAA 1x,https://example.com/four.png 2x">',
      '<code>&lt;img src="/example.png"&gt;</code>',
    ].join('')
  );
});

test('image fields contain absolute URLs and the first cover is served by preview', async () => {
  const images = items.filter((item) => 'image' in item);
  assert.ok(images.length > 0, 'Expected posts with covers');
  for (const { id, image } of images) {
    assert.equal(typeof image, 'string', `image must be a URL string: ${id}`);
    assert.match(new URL(image).protocol, /^https?:$/, id);
  }

  const image = new URL(images[0].image);
  const cover = await fetch(new URL(image.pathname, preview));
  assert.ok(cover.ok, `GET ${image.pathname} returned ${cover.status}`);
  assert.match(cover.headers.get('content-type') ?? '', /^image\//);
  await cover.body.cancel();
});

test('RSS items use Dublin Core creators instead of email-only author elements', async () => {
  const response = await fetch(new URL('/rss.xml', preview));
  assert.ok(response.ok, `GET /rss.xml returned ${response.status}`);
  const rss = await response.text();
  const entries = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  assert.ok(entries.length > 0, 'Expected published posts in RSS');

  const authorCount = entries.filter(([, entry]) => /<author\b/.test(entry)).length;
  assert.equal(authorCount, 0, `${authorCount} RSS items use email-only <author> elements`);

  assert.match(rss, /xmlns:dc="http:\/\/purl\.org\/dc\/elements\/1\.1\/"/);
  const creatorCount = entries.filter(([, entry]) =>
    /<dc:creator>\s*[^<\s][^<]*<\/dc:creator>/.test(entry)
  ).length;
  assert.equal(creatorCount, entries.length, 'Expected a non-empty creator for each RSS item');
});
