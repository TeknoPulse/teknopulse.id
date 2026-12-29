#!/usr/bin/env node
// Cek generator slug terbit: YAML berkomentar, draft boolean, dan sintaks
// berkas functions/_published-slugs.js.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectPublishedSlugs, parseFrontmatter } from './generate-published-slugs.mjs';

const commented = parseFrontmatter(`---
slug: 'your-post-slug' # URL: /posts/<slug>/
draft: true # not published
---
body
`);
assert.equal(commented.slug, 'your-post-slug');
assert.equal(commented.draft, true);

const fixtureDir = mkdtempSync(join(tmpdir(), 'published-slugs-'));
writeFileSync(
  join(fixtureDir, 'published-with-comment.md'),
  `---
slug: 'live-slug' # URL: /posts/live-slug/
draft: false # published
---
ok
`
);
writeFileSync(
  join(fixtureDir, 'draft-with-comment.md'),
  `---
slug: 'hidden-slug' # should stay unpublished
draft: true # not published
---
draft
`
);
writeFileSync(
  join(fixtureDir, 'filename-fallback.md'),
  `---
title: Fallback
draft: false
---
ok
`
);
assert.deepEqual(collectPublishedSlugs(fixtureDir), ['filename-fallback', 'live-slug']);

execFileSync(process.execPath, ['scripts/generate-published-slugs.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', 'functions/_published-slugs.js'], { stdio: 'inherit' });

const generated = readFileSync('functions/_published-slugs.js', 'utf8');
assert.match(generated, /export const PUBLISHED_SLUGS = new Set\(/);
const current = collectPublishedSlugs();
assert.equal(current.length, 42, `expected 42 published slugs, got ${current.length}`);
const { PUBLISHED_SLUGS } = await import('../functions/_published-slugs.js');
assert.deepEqual([...PUBLISHED_SLUGS].sort(), current);
assert.ok(!current.includes('ai-lokal-windows-arm-kilo-desktop'));
assert.ok(current.includes('ai-agent-adalah'));

console.log('test-published-slugs: ok');
