// Submit URL yang berubah ke IndexNow (Bing, Yandex, Seznam, Naver).
//
// Google tidak memakai IndexNow, tetapi Bing dipakai sebagian pengguna dan
// beberapa mesin AI. Ahrefs menandai "changed pages not submitted to IndexNow"
// karena tidak ada submission setelah deploy.
//
// Kunci IndexNow disimpan sebagai berkas publik `public/<key>.txt`; isinya
// kunci itu sendiri. Protokol memverifikasi dengan mengambil
// `https://<host>/<key>.txt`, jadi berkas harus sudah live sebelum submit.
//
// Pakai setelah deploy:
//   pnpm indexnow
//   pnpm indexnow -- --dry-run
//   pnpm indexnow -- https://teknopulse.id/posts/slug-baru/
//
// Butuh `dist/sitemap-0.xml` (hasil `pnpm build`). Tanpa argumen URL, semua
// URL di sitemap dikirim.

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const SITE = 'https://teknopulse.id';
const PUBLIC_DIR = path.resolve('public');
const SITEMAP = path.resolve('dist/sitemap-0.xml');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_RE = /^[a-f0-9]{32}\.txt$/;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const explicitUrls = args.filter((arg) => /^https?:\/\//.test(arg));

function findKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
  const files = readdirSync(PUBLIC_DIR).filter((name) => KEY_RE.test(name));
  if (files.length === 0) {
    throw new Error(`Tidak ada kunci IndexNow di ${PUBLIC_DIR} (nama: <32 hex>.txt)`);
  }
  if (files.length > 1) {
    throw new Error(`Ada lebih dari satu kunci IndexNow di ${PUBLIC_DIR}: ${files.join(', ')}`);
  }
  const file = files[0];
  const key = readFileSync(path.join(PUBLIC_DIR, file), 'utf8').trim();
  if (`${key}.txt` !== file) {
    throw new Error(`Isi ${file} harus sama dengan nama berkas tanpa .txt`);
  }
  return key;
}

function readSitemapUrls() {
  if (!existsSync(SITEMAP)) {
    throw new Error(`${SITEMAP} tidak ada — jalankan \`pnpm build\` dulu`);
  }
  const xml = readFileSync(SITEMAP, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

const key = findKey();
const keyLocation = `${SITE}/${key}.txt`;
const urls = explicitUrls.length > 0 ? explicitUrls : readSitemapUrls();

if (urls.length === 0) {
  console.log('Tidak ada URL untuk dikirim.');
  process.exit(0);
}

const payload = {
  host: new URL(SITE).host,
  key,
  keyLocation,
  urlList: urls,
};

console.log(`${urls.length} URL → ${ENDPOINT} (kunci ${keyLocation})`);
if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

// IndexNow: 200/202 = diterima, 422 = kunci/URL tidak valid, 429 = terlalu sering.
const body = await response.text().catch(() => '');
console.log(`HTTP ${response.status} ${response.statusText}${body ? ` — ${body.trim()}` : ''}`);
process.exit(response.ok ? 0 : 1);
