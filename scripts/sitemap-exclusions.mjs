// Filter sitemap (TEKAA-3 P1-8, disatukan di TEKAA-377): sitemap hanya boleh
// memuat URL yang benar-benar `index`.
//
// @astrojs/sitemap hanya memberi URL hasil build ke `filter`, jadi status
// "index vs noindex" dihitung dari sumber yang sama dengan route — bukan
// dari regex terpisah seperti sebelumnya. Sumber kebenaran:
//
//   src/utils/tags.ts   → parse tag, dedup per slug, aturan "tipis"
//   src/utils/urls.ts   → slugifyTag (dipakai route /tags/<slug>/)
//
// Yang dikeluarkan dari sitemap (semuanya `noindex, follow` di HTML):
//   1. Paginasi ≥2 untuk semua arsip — /posts/n/, /tags/<slug>/n/,
//      /category/<slug>/n/. Halaman ini hanya mengulang kartu halaman 1.
//   2. Tag dengan artikel ≤ THIN_TAG_MAX_POSTS (halaman tipis).
//   3. Kategori tanpa artikel indexable.
//   4. Halaman utilitas yang selalu `noindex` — /search/, /baca-nanti/, dan /404.
//   5. Artikel dengan frontmatter `noindex: true`.
//
// Setiap aturan di sini WAJIB punya pasangan `noindex` di route-nya;
// keduanya memakai helper yang sama supaya tidak bisa berbeda lagi.

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { slugifyTag } from '../src/utils/urls.mjs';
import { isThinTag, mergeTagEntries, parseTagsFromFrontmatter } from '../src/utils/tags.mjs';

export { slugifyTag };

/** Frontmatter artikel non-draft. */
function readPublishedPosts(postsDir) {
  const posts = [];
  for (const entry of readdirSync(postsDir)) {
    if (!entry.endsWith('.md')) continue;
    const raw = readFileSync(path.join(postsDir, entry), 'utf8');
    const frontmatter = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1];
    if (!frontmatter) continue;
    if (/^['"]?draft['"]?\s*:\s*true\b/m.test(frontmatter)) continue;
    const category = /^category:\s*([^\r\n]+)$/m.exec(frontmatter)?.[1];
    // Ambil sisa baris `slug:`, lalu bersihkan kutip dan komentar YAML
    // trailing (`slug: 'foo' # catatan`) agar sama dengan nilai parsing Astro.
    const slugLine = /^slug:\s*(.*)$/m.exec(frontmatter)?.[1]?.trim() ?? '';
    const slugField = slugLine.replace(/\s+#.*$/, '').replace(/^['"]|['"]$/g, '');
    posts.push({
      slug: slugField || entry.replace(/\.md$/, ''),
      noindex: /^['"]?noindex['"]?\s*:\s*true\b/m.test(frontmatter),
      tags: parseTagsFromFrontmatter(raw),
      category: category ? category.trim().replace(/^["']|["']$/g, '') : undefined,
    });
  }
  return posts;
}

/** URL /posts/<slug>/ yang `noindex` — tetap hidup tapi tidak masuk sitemap. */
export function noindexPostPaths(postsDir) {
  return new Set(
    readPublishedPosts(postsDir)
      .filter((post) => post.noindex)
      .map((post) => `/posts/${post.slug}/`)
  );
}

/** Slug tag yang halamannya `noindex` karena artikel indexable-nya ≤ threshold. */
export function thinTagSlugs(postsDir) {
  const posts = readPublishedPosts(postsDir);
  const indexableCounts = new Map(
    mergeTagEntries(posts.filter((post) => !post.noindex).map((post) => post.tags)).map((entry) => [
      entry.slug,
      entry.postCount,
    ])
  );
  // Tag yang hanya muncul di artikel noindex tetap punya route, tapi 0 artikel
  // indexable → tipis dan harus keluar dari sitemap.
  return new Set(
    mergeTagEntries(posts.map((post) => post.tags))
      .filter((entry) => isThinTag(indexableCounts.get(entry.slug) ?? 0))
      .map((entry) => entry.slug)
  );
}

/** Nama internal dan slug rubrik terdaftar di src/utils/categories.ts. */
export function readCategorySlugs(categoriesFile) {
  const map = new Map();
  let raw;
  try {
    raw = readFileSync(categoriesFile, 'utf8');
  } catch {
    return map;
  }
  const re = /name:\s*'([^']+)',\s*\n\s*slug:\s*'([^']+)'/g;
  for (const [, name, slug] of raw.matchAll(re)) map.set(name, slug);
  return map;
}

export function categorySlugs(categoriesFile) {
  return new Set(readCategorySlugs(categoriesFile).values());
}

/** Kategori tanpa artikel indexable → halaman `noindex`. */
export function emptyCategorySlugs(postsDir, categoriesFile) {
  const used = new Set(
    readPublishedPosts(postsDir)
      .filter((post) => !post.noindex)
      .map((post) => post.category)
      .filter(Boolean)
  );
  return new Set(
    [...readCategorySlugs(categoriesFile)]
      .filter(([name]) => !used.has(name))
      .map(([, slug]) => slug)
  );
}

/** Buat predicate `filter` untuk integrasi @astrojs/sitemap. */
export function createSitemapFilter({ site, postsDir, categoriesFile }) {
  const thin = thinTagSlugs(postsDir);
  const noindexPosts = noindexPostPaths(postsDir);
  const emptyCategories = emptyCategorySlugs(postsDir, categoriesFile);
  const categoryMap = readCategorySlugs(categoriesFile);
  const categorySet = new Set([
    ...categoryMap.values(),
    ...[...categoryMap.keys()].map((name) => name.toLowerCase()),
  ]);
  return (page) => {
    let pathname;
    try {
      pathname = new URL(page, site).pathname;
    } catch {
      return true;
    }
    // 1. Paginasi ≥2 untuk halaman topik — /tags/<slug>/n/, /category/<slug>/n/.
    //    /posts/n/ sengaja TIDAK dikecualikan: arsip kanonik indexable supaya
    //    setiap artikel punya jalur tautan dari halaman yang masuk indeks.
    if (/^\/(?:tags\/[^/]+|category\/[^/]+)\/\d+\/$/.test(pathname)) return false;
    // 2. Halaman tag tipis (halaman 1).
    const tagMatch = pathname.match(/^\/tags\/([^/]+)\/$/);
    if (tagMatch) {
      const tagSlug = decodeURIComponent(tagMatch[1]);
      if (thin.has(tagSlug)) return false;
      // 2b. Tag yang slug-nya sama dengan rubrik: halaman rubrik yang kanonik,
      //     halaman tag duplikat (canonical ke rubrik, noindex).
      if (categorySet.has(tagSlug)) return false;
    }
    // 3. Kategori kosong.
    const categoryMatch = pathname.match(/^\/category\/([^/]+)\/$/);
    if (categoryMatch && emptyCategories.has(decodeURIComponent(categoryMatch[1]))) return false;
    // 4. Halaman utilitas — selalu `noindex`, jadi tidak boleh ada di sitemap.
    if (
      pathname === '/search/' ||
      pathname === '/baca-nanti/' ||
      pathname === '/404' ||
      pathname === '/404/'
    )
      return false;
    // 5. Artikel ber-flag `noindex` di frontmatter.
    if (noindexPosts.has(pathname)) return false;
    return true;
  };
}
