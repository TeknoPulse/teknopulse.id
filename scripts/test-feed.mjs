import assert from 'node:assert/strict';
import { test } from 'node:test';
import { absolutizeFeedHtml } from '../src/utils/feed-html.ts';

const preview = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321';
const response = await fetch(new URL('/feed.json', preview));
assert.ok(response.ok, `GET /feed.json returned ${response.status}`);
const { items } = await response.json();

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
