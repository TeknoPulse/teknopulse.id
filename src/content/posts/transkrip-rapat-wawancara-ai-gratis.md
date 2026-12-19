---
title: 'Transkrip Rapat dan Wawancara Otomatis dengan AI Gratis'
summary: 'Gunakan Whisper lokal untuk mengubah rekaman rapat atau wawancara menjadi teks, lalu cek nama, angka, pembicara, dan bagian yang meragukan.'
metaDescription: 'Gunakan Whisper lokal untuk mengubah rekaman rapat atau wawancara menjadi teks, lalu cek nama, angka, pembicara, dan bagian yang meragukan.'
publishedAt: 2026-12-19T06:00:00+07:00
updatedAt: 2026-12-19T06:00:00+07:00
tags: ['Whisper', 'Transkripsi', 'Rapat', 'AI gratis']
category: AI
author: 'TeknoPulse Redaksi'
draft: false
coverImage: '../../assets/images/transkrip-rapat-wawancara-ai-gratis-16x9.png'
coverImageAlt: 'Mikrofon kondensor dan headphone di meja kayu, dengan laptop menampilkan ikon OpenAI'
format: 'panduan-pembaca'
source:
  - name: 'OpenAI — Petunjuk penggunaan dan lisensi Whisper'
    url: 'https://github.com/openai/whisper'
    primary: true
  - name: 'OpenAI — Daftar bahasa dalam Whisper'
    url: 'https://github.com/openai/whisper/blob/main/whisper/tokenizer.py'
    primary: true
  - name: 'OpenAI — Opsi perintah transkripsi Whisper'
    url: 'https://github.com/openai/whisper/blob/main/whisper/transcribe.py'
    primary: true
---

Rekaman bisa membantu ketika catatan rapat belum lengkap atau kamu perlu mengutip wawancara. Namun, transkrip otomatis baru berguna kalau kamu masih bisa menelusuri kalimatnya ke rekaman asli. Gunakan transkrip sebagai draf, bukan sebagai catatan yang langsung dibagikan.

**Dokumentasi terakhir dicek: 11 Desember 2026.** Proyek Whisper mendokumentasikan transkripsi lokal, mendukung bahasa Indonesia, dan merilis kode serta bobot model dengan lisensi MIT. Langkah berikut mengikuti dokumentasi proyek, bukan uji akurasi. Cek ulang petunjuk pemasangan dan format keluaran setiap 2–3 bulan.

## Siapkan rekaman dan alat

Minta izin merekam dan mengolah audio. Simpan rekaman di lokasi yang disetujui, buat salinan kerja, dan tentukan siapa yang boleh menerima hasilnya. Whisper yang dijalankan secara lokal tidak memerlukan unggahan audio ke layanan transkripsi daring. Pemasangan dan pengunduhan model tetap memerlukan akses jaringan jika paket dan model belum tersedia.

Whisper memerlukan Python dan FFmpeg. Ikuti petunjuk proyek untuk memasang FFmpeg sesuai sistem operasi. Jalankan pemasangan paket Whisper di lingkungan Python proyekmu:

```bash
python -m pip install -U openai-whisper
```

## Ubah rekaman menjadi teks dan penanda waktu

Ganti nama berkas dalam contoh berikut dengan nama rekamanmu. Pilih model multibahasa seperti `base`, bukan model dengan akhiran `.en`. Gunakan folder baru di `--output_dir` untuk setiap rekaman dan setiap kali menjalankan ulang perintah, misalnya `hasil-transkrip/rapat-tim-uji-02`. Dengan begitu, hasil lama tidak tertimpa, termasuk jika dua rekaman punya nama berkas yang sama.

```bash
whisper "rapat.mp3" --model base --language Indonesian --task transcribe --output_format all --output_dir "hasil-transkrip/rapat-tim-uji-01"
```

Sebelum menyunting, salin keluaran teks (misalnya `rapat.txt`) ke berkas terpisah seperti `rapat-suntingan.txt`, lalu edit salinannya. Gunakan berkas SRT untuk mencari waktu sebuah kutipan saat memutar ulang rekaman. Tandai bagian yang tidak jelas sebagai “[tidak terdengar]”, bukan mengisi kata yang kamu duga. Periksa ulang nama orang, angka, dan bagian saat beberapa orang bicara bersamaan. Tambahkan nama pembicara hanya setelah mengonfirmasinya dari rekaman atau catatan.

## Kapan tool ini tidak cocok

Jika kamu harus mengeluarkan transkrip verbatim untuk tujuan hukum, memerlukan identifikasi pembicara yang bisa dipertanggungjawabkan, atau rekamannya terlalu bising, siapkan pemeriksaan manusia. Bila peserta tidak mengizinkan perekaman, pakai notulen manual. Setelah transkrip disetujui, kamu bisa mengikuti [panduan merangkum catatan rapat menjadi tindak lanjut](/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/#ubah-catatan-rapat-menjadi-daftar-tindak-lanjut) untuk catatan yang memang boleh dimasukkan ke aplikasi.
