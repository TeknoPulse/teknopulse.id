// src/pages/rss.xml.js
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { site } from '../config'; // { name, description, url }
import { getCategoryLabel } from '../utils/categories';

const escapeXmlText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET() {
  const posts = await getCollection('posts');
  const publishedPosts = posts
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());

  return rss({
    title: site.name,
    description: site.description,
    site: site.url, // ✅ URL lengkap
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishedAt, // harus Date object
      description: post.data.summary,
      link: `/posts/${post.slug}/`,
      customData: `<dc:creator>${escapeXmlText(post.data.author)}</dc:creator>`,
      categories: [
        ...new Set([
          getCategoryLabel(post.data.category),
          ...post.data.tags.filter((tag) => tag !== post.data.category),
        ]),
      ],
    })),
    customData: `
      <language>id-ID</language>
      <copyright>© ${new Date().getFullYear()} ${site.name}</copyright>
      <generator>Astro.js</generator>
    `.trim(),
  });
}
