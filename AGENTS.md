# AGENTS.md

Workspace instructions for ZCode agents working in this repo.

## What this is

TeknoPulse — a production Tech & AI news site (Indonesian locale, `id-ID`) built with **Astro v5 + TypeScript + Tailwind v3 + pnpm**. Content lives in Astro Content Collections as Markdown. Output is **static only** (`dist/`) deployed to **Cloudflare Pages**.

## Commands

| Task                                   | Command                                              |
| -------------------------------------- | ---------------------------------------------------- |
| Dev server                             | `pnpm dev`                                           |
| Production build                       | `pnpm build`                                         |
| Preview built site                     | `pnpm preview`                                       |
| Lint (eslint + prettier --check)       | `pnpm lint`                                          |
| Fix lint                               | `pnpm lint:fix`                                      |
| New post scaffold                      | `pnpm post:new "Title"`                              |
| SEO pre-publish check                  | `pnpm seo:check` (`:strict` to gate)                 |
| Audit cover image (temuan + exit code) | `pnpm covers:audit`                                  |
| Cover: rencana → generate → apply      | `pnpm covers:plan` → `covers:fetch` → `covers:apply` |
| Verifikasi cover (struktural/build)    | `pnpm covers:verify [--build]`                       |
| Guide: shortlist sumber webinsight     | `pnpm curate`                                        |
| Guide: draft dari item approved        | `pnpm draft:guide`                                   |
| Guide: tandai published di manifest    | `pnpm publish:guide <slug> [--pr=<url>]`             |
| Test unit pipeline guide               | `pnpm test:guides`                                   |
| Test unit consent                      | `pnpm test:consent`                                  |

There is **no test framework** and **no separate typecheck script** — type errors surface via `astro check`/`astro build`. `pnpm build` is the canonical correctness gate. The two `test:*` scripts are plain-Node assertion runners (see `scripts/test-consent.mjs` for the pattern), not a framework.

Build pipeline: `astro build` → `postbuild` runs `pagefind --site dist --output-path dist/pagefind-v1` to generate the client-side search index. Do not remove `pagefind` from `vite.optimizeDeps.exclude` in `astro.config.mjs` — it must stay unbundled.

## Architecture & critical constraints

### Static output is mandatory (Cloudflare migration, 2026-07-04)

This site is **static-output only**. SSR was intentionally dropped:

- `@resvg/resvg-js` (native Rust renderer behind `/og/<slug>.png`) cannot run on Cloudflare's V8 Workers, and Vite can't bundle the `.node` addon into a server entry.
- OG images are therefore **prerendered at build time** via `getStaticPaths` in `src/pages/og/[slug].png.ts`. `resvg` runs only under Node during `astro build`; the emitted PNGs are served as static files.
- **Do not re-enable SSR / `@astrojs/vercel` adapter / on-demand OG generation** without solving the native-addon-on-Workers problem. Static is a hard constraint.
- `vercel.json` still exists for header/rewrite config but the deploy target is Cloudflare Pages (output dir `dist`).

### Content layer

- Posts: `src/content/posts/*.md`, schema in `src/content/config.ts`.
- `category` is a **fixed enum**: `AI | Software | Developer | Automation | Experiments | Insights`. To add a category you must update **both** the Zod schema and `src/utils/categories.ts` (slug, colors, description) — they must stay in sync. Category URLs use the slug from `categories.ts` (e.g. `Developer` → `/category/developer`).
- `draft: true` posts are excluded from builds, RSS, feeds, sitemaps, OG generation, and `llms-full.txt`. Set `draft: false` to publish.
- `noindex: true` posts stay published but emit `noindex, follow` and are excluded from the sitemap — use for thin content being rewritten. Never point redirects at a `noindex` post (the sitemap filter would drop the destination); retarget to a category or canonical post instead.
- SEO on-page rules (TEKAA-4/TEKAA-5): exactly one H1 per article page —
  `src/utils/rehype-unique-h1.js` (registered in `astro.config.mjs`) drops a leading Markdown
  H1 that duplicates the title, else demotes it to H2. New post bodies must NOT start with
  `# Title`.
- og:image per post = `ogImage` frontmatter, else `coverImage` — unless that file is shared by
  ≥2 posts, in which case the generated card `/og/<slug>.png` (satori, 1200×675) is used.
  Never reference another post's image.
- `metaDescription` frontmatter (120–155 chars) feeds `<meta name="description">` /
  og:description; falls back to `summary`. `faq` frontmatter (2–4 Q&A) renders an FAQ block
  and emits `FAQPage` JSON-LD.
- `source` frontmatter renders as a "Sumber" H2 section (`src/utils/sources.ts`,
  TEKAA-398); `primary: true` entries are listed first with a "Sumber primer" badge and all
  links are `target="_blank" rel="noopener"`. The section is suppressed when the post body
  already has a manual sources heading (`## Sumber`, `## Sumber Rujukan`, `## Sumber dan
Rujukan Terkait`, …) so a page never shows two source lists; JSON-LD `citation` still
  carries every entry (`isBasedOn` only the `primary: true` ones).
- Bylines come from `src/utils/authors.ts`; a matching `author` frontmatter links the byline
  to `/authors/<slug>/` (Person JSON-LD) and sets `author.url` in Article JSON-LD.
- `scripts/seo-check.mjs` runs as `prebuild` (advisory warnings); `pnpm seo:check:strict` is
  the pre-publish gate. `scripts/new-post.js` scaffolds compliant frontmatter.
- Slug is derived from the filename; `slug` frontmatter is optional. **New posts must use
  undated slugs** (`/posts/<slug>/`); legacy dated filenames (`2026-08-25-...`) stay as-is —
  never rename them without a 301 in `public/_redirects`.
- Cover images live in `src/assets/images/` and are referenced via Astro's `image()` helper. Many filenames begin with `=` (an artifact of a past slugifying bug) — leave them unless explicitly asked to clean up.
- **Cover invariants** (enforced by `scripts/covers.mjs` and the SEO checks): every non-draft
  post needs a `coverImage`; the file must be a real **PNG at 1280×720** (extension must match the
  actual bytes — a JPEG named `.png` is a bug); each cover must be unique per article by **filename
  and md5 content**; `category` must stay inside the schema enum. Old cover files are left in place
  when replaced (never delete or rename them), and dated post filenames are never renamed.
- `scripts/covers.mjs` automates the cover workflow: `audit` (report), `plan` (manifest, optionally
  from an automation branch with `--from-pr`), `fetch` (generate via the Seedream skill → download →
  resize/encode PNG), `apply` (patch frontmatter, BOM/line-ending safe), `verify`, `publish`.
  Prompts are style-suffixed via `COVERS_STYLE`; the generator path is configurable with
  `COVERS_IMAGE_CMD`. `COVERS_STYLE` allows logos of the apps/services the article covers
  (accurate, on device screens) while still banning invented text, watermarks and people. Choosing
  the photo subject, judging the result, and merging stay manual.

### Self-maintaining generated routes

`src/pages/rss.xml.ts`, `feed.json.ts`, and `llms-full.txt.ts` all read the `posts` collection, drop drafts, sort newest-first, and regenerate on every build. **Never hand-edit their output**; edit the source post instead. The curated `public/llms.txt` is hand-maintained and separate from the generated `llms-full.txt`.

### Webinsight → evergreen article pipeline

Weekly-ish flow that turns curated `.docx` source articles into evergreen articles — ordinary posts, not a separate collection. Source `webinsight/` and state `.webinsight/manifest.json` live **one level above `web/`** (repo root); scripts resolve them via `path.resolve('..')`.

1. `pnpm curate` — scans `../webinsight/*.docx`, scores source authority + evergreen signals, writes `../curation/YYYY-MM-DD.json` (shortlist capped at 8). Manifest entries go to `curated`.
2. Owner sets `approved: true` and adds `notes: "kw: target keyword | secondary1, secondary2"` in that JSON.
3. `pnpm draft:guide` — renders `scripts/templates/guide-template.md` into `src/content/posts/<slug>.md` with `draft: true` and `format: 'panduan-pembaca'`. Manifest → `drafted`.
4. Review the draft. Covers are required before setting `draft: false` — the usual cover rules apply (`coverImage`, real PNG 1280×720, unique per article). Then flip `draft: false` and open a PR.
5. After the PR is merged **and deployed**: `pnpm publish:guide <slug> --pr=<url>` — records `published` + `publishedAt` + `prUrl` in the manifest. Nothing else writes that status.

Scripts live in `scripts/` with shared helpers in `scripts/utils/` (`docx-parser`, `keyword-research`, `manifest`, `slug`, `meta-description`). Article bodies must follow the same rules as posts: no leading `# Title`, `metaDescription` 120–155 chars.

### Page structure

- `src/layouts/Layout.astro` wraps every page (`Header` + `Breadcrumbs` + `<slot/>` + `Footer`), sets `<html lang="id">`, and injects `Seo`.
- Dynamic routes use `[...page].astro` for pagination (e.g. `category/[category]/[...page].astro`, `tags/[tag]/[...page].astro`).

## Conventions

- **Prettier**: single quotes, semicolons, 2-space indent, `printWidth: 100`, ES5 trailing commas, Tailwind class sorting + Astro plugin. Run `pnpm lint:fix` before committing.
- **ESLint**: unused vars/args must be prefixed with `_`. `@typescript-eslint/no-explicit-any` is `warn` (allowed but discouraged).
- **TypeScript**: extends `astro/tsconfigs/strict`. Treat strict errors as real.
- **Styling**: Tailwind v3 with `@tailwindcss/typography`. Brand palette and dark-mode tokens are defined in `tailwind.config.cjs`; category colors come from `src/utils/categories.ts` (HSL values). Prefer existing tokens over one-off colors.
- **Commit messages**: conventional commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`).
- Default branch is `main`. Branch before committing when asked to commit.

## Config touchpoints

- Site name/URL/locale/socials: `src/config.ts` (canonical `site.url` is `https://teknopulse.id`).
- Categories: `src/utils/categories.ts`.
- Reading-time calc: `src/utils/readingTime.ts` (200 wpm).

## Docs to read before sensitive changes

- `README.md` — feature list, content workflow, post frontmatter reference.
- `DEPLOYMENT.md` — deploy steps (note: written for Vercel; current target is Cloudflare Pages).
- `CONTRIBUTING.md` — branch/commit workflow.
- Comment block at top of `astro.config.mjs` and `src/pages/og/[slug].png.ts` — explains the static/OG constraint in detail.

## Agent skills

### Issue tracker

Issues are tracked in this repo's GitHub Issues on `TeknoPulse/teknopulse.id`, managed via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles with labels equal to the role names: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
