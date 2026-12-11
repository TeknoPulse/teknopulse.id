---
title: 'Teknik Tracer Bullet: Menjinakkan AI Code Slop dengan Disiplin Pemrograman Klasik'
slug: 'teknik-tracer-bullet-atasi-ai-code-slop'
summary: 'Mengapa coding agent sering menghasilkan tumpukan kode horizontal yang gagal jalan, dan bagaimana irisan vertikal (tracer bullet) plus contoh tes E2E Node.js mencegahnya.'
metaDescription: 'Cara mengatasi AI code slop dengan teknik tracer bullet dari The Pragmatic Programmer: buat irisan vertikal end-to-end plus contoh tes Node.js.'
publishedAt: 2026-10-16
updatedAt: 2026-12-11
category: Developer
tags:
  - AI Coding
  - Matt Pocock
  - Software Engineering
  - Agentic Workflows
  - Best Practices
  - TypeScript
author: 'TeknoPulse Redaksi'
draft: false
coverImage: '../../assets/images/teknik-tracer-bullet-atasi-ai-code-slop-matt-pocock-16x9.png'
coverImageAlt: 'Batang ulir baja menembus tumpukan balok kayu bercelah di atas meja kerja usang'
format: 'konteks'
source:
  - name: 'AI Hero — Tracer Bullets: Keeping AI Slop Under Control'
    url: 'https://www.aihero.dev/tracer-bullets'
    primary: true
  - name: 'The Pragmatic Programmer (20th Anniversary Edition)'
    url: 'https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/'
    primary: true
---

_Catatan: Artikel ini mengulas penerapan konsep Tracer Bullets dari buku The Pragmatic Programmer dan panduan Matt Pocock (AI Hero) pada coding agent, disertai contoh irisan vertikal dan tes end-to-end buatan TeknoPulse yang dapat dijalankan langsung di Node.js._

Pernahkah Anda meminta _coding agent_ membangun fitur baru, lalu beberapa menit kemudian mendapati ratusan baris kode baru yang tampak rapi namun langsung gagal saat pertama kali dijalankan?

Pola itu sering terjadi ketika agen dibiarkan membangun **semua lapisan sekaligus tanpa verifikasi awal**: skema database, puluhan endpoint API, middleware auth, _rate limiting_, dan komponen UI ditulis dalam satu tarikan napas. Begitu dites, koneksi penyimpanan atau kontrak data di lapisan paling bawah ternyata keliru, sehingga seluruh lapisan di atasnya ikut rusak.

Andrew Hunt dan David Thomas dalam _The Pragmatic Programmer_ menyebut situasi ini **"outrunning your headlights"** — melaju lebih cepat daripada jangkauan lampu sorot mobil di malam hari. Matt Pocock di [AI Hero](https://www.aihero.dev/tracer-bullets) mengangkat kembali solusi klasiknya untuk era coding agent: **Tracer Bullets**.

## 1. Anatomi "AI Slop": Jebakan Lapisan Horizontal

Tanpa batasan lingkup yang jelas, coding agent cenderung mengerjakan fitur secara **horizontal**:

```text
Pendekatan Horizontal (Rawan Code Slop):
┌────────────────────────────────────────────────────────┐
│ Lapisan 1: 10 Endpoint API & Router                    │
├────────────────────────────────────────────────────────┤
│ Lapisan 2: Skema Validasi & DTO                        │
├────────────────────────────────────────────────────────┤
│ Lapisan 3: Middleware Auth & Rate Limiting             │
├────────────────────────────────────────────────────────┤
│ Lapisan 4: Driver Database / Storage (Titik Gagal!)    │
└────────────────────────────────────────────────────────┘
Semua lapisan ditulis bersamaan sebelum satu jalur pun terbukti jalan.
```

Akibatnya, beban review berpindah ke manusia: developer harus menyisir ratusan baris diff hanya untuk menemukan bahwa asumsi di lapisan terbawah tidak cocok.

## 2. Solusi Pragmatis: Irisan Vertikal Tipis (_Vertical Slices_)

Dalam pengembangan perangkat lunak, **tracer bullet** adalah satu irisan fungsionalitas paling tipis yang menembus **seluruh lapisan sistem dari ujung ke ujung (_end-to-end_)**:

```text
Pendekatan Tracer Bullet (Vertikal Tipis):
   HTTP Request / UI Trigger
              │
              ▼
        Endpoint API (1 rute)
              │
              ▼
        Validasi Bisnis
              │
              ▼
      Penyimpanan Data
              │
              ▼
  [Tes Otomatis E2E Lulus!] ──► Jalur terbukti hidup, baru perluas fitur.
```

Siklus kerjanya empat langkah:

1. Bangun **satu** jalur mini yang menyentuh input, validasi, dan penyimpanan nyata.
2. Jalankan tes end-to-end otomatis segera setelah jalur pertama selesai.
3. Perbaiki ketidaksesuaian kontrak data atau environment sedini mungkin.
4. Setelah hijau, baru perluas ke endpoint lain, auth, pagination, atau tampilan UI tambahan.

## 3. Contoh Reproduksi: Irisan Vertikal `POST /orders` + Tes E2E (Node.js)

Sebagai pembanding konkret dari studi kasus editor video Windows/WSL milik Matt Pocock, berikut contoh irisan vertikal netral yang kami susun dan uji langsung di Node.js tanpa dependensi eksternal. Tujuannya membuktikan satu jalur penuh (**HTTP → validasi → tulis berkas JSON → respons HTTP**) sebelum menulis fitur auth, daftar pesanan, atau antarmuka web:

```javascript
// tracer-order-e2e.mjs — jalankan dengan: node tracer-order-e2e.mjs
import http from 'node:http';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'tracer-'));
const dbPath = join(dir, 'orders.json');
writeFileSync(dbPath, '[]');

// Irisan vertikal minimal: 1 endpoint, validasi inti, dan persistensi nyata
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/orders') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      const { item, qty } = JSON.parse(body || '{}');
      if (!item || typeof qty !== 'number' || qty <= 0) {
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'item dan qty > 0 wajib diisi' }));
      }
      const rows = JSON.parse(readFileSync(dbPath, 'utf8'));
      const order = { id: rows.length + 1, item, qty };
      rows.push(order);
      writeFileSync(dbPath, JSON.stringify(rows));
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify(order));
    });
    return;
  }
  res.writeHead(404).end();
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

// Uji 1: jalur sukses menembus HTTP → validasi → file JSON
const r1 = await fetch(`${base}/orders`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ item: 'Kopi Susu', qty: 2 }),
});
assert.equal(r1.status, 201);
assert.deepEqual(await r1.json(), { id: 1, item: 'Kopi Susu', qty: 2 });
assert.equal(JSON.parse(readFileSync(dbPath, 'utf8')).length, 1);

// Uji 2: jalur gagal (qty <= 0) ditolak sebelum menyentuh storage
const r2 = await fetch(`${base}/orders`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ item: 'Kopi Susu', qty: 0 }),
});
assert.equal(r2.status, 400);

server.close();
rmSync(dir, { recursive: true, force: true });
console.log('PASS: 2/2 tracer-bullet E2E assertions (201 persisted + 400 invalid qty)');
```

Hasil aktual saat dijalankan di lingkungan uji Node.js:

```text
PASS: 2/2 tracer-bullet E2E assertions (201 persisted + 400 invalid qty)
```

Dalam kurang dari 60 baris, seluruh jalur krusial sudah terbukti berjalan dan punya tes regresi. Ketika Anda nanti mengganti berkas JSON dengan PostgreSQL atau menambahkan middleware autentikasi, dua tes E2E yang sama langsung memberi tahu jika ada kontrak yang pecah.

## 4. Studi Kasus Matt Pocock: Fitur Sistem Berkas

Pola yang sama dipakai Matt Pocock saat menambahkan fitur _"Reveal in File System"_ (Issue #161) pada editor videonya. Alih-alih langsung menyuruh agen memasang menu konteks di empat tempat UI sekaligus, ia memecahnya:

1. **Tracer bullet:** Buat satu endpoint backend yang memanggil Windows Explorer dari WSL, lalu sambungkan ke **satu** tombol uji di UI dan verifikasi langsung.
2. Baru setelah jembatan WSL → Windows terbukti jalan, tambahkan tombolnya ke menu konteks video, dropdown editor, dan sidebar.

## 5. Prompt Siap Pakai untuk Menahan Laju Agen AI

Sisipkan aturan ini di berkas instruksi proyek (`AGENTS.md`, `CLAUDE.md`, atau system prompt agen Anda):

> **Tracer Bullets Rule:**  
> _"When building features, do not build horizontal layers in isolation. Build a tiny, end-to-end slice of the feature first that touches all layers (from UI/API down to data storage). Write and run an automated end-to-end test for that single slice before expanding to other endpoints, edge cases, or UI surfaces."_

Jika Anda ingin memahami fondasi arsitektur LLM, RAG, dan agen AI secara lebih luas, lanjutkan ke [4 Fondasi Arsitektur AI untuk Software Engineer (Bagian 1)](/posts/64-konsep-ai-software-engineer-bagian-1/).
