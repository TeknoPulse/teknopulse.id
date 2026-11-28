import { getCollection } from 'astro:content';
import { getCategoryLabel } from '../../utils/categories';
import { formatShortDate } from '../../utils/dates';
import { calculateReadingTime } from '../../utils/readingTime';
import { getPostUrl } from '../../utils/urls.mjs';

export async function GET() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);

  return new Response(
    JSON.stringify(
      posts.map((post) => ({
        id: post.slug,
        title: post.data.title,
        dek: post.data.summary,
        topicLabel: getCategoryLabel(post.data.category),
        author: post.data.author,
        date: formatShortDate(post.data.publishedAt),
        readingTime: post.data.readingTime ?? calculateReadingTime(post.body),
        url: getPostUrl(post.slug),
      }))
    ),
    { headers: { 'Content-Type': 'application/json' } }
  );
}
