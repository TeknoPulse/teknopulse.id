---
title: 'Open UI: Referensi Animasi untuk Coding Agent dan Prompt 5 Stack'
slug: 'open-ui-referensi-animasi-coding-agent'
summary: 'Open UI (21ar/open-ui dan openui.lol) menyediakan 2.475 rekaman interaksi aplikasi nyata dan panduan DESIGN.md sebagai referensi coding agent. Simak cara pakai, template prompt 5 stack, harga MCP, dan catatan lisensinya.'
metaDescription: 'Panduan Open UI (21ar/open-ui & openui.lol) untuk Claude Code, Codex, dan Cursor: prompt siap tempel 5 stack, harga MCP, dan catatan lisensinya.'
publishedAt: 2026-12-29T00:00:00+08:00
updatedAt: 2026-12-29T00:00:00+08:00
tags: ['Open UI', 'UI Animation', 'Coding Agent', 'Claude Code', 'Cursor', 'Codex', 'MCP']
category: 'Developer'
author: 'Ardani Farisy'
draft: false
noindex: false
coverImage: '../../assets/images/open-ui-referensi-animasi-coding-agent.png'
coverImageAlt: 'Ilustrasi antarmuka aplikasi modern dengan kurva gerak transisi dan panel prompt coding agent di latar gelap'
ogImage: '../../assets/images/open-ui-referensi-animasi-coding-agent.png'
format: 'panduan-pembaca'
source:
  - name: 'GitHub 21ar/open-ui (dicek 29 Desember 2026)'
    url: 'https://github.com/21ar/open-ui'
    primary: true
  - name: '21ar/open-ui README.md (dicek 29 Desember 2026)'
    url: 'https://github.com/21ar/open-ui/blob/main/README.md'
    primary: true
  - name: '21ar/open-ui AI.md (dicek 29 Desember 2026)'
    url: 'https://github.com/21ar/open-ui/blob/main/AI.md'
    primary: true
  - name: '21ar/open-ui guides/index.json (dicek 29 Desember 2026)'
    url: 'https://github.com/21ar/open-ui/blob/main/guides/index.json'
    primary: true
  - name: '21ar/open-ui tools/README.md (dicek 29 Desember 2026)'
    url: 'https://github.com/21ar/open-ui/blob/main/tools/README.md'
    primary: true
  - name: 'GitHub Issue #6 pada 21ar/open-ui (dibuka 28 Desember 2026)'
    url: 'https://github.com/21ar/open-ui/issues/6'
    primary: true
  - name: 'Open UI Explore di openui.lol (dicek 29 Desember 2026)'
    url: 'https://openui.lol/explore'
    primary: true
  - name: 'Open UI Plans dan Harga di openui.lol (dicek 29 Desember 2026)'
    url: 'https://openui.lol/plans'
    primary: true
  - name: 'Open UI Integrations dan MCP di openui.lol (dicek 29 Desember 2026)'
    url: 'https://openui.lol/integrations'
    primary: true
  - name: 'Open UI Terms of Service di openui.lol (28 Desember 2026)'
    url: 'https://openui.lol/terms'
    primary: true
  - name: '60fps.design Terms of Service (21 November 2026)'
    url: 'https://60fps.design/terms'
    primary: false
  - name: 'DEV Community: Open UI is a goldmine with a license problem'
    url: 'https://dev.to/sh20raj/2400-real-app-interactions-one-designmd-each-open-ui-is-a-goldmine-with-a-license-problem-5eoa'
    primary: false
  - name: 'GitHub khodossss/open-ui-mcp (MCP komunitas)'
    url: 'https://github.com/khodossss/open-ui-mcp'
    primary: false
faq:
  - question: 'Apa itu Open UI (21ar/open-ui)?'
    answer: 'Open UI adalah repositori GitHub berisi 2.475 rekaman interaksi antarmuka dari 503 aplikasi nyata lengkap dengan panduan DESIGN.md dan AI.md. Coding agent bisa membaca katalog ini untuk mempelajari pola transisi lalu mengadaptasinya ke komponen milikmu.'
  - question: 'Apakah Open UI gratis dan berlisensi open-source?'
    answer: 'Repositori 21ar/open-ui bisa diakses gratis di GitHub, dan browsing di openui.lol gratis setelah login. Namun repositori ini tidak memiliki file LICENSE, jadi statusnya bukan open-source berlisensi permisif. Gunakan hanya untuk belajar pola interaksi, bukan menyalin aset atau desain.'
  - question: 'Kenapa tidak disarankan langsung git clone repo 21ar/open-ui?'
    answer: 'Repositori ini memuat 2.475 file video MP4 dengan ukuran sekitar 4,83 GB, working tree sekitar 5,3 GB, dan total folder clone penuh termasuk `.git` sekitar 10,7 GB. Lebih aman memakai git sparse checkout atau mengambil file spesifik saja sesuai panduan di AI.md.'
  - question: 'Apakah Open UI resmi mendukung React Native, Flutter, atau Jetpack Compose?'
    answer: 'Di README.md dan AI.md, hanya pola netral-framework yang dibahas dan field Prompt di shots.json memakai SwiftUI. Adaptasi ke React Native, React + Framer Motion, Flutter, dan Jetpack Compose adalah panduan praktis berbasis pola interaksi yang sama.'
  - question: 'Berapa biaya akses MCP resmi di openui.lol?'
    answer: 'Per 29 Desember 2026 (WITA), endpoint MCP resmi openui.lol/api/mcp memerlukan paket Plus (normal $9,99/bulan, promo $4,99/bulan, 1.500 call/hari) atau Pro (normal $14,99/bulan, promo $7,49/bulan, 5.000 call/hari). Paket Free tidak mendapat kuota MCP.'
  - question: 'Bagaimana status isu hak cipta dan Issue #6 di Open UI?'
    answer: 'Pada 28 Desember 2026, seorang pengguna membuka Issue #6 yang menuduh konten video berasal dari 60fps.design dengan watermark dihapus. Hingga 29 Desember 2026 (WITA), isu ini masih terbuka tanpa tanggapan maintainer, sehingga statusnya adalah tuduhan terbuka dan bukan vonis.'
---

**Open UI (`21ar/open-ui`)** adalah repositori GitHub berisi **2.475 rekaman interaksi antarmuka dari 503 aplikasi nyata** yang dipasangkan dengan file `DESIGN.md` dan `AI.md` agar bisa dipelajari oleh coding agent seperti Claude Code, Codex, dan Cursor. Dengan memberi rujukan pola gerak konkret sebelum agent menulis kode, kamu bisa mengurangi hasil animasi AI yang kaku atau generik. Seluruh data di panduan ini merujuk pada snapshot verifikasi tanggal **29 Desember 2026 (WITA)**.

## Poin Penting

- **Koleksi besar siap dibaca agent:** Di `library/index/*.json` tercatat 2.475 rekaman (2.177 Shots, 99 App Sites, 199 Motion), 503 aplikasi, 24 kategori, 116 filter, dan 124 motion tags.
- **Standar resmi repo memakai 2 contoh pembanding:** Baik `README.md` maupun `AI.md` meminta agent memilih dua contoh relevan (satu yang paling mirip, satu yang menangani batasan berbeda), bukan menyalin satu aplikasi mentah-mentah.
- **Jangan langsung `git clone` penuh:** Total file MP4 sekitar 4,83 GB, working tree sekitar 5,3 GB, dan total folder clone penuh termasuk `.git` sekitar 10,7 GB. Pakai sparse checkout atau ambil file per indeks (`guides/index.json`).
- **Akses galeri web dan MCP di `openui.lol`:** Browsing di web gratis setelah login, tetapi endpoint MCP resmi butuh paket Plus (normal $9,99/bulan, promo $4,99/bulan) atau Pro (normal $14,99/bulan, promo $7,49/bulan).
- **Waspadai status lisensi dan Issue #6:** Repo tidak memiliki file `LICENSE` (`license: null`), ketentuan `openui.lol` melarang penyalinan massal aset, dan saat ini ada tuduhan terbuka di Issue #6 yang belum dibalas maintainer.

## Apa Itu Open UI dan Kenapa Relevan untuk Coding Agent?

Saat kamu meminta [AI untuk coding](/posts/ai-terbaik-untuk-coding/) seperti Claude Code, Codex, atau Cursor membuat transisi modal, gesture tarik, atau perubahan kartu, hasilnya sering terlihat standar. Masalahnya bukan pada kemampuan menulis sintaks, melainkan karena prompt teks saja jarang menjelaskan detail mikro: apa pemicu interaksi, elemen mana yang tetap diam sebagai jangkar, dan bagaimana transisi berhenti secara natural.

Di sinilah `21ar/open-ui` masuk. Repositori yang dibuat pada 21 Desember 2026 oleh akun GitHub `21ar` (display name "AR", author commit "Abhijeet Randhawa") ini dengan cepat menarik perhatian developer. Pada snapshot 29 Desember 2026 pukul 00:01 WITA, repo ini sudah mengumpulkan **5.900 stars** dan **600 forks** dengan 14 commit di branch `main` (commit terakhir `9cb21bd` pada 24 Desember 2026, tanpa release resmi dan dengan tab Discussions nonaktif).

Alih-alih sekadar folder video, Open UI menyusun katalog terstruktur yang mudah ditelusuri oleh agent:

1. **Indeks panduan di `guides/index.json`:** Penting diketahui, indeks utama panduan berada di `guides/index.json`, bukan `index.json` di root repo. File ini memuat 4 key utama: `apps` (753), `entries` (2.978 dengan key `reference_code` 10 digit), `images` (3.501), dan `legacy_entries` (2.978).
2. **Metadata koleksi di `library/index/*.json`:** Terbagi menjadi `shots.json` (2.177 entri), `appsites.json` (99 entri), `motion.json` (199 entri), dan `apps.json` (503 aplikasi). Di README, koleksinya diringkas sebagai _"2,400+ UI interactions from 500+ apps"_.
3. **Panduan khusus agent di `AI.md`:** Berisi aturan agar agent tidak asal menebak angka teknis. File ini secara eksplisit mengingatkan: _"Avoid claiming exact typefaces, easing curves, perceptual contrast or timings from these measurements alone."_ Agent diarahkan untuk memeriksa rekaman video guna mengestimasi titik _start_, _peak_, dan _settle_, lalu memisahkan fase _gesture tracking_ (saat jari atau kursor masih menggerakkan elemen) dari _release animation_ (setelah dilepas).

Pendekatan ini sejalan dengan disiplin [teknik tracer bullet untuk mengatasi AI code slop](/posts/teknik-tracer-bullet-atasi-ai-code-slop/): daripada meminta AI menghasilkan animasi rumit sekaligus dalam satu tebakan, kamu memaksa agent membaca referensi terukur dan memverifikasi satu perilaku dulu.

## Perbandingan Akses: Repo GitHub `21ar/open-ui` vs Galeri `openui.lol`

Selain repositori GitHub, tersedia juga galeri web di `openui.lol` yang dioperasikan oleh NRTH Inc. (Vancouver, Kanada). Perlu dicatat secara jujur, sumber publik yang diverifikasi tidak menyatakan secara eksplisit apakah `21ar` / Abhijeet Randhawa dan NRTH Inc. adalah entitas yang sama atau pihak terpisah, jadi jangan membuat asumsi di luar fakta tersebut.

Halaman utama `openui.lol` menerapkan gerbang login (GitHub, Google, passkey, atau recovery code) dengan meta tag `noindex`, dan halaman Explore mencantumkan keterangan _"Sign in to browse every screen for free."_ Karena tampilan di balik login tidak diverifikasi dalam snapshot 29 Desember 2026 (WITA), tabel berikut hanya membandingkan detail publik yang terkonfirmasi.

| Aspek                    | Repo GitHub `21ar/open-ui`                                                             | Galeri & MCP `openui.lol` (NRTH Inc.)                                                      |
| :----------------------- | :------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| **Akses utama**          | Publik tanpa login di GitHub                                                           | Wajib login (GitHub, Google, passkey, recovery code)                                       |
| **Biaya browsing**       | Gratis                                                                                 | Gratis di paket Free ($0)                                                                  |
| **Akses MCP / API**      | Tidak ada endpoint hosted; tersedia opsi komunitas `khodossss/open-ui-mcp`             | Endpoint resmi `openui.lol/api/mcp` khusus paket berbayar                                  |
| **Harga paket Plus**     | Tidak berlaku                                                                          | Normal $9,99/bulan, promo _"50% off for life"_ $4,99/bulan ($95,88/tahun), 1.500 call/hari |
| **Harga paket Pro**      | Tidak berlaku                                                                          | Normal $14,99/bulan, promo $7,49/bulan ($119,88/tahun), 5.000 call/hari (reset 00:00 UTC)  |
| **Dukungan klien**       | Manual via Git, sparse checkout, atau fetch file                                       | Disebut mendukung Claude Code, Codex, Cursor, dan klien MCP lain                           |
| **Kebutuhan disk lokal** | Besar (~4,83 GB MP4; working tree ~5,3 GB; total clone penuh termasuk `.git` ~10,7 GB) | Tidak perlu clone video ke disk lokal                                                      |

Kalau kamu ingin tahu bagaimana coding agent memanfaatkan koneksi MCP untuk membaca sumber eksternal tanpa mengunduh seluruh repositori, kamu bisa membaca pengantar [cara kerja AI agent](/posts/ai-agent-adalah/). Sebagai catatan tambahan, jika kamu memilih MCP komunitas `khodossss/open-ui-mcp`, kode servernya sendiri berlisensi Apache-2.0, tetapi file `NOTICE` mereka secara tegas mengingatkan bahwa repositori upstream (`21ar/open-ui`) tidak mencantumkan lisensi.

## Cara Aman Mengambil Referensi Tanpa Memenuhi Disk

Kesalahan paling umum saat mencoba `21ar/open-ui` adalah menjalankan `git clone https://github.com/21ar/open-ui.git` langsung di laptop. Dengan 2.475 file MP4 berukuran sekitar **4,83 GB**, working tree sekitar **5,3 GB**, dan total folder clone penuh termasuk `.git` sekitar **10,7 GB**, clone penuh akan memakan ruang penyimpanan dan bandwidth yang tidak perlu, apalagi kalau kamu hanya butuh melihat 2 contoh interaksi.

Gunakan **sparse checkout** agar kamu hanya mengunduh panduan dan indeks JSON terlebih dahulu:

```bash
git clone --filter=blob:none --no-checkout https://github.com/21ar/open-ui.git
cd open-ui
git sparse-checkout init --cone
git sparse-checkout set guides library/index
git checkout main
```

Setelah perintah di atas selesai, kamu sudah punya `AI.md`, `README.md`, `guides/index.json`, dan seluruh file metadata di `library/index/` tanpa mengunduh gigabyte video MP4. Ketika coding agent sudah menemukan dua contoh yang relevan, barulah kamu unduh folder `DESIGN.md` dan MP4 milik dua entri tersebut saja, atau biarkan agent mengambil file mentahnya per URL bila lingkungan kerjamu mengizinkan akses jaringan.

Workflow menaruh repo referensi terpisah seperti ini juga cocok bila kamu terbiasa menjalankan [Kilo Desktop untuk orkestrasi agen multi-repo](/posts/kilo-desktop-orkestrasi-agen-multi-repo/) atau workspace multi-folder di editor.

## Prompt Resmi Open UI vs Template Prompt Siap Tempel 5 Stack

Sebelum memakai template modifikasi, ada dua hal faktual yang perlu kamu pahami agar ekspektasi tetap realistis:

1. **Default resmi repo memakai 2 contoh.** Di `README.md`, agent diminta _"find two relevant examples"_, sedangkan `AI.md` merincinya: _"Pick one close match for the interaction and one example that handles a different constraint."_
2. **Adaptasi 5 stack adalah panduan praktis penulis, bukan fitur bawaan repo.** Di `README.md` dan `AI.md`, stack seperti React Native, React + Framer Motion, Flutter, dan Jetpack Compose tidak pernah disebut (0 kemunculan). Satu-satunya framework yang muncul eksplisit di repo adalah **SwiftUI** pada field `Prompt` di 2.177 entri `shots.json` (_"build it as a standalone SwiftUI view with a #Preview"_). Meski begitu, karena prinsip di `AI.md` bersifat netral-framework (pemicu, jangkar, estimasi transisi, dan pemisahan gesture), pola tersebut tetap efektif diadaptasi ke 5 stack populer.

### 1. Prompt Resmi dari `README.md` (2 Contoh)

Gunakan prompt resmi ini kalau kamu ingin mengikuti alur standar repositori apa adanya:

```text
Use 21ar/open-ui on GitHub to design and build the interaction I'm working on. Read AI.md and use guides/index.json to find two relevant examples. Study their recordings and DESIGN.md files. Identify the trigger, what stays anchored, and how the transition settles. Adapt those patterns to my existing components and design tokens. Test touch, keyboard, and reduced motion. Show me what changed and link the examples you used.
```

### 2. Template Prompt Siap Tempel Multi-Stack (Claude Code / Codex / Cursor)

Template di bawah ini memperluas prompt resmi agar langsung menargetkan stack proyekmu, menjaga konsistensi design system sendiri, dan mencegah agent mengarang kurva animasi eksak. Default yang direkomendasikan tetap **2 contoh** mengikuti standar repo, tetapi kamu bisa mengubahnya menjadi **2 sampai 3 contoh** jika membutuhkan pembanding skenario ekstra. Prinsip penulisan instruksi yang terstruktur seperti ini juga dibahas lebih detail di [panduan prompting Claude Opus 5.5](/posts/panduan-prompting-claude-opus-55/).

```text
Saya sedang membangun interaksi: [JELASKAN INTERAKSI, MISAL: kartu daftar yang meluas jadi detail modal saat diketuk dan bisa ditarik ke bawah untuk menutup].

Target stack proyek saya (pilih satu):
- [ ] SwiftUI
- [ ] React Native
- [ ] React + Framer Motion
- [ ] Flutter
- [ ] Jetpack Compose

Ikuti langkah ini secara berurutan:
1. Baca `AI.md` dan telusuri `guides/index.json` (serta `library/index/*.json` bila perlu) dari repositori `21ar/open-ui`.
2. Pilih 2 contoh rekaman yang paling relevan sesuai standar repo (1 paling mirip dengan interaksi utama, 1 yang menangani batasan atau state berbeda; boleh tambah jadi 3 hanya jika ada edge case khusus).
3. Pelajari file `DESIGN.md` dan rekaman MP4 dari contoh terpilih. Catat:
   - Pemicu interaksi (trigger) dan elemen yang tetap menjadi jangkar (anchored).
   - Estimasi titik start, peak, dan settle secara kualitatif/perkiraan, tanpa mengklaim angka spring, easing curve, atau durasi eksak dari video semata.
   - Pemisahan antara fase gesture tracking dan release animation.
4. Bangun ulang pola interaksi tersebut di stack pilihan saya menggunakan komponen dan design tokens yang sudah ada di proyek ini. JANGAN meniru visual, layout, warna, tipografi, atau aset aplikasi aslinya.
5. Terapkan dukungan aksesibilitas: interaksi sentuh (touch), navigasi keyboard/fokus, dan preferensi reduced motion.
6. Di akhir, tampilkan ringkasan perubahan file, alasan pemilihan contoh, serta tautan ke contoh `21ar/open-ui` yang kamu rujuk.
```

### Catatan Adaptasi Singkat per Stack

Agar agent tidak bingung saat menerjemahkan `DESIGN.md` ke stack pilihanmu, kamu bisa menambahkan satu baris petunjuk sesuai target:

- **SwiftUI:** Gunakan `matchedGeometryEffect` atau transisi bawaan dengan `@Environment(\.accessibilityReduceMotion)` untuk fallback.
- **React Native:** Pisahkan gesture tracking dan release animation menggunakan Reanimated + Gesture Handler, lalu cek `AccessibilityInfo.isReduceMotionEnabled`.
- **React + Framer Motion:** Manfaatkan `layoutId` atau `AnimatePresence` untuk elemen jangkar dan bungkus dengan `<MotionConfig reducedMotion="user">`.
- **Flutter:** Pakai `AnimationController` atau `Hero` untuk transisi terarah dan hormati `MediaQuery.disableAnimationsOf(context)`.
- **Jetpack Compose:** Gunakan `AnimatedContent` atau `updateTransition` dengan state gesture terpisah, serta sediakan jalur transisi minimal saat animasi sistem dimatikan.

## Checklist Uji Sebelum Merge ke Proyek

Animasi yang mulus di satu perangkat sering rusak di perangkat lain. Sebelum menerima kode dari coding agent, jalankan empat pemeriksaan cepat ini:

1. **Touch dan interupsi gesture:** Coba batalkan gesture di tengah jalan (misalnya menarik kartu setengah jalan lalu dilepas kembali). Pastikan fase _gesture tracking_ tidak bentrok dengan _release animation_.
2. **Navigasi keyboard dan fokus:** Untuk aplikasi web atau desktop, pastikan interaksi bisa dipicu via `Tab`, `Enter`, `Space`, dan ditutup dengan `Escape` tanpa membuat fokus hilang.
3. **Reduced motion:** Aktifkan preferensi _reduce motion_ di sistem operasi. Transisi gerak besar harus diganti menjadi perpindahan instan atau fade singkat tanpa menghilangkan kejelasan state.
4. **Kemandirian visual:** Pastikan tidak ada warna, ikon, salinan teks, atau struktur khas aplikasi referensi yang ikut terbawa ke komponenmu.

## Catatan Legal, Lisensi, dan Isu Terbuka yang Wajib Kamu Tahu

Bagian ini penting dibaca sebelum kamu membawa Open UI ke alur kerja tim atau proyek komersial:

- **Bukan open-source berlisensi permisif:** Meskipun namanya "Open UI", repositori `21ar/open-ui` tidak memiliki file `LICENSE` atau `COPYING` (`license: null` di GitHub API per 29 Desember 2026 (WITA)). Dalam hukum hak cipta standar, repositori tanpa lisensi berarti hak cipta default tetap melekat dan tidak ada izin distribusi ulang atau penggunaan komersial atas isi repositori tersebut.
- **Batasan ketentuan `openui.lol`:** Ketentuan di `openui.lol/terms` (28 Desember 2026) dan halaman `/removal` (26 Desember 2026) melarang penyalinan massal (_bulk copy_), penjualan ulang (_resell_), atau membangun koleksi pesaing. Mereka juga menyatakan dengan jelas: _"App names, logos, artwork and interfaces shown in the library belong to their owners. We don't claim to own them and can't give you permission to use them."_ Permintaan penghapusan konten diarahkan ke `support@openui.lol`.
- **Tuduhan terbuka di Issue #6:** Pada 28 Desember 2026 pukul 22:20 WITA, akun `mkccl` membuka [Issue #6 di repositori 21ar/open-ui](https://github.com/21ar/open-ui/issues/6) dengan tuduhan _"Content appears to be copied from 60fps.design with the watermark removed"_. Sebagai konteks teknis yang tercatat di repositori, `tools/README.md` memang menulis: _"The Shots and App Sites MP4s were encoded from full-size originals using H.264 at CRF 16. The marked corner was replaced in each decoded frame with nearby background pixels."_ Di sisi lain, ketentuan layanan `60fps.design/terms` (21 November 2026) melarang mirroring/re-hosting dan penghapusan atribusi atau watermark. Hingga snapshot 29 Desember 2026 (WITA), Issue #6 masih berstatus terbuka dengan 0 komentar dan belum ada tanggapan dari maintainer. Oleh karena itu, statusnya saat ini adalah **tuduhan terbuka, bukan vonis**.

Dengan kondisi tersebut, langkah paling aman bagi developer adalah memperlakukan Open UI sebatas **referensi studi pola interaksi**. Jangan menyalin aset, tangkapan layar, atau desain aplikasi referensi ke produkmu, dan jangan menyertakan file dari repo `21ar/open-ui` ke dalam repositori proyek produksi.
