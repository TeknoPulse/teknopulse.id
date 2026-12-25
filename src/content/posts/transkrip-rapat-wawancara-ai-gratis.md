---
title: 'Transkrip Rapat dan Wawancara Otomatis dengan AI Gratis'
summary: 'Gunakan Whisper lokal untuk mengubah rekaman rapat atau wawancara menjadi teks, lalu cek nama, angka, pembicara, dan bagian yang meragukan.'
metaDescription: 'Ubah rekaman rapat atau wawancara jadi teks dengan Whisper lokal, lalu cek nama, angka, pembicara, dan bagian meragukan sebelum dibagikan.'
publishedAt: 2026-12-19T06:00:00+07:00
updatedAt: 2026-12-25
tags: ['Whisper', 'Transkripsi', 'Rapat', 'AI gratis']
category: AI
author: 'TeknoPulse Redaksi'
draft: false
coverImage: '../../assets/images/transkrip-rapat-wawancara-ai-gratis-16x9.png'
coverImageAlt: 'Mikrofon kondensor dan headphone di meja kayu, dengan laptop menampilkan ikon OpenAI'
format: 'panduan-pembaca'
faq:
  - question: 'Apakah Whisper bisa mentranskrip bahasa Indonesia secara lokal?'
    answer: 'Ya. Daftar bahasa di kode Whisper memuat Indonesian, dan model multibahasa seperti base, small, atau medium bisa dipakai untuk transkripsi. Pilih model tanpa akhiran .en. Hasilnya tetap draf: nama, angka, dan ucapan yang tumpang tindih harus dicek ke rekaman.'
  - question: 'Apakah saya harus mengunggah rekaman rapat ke layanan daring?'
    answer: 'Tidak jika Whisper dijalankan di komputer sendiri. Audio diproses secara lokal setelah model terunduh. Pemasangan paket dan unduhan model tetap membutuhkan jaringan jika berkasnya belum ada. Jangan unggah rekaman rapat ke chatbot daring hanya untuk membuat transkrip, kecuali ada izin yang jelas.'
  - question: 'Model Whisper mana yang cocok untuk mulai?'
    answer: 'Untuk uji pertama, base cukup untuk melihat apakah alurnya jalan. Jika nama dan istilah sering salah, naik ke small atau medium dan bandingkan pada potongan rekaman yang sama. Model lebih besar membutuhkan lebih banyak memori. Angka VRAM di dokumentasi Whisper adalah perkiraan, bukan jaminan kecepatan di laptopmu.'
  - question: 'Bolehkah transkrip otomatis langsung dijadikan notulen resmi?'
    answer: 'Jangan. Transkrip otomatis adalah draf. Tandai bagian yang tidak terdengar, konfirmasi nama pembicara dari rekaman atau catatan, dan minta persetujuan peserta sebelum membagikan hasil. Untuk keperluan hukum atau verbatim, siapkan pemeriksaan manusia.'
  - question: 'Apa bedanya --task transcribe dan --task translate?'
    answer: 'transcribe menuliskan ucapan dalam bahasa aslinya. translate menerjemahkan ucapan ke bahasa Inggris. Model turbo tidak dilatih untuk terjemahan. Untuk rapat berbahasa Indonesia yang perlu notulen Indonesia, pakai transcribe dan model multibahasa.'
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

Rekaman rapat atau wawancara bisa diubah menjadi teks secara gratis dengan Whisper yang dijalankan di komputer sendiri, lalu hasilnya dicek ke audio asli sebelum dibagikan. Transkrip otomatis berguna sebagai draf yang bisa ditelusuri, bukan sebagai notulen yang langsung dikirim ke peserta.

**Dokumentasi terakhir dicek: 25 Desember 2026.** Proyek Whisper mendokumentasikan transkripsi lokal, mencantumkan bahasa Indonesia dalam daftar bahasanya, dan merilis kode serta bobot model dengan lisensi MIT. Langkah berikut mengikuti dokumentasi proyek, bukan uji akurasi redaksi. Cek ulang petunjuk pemasangan dan format keluaran setiap 2–3 bulan.

## Poin penting

- Minta izin merekam dan mengolah audio sebelum menyalakan perekam.
- Whisper lokal tidak mengunggah rekaman ke layanan transkripsi daring setelah model tersedia.
- Pakai model multibahasa dan `--task transcribe` untuk notulen berbahasa Indonesia.
- Simpan keluaran mentah, sunting salinannya, dan tandai bagian yang tidak jelas sebagai “[tidak terdengar]”.
- Nama, angka, dan giliran bicara yang tumpang tindih wajib dicek ulang ke rekaman.

## Siapkan izin, rekaman, dan salinan kerja

Sebelum merekam, jelaskan tujuan rekaman, siapa yang akan mendengarnya, dan berapa lama berkas disimpan. Jika ada peserta yang menolak, pakai notulen manual. Simpan rekaman di lokasi yang disetujui, buat salinan kerja, dan tentukan siapa yang boleh menerima transkrip.

Kualitas rekaman lebih menentukan daripada pilihan model. Letakkan perekam dekat pembicara, matikan kipas atau musik latar jika memungkinkan, dan rekam satu trek yang jelas ketimbang banyak sumber yang saling menimpa. Jika rapat memakai aplikasi konferensi, unduh rekaman resminya setelah pertemuan selesai, lalu kerjakan salinan itu.

Jangan tempel transkrip mentah ke grup besar. Orang yang tidak hadir akan membaca kalimat yang mungkin salah dengar sebagai keputusan resmi.

## Pasang Whisper dan FFmpeg

Whisper memerlukan Python dan FFmpeg. Dokumentasi proyek mencantumkan pemasangan FFmpeg lewat pengelola paket sistem, misalnya `apt` di Ubuntu, Homebrew di macOS, atau Chocolatey/Scoop di Windows. Setelah FFmpeg terpasang, pasang paket Whisper di lingkungan Python proyekmu:

```bash
python -m pip install -U openai-whisper
```

Jika pemasangan gagal karena `tiktoken` tidak punya wheel siap pakai, dokumentasi Whisper menyebut kebutuhan Rust dan paket `setuptools-rust`. Ikuti pesan kesalahan di layarmu, jangan menyalin perintah acak dari forum.

Whisper menyediakan beberapa ukuran model. Dokumentasi proyek mencantumkan perkiraan kebutuhan memori dan kecepatan relatif terhadap model `large` pada perangkat uji mereka. Angka itu membantu memilih, bukan janji performa di laptopmu.

| Model           | Perkiraan VRAM menurut dokumentasi | Kapan dipakai                                           |
| --------------- | ---------------------------------- | ------------------------------------------------------- |
| `tiny` / `base` | ~1 GB                              | Uji alur, rekaman pendek, mesin terbatas                |
| `small`         | ~2 GB                              | Jika `base` sering salah dengar istilah                 |
| `medium`        | ~5 GB                              | Rekaman lebih panjang atau aksen beragam                |
| `large`         | ~10 GB                             | Jika perangkat sanggup dan kamu perlu bandingkan hasil  |
| `turbo`         | ~6 GB                              | Cepat untuk transkripsi; bukan untuk `--task translate` |

Untuk bahasa Indonesia, pilih model tanpa akhiran `.en`. Model `.en` ditujukan untuk bahasa Inggris.

## Ubah rekaman menjadi teks dan penanda waktu

Ganti nama berkas dalam contoh berikut dengan nama rekamanmu. Gunakan folder baru di `--output_dir` untuk setiap rekaman dan setiap kali menjalankan ulang perintah, misalnya `hasil-transkrip/rapat-tim-uji-02`. Dengan begitu, hasil lama tidak tertimpa, termasuk jika dua rekaman punya nama berkas yang sama.

```bash
whisper "rapat.mp3" --model base --language Indonesian --task transcribe --output_format all --output_dir "hasil-transkrip/rapat-tim-uji-01"
```

`--language Indonesian` membantu model tidak menebak bahasa dari potongan awal. `--output_format all` menghasilkan beberapa berkas, termasuk teks biasa dan SRT berpenanda waktu. Jika perintah gagal karena memori, turunkan ukuran model atau potong rekaman menjadi beberapa bagian yang tetap berurutan.

Sebelum menyunting, salin keluaran teks (misalnya `rapat.txt`) ke berkas terpisah seperti `rapat-suntingan.txt`, lalu edit salinannya. Biarkan berkas mentah utuh agar kamu bisa membandingkan jika suntinganmu keliru.

## Contoh alur: rapat 20 menit menjadi draf notulen

Bayangkan rapat internal rekaan: tiga orang membahas jadwal unggah katalog. Rekaman 18 menit, ada satu bagian saat dua orang bicara bersamaan.

1. Jalankan Whisper pada salinan kerja, bukan pada satu-satunya berkas asli.
2. Buka `rapat.srt` dan putar rekaman. Loncat ke menit yang teksnya terasa janggal.
3. Tandai “[tidak terdengar]” pada tumpang-tindih, jangan mengisi kata yang kamu duga.
4. Cocokkan angka: “Jumat” jangan berubah menjadi tanggal jika tanggalnya tidak diucapkan.
5. Tambahkan nama pembicara hanya setelah mendengar suaranya atau mencocokkan catatan.
6. Baru setelah itu susun notulen: keputusan, tugas, penanggung jawab, dan hal yang belum diputuskan.

Jika kamu perlu merangkum notulen yang sudah disetujui menjadi daftar tindak lanjut, lanjutkan ke [panduan merangkum catatan rapat](/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/#ubah-catatan-rapat-menjadi-daftar-tindak-lanjut). Masukkan hanya catatan yang memang boleh diolah di aplikasi tersebut.

## Cara menyunting tanpa mengubah makna

Pakai tiga pemeriksaan yang sama setiap kali:

1. **Nama dan istilah.** Nama orang, nama produk, dan singkatan sering salah dengar. Cocokkan ejaan dengan undangan rapat atau daftar hadir.
2. **Angka dan satuan.** “Lima belas” dan “lima puluh” mudah tertukar. Untuk tenggat, tulis ulang hanya jika rekaman menyebutkannya dengan jelas.
3. **Kepastian.** “Mungkin dikirim Jumat” tidak boleh menjadi “akan dikirim Jumat”. Pertahankan keraguan yang memang diucapkan.

Jika satu kalimat meragukan, putar ulang 10 detik sebelum dan sesudahnya. Jangan minta chatbot “memperbaiki transkrip” dengan menebak bagian yang hilang. Jika kamu memakai asisten teks untuk merapikan ejaan draf yang sudah dicek, batasi tugasnya seperti pada [panduan menyunting bahasa Indonesia](/posts/ai-gratis-memperbaiki-bahasa-indonesia/): jangan ubah angka, nama, atau tingkat kepastian.

## Wawancara: jaga kutipan tetap bisa ditelusuri

Untuk wawancara, simpan penanda waktu di samping kutipan yang akan kamu pakai. Contoh catatan kerja:

> [00:12:04] “Kami menunda peluncuran karena uji internal belum selesai.” — dicek ke rekaman, nama narasumber dikonfirmasi.

Jangan merapikan kutipan sampai mengubah maksud. Jika narasumber mengulang atau memakai jeda, putuskan apakah kamu menampilkan kutipan utuh atau parafrase, dan tandai mana yang mana. Untuk wawancara yang akan diterbitkan, minta narasumber meninjau kutipan yang menyangkut dirinya jika itu bagian dari kesepakatan awal.

Jika wawancara bercampur bahasa Indonesia dan Inggris, tetap transkripsi dulu. Terjemahan adalah langkah terpisah. Untuk memeriksa terjemahan istilah kerja, lihat [panduan menguji penerjemah Indonesia–Inggris](/posts/penerjemah-ai-gratis-indonesia-inggris/).

## Pilih alat sesuai kebutuhan

| Kebutuhan                                                    | Pilihan yang lebih masuk akal                             | Alasan                                                         |
| ------------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------- |
| Rekaman internal yang tidak boleh keluar perangkat           | Whisper lokal                                             | Audio diproses di komputer setelah model terunduh              |
| Notulen cepat untuk diri sendiri                             | `base` atau `small`, lalu sunting                         | Cukup untuk draf, asal dicek                                   |
| Kutipan yang akan diterbitkan                                | Model lebih besar + pemeriksaan manusia                   | Nama dan kutipan harus bisa ditelusuri                         |
| Peserta menolak direkam                                      | Notulen manual                                            | Izin lebih penting daripada kecepatan                          |
| Perlu identifikasi pembicara yang bisa dipertanggungjawabkan | Proses manusia atau alat khusus yang diizinkan organisasi | Whisper menuliskan ucapan, bukan menjamin siapa yang berbicara |

Pilih Whisper lokal kalau rekaman sensitif dan kamu sanggup memasang Python serta FFmpeg. Pilih notulen manual kalau izin tidak ada, rekaman terlalu bising, atau hasilnya akan dipakai untuk keputusan yang berdampak hukum.

## Kesalahan yang sering terjadi

- Menjalankan model `.en` pada rekaman bahasa Indonesia.
- Menimpa folder keluaran sehingga hasil uji sebelumnya hilang.
- Menganggap teks yang rapi sebagai bukti bahwa isinya benar.
- Membagikan transkrip sebelum peserta menyetujui.
- Mengunggah rekaman rapat ke layanan daring tanpa izin pengolah data.
- Memakai `--task translate` lalu mengira hasilnya adalah notulen bahasa Indonesia.

Jika kuota atau batas alat daring lain sedang kamu bandingkan, [ringkasan batas pemakaian AI gratis](/posts/batas-pemakaian-ai-gratis/) membantu memisahkan chat teks dari unggahan berkas. Untuk transkripsi, unggahan rekaman adalah keputusan privasi, bukan sekadar soal kuota.

## Kapan Whisper tidak cocok

Jika rekaman hanya berisi bisikan, banyak orang bicara bersamaan, atau kamu harus mengeluarkan transkrip verbatim untuk tujuan hukum, siapkan pemeriksaan manusia. Whisper bisa membantu menemukan bagian yang perlu diputar ulang, tetapi tidak menggantikan tanggung jawab orang yang menandatangani notulen.

Setelah transkrip disetujui, simpan rekaman, transkrip mentah, dan versi suntingan di lokasi yang sama agar kutipan tetap bisa ditelusuri. Hapus salinan kerja sesuai kesepakatan retensi, jangan hanya menghapus berkas di folder unduhan.
