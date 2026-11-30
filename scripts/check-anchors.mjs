// Fails when an in-page `#fragment` link in a built post has no element with that id.
// Run after `pnpm build`: `pnpm check:anchors`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';

function collectAnchorAttributes(node, ids, fragments) {
  for (const child of node.childNodes) {
    if (!('attrs' in child)) continue;

    for (const { name, value, prefix } of child.attrs) {
      if (prefix) continue;
      if (name === 'id') ids.add(value);
      if (name === 'href' && value.startsWith('#') && value.length > 1) {
        fragments.push(value.slice(1));
      }
    }

    collectAnchorAttributes(child, ids, fragments);
  }
}

function decodeFragment(fragment) {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment.replace(/(?:%[0-9a-f]{2})+/gi, (escapes) => {
      try {
        return decodeURIComponent(escapes);
      } catch {
        return escapes;
      }
    });
  }
}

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
  const ids = new Set();
  const fragments = [];
  collectAnchorAttributes(parse(readFileSync(file, 'utf8')), ids, fragments);
  for (const fragment of fragments) {
    checked++;
    const serializedFragment = new URL(`#${fragment}`, 'https://x/').hash.slice(1);
    if (!ids.has(serializedFragment) && !ids.has(decodeFragment(serializedFragment))) {
      broken.push(`${slug}: #${fragment}`);
    }
  }
}

for (const entry of broken) console.error(`BROKEN ${entry}`);
console.log(`${checked} anchor link diperiksa, ${broken.length} rusak.`);
process.exit(broken.length ? 1 : 0);
