# BUKU PANDUAN OPERATOR KIOSK GACHA
**Lokasi: Tempe Park**  
*Petunjuk Operasional Harian, Penanganan Kendala, & Manajemen Stok untuk Petugas Standby*

> ℹ️ **Catatan Penting Sistem:**
> - Mesin kiosk menggunakan **layar sentuh (touchscreen) + scanner QR**, **tanpa keyboard** dan **tanpa menu setting di layar mesin**.
> - Pengaturan stok bola dan pemantauan seluruh mesin dilakukan **100% secara online melalui Web di HP / Tablet / Laptop operator**.

---

## 1. AKSES WEB UNTUK OPERATOR

Simpan link berikut di browser HP/tablet petugas:

| Web | Alamat (URL) | Fungsi Utama untuk Operator |
|---|---|---|
| **Web Manajemen Stok & Kuis** | `https://quiz-tempe-park.imajiwa.id` | Login operator untuk **isi ulang & cek stok bola** tiap mesin (*Mesin & Stok*), cek riwayat stok (*Log Stok*). |
| **Web Monitoring Scan & Mesin** | `https://server-quiz-tempe.imajiwa.id` | Memantau tiket yang baru discan, hasil menang/kalah, status hadiah keluar, dan jumlah mesin yang sedang aktif/online. |

---

## 2. CHECKLIST AWAL HARI (BUKA BOOTH)

Lakukan pengecekan ini setiap pagi sebelum pengunjung datang:

| No | Yang Diperiksa | Kondisi Normal | Jika Bermasalah |
|---|---|---|---|
| 1 | **Layar Kiosk** | Tampil layar **Home (pilih bahasa ID / EN)** dan tombol bisa disentuh. | Pastikan PC dan TV menyala. Jika layar hitam/error, tekan tombol power PC untuk restart (aplikasi gacha otomatis terbuka sendiri saat menyala). |
| 2 | **Pesan Stok di Layar** | Tidak ada tulisan merah *"Stok bola menipis. Mohon hubungi petugas."* di layar Home. | Artinya sisa bola `0` atau `1`. Lakukan **Isi Ulang Bola** & update angka stok di Web (lihat Bagian 4). |
| 3 | **Scanner Barcode/QR** | Lampu scanner menyala saat diarahkan QR/tangan. | Cek kabel USB scanner di bagian dalam/belakang mesin, pastikan tercolok kencang. |
| 4 | **Isi Bola Fisik** | Bola di dalam tabung dispenser cukup dan tidak tersangkut di corong. | Buka pintu mesin, isi bola hadiah, lalu samakan angkanya di Web menu **Mesin & Stok**. |
| 5 | **Cek Online di Web** | Buka Web Monitoring $\rightarrow$ pastikan status mesin terhubung (online). | Jika tertulis tidak terhubung / offline, cek kabel LAN atau koneksi internet router booth. |

---

## 3. ALUR BERMAIN PENGUNJUNG

```text
1. [Layar Home] Pengunjung sentuh bahasa: ID (Indonesia) atau EN (English)
        │
        ▼
2. [Layar Scan] Arahkan QR tiket ke scanner
        │
        ├─► TIKET VALID ──► Layar menutup & Kuis dimulai
        │         │
        │         ▼
        │   [Pengunjung Menjawab Soal Kuis]
        │         │
        │         ├──► SKOR CUKUP (Menang) ──► Animasi Gacha jalan & 1 Bola Hadiah jatuh otomatis!
        │         │
        │         └──► BELUM MENANG
        │                   ├─► Masih ada sisa kesempatan: muncul tombol "COBA LAGI"
        │                   │   (langsung main ulang tanpa scan QR lagi)
        │                   └─► Kesempatan habis: selesai & kembali ke layar Home
        │
        └─► TIKET DITOLAK ──► Muncul layar Verifikasi GAGAL + alasan penolakan
```

---

## 4. PANDUAN ISI ULANG BOLA & UPDATE STOK DI WEB

> ⚠️ **PENTING**:
> - Jika stok di mesin mencapai **sisa 5 bola atau kurang**, layar akan memunculkan peringatan kuning/teks: *"Stok Gacha menipis, sisa X gacha lagi"*.
> - Jika stok mencapai **sisa 1 atau 0 bola**, sistem **otomatis mengunci layar Home** (tombol bahasa mati) dan menampilkan pesan: *"Stok bola menipis. Mohon hubungi petugas."* Hal ini mencegah pengunjung menang tetapi bola tidak keluar.

### Langkah Isi Ulang Bola:
1. Buka pintu kiosk dengan kunci, lalu masukkan bola hadiah ke dalam tabung (misalnya total sekarang menjadi **50 bola**).
2. Pastikan bola di dasar tabung tersusun rapi dan tidak menyangkut di lubang pendorong.
3. Tutup dan kunci kembali pintu kiosk.
4. **Update Angka Stok di Web (Wajib)**:
   * Buka browser di HP/laptop operator $\rightarrow$ masuk ke `https://quiz-tempe-park.imajiwa.id`.
   * Login menggunakan username & password **Operator**.
   * Buka menu **"Mesin & Stok"** di sidebar kiri.
   * Cari kartu mesin yang sesuai dengan unit yang baru diisi (`gacha-001`, `gacha-002`, `gacha-003`, atau `gacha-004`).
   * Ketik jumlah bola fisik yang ada di tabung (contoh: `50`), lalu klik tombol **"Simpan"**.
5. **Hasil**:
   * Web akan menampilkan notifikasi *"Stok ... disimpan dan langsung dikirim ke mesin"*.
   * Dalam hitungan detik (maksimal 30 detik), **layar Home mesin otomatis terbuka kembali** dan siap digunakan tanpa perlu menyentuh atau me-restart PC mesin!

---

## 5. PANDUAN MENGATASI KENDALA DI MESIN (TROUBLESHOOTING OPERATOR)

Karena mesin tidak memakai keyboard, operator cukup membaca **pesan yang muncul di layar** atau mengecek **fisik/Web**:

### A. Kendala Saat Scan QR (Layar Verifikasi GAGAL)

| Pesan di Layar Mesin | Arti / Penyebab | Tindakan Operator |
|---|---|---|
| **"Tiket ini sudah pernah digunakan"** / **"Tiket sudah divalidasi"** | Tiket QR sudah dipakai bermain sebelumnya dan jatah main sudah habis. | Jelaskan dengan ramah: *"Mohon maaf Kak, tiket ini sudah pernah digunakan bermain gacha sebelumnya."* |
| **"Tiket tidak ditemukan"** | Kode QR bukan tiket resmi, salah scan barcode lain, atau QR buram. | Pastikan QR adalah tiket resmi Tempe Park. Bersihkan layar HP pengunjung dan naikkan kecerahan (brightness) HP jika scan dari HP. |
| **"Tiket telah kedaluwarsa"** / **"Tiket belum dapat digunakan hari ini"** | Tanggal kunjungan tiket tidak sesuai tanggal hari ini. | Cek tanggal kunjungan yang tertera pada tiket pengunjung. |
| **"Tiket ini sedang diproses di mesin lain"** | Tiket yang sama baru saja di-scan di mesin gacha sebelah dan belum selesai bermain. | Minta pengunjung menunggu permainan di mesin sebelah selesai, atau gunakan tiket lainnya. |
| **"Server tidak terhubung"** / **"Gagal menghubungi server"** / **"Server terlalu lama merespons"** | Koneksi internet/LAN kiosk terputus atau jaringan melambat sementara. | 1. Tunggu 10–15 detik dan coba scan ulang.<br>2. Periksa kabel LAN / WiFi di kiosk.<br>3. Cek status internet di booth. Jika berlanjut, hubungi tim IT. |

---

### B. Kendala Fisik & Teknis Mesin Lainnya

| Masalah di Lapangan | Penyebab Umum | Cara Mengatasi (Tanpa Keyboard) |
|---|---|---|
| **Pengunjung menang, animasi jalan, tapi bola TIDAK JATUH** | 1. Bola menyangkut (jammed) di dalam corong/tabung.<br>2. Kabel USB dispenser di dalam boks longgar.<br>3. Muncul pesan *"Dispenser tidak tersambung"*. | 1. Buka pintu kiosk, cek apakah ada bola yang tersangkut di mekanik pendorong.<br>2. Jika bola macet di dalam, bantu ambil bola secara manual untuk pengunjung yang menang dan catat/cek stok.<br>3. Cek kabel USB yang mengarah ke papan dispenser (ESP32) dan adaptor listriknya, pastikan terpasang kencang.<br>4. Jika ada pesan *"Dispenser tidak tersambung"*, restart PC mesin lewat tombol power fisik atau hubungi teknisi. |
| **Layar macet di tengah kuis karena pengunjung pergi** | Pengunjung meninggalkan booth sebelum kuis selesai. | **Tidak perlu diapa-apakan.** Mesin memiliki timer otomatis:<br>- Di layar **Scan**: otomatis balik ke Home setelah **2 menit** diam.<br>- Di layar **Kuis**: otomatis balik ke Home setelah **3 menit** diam. |
| **Pengunjung salah sentuh keluar / layar Scan tidak muncul saat pilih bahasa** | Stok bola di mesin habis (`< 2`) sehingga tombol bahasa terkunci. | Cek tulisan merah di bagian bawah layar Home. Isi ulang bola fisik dan simpan angka stok baru di Web **Mesin & Stok**. |
| **Scanner tidak bunyi / tidak merespons saat QR diarahkan** | Kabel USB scanner longgar atau posisi QR terlalu dekat/silau. | 1. Atur jarak QR sekitar **10–20 cm** dari mata scanner.<br>2. Jika scanner dari HP pengunjung gagal terus, naikkan kecerahan layar HP pengunjung.<br>3. Jika lampu scanner mati total, buka pintu mesin dan cabut-colok ulang kabel USB scanner. |
| **Layar TV hitam / Aplikasi tertutup / Freeze total** | PC tertidur, kabel HDMI longgar, atau aplikasi hang. | 1. Pastikan kabel power & HDMI TV menyala.<br>2. Tekan tombol power PC (restart fisik). PC kiosk sudah disetel **auto-login & auto-start** sehingga aplikasi gacha akan terbuka kembali otomatis. |

---

## 6. CARA MEMANTAU AKTIVITAS MESIN LEWAT WEB

Jika operator ingin memastikan apakah tiket barusan masuk atau apakah mesin masih terhubung:

1. **Cek Log Transaksi Tiket (`https://server-quiz-tempe.imajiwa.id`)**:
   * Di halaman utama langsung terlihat tabel riwayat scan terbaru (halaman otomatis refresh tiap 10 detik):
     * **Mesin Unity Aktif**: Menunjukkan berapa unit kiosk yang sedang online terhubung ke server.
     * **Status Tiket**: `Diproses` (sedang main), `Bisa Ulang` (masih punya kesempatan retry), atau `Selesai`.
     * **Hasil & Dispense**: Menunjukkan skor kuis, status `MENANG` / `KALAH`, dan apakah hadiah sudah tercatat keluar (`Keluar` / `Pending`).
2. **Cek Riwayat Pengeluaran Stok (`https://quiz-tempe-park.imajiwa.id` $\rightarrow$ Menu `Log Stok`)**:
   * Menampilkan catatan otomatis setiap kali bola keluar (`Hadiah keluar` `-1`) serta riwayat siapa operator yang melakukan pengisian ulang (`Set manual`).

---

## 7. CHECKLIST AKHIR HARI (TUTUP BOOTH)

1. Buka pintu tiap mesin dan hitung/periksa sisa bola fisik di tabung.
2. Cocokkan jumlah sisa bola fisik dengan angka di Web menu **Mesin & Stok** (jika ada selisih karena bola macet/tes manual, perbarui angkanya dan klik **Simpan**).
3. Kunci rapat semua pintu boks kiosk.
4. Matikan PC & layar TV kiosk sesuai prosedur booth, lalu bersihkan kaca/lensa scanner barcode dengan kain kering lembut.
5. Laporkan kondisi mesin dan total hadiah keluar hari ini kepada Leader/Supervisor.
