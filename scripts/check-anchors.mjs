// Fails when an in-page `#fragment` link in a built post has no element with that id.
// Run after `pnpm build`: `pnpm check:anchors`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const postsDir = join('dist', 'posts');
if (!existsSync(postsDir)) {
  console.error(`${postsDir} tidak ada — jalankan \`pnpm build\` dulu.`);
  process.exit(1);
}

let checked = 0;
const broken = [];
for (const slug of readdirSync(postsDir)) {
  const file = join(postsDir, slug, 'index.html');
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]));
  for (const [, fragment] of html.matchAll(/href="#([^"]+)"/g)) {
    checked++;
    if (!ids.has(decodeURIComponent(fragment))) broken.push(`${slug}: #${fragment}`);
  }
}

for (const entry of broken) console.error(`BROKEN ${entry}`);
console.log(`${checked} anchor link diperiksa, ${broken.length} rusak.`);
process.exit(broken.length ? 1 : 0);
