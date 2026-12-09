import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';
import { rehypeUniqueH1 } from './src/utils/rehype-unique-h1.js';
import { rehypeTableWrap } from './src/utils/rehype-table-wrap.js';
import { rehypeTaskListLabels } from './src/utils/rehype-task-list-labels.js';
import { createSitemapFilter } from './scripts/sitemap-exclusions.mjs';
import { createLastmodSerializer } from './scripts/sitemap-lastmod.mjs';

// Static output (Astro default) — deploy `dist/` to Cloudflare Pages.
// SSR was dropped 2026-07-04 for the Cloudflare migration: @resvg/resvg-js
// (the native Rust renderer behind /og/<slug>.png) cannot run on Cloudflare's
// V8 Workers runtime, and Vite could not bundle the .node into the server
// entry anyway. OG images are now prerendered per-post at build time via
// getStaticPaths in src/pages/og/[slug].png.ts, so resvg runs only under Node
// during `astro build` and no native addon lands in any runtime bundle.
export default defineConfig({
  site: 'https://teknopulse.id',
  // TEKAA-377: satu bentuk URL kanonik. `build.format: 'directory'` (default)
  // menghasilkan berkas `index.html` per folder, jadi URL kanonik selalu
  // berakhiran `/`. Tanpa ini Cloudflare Pages melayani `/about` dan
  // mengarahkan 308 ke `/about/`, sementara tautan internal ditulis tanpa
  // slash — audit indexasi 342 URL mencatat 318 dari 497 tautan internal
  // (64%) berupa redirect 308.
  trailingSlash: 'always',
  integrations: [
    tailwind(),
    // Sitemap bersih dari halaman tipis (TEKAA-3 P1-8): paginasi ≥2 dan
    // tag dengan ≤1 artikel dikeluarkan (halamannya tetap ada, noindex).
    sitemap({
      filter: createSitemapFilter({
        site: 'https://teknopulse.id',
        postsDir: fileURLToPath(new URL('./src/content/posts', import.meta.url)),
        categoriesFile: fileURLToPath(new URL('./src/utils/categories.ts', import.meta.url)),
      }),
      // lastmod per-URL dari frontmatter (TEKAA-201 P2): hanya untuk halaman
      // yang punya tanggal sumber yang akurat (posts, kategori, tags, home).
      serialize: createLastmodSerializer({
        postsDir: fileURLToPath(new URL('./src/content/posts', import.meta.url)),
        categoriesFile: fileURLToPath(new URL('./src/utils/categories.ts', import.meta.url)),
      }),
    }),
    react(),
  ],
  markdown: {
    shikiConfig: {
      transformers: [
        {
          name: 'github-dark-comment-contrast',
          tokens(lines) {
            for (const line of lines) {
              for (const token of line) {
                if (token.color === '#6A737D') token.color = '#8B949E';
              }
            }
          },
        },
      ],
    },
    // Tepat satu <h1> per halaman artikel (TEKAA-5): H1 pertama di badan
    // Markdown dibuang bila duplikat judul, atau diturunkan ke H2 bila beda.
    rehypePlugins: [rehypeUniqueH1, rehypeTableWrap, rehypeTaskListLabels],
  },
  build: {
    inlineStylesheets: 'auto',
  },

  vite: {
    optimizeDeps: {
      exclude: ['pagefind'],
    },
  },
});
