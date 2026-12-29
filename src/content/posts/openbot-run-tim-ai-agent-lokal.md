---
title: 'OpenBot: Jalankan Tim AI Agent di Komputer Sendiri'
slug: 'openbot-run-tim-ai-agent-lokal'
summary: 'OpenBot (openbot.run) adalah aplikasi desktop yang menjalankan beberapa AI agent sekaligus di komputer atau server sendiri. Agen punya workspace persisten, bisa saling serah tugas, dan memakai langganan Codex, Claude, Gemini, atau Grok yang sudah kamu bayar. Gratis untuk pemakaian pribadi, berbayar untuk tim dan komersial.'
metaDescription: 'OpenBot (openbot.run) menjalankan tim AI agent lokal dengan paket Codex, Claude, atau Gemini. Cek fitur, harga, lisensi, dan cara mulainya.'
publishedAt: 2026-12-30T00:00:00+08:00
updatedAt: 2026-12-30T00:00:00+08:00
tags: ['OpenBot', 'AI Agent', 'Local AI', 'Codex', 'Claude Code', 'Produktivitas']
category: 'AI'
author: 'Ardani Farisy'
draft: false
noindex: false
coverImage: '../../assets/images/openbot-run-tim-ai-agent-lokal.png'
coverImageAlt: 'Ilustrasi jaringan agen AI di atas latar biru gelap dengan judul OpenBot dan TeknoPulse'
ogImage: '../../assets/images/openbot-run-tim-ai-agent-lokal.png'
format: 'panduan-pembaca'
source:
  - name: 'Situs resmi OpenBot (dicek 29 Desember 2026)'
    url: 'https://openbot.run/'
    primary: true
  - name: 'OpenBot 101: panduan pertama memakai OpenBot (Diperbarui 22 Desember 2026)'
    url: 'https://openbot.run/guides/openbot-101'
    primary: true
  - name: 'Apa itu OpenBot? Model, provider, dan agent (Diperbarui 22 Desember 2026)'
    url: 'https://openbot.run/guides/wtf-is-openbot'
    primary: true
  - name: 'Harga OpenBot: hosted server dan lisensi (dicek 29 Desember 2026)'
    url: 'https://openbot.run/pricing'
    primary: true
  - name: 'Apakah OpenBot open source? Lisensi dan penggunaan komersial (27 November 2026)'
    url: 'https://openbot.run/guides/is-openbot-open-source'
    primary: true
  - name: 'Repositori OpenBot di GitHub'
    url: 'https://github.com/openbot-hub/openbot'
    primary: true
  - name: 'Kebijakan privasi OpenBot (15 Desember 2026)'
    url: 'https://openbot.run/privacy-policy'
    primary: true
faq:
  - question: 'Apakah OpenBot gratis?'
    answer: 'Gratis untuk pemakaian pribadi dan nonkomersial, termasuk semua fitur di komputer sendiri. Kamu hanya membayar penyedia AI lewat langganan atau API key yang sudah ada. Untuk pemakaian kerja atau komersial, OpenBot menjual lisensi mulai sekitar €7,20 per bulan dengan pembayaran tahunan.'
  - question: 'Apakah OpenBot termasuk open source?'
    answer: 'Kode sumbernya publik di GitHub, tetapi lisensinya PolyForm Noncommercial 1.0.0, bukan lisensi open source yang disetujui OSI. Kamu boleh membaca, mengubah, dan memakai kode untuk tujuan nonkomersial. Penjualan ulang atau pemakaian oleh perusahaan butuh lisensi komersial.'
  - question: 'Apakah OpenBot bisa memakai akun ChatGPT atau Claude saya?'
    answer: 'Bisa. Codex masuk dengan paket ChatGPT, Claude Code dengan paket Claude, dan Gemini dengan paket Google AI Pro atau Ultra. OpenBot juga mendukung OpenCode, Cursor, Cline, Grok, Muse Code, Pi, Mercury, endpoint yang kompatibel OpenAI, serta model lokal lewat Ollama atau LM Studio.'
  - question: 'Apakah data agen disimpan di server OpenBot?'
    answer: 'Tergantung cara menjalankannya. Di aplikasi desktop atau server sendiri, workspace, percakapan, lampiran, dan data browser disimpan di komputer atau server yang menjalankan OpenBot, dengan basis data lokal openbot.db. Kalau memilih hosted server OpenBot, data itu disimpan di infrastruktur server yang dialokasikan untukmu. Prompt dan konteks tetap dikirim ke penyedia AI yang kamu pilih, dan halaman web yang dibuka agen memakai jaringan.'
  - question: 'Apakah aman memberi agen akses penuh ke komputer?'
    answer: 'Hati-hati. Mode Full access membuat agen bisa membaca dan mengubah file, menjalankan perintah, dan memakai jaringan tanpa persetujuan rutin. Mulailah dari mode Workspace only atau Ask first, beri tugas yang bisa kamu verifikasi, dan siapkan cadangan file penting.'
---

**OpenBot (`openbot.run`)** adalah aplikasi desktop yang menjalankan beberapa AI agent sebagai satu tim di komputer atau server milikmu. Tiap agen punya nama, instruksi, workspace, dan riwayat percakapan sendiri; mereka bisa saling mengirim tugas dan memakai langganan AI yang sudah kamu bayar seperti Codex, Claude Code, Gemini, atau Grok. Aplikasinya gratis untuk pemakaian pribadi, sementara pemakaian komersial dan hosted server berbayar. Seluruh fakta di panduan ini dicek dari situs resmi OpenBot pada **29 Desember 2026**.

## Poin Penting

- **Bukan chatbot, melainkan workspace:** OpenBot tidak punya model AI sendiri. Ia membungkus provider seperti Codex, Claude Code, Gemini, Grok, OpenCode, Cursor, Cline, Muse Code, Pi, dan Mercury ke dalam satu aplikasi.
- **Agen bertahan antar-sesi:** Workspace, percakapan, antrean tugas, dan identitas agen tetap ada setelah aplikasi ditutup, komputer di-restart, atau model diganti.
- **Gratis untuk pemakaian pribadi:** Semua fitur desktop tersedia tanpa biaya lisensi. Kamu tetap membayar penyedia AI sesuai paket atau API key yang dipakai.
- **Bukan open source versi OSI:** Kode publik di GitHub dengan lisensi PolyForm Noncommercial 1.0.0. Pemakaian oleh perusahaan atau untuk klien butuh lisensi komersial.
- **Data inti lokal, tetapi bukan sepenuhnya offline:** Workspace dan riwayat tinggal di komputer yang menjalankan OpenBot. Prompt dan konteks tetap dikirim ke provider AI yang dipilih.

## Apa Itu OpenBot dan Bagaimana Bedanya dengan Chat Biasa?

Kalau [AI generatif](/posts/bedanya-ai-generatif-dan-ai-agent/) seperti chatbot bekerja dalam satu percakapan yang selesai saat kamu menutup tab, OpenBot dirancang untuk pekerjaan yang berlanjut. Menurut halaman resminya, OpenBot adalah _agent machine_: satu aplikasi untuk menjalankan tim AI agent di komputer atau server, dengan workspace dan konteks yang menempel pada masing-masing agen.

Ada tiga komponen yang perlu dipisahkan agar tidak tertukar:

1. **Model** adalah mesin yang menghasilkan jawaban, misalnya model di balik paket ChatGPT atau Claude.
2. **Provider atau runtime** adalah jembatan ke model itu, seperti Codex, Claude Code, Gemini, Grok, atau OpenCode.
3. **Agent** adalah susunan persisten di atas koneksi tersebut: nama, instruksi, folder kerja, riwayat chat, dan antrean tugas.

Karena agent dipisahkan dari provider, kamu bisa memindahkan satu agent dari Claude Code ke Codex tanpa kehilangan file dan percakapan. OpenBot memberi sesi baru itu riwayat relevan yang dibutuhkan, meskipun status internal provider lama tidak ikut berpindah. Pola ini mirip dengan pembahasan di [panduan AI agent](/posts/ai-agent-adalah/) tentang agen yang memegang konteks kerja, bukan sekadar template prompt.

## Fitur Utama OpenBot di `openbot.run`

### Tim agen dengan workspace masing-masing

Setiap agen punya folder kerja sendiri, secara bawaan di `~/OpenBot/Agents/<agent-id>`, plus folder bersama di `~/OpenBot/Shared` untuk bertukar file antar-agen di komputer yang sama. Agen bisa saling mengirim pesan, menyerahkan tugas, memakai tools, dan bekerja sama dalam channel bersama manusia. Jadi alur riset, penulisan, review, dan publikasi bisa dipecah ke beberapa agen dengan peran berbeda, mirip pendekatan [orkestrasi agen multi-repo di Kilo Desktop](/posts/kilo-desktop-orkestrasi-agen-multi-repo/).

### Memakai langganan AI yang sudah ada

OpenBot tidak memaksa kamu membeli langganan baru. Codex bisa masuk dengan paket ChatGPT, Claude Code dengan paket Claude, Gemini dengan Google AI Pro atau Ultra, dan OpenCode punya model gratis tanpa akun. Ada juga dukungan Cursor, Cline, Grok, Muse Code, Pi, Mercury, Inception, agen yang berbicara protokol Agent Client Protocol (misalnya Goose atau Qwen Code), endpoint kompatibel OpenAI, serta model lokal lewat Ollama dan LM Studio. Provider tool bisa diunduh dan diperbarui dari dalam aplikasi.

### Rutinitas, alur kerja, dan approval

Selain chat, OpenBot punya **routines** untuk tugas berulang, misalnya ringkasan tiap Senin pagi, dan **workflows** untuk proses beberapa langkah yang dijalankan ulang. Kamu bisa menyisipkan langkah persetujuan sebelum agen memposting sesuatu atau mengubah data. Ada juga mode _multiplayer_ dengan channel untuk mengundang rekan kerja manusia dan agen dalam proyek yang sama. Kemampuan ini masuk kategori [otomasi dengan AI agent](/category/otomasi/) yang berguna kalau pekerjaanmu punya tahapan jelas.

### Provider bisa diganti saat langganan mentok

Kalau paket AI mencapai batas, provider sedang sibuk, atau layanan down, agen bisa pindah ke model cadangan di provider lain. Chat dan workspace tetap utuh, dan percakapan menampilkan catatan tentang perpindahan model. Ini mengurangi risiko pekerjaan berhenti hanya karena satu langganan kehabisan kuota, sesuatu yang relevan bila kamu paham [batas paket AI gratis](/posts/batas-pemakaian-ai-gratis/).

### Marketplace, browser bawaan, dan aplikasi mobile

Situs resmi OpenBot juga menyediakan marketplace berisi agen, skill, dan plugin untuk layanan seperti Notion, Linear, Google Workspace, GitHub, Stripe, dan banyak lainnya. Agen dapat memakai browser bawaan dan fitur Computer Use, serta tersedia aplikasi mobile untuk memantau percakapan. Perlu diingat, plugin bisa mengirim data ke layanan yang mereka hubungkan dan browser memakai jaringan.

## Harga OpenBot: Gratis Pribadi, Bayar untuk Tim

Halaman harga OpenBot mencantumkan dua jalur: desktop gratis untuk pemakaian pribadi, serta hosted server dan lisensi untuk tim atau pekerjaan komersial. Angka berikut diambil dari halaman pricing resmi pada 29 Desember 2026; harga bisa berubah dan ada pilihan mata uang euro, dolar AS, zloty Polandia, serta real Brasil.

| Paket                  | Harga bulanan (tagihan tahunan, −20%) | Untuk siapa                                                            |
| ---------------------- | ------------------------------------- | ---------------------------------------------------------------------- |
| Desktop pribadi        | €0                                    | Pemakaian pribadi dan nonkomersial, semua fitur di komputermu          |
| Lisensi Starter        | €7,20/bulan (normal €10)              | 1 anggota, 50 kredit per bulan, untuk dipakai di kantor                |
| Lisensi Team           | €18/bulan (normal €25)                | 2 anggota termasuk, 150 kredit per bulan, +€10,80 per anggota tambahan |
| Hosted server Starter  | €24/bulan (normal €30)                | Satu orang, server dikelola OpenBot                                    |
| Hosted server Standard | €40/bulan (normal €50)                | Tim kecil, hingga 5 anggota                                            |
| Hosted server Pro      | €80/bulan (normal €100)               | Pekerjaan browser berat                                                |
| Enterprise             | Hubungi penjualan                     | Server besar, lebih dari 25 anggota, dukungan khusus                   |

Biaya provider AI tidak termasuk dalam harga di atas. Kalau kamu memakai server hosted, OpenBot menjalankan dan merawat server tersebut untukmu, sementara versi desktop berjalan di komputer sendiri tanpa biaya bulanan. Untuk tim yang membandingkan paket, baca juga [cara memilih model dan peran agen](/posts/decision-models-ai-agent-panduan/).

## Lisensi dan Status Open Source

Kode sumber OpenBot tersedia publik di [github.com/openbot-hub/openbot](https://github.com/openbot-hub/openbot), termasuk aplikasi desktop, server, dan aplikasi mobile. Namun lisensinya adalah **PolyForm Noncommercial 1.0.0**, bukan lisensi open source yang disetujui OSI. Artinya:

- Kamu boleh membaca, mengubah, dan memakai kode untuk proyek pribadi, studi, riset, atau organisasi nirlaba.
- Perusahaan dan pemakaian dalam pekerjaan atau untuk klien memerlukan lisensi komersial. Satu kursi dihitung per orang; AI agent tidak dihitung sebagai pengguna.
- Menjual fork atau menjalankan OpenBot sebagai layanan berbayar untuk orang lain melanggar lisensi gratis.
- Kontribusi ke repositori lewat pull request memerlukan penandatanganan Contributor License Agreement sekali.

Jadi, sebutan yang lebih tepat adalah _source-available_ ketimbang open source penuh. Ini penting bagi tim yang punya kebijakan internal soal lisensi perangkat lunak.

## Privasi dan Keamanan: Yang Lokal dan Yang Tidak

OpenBot menyimpan percakapan dan data aplikasi di basis data lokal bernama `openbot.db`, sedangkan file buatan agen berada di folder workspace. Di aplikasi desktop atau server yang kamu kelola sendiri, komputer atau server yang menjalankan OpenBot memegang salinan utama pekerjaan itu. Kalau kamu memilih hosted server OpenBot, data tersebut disimpan di infrastruktur server yang dialokasikan OpenBot untukmu. Aplikasi mobile menyimpan salinan terenkripsi percakapan terbaru di ponsel. Data akun OpenBot di layanan pusatnya hanya mencakup detail akun, avatar, konfigurasi host, keanggotaan, dan catatan sesi logis, bukan isi chat atau file.

Tapi _local-first_ bukan berarti sepenuhnya offline:

- Prompt, file, dan hasil tool yang dibutuhkan tetap dikirim ke penyedia AI yang kamu pilih.
- Browser bawaan dan plugin mengakses jaringan serta layanan pihak ketiga.
- Mode **Full access** membuat agen bisa membaca dan mengubah file, menjalankan perintah, dan memakai jaringan tanpa persetujuan rutin.

Untuk pemakaian aman, pilih **Workspace only** atau **Ask first** di pengaturan agen, mulai dari tugas kecil yang bisa diperiksa, dan cek bagian aktivitas di bawah jawaban untuk melihat file dan perintah yang benar-benar dijalankan. Perlu diingat, **Workspace only** hanya membatasi perubahan file ke folder workspace, folder bersama, folder sementara, dan folder tambahan yang diizinkan. Mode ini tidak memblokir semua pembacaan file atau akses jaringan, dan browser bawaan serta Computer Use tetap berjalan di luar batas workspace. Agenda keamanan ini sejalan dengan diskusi di [membangun agen vertikal dan konektor AI](/posts/membangun-agen-vertikal-peluang-konektor-ai/).

## Cara Mulai Memakai OpenBot

Berikut alur singkat yang dirangkum dari panduan resmi OpenBot 101:

1. **Unduh dan pasang** aplikasi dari `openbot.run` atau halaman Releases GitHub. Dukungan resmi mencakup macOS 13 atau lebih baru (Apple silicon dan Intel), Windows 10 atau lebih baru x64, serta Linux x64/arm64 dalam format AppImage. Di Ubuntu 23.10+ dan Debian 13, AppImage memerlukan profil AppArmor lebih dulu.
2. **Hubungkan provider.** Saat onboarding atau lewat Server settings > Providers, pilih provider seperti Codex atau Claude Code, unduh tool provider bila diminta, lalu ikuti langkah login atau masukkan API key.
3. **Buat agen pertama.** Beri nama, pilih provider dan model, lalu tulis instruksi singkat tentang tugas yang ingin dibantu. Mulai dari satu peran yang sempit agar mudah dievaluasi.
4. **Beri tugas kecil yang bisa dicek.** Misalnya: baca dokumen lampiran, rangkum tiga keputusan penting, dan simpan ringkasan di workspace. Periksa file dan perintah di log aktivitas, bukan hanya jawabannya.
5. **Atur izin dan eksperimen bertahap.** Pilih **Workspace only** untuk membatasi perubahan file ke workspace, folder bersama, folder sementara, dan folder tambahan yang diizinkan, lalu tambahkan rutinitas atau workflow jika alurnya sudah stabil dan pertimbangkan provider cadangan.

## Kapan OpenBot Cocok dan Kapan Tidak

OpenBot masuk akal kalau pekerjaanmu melibatkan file, konteks jangka panjang, langkah berulang, atau beberapa peran yang berbeda, misalnya riset lalu tulis lalu review. Untuk developer, kombinasi agen coding, riset, dan review dalam satu workspace bisa menghemat waktu memindahkan konteks. Untuk tim konten, agen riset, penulis, dan editor bisa berbagi folder tanpa harus menyalin tempel chat. Ini selaras dengan pembahasan [alat terbaik untuk coding dengan AI](/posts/ai-terbaik-untuk-coding/).

Sebaliknya, untuk pertanyaan cepat sekali jawab, chatbot biasa lebih sederhana. Hosted server juga kurang menarik kalau kamu nyaman merawat komputer sendiri dan tidak membutuhkan akses selalu aktif. Dan karena masih tergantung pada kualitas provider serta kualitas instruksimu, agen tidak otomatis benar: hasil tetap perlu diperiksa manusia, apalagi untuk pekerjaan yang menyentuh data pelanggan atau kode produksi.

Kelebihan terbesar OpenBot bukan pada modelnya, melainkan pada struktur kerja di sekitarnya: identitas agen, workspace, izin, dan serah terima tugas yang bisa diaudit. Kalau kamu ingin mencobanya gratis, mulai dari desktop di komputer sendiri, pilih satu tugas nyata yang hasilnya mudah diverifikasi, lalu ukur apakah waktu yang dihemat sepadan dengan waktu memeriksa hasilnya.
