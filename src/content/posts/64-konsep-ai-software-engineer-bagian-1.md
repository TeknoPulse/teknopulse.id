---
title: '4 Fondasi Arsitektur AI untuk Software Engineer (Seri 64 Konsep, Bagian 1)'
slug: '64-konsep-ai-software-engineer-bagian-1'
summary: 'Bagian pertama seri 64 konsep AI: dekonstruksi 4 pilar inti (LLM, ML vs GenAI, RAG, dan agen AI) lengkap dengan contoh retrieval RAG Node.js yang bisa dijalankan lokal.'
metaDescription: 'Bagian 1 seri 64 konsep AI untuk software engineer: bedah LLM, ML vs GenAI, RAG, dan agen AI, plus contoh skrip retrieval RAG Node.js siap uji.'
publishedAt: 2026-10-06
updatedAt: 2026-12-11
category: Developer
tags:
  - System Design One
  - AI Architecture
  - LLM
  - RAG
  - AI Agents
  - Software Engineering
author: 'TeknoPulse Redaksi'
draft: false
coverImage: '../../assets/images/64-konsep-ai-software-engineer-bagian-1-16x9.png'
coverImageAlt: 'Laptop menampilkan kode di meja kayu, ditemani diagram arsitektur, sticky notes warna-warni, buku catatan, mug, dan keyboard eksternal'
source:
  - name: 'System Design One — 64 AI Concepts Every Software Engineer Should Know'
    url: 'https://newsletter.systemdesign.one/p/ai-concepts-explained-for-beginners'
    primary: true
---

_Catatan cakupan: Artikel ini adalah **Bagian 1** dari rangkaian pembahasan konsep AI untuk insinyur perangkat lunak, merangkum empat pilar fondasi dari edisi System Design One (#187, 5 Oktober 2026) karya Neo Kim — bukan daftar sekaligus seluruh 64 konsep dalam satu halaman. Bagian ini juga dilengkapi contoh eksperimen retrieval RAG minimal yang dapat langsung dijalankan di Node.js._

Bagi sebagian besar pengguna akhir, berinteraksi dengan kecerdasan buatan terasa seperti kotak hitam: Anda mengetik pertanyaan, dan dalam beberapa detik jawaban muncul di layar.

Namun, bagi seorang _software engineer_, sistem itu harus didekonstruksi menjadi komponen yang dapat diukur, diuji, dan dibatasi kegagalannya: **apa yang sebenarnya terjadi di antara input pengguna dan respons yang dikembalikan model?**

Di bagian pertama ini, kita fokus pada empat fondasi yang paling sering muncul di produksi: **LLM**, **perbedaan ML/Deep Learning vs Generative AI**, **RAG**, dan **perbedaan alur kerja statis vs agen AI**.

## 1. LLM (Large Language Models): Prediksi Token, Bukan Kesadaran

Model bahasa besar (_LLM_) pada intinya adalah model probabilistik yang dilatih di atas korpus besar untuk memprediksi token berikutnya:

- **Mekanisme Kerja:** Teks input dipecah menjadi potongan kecil bernama token (kata, suku kata, atau tanda baca). Model memilih token lanjutan berdasarkan bobot numerik internal (_weights_) yang dipelajari saat pelatihan.
- **Analogi Autocomplete Ponsel:** Saat Anda mengetik _"Sampai jumpa,"_, papan ketik ponsel menyarankan _"nanti."_ LLM membawa gagasan ini ke skala besar untuk merangkai penjelasan, ringkasan, dan kode program.
- **Jebakan di Produksi:** Mempercayai kode atau jawaban model hanya karena kalimatnya terdengar meyakinkan (_confident hallucination_). Selalu verifikasi dengan tes otomatis (_automated tests_) dan dokumentasi resmi pustaka sebelum mengirim perubahan ke produksi.

## 2. Generative AI vs Machine Learning Konvensional

Banyak tim pemula mencampuradukkan antara Machine Learning (ML), Deep Learning, dan Generative AI, padahal memilih jenis model yang keliru langsung menaikkan biaya dan latensi:

- **Machine Learning:** Model belajar mengenali pola dari data berlabel/tak berlabel tanpa aturan manual yang kaku (misalnya klasifikasi spam atau prediksi churn).
- **Deep Learning:** Cabang ML yang memanfaatkan jaringan syaraf tiruan berlapis banyak (_multi-layer neural networks_) untuk fitur kompleks seperti citra atau audio.
- **Generative AI:** Kategori model yang menghasilkan keluaran baru (teks, kode, audio, gambar) dari distribusi probabilitas data latih.
- **Aturan Praktis:** Jika masalah Anda murni klasifikasi terstruktur dari data tabular dengan ratusan ribu baris per hari, model ML klasik (seperti gradient boosted trees) sering kali jauh lebih murah, cepat, dan stabil dibanding memanggil LLM.

## 3. RAG (Retrieval-Augmented Generation): Ujian Buka Buku untuk LLM

Pengetahuan bawaan LLM berhenti pada batas waktu data latihnya (_training cutoff_) dan tidak mencakup dokumen internal perusahaan Anda. Melatih ulang model setiap kali kebijakan internal berubah tidak realistis dari sisi biaya maupun waktu.

Arsitektur **RAG** menyelesaikan hal ini dengan memisahkan **penyimpanan fakta** dari **kemampuan berbahasa**:

- **Mekanisme Kerja:** Saat pengguna bertanya, lapisan _retriever_ lebih dulu mencari petikan dokumen paling relevan dari indeks internal (pencarian kata kunci, indeks vektor/semantik, atau gabungan hibrida), lalu menyematkan petikan itu ke dalam prompt sebagai bukti rujukan.
- **Analogi Ujian Buka Buku:** Alih-alih menghafal seluruh panduan perusahaan, sistem mencari halaman yang relevan lebih dulu sebelum menyusun jawaban.
- **Titik Kegagalan Kritis:** RAG tetap menghasilkan jawaban salah jika _retriever_ menarik dokumen kebijakan versi lama, melewatkan pengecualian, atau memaksa model menjawab meski tidak ada dokumen yang cocok.

### Contoh Reproduksi: Lapisan Retrieval RAG + Guardrail Nol Dependensi (Node.js)

Untuk melihat inti RAG tanpa langsung memasang database vektor, jalankan skrip Node.js berikut secara lokal. Skrip ini mensimulasikan korpus kebijakan HR, menghitung kecocokan token pertanyaan, dan menerapkan ambang batas (`minScore = 0.2`) agar sistem menolak menjawab jika bukti tidak ditemukan:

```javascript
// rag-mini.mjs — jalankan dengan: node rag-mini.mjs
const docs = [
  {
    id: 'cuti-2026',
    text: 'Karyawan tetap berhak atas 12 hari cuti tahunan setelah masa kerja 12 bulan. Pengajuan cuti minimal 3 hari kerja sebelumnya lewat portal HR.',
  },
  {
    id: 'reimburse-2026',
    text: 'Klaim reimburse transportasi dan makan dinas wajib melampirkan struk asli maksimal 7 hari setelah perjalanan selesai.',
  },
  {
    id: 'wfh-2026',
    text: 'Kerja jarak jauh (WFH) diizinkan maksimal 2 hari per minggu dengan persetujuan manajer langsung.',
  },
];

const tokenize = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

function retrieve(query, corpus, minScore = 0.2) {
  const qTokens = new Set(tokenize(query));
  const scored = corpus
    .map((doc) => {
      const dTokens = new Set(tokenize(doc.text));
      const overlap = [...qTokens].filter((t) => dTokens.has(t)).length;
      const score = qTokens.size ? overlap / qTokens.size : 0;
      return { ...doc, score: Number(score.toFixed(2)) };
    })
    .sort((a, b) => b.score - a.score);

  if (!scored.length || scored[0].score < minScore) {
    return { found: false, answer: 'Data tidak ditemukan di dokumen internal.', top: scored[0] };
  }
  return { found: true, top: scored[0] };
}

console.log('Q1:', JSON.stringify(retrieve('batas waktu pengajuan cuti tahunan', docs)));
console.log('Q2:', JSON.stringify(retrieve('syarat klaim reimburse transportasi', docs)));
console.log('Q3:', JSON.stringify(retrieve('besaran tunjangan parkir kendaraan listrik', docs)));
```

Hasil aktual saat dijalankan di Node.js:

```text
Q1: {"found":true,"top":{"id":"cuti-2026","text":"Karyawan tetap berhak atas 12 hari cuti tahunan setelah masa kerja 12 bulan. Pengajuan cuti minimal 3 hari kerja sebelumnya lewat portal HR.","score":0.6}}
Q2: {"found":true,"top":{"id":"reimburse-2026","text":"Klaim reimburse transportasi dan makan dinas wajib melampirkan struk asli maksimal 7 hari setelah perjalanan selesai.","score":0.75}}
Q3: {"found":false,"answer":"Data tidak ditemukan di dokumen internal.","top":{"id":"cuti-2026","text":"...","score":0}}
```

Perhatikan **Q3**: meskipun ada dokumen di indeks, skornya `0` (di bawah `minScore`), sehingga lapisan retrieval langsung mengembalikan `found: false` sebelum LLM sempat mengarang jawaban. Di produksi, Anda dapat mengganti fungsi skor ini dengan BM25 + embedding vektor (hibrida), tetapi prinsip _threshold_ dan penolakan saat bukti kosong tetap sama.

## 4. Agen AI vs Alur Kerja Statis (Agentic Workflows)

Batas antara otomasi biasa dan agen AI terletak pada **derajat otonomi memilih langkah berikutnya**:

- **Alur Kerja Statis (_Fixed Workflow_):** Urutan langkah sudah dikunci di kode (misalnya: _ringkas tiket → klasifikasikan kategori → teruskan ke tim X_). Mudah diuji dan biayanya terprediksi.
- **Agen AI (_AI Agent_):** Diberikan tujuan dan daftar perkakas (_tools_). Agen membaca error, memutuskan file mana yang perlu dibaca, mengubah kode, menjalankan tes, dan mengulang sampai syarat selesai terpenuhi.
- **Pengaman Wajib:** Batasi izin akses (_least privilege_), pasang batas iterasi/biaya token, dan wajibkan persetujuan manusia (_human-in-the-loop_) untuk aksi permanen seperti menghapus data, mengirim email eksternal, atau transaksi finansial.

## Pelajaran Praktis bagi Pengembang

1. **Mulai dari arsitektur paling sederhana:** Jangan langsung membangun agen multi-langkah jika pencarian RAG + satu panggilan model sudah menyelesaikan 90% kebutuhan.
2. **Pisahkan evaluasi retrieval dan evaluasi jawaban:** Dalam RAG, ukur dulu apakah dokumen yang benar berhasil ditarik (recall@k) sebelum menyalahkan prompt LLM.
3. **Kunci perilaku di tes otomatis:** Perlakukan keluaran AI seperti kode dari kontributor baru — wajib lolos lint, typecheck, dan tes integrasi.

Untuk menerapkan disiplin verifikasi cepat saat memakai coding agent, lanjutkan ke [teknik tracer bullet untuk menahan AI code slop](/posts/teknik-tracer-bullet-atasi-ai-code-slop/).
