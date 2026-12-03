---
title: 'n8n untuk Pemula: Otomasi Kerja Tanpa Kode'
slug: 'n8n-untuk-pemula'
summary: 'n8n adalah alat otomasi berbasis node yang bisa dipakai gratis dengan self-host. Panduan ini membahas cara pasang, tiga workflow siap pakai, dan biaya sebenarnya.'
metaDescription: 'Panduan n8n untuk pemula: cara pasang dengan Docker, tiga workflow siap pakai, dan hitungan biaya cloud versus self-host. Tanpa perlu jago coding.'
publishedAt: 2026-12-04T07:00:00+07:00
tags: ['Automation', 'panduan', 'n8n']
category: Automation
author: 'TeknoPulse Redaksi'
draft: false
coverImage: '../../assets/images/n8n-untuk-pemula-16x9.png'
coverImageAlt: 'Meja kerja kayu dengan laptop, buku catatan berisi diagram kotak dan panah, cangkir kopi, dan kabel USB yang dirapikan'
format: 'panduan-pembaca'
faq:
  - question: 'Apakah n8n gratis?'
    answer: 'Edisi Community bisa kamu pasang sendiri tanpa biaya, termasuk untuk keperluan internal bisnis. n8n Cloud tidak punya paket gratis permanen: ada uji coba 14 hari dengan 1.000 eksekusi, lalu paket termurah mulai 20 euro per bulan (bayar tahunan) untuk 2.500 eksekusi. Lisensinya bukan open source biasa, jadi baca batasannya sebelum menjual ulang.'
  - question: 'Apakah harus bisa coding untuk memakai n8n?'
    answer: 'Tidak untuk sebagian besar pekerjaan. Kamu menyusun alur dengan menyeret node dan mengisi formulir, lalu memetakan data antar-node lewat antarmuka. Node Code (JavaScript atau Python) tersedia kalau butuh transformasi rumit, tapi sifatnya opsional. Yang tetap perlu adalah kesediaan membaca dokumentasi API layanan yang ingin dihubungkan.'
  - question: 'Apa bedanya n8n dengan Zapier dan Make?'
    answer: 'Perbedaan utamanya ada di tiga hal: n8n bisa dipasang di server sendiri sehingga mesin dan data eksekusinya ada di infrastrukturmu, biayanya dihitung per eksekusi workflow (bukan per langkah), dan alurnya bisa dikontrol sampai level permintaan HTTP. Self-host tidak otomatis membuat data rahasia: node yang menghubungi layanan luar tetap mengirim data ke layanan itu. Zapier dan Make lebih mudah untuk pengguna non-teknis, tetapi kontrol dan kebebasan konfigurasinya lebih terbatas.'
  - question: 'Bisakah n8n mengirim pesan WhatsApp otomatis?'
    answer: 'Bisa lewat node WhatsApp Business Cloud, tetapi kamu perlu akun Meta Business, nomor telepon terverifikasi, dan token akses. Sejak Juli 2025 Meta menagih per pesan yang terkirim, dan pesan di luar jendela layanan 24 jam wajib memakai template yang disetujui. Untuk notifikasi pribadi, Telegram atau email jauh lebih murah dan sederhana.'
source:
  - name: 'n8n — Plans and Pricing (dicek 4 Desember 2026)'
    url: 'https://n8n.io/pricing/'
    primary: true
  - name: 'n8n Docs — Use Docker Compose (dicek 4 Desember 2026)'
    url: 'https://docs.n8n.io/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/'
    primary: true
  - name: 'n8n Docs — Choose how to use n8n (dicek 4 Desember 2026)'
    url: 'https://docs.n8n.io/choose-how-to-use-n8n/'
    primary: true
  - name: 'n8n — Sustainable Use License'
    url: 'https://github.com/n8n-io/n8n/blob/master/LICENSE.md'
    primary: true
  - name: 'Meta — Pricing on the WhatsApp Business Platform (dicek 4 Desember 2026)'
    url: 'https://developers.facebook.com/docs/whatsapp/pricing/'
    primary: true
  - name: 'n8n Docs — WhatsApp Business Cloud node'
    url: 'https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.whatsapp/'
---

**n8n adalah** alat otomasi kerja yang menyusun alur tugas dari kotak-kotak bernama node: satu node menerima pemicu, node berikutnya mengolah data, node terakhir mengirim hasil. Kamu tidak menulis program dari nol, cukup menyambungkan node di kanvas lalu mengisi konfigurasinya. Kalau Zapier terasa seperti aplikasi jadi, n8n lebih mirip kotak LEGO: lebih banyak pekerjaan di awal, tetapi bentuk akhirnya bebas.

Alat ini makin sering disebut karena satu alasan praktis: versi Community-nya bisa dipasang di server sendiri dan dipakai tanpa biaya langganan. Bagi tim kecil di Indonesia yang sensitif soal biaya dolar dan data pelanggan, itu kombinasi yang sulit ditandingi. Artikel ini memandu dari nol: memasang, mengenali editor, tiga workflow yang benar-benar berguna, sampai menghitung biaya yang sering luput.

## Apa Itu n8n

Empat istilah ini cukup untuk memahami seluruh cara kerja n8n:

| Istilah      | Arti praktis                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------ |
| **Node**     | Satu langkah kerja, misalnya "ambil email baru" atau "tambah baris ke spreadsheet"               |
| **Trigger**  | Node pembuka yang menentukan kapan alur berjalan: jadwal, email masuk, atau panggilan webhook    |
| **Workflow** | Kumpulan node yang tersambung, dari pemicu sampai aksi terakhir                                  |
| **Eksekusi** | Satu kali workflow berjalan dari awal sampai selesai — inilah yang dihitung dalam paket berbayar |

Nilai jualnya ada pada dua hal yang jarang dimiliki alat sejenis. Pertama, kalau kamu self-host, n8n berjalan dan menyimpan data eksekusinya di servermu sendiri, bukan di server n8n. Itu bukan jaminan data tidak keluar sama sekali: node yang memanggil layanan pihak ketiga tetap mengirim data ke sana — alur Gmail ke Google Sheets, misalnya, meneruskan isi email ke Google. Untuk data sensitif, batasi field yang dikirim dan periksa izin tiap koneksi. Kedua, biaya cloud dihitung per eksekusi, bukan per langkah: workflow dengan 40 node tetap dihitung satu eksekusi, selama jalan dalam satu rangkaian.

Per Desember 2026, repo GitHub-nya sudah dikutip lebih dari 212 ribu bintang dan versi stabil yang dirilis adalah 3.4.3. Angka versi ini penting karena n8n merilis minor version hampir setiap minggu — kalau kamu membaca tutorial lama, beberapa menu bisa sudah berpindah tempat.

## Gratis atau Bayar?

Jawabannya: gratis kalau kamu mau mengurus servernya, berbayar kalau mau praktis. Ini angka resminya per 4 Desember 2026.

| Pilihan               | Biaya                          | Kuota eksekusi         | Catatan                                             |
| --------------------- | ------------------------------ | ---------------------- | --------------------------------------------------- |
| Community (self-host) | Gratis                         | Tidak dibatasi lisensi | Kamu yang memasang, memperbarui, dan menjaga server |
| Cloud — uji coba      | Gratis 14 hari                 | 1.000                  | Fitur level Pro, tanpa kartu kredit                 |
| Cloud — Starter       | 20 euro/bulan (bayar tahunan)  | 2.500/bulan            | 5 eksekusi bersamaan, batas 5 menit per jalan       |
| Cloud — Pro           | 50 euro/bulan (bayar tahunan)  | 10.000/bulan           | 20–50 eksekusi bersamaan, riwayat lebih panjang     |
| Business              | 667 euro/bulan (bayar tahunan) | 40.000/bulan           | Hanya self-host, untuk SSO dan beberapa environment |

Harga di atas dalam euro dan belum termasuk pajak; n8n bisa mengubahnya, jadi cek halaman resminya sebelum membeli. Yang perlu dicatat: **tidak ada paket Cloud gratis permanen**. Uji coba berakhir, lalu workflow berhenti sampai kamu memilih paket.

Ada satu jebakan lisensi yang jarang dibahas. n8n Community bukan open source penuh — ia memakai Sustainable Use License, yang membolehkan pemakaian untuk keperluan internal bisnis atau non-komersial. Artinya, memakai n8n untuk operasional toko atau kantormu sendiri aman. Yang tidak boleh: mengambil kode n8n lalu menjualnya sebagai layanan otomasi berlangganan ke orang lain. Kalau kamu agensi dan berencana menawarkan akses n8n ke klien, baca lisensinya lebih dulu atau pakai lisensi komersial.

## Persiapan

Sebelum memasang, tentukan dulu jalur yang masuk akal untuk kebutuhanmu:

- **Coba dulu (5 menit):** daftar uji coba n8n Cloud. Cocok kalau kamu ingin tahu apakah alurnya terasa masuk akal sebelum menyentuh server.
- **Pakai jangka panjang (30–60 menit):** self-host dengan Docker di VPS. Cocok kalau data tidak boleh keluar atau kamu akan menjalankan banyak workflow.

Untuk jalur kedua, siapkan VPS Linux kecil, Docker dan Docker Compose, serta satu domain kalau nanti butuh webhook dari layanan luar. Dokumen n8n sendiri mengingatkan bahwa self-host membutuhkan kemampuan mengelola server, dan kesalahan konfigurasi bisa berujung data hilang atau celah keamanan. Kalau itu di luar kenyamananmu, Cloud adalah pilihan yang jujur.

## Langkah 1: Pasang n8n

Cara tercepat di komputer sendiri adalah skrip satu baris resmi, yang membutuhkan Docker:

```bash
curl -fsSL https://get.n8n.io | sh
```

Setelah selesai, buka `http://localhost:5678` dan buat akun pemilik. Perlu diingat: instalasi lewat npm sudah tidak dianjurkan sejak n8n 3.0, jadi jangan mengikuti tutorial lama yang memakai `npm install -g n8n`.

Untuk server, cara yang paling mudah dirawat adalah Docker Compose. Versi minimalnya seperti ini:

```yaml
services:
  n8n:
    image: n8nio/n8n
    restart: unless-stopped
    ports:
      - '127.0.0.1:5678:5678'
    environment:
      - GENERIC_TIMEZONE=Asia/Jakarta
      - TZ=Asia/Jakarta
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  n8n_data:
```

Jalankan dengan `docker compose up -d`. Data workflow dan kunci enkripsi kredensial tersimpan di volume `n8n_data` — jangan pernah menghapus volume itu tanpa backup, karena kredensial yang sudah disimpan tidak bisa dipulihkan tanpa kunci tersebut.

Dua hal yang sering terlewat. Pertama, set timezone ke `Asia/Jakarta`; kalau tidak, jadwal "setiap pagi jam 7" akan berjalan mengikuti zona waktu server. Kedua, untuk menerima webhook dari layanan luar, n8n harus bisa diakses lewat HTTPS dengan domain, bukan `localhost`. Untuk produksi, pasang reverse proxy seperti Caddy atau Traefik di depannya.

Pemetaan port di atas sengaja mengikat ke `127.0.0.1` supaya editor n8n hanya bisa dibuka dari server itu sendiri. Tanpa awalan itu, Docker membuka port 5678 di semua antarmuka dan siapa pun yang menjangkau IP server bisa melihat halaman login n8n lewat HTTP biasa — aturan firewall di host pun tidak menutupnya, karena Docker mengatur port sendiri. Akses dari luar tetap lewat reverse proxy yang meneruskan ke `127.0.0.1:5678`.

Saat reverse proxy sudah terpasang, tambahkan dua variabel ini ke blok `environment`:

```yaml
environment:
  - N8N_WEBHOOK_URL=https://n8n.domainmu.com/
  - N8N_PROXY_HOPS=1
```

`N8N_WEBHOOK_URL` memberi tahu n8n alamat publiknya, sehingga URL webhook yang didaftarkan ke layanan luar bisa dijangkau. Tanpa itu, n8n memakai alamat lokal dan callback dari layanan seperti WhatsApp tidak akan sampai. Nama lama `WEBHOOK_URL` masih bekerja tetapi sudah deprecated sejak n8n 2.35. `N8N_PROXY_HOPS=1` memastikan n8n membaca IP klien yang benar dari header proxy.

## Langkah 2: Kenali Editor

Antarmuka n8n terdiri dari tiga bagian yang perlu kamu kenali:

1. **Kanvas** — tempat node disusun. Klik kanan atau tombol **+** untuk menambah node, tarik garis dari titik di sisi node untuk menyambungkannya.
2. **Panel node** — terbuka saat sebuah node dipilih. Di sini kamu mengatur operasi, memilih kredensial, dan memetakan data dari node sebelumnya.
3. **Panel eksekusi** — menampilkan data yang masuk dan keluar di tiap node setelah workflow dijalankan. Ini alat debug utama; tanpa membiasakan diri di sini, kesalahan pemetaan data akan sulit dilacak.

Tiga tombol yang menentukan: **Execute workflow** untuk menjalankan uji coba, **Save** untuk menyimpan, dan saklar **Active** untuk membuat workflow berjalan otomatis. Workflow yang sudah disimpan tetapi belum diaktifkan tidak akan berjalan pada jadwal — ini penyebab paling umum dari "kenapa otomasi saya tidak jalan".

## Workflow 1: Email Masuk ke Spreadsheet

Ini alur paling sederhana yang langsung terasa manfaatnya: setiap email dengan label tertentu dicatat ke Google Sheets.

1. **Gmail Trigger** — pilih akun, atur filter ke label seperti `klien`, dan biarkan pengecekan berkala.
2. **Filter** — buang email yang tidak relevan, misalnya dari alamat noreply.
3. **Google Sheets — Append Row** — petakan kolom: tanggal, pengirim, subjek, dan tautan email.

Tiga catatan agar tidak kecewa. Gmail Trigger bekerja dengan memeriksa kotak masuk secara berkala, bukan seketika, jadi ada jeda beberapa saat. Kedua, OAuth Google harus disiapkan sekali lewat Google Cloud Console — bagian ini paling sering membuat orang menyerah, dan sebaiknya diselesaikan sebelum membuat alur. Ketiga, lindungi dari duplikat dengan menyimpan ID pesan dan memeriksanya sebelum menambah baris; kalau tidak, satu email bisa tercatat dua kali saat workflow dijalankan ulang.

## Workflow 2: Ringkasan Berita Setiap Pagi

Alur ini mengumpulkan beberapa feed RSS, menyaring yang baru, lalu mengirim ringkasannya ke Telegram.

1. **Schedule Trigger** — atur jam 07.00 dengan timezone `Asia/Jakarta`.
2. **RSS Read** — masukkan tiga sampai lima URL feed. Untuk beberapa feed, tambahkan satu node RSS per feed lalu satukan dengan **Merge**.
3. **Sort** dan **Limit** — ambil 10 item terbaru agar pesan tidak kepanjangan.
4. **Aggregate** — gabungkan 10 item menjadi satu daftar. Tanpa node ini, Telegram menjalankan langkah berikutnya sekali per item dan kamu menerima 10 pesan terpisah. Gunakan mode "Aggregate All Item Data" lalu susun teksnya menjadi satu pesan.
5. **Telegram — Send Message** — kirim satu pesan berisi judul, tautan, dan satu kalimat ringkasan per item yang sudah digabung.

Supaya tidak mengirim berita yang sama setiap hari, simpan ID item yang sudah terkirim. Cara paling sederhana adalah mencatatnya ke Google Sheets atau Data Table bawaan n8n, lalu memfilter item yang ID-nya belum ada. Tanpa langkah ini, alur akan mengulang berita lama dan cepat membuatmu berhenti membacanya.

Kalau ingin ringkasan yang lebih halus, tambahkan node **Basic LLM Chain** dengan model bahasa pilihanmu dan prompt berisi daftar judul tadi. Untuk meringkas, chain ini cukup: kamu hanya perlu menyambungkan model, tanpa konfigurasi agent. Node AI Agent baru berguna kalau model diberi alat (tool) untuk mengambil data atau menjalankan aksi sendiri; tanpa tool, agent hanya menambah lapisan yang tidak perlu. Di self-host, kamu memakai API key sendiri, jadi biayanya mengikuti pemakaian token, bukan paket n8n.

## Workflow 3: Notifikasi WhatsApp

n8n punya node **WhatsApp Business Cloud** yang bisa mengirim pesan, template, dan media. Untuk notifikasi pesanan baru, alurnya: **Webhook** sebagai pemicu, filter pesanan yang valid, lalu **WhatsApp Business Cloud**. Pilih operasi **Send Template** dengan template yang sudah disetujui Meta — pesanan baru biasanya masuk di luar jendela layanan 24 jam, dan di kondisi itu WhatsApp hanya menerima pesan template, bukan teks bebas. Operasi **Send Message** hanya sah untuk membalas pengguna yang baru saja menulis dalam 24 jam terakhir.

Sebelum workflow diaktifkan, buka node **Webhook** dan set **Authentication** ke Header Auth (atau Basic Auth). Nilai default-nya "None", artinya siapa pun yang tahu URL produksi bisa memicu alur ini — dan setiap pemicu bisa mengirim pesan WhatsApp yang ditagih Meta. Simpan nilai header di credential, lalu kirim header yang sama dari sistem pemesan.

Yang perlu disiapkan lebih berat daripada alurnya:

- Akun Meta Business dan nomor telepon yang diverifikasi untuk WhatsApp Business Platform.
- Aplikasi Meta dengan WhatsApp produk aktif, beserta nomor ID dan token akses permanen.
- Template pesan yang disetujui Meta kalau kamu ingin menghubungi pengguna di luar jendela layanan 24 jam.

Soal biaya, Meta menagih per pesan sejak Juli 2025. Sejak 1 Oktober 2026 setiap nomor bisnis mendapat 1.000 pesan layanan gratis per bulan, dan pesan berikutnya ditagih sesuai kategori serta negara tujuan. Pesan masuk dari pengguna tidak dikenai biaya, tetapi balasan non-template hanya bisa dikirim selama jendela 24 jam masih terbuka.

Kalau kebutuhanmu sekadar notifikasi pribadi atau tim internal, **Telegram** atau email memberi hasil yang sama tanpa verifikasi bisnis dan tanpa biaya per pesan. Simpan WhatsApp untuk komunikasi dengan pelanggan yang memang sudah memakai kanal itu.

## Biaya Sebenarnya

Angka langganan bukan satu-satunya biaya. Ini perkiraan komponennya, dengan asumsi kurs dan harga berubah-ubah:

| Komponen         | Cloud                                  | Self-host                              |
| ---------------- | -------------------------------------- | -------------------------------------- |
| Langganan n8n    | 20–50 euro/bulan untuk pemakaian kecil | 0                                      |
| Server           | Termasuk                               | VPS kecil, ditambah biaya pemeliharaan |
| Waktu            | Hampir nol untuk operasional           | Memasang, update, backup, dan memantau |
| API pihak ketiga | Sama                                   | Sama                                   |
| Batas eksekusi   | Ketat, kelebihan tagihan               | Tidak dibatasi lisensi                 |

Kesimpulannya sederhana. Kalau workflow-mu sedikit dan kamu tidak ingin memikirkan server, Cloud Starter lebih murah daripada waktu yang kamu habiskan mengurus VPS. Kalau workflow-mu banyak, datanya sensitif, atau kamu memang punya kemampuan teknis, self-host hampir selalu lebih hemat dalam jangka panjang.

Yang sering luput: biaya API. Satu workflow yang memanggil model bahasa untuk 1.000 email bisa lebih mahal daripada langganan n8n-nya sendiri. Hitung dulu volume dan panjang teks sebelum mengaktifkan alur yang memakai AI.

## Kesalahan yang Paling Sering Terjadi

- **Lupa mengaktifkan workflow.** Menyimpan tidak sama dengan menjalankan.
- **Webhook di localhost.** Layanan luar tidak bisa memanggil `localhost`; butuh domain dan HTTPS.
- **Tidak ada penanganan error.** Aktifkan pengaturan error workflow agar kegagalan malam hari tidak baru ketahuan seminggu kemudian.
- **Menyimpan data pribadi tanpa batas.** n8n menyimpan data eksekusi untuk debugging. Aktifkan pemangkasan data dan jangan menyimpan isi dokumen sensitif lebih lama dari perlu.
- **Zona waktu salah.** Jadwal mengikuti timezone instance, bukan timezone browser-mu.
- **Menguji dengan data kosong.** Selalu uji dengan email atau pesan sungguhan; banyak kesalahan pemetaan hanya muncul saat ada isi.

## Checklist Sebelum Dipakai Serius

- [ ] Timezone instance sudah `Asia/Jakarta`.
- [ ] Volume data sudah di-backup dan lokasinya dicatat.
- [ ] Kredensial disimpan lewat credential manager, bukan ditempel di node teks.
- [ ] Workflow punya penanganan error dan batas percobaan ulang.
- [ ] Webhook bisa diakses dari luar lewat HTTPS.
- [ ] Node Webhook memakai autentikasi, bukan "None".
- [ ] Pemangkasan data eksekusi sudah diaktifkan.
- [ ] Biaya API pihak ketiga sudah dihitung untuk volume nyata.

Kalau kamu baru mulai, jangan langsung membuat sepuluh alur. Pilih satu pekerjaan yang paling menyita waktu — mencatat email, merangkum berita, atau meneruskan pesanan — lalu selesaikan sampai berjalan sendiri selama seminggu. Setelah itu baru tambah alur kedua. Otomasi yang bertahan biasanya tumbuh satu per satu, bukan sekaligus.

Untuk langkah berikutnya, dua bacaan ini melengkapi gambaran besarnya: [bedanya AI generatif dan AI agent](/posts/bedanya-ai-generatif-dan-ai-agent/) menjelaskan jenis pekerjaan yang bisa diserahkan ke mesin, sedangkan [model keputusan sebelum memakai AI agent](/posts/decision-models-ai-agent-panduan/) membantu menilai kapan otomasi biasa sudah cukup. Lihat juga [semua artikel kategori Automation](/category/automation/) untuk alur kerja lain.
