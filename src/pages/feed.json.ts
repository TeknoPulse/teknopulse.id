import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { getCategoryLabel } from '../utils/categories';
import { absolutizeFeedHtml } from '../utils/feed-html';

export async function GET() {
  const posts = (await getCollection('posts'))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());

  const container = await AstroContainer.create();
  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await post.render();
      const url = `${site.url}/posts/${post.slug}/`;
      const coverImage = post.data.coverImage;

      return {
        id: url,
        url,
        title: post.data.title,
        content_html: absolutizeFeedHtml(await container.renderToString(Content), site.url),
        summary: post.data.summary,
        date_published: post.data.publishedAt.toISOString(),
        date_modified: post.data.updatedAt?.toISOString() || post.data.publishedAt.toISOString(),
        author: {
          name: post.data.author,
        },
        tags: [
          ...new Set([
            getCategoryLabel(post.data.category),
            ...post.data.tags.filter((tag) => tag !== post.data.category),
          ]),
        ],
        image: coverImage ? new URL(coverImage.src, site.url).href : undefined,
      };
    })
  );

  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: site.name,
    description: site.description,
    home_page_url: site.url,
    feed_url: `${site.url}/feed.json`,
    language: site.defaultLocale,
    items,
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
