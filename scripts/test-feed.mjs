import assert from 'node:assert/strict';
import { test } from 'node:test';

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
