import type { CollectionEntry } from 'astro:content';
import { getAllCategories, type Category } from './categories';

export type Post = CollectionEntry<'posts'>;

/** Artikel terbit yang boleh muncul di listing publik, feed, dan indeks. */
export function isIndexablePost(post: { data: { draft?: boolean; noindex?: boolean } }): boolean {
  return !post.data.draft && !post.data.noindex;
}

/** Rubrik yang punya minimal satu artikel indexable. */
export function getIndexableCategories(posts: Post[]): Category[] {
  const used = new Set(posts.filter(isIndexablePost).map((post) => post.data.category));
  return getAllCategories().filter((category) =>
    used.has(category.name as Post['data']['category'])
  );
}
