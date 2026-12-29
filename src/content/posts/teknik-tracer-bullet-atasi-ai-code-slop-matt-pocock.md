---
title: 'Teknik Tracer Bullet: Menjinakkan AI Code Slop dengan Disiplin Pemrograman Klasik'
slug: 'teknik-tracer-bullet-atasi-ai-code-slop'
summary: 'Mengapa coding agent sering menghasilkan tumpukan kode horizontal yang gagal jalan, dan bagaimana irisan vertikal (tracer bullet) plus contoh tes E2E Node.js mencegahnya.'
metaDescription: 'Cara mengatasi AI code slop dengan teknik tracer bullet dari The Pragmatic Programmer: buat irisan vertikal end-to-end plus contoh tes Node.js.'
publishedAt: 2026-10-16
updatedAt: 2026-12-29
category: Developer
tags:
  - AI Coding
  - Matt Pocock
  - Software Engineering
  - Agentic Workflows
  - Best Practices
  - TypeScript
author: 'Ardani Farisy'
draft: false
coverImage: '../../assets/images/teknik-tracer-bullet-atasi-ai-code-slop-matt-pocock-16x9.png'
coverImageAlt: 'Batang ulir baja menembus tumpukan balok kayu bercelah di atas meja kerja usang'
format: 'konteks'
faq:
  - question: 'Apa itu tracer bullet dalam pengembangan perangkat lunak?'
    answer: 'Tracer bullet adalah irisan fungsionalitas paling tipis yang menembus seluruh lapisan sistem dari ujung ke ujung. Tujuannya membuktikan satu jalur hidup lebih dulu, baru memperluas fitur, autentikasi, atau tampilan.'
  - question: 'Mengapa coding agent sering menghasilkan kode yang gagal saat pertama dijalankan?'
    answer: 'Tanpa batas lingkup, agen cenderung membangun semua lapisan sekaligus: banyak endpoint, validasi, middleware, dan UI, sebelum satu jalur pun diuji. Jika asumsi di lapisan bawah keliru, seluruh lapisan di atasnya ikut rusak.'
  - question: 'Apa bedanya irisan vertikal dan lapisan horizontal?'
    answer: 'Lapisan horizontal menyelesaikan satu tingkat sistem untuk semua fitur, misalnya semua endpoint dulu. Irisan vertikal menyelesaikan satu fitur kecil dari input sampai penyimpanan, lalu mengujinya sebelum fitur berikutnya ditulis.'
  - question: 'Apakah tes unit saja cukup untuk menahan code slop?'
    answer: 'Tes unit membantu, tetapi tracer bullet menuntut bukti bahwa jalur penuh berjalan: permintaan masuk, validasi, penyimpanan nyata, dan respons. Contoh di artikel ini memakai tes end-to-end Node.js tanpa dependensi eksternal.'
  - question: 'Kapan tracer bullet boleh diperluas?'
    answer: 'Setelah satu jalur mini lulus tes end-to-end dan ketidaksesuaian kontrak data sudah diperbaiki. Baru kemudian tambah endpoint lain, autentikasi, paginasi, atau permukaan UI.'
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

Jawaban praktisnya: minta agen membuktikan **satu jalur tipis yang hidup**, jalankan tes, baru izinkan perluasan. Jangan menilai kemajuan dari jumlah berkas yang bertambah.

Jika Anda sedang memilih asisten coding, bandingkan fitur dan paketnya di [AI untuk coding 2026](/posts/ai-terbaik-untuk-coding/). Untuk fondasi arsitektur yang lebih luas, lanjutkan ke [4 fondasi arsitektur AI untuk software engineer](/posts/64-konsep-ai-software-engineer-bagian-1/).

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

Tanda-tanda sesi sudah melaju terlalu jauh:

- Diff menyentuh banyak folder, tetapi belum ada perintah yang bisa dijalankan.
- Agen menambah abstraksi “untuk nanti” sebelum jalur pertama lulus.
- Tes yang ditulis hanya memeriksa fungsi murni, bukan penyimpanan atau HTTP.
- Anda belum bisa menjelaskan, dalam satu kalimat, jalur mana yang sudah terbukti.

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
4. Setelah hijau, baru perluas ke endpoint lain, auth, pagination, atau tampilan UI tambahan. Sebelum menerima perluasan UI dari coding agent, jalankan [checklist uji UI sebelum merge hasil coding agent](/posts/open-ui-referensi-animasi-coding-agent/).

Matt Pocock juga menekankan langkah berikutnya: setelah satu irisan teruji, pindah ke irisan berikutnya dengan konteks yang segar. Itu mencegah agen menumpuk asumsi dari fitur yang belum selesai.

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

Simpan berkas itu, jalankan `node tracer-order-e2e.mjs`, dan pastikan keluarannya `PASS` sebelum meminta agen menambah `GET /orders` atau halaman daftar. Jika tes gagal, perbaiki jalur pertama. Jangan menambah fitur di atas jalur yang belum hidup.

## 4. Studi Kasus Matt Pocock: Fitur Sistem Berkas

Pola yang sama dipakai Matt Pocock saat menambahkan fitur _"Reveal in File System"_ (Issue #161) pada editor videonya. Alih-alih langsung menyuruh agen memasang menu konteks di empat tempat UI sekaligus, ia memecahnya:

1. **Tracer bullet:** Buat satu endpoint backend yang memanggil Windows Explorer dari WSL, lalu sambungkan ke **satu** tombol uji di UI dan verifikasi langsung.
2. Baru setelah jembatan WSL → Windows terbukti jalan, tambahkan tombolnya ke menu konteks video, dropdown editor, dan sidebar.

Pelajarannya untuk tim kecil: permukaan UI yang banyak bukan bukti fitur selesai. Bukti selesai adalah satu jalur yang bisa Anda klik atau panggil, lalu amati hasilnya di sistem nyata.

## 5. Cara memecah tugas sebelum agen mulai menulis

Sebelum membuka sesi coding, tulis irisan pertama dalam format ini:

```text
Fitur besar: kelola pesanan
Irisan pertama: POST /orders menyimpan 1 pesanan valid ke penyimpanan nyata
Bukti selesai: tes E2E 201 + data tertulis, dan 400 untuk qty tidak valid
Yang ditunda: auth, daftar pesanan, UI, pagination, rate limit
Larangan: jangan membuat folder atau abstraksi untuk fitur yang ditunda
```

Jika agen mulai menulis middleware atau komponen yang tidak dibutuhkan irisan pertama, hentikan dan kembalikan ke bukti selesai. Review menjadi lebih pendek karena Anda hanya membaca jalur yang seharusnya ada.

## 6. Prompt Siap Pakai untuk Menahan Laju Agen AI

Sisipkan aturan ini di berkas instruksi proyek (`AGENTS.md`, `CLAUDE.md`, atau system prompt agen Anda):

> **Tracer Bullets Rule:**  
> _"When building features, do not build horizontal layers in isolation. Build a tiny, end-to-end slice of the feature first that touches all layers (from UI/API down to data storage). Write and run an automated end-to-end test for that single slice before expanding to other endpoints, edge cases, or UI surfaces."_

Tambahkan juga batas selesai yang bisa dicek manusia:

```text
Jangan menyatakan fitur selesai hanya karena kode sudah tertulis.
Fitur irisan pertama selesai hanya jika:
1. perintah tes end-to-end sudah dijalankan,
2. keluarannya dilampirkan,
3. tidak ada lapisan tambahan di luar irisan yang diminta.
```

Agen yang terbiasa menyenangkan pengguna bisa mengaku selesai terlalu cepat. Disiplin tracer bullet memindahkan bukti dari nada jawaban ke tes yang benar-benar jalan.

## 7. Kapan tracer bullet tidak menggantikan desain

Irisan tipis bukan alasan mengabaikan batas keamanan. Jika jalur pertama menyentuh data pelanggan, autentikasi, atau pembayaran, irisan itu harus memakai data uji dan lingkungan terpisah. Jangan menembus produksi hanya demi “melihat jalur hidup”.

Tracer bullet juga tidak menggantikan pemahaman kontrak data. Ia justru memaksa kontrak itu ketahuan lebih awal. Setelah beberapa irisan hijau, barulah rapikan pola yang berulang. Untuk risiko agen yang mengeksekusi langkah di luar niat awal, baca [keamanan swarm agen AI](/posts/keamanan-swarm-agen-ai-hugging-face/).

Jika Anda ingin memahami fondasi arsitektur LLM, RAG, dan agen AI secara lebih luas, lanjutkan ke [4 Fondasi Arsitektur AI untuk Software Engineer (Bagian 1)](/posts/64-konsep-ai-software-engineer-bagian-1/).
