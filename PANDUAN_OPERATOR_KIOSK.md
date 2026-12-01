# BUKU PANDUAN OPERATOR KIOSK GACHA
**Lokasi: Tempe Park**  
*Petunjuk Operasional Harian & Standby untuk Petugas Mesin Gacha*

---

## 1. TUGAS UTAMA OPERATOR DI LOKASI
Sebagai petugas standby di mesin Gacha, tugas utama Anda adalah:
1. Membantu dan mengarahkan pengunjung saat memindai (scan) tiket QR.
2. Memastikan mesin selalu dalam keadaan siap (layar scan aktif & status terhubung).
3. Mengontrol ketersediaan stok fisik bola hadiah di dalam tabung dispenser.
4. Menangani kendala umum (tiket ditolak, mesin macet, atau bola tidak keluar).
5. Memperbarui jumlah stok fisik di Web Management jika bola habis/diisi ulang.

---

## 2. PANDUAN AWAL HARI (CHECKLIST BUKA BOOTH)

Setiap pagi atau sebelum wahana dibuka, lakukan langkah berikut:

| No | Pemeriksaan | Standar Normal | Tindakan Jika Tidak Sesuai |
|---|---|---|---|
| 1 | **Layar Mesin** | Menampilkan layar standby: *"Silakan Scan QR Tiket Anda"* | Cek kabel power TV / PC kiosk. Pastikan aplikasi Unity terbuka fullscreen. |
| 2 | **Koneksi Server** | Tidak ada pesan error "Server Terputus" | Buka menu teknisi (**F12** / ketuk pojok kanan atas) pastikan ada teks hijau *"Terhubung ke server"*. Cek kabel LAN/WiFi. |
| 3 | **Stok Bola Fisik** | Tabung dispenser terisi bola hadiah minimal separuh | Buka pintu mesin, isi tabung dispenser dengan bola hadiah. |
| 4 | **Sinkronisasi Web CMS** | Jumlah stok di Web Management sama dengan jumlah fisik di tabung | Login ke web manajemen: menu **Mesin & Stok** $\rightarrow$ ketik jumlah bola yang diisi $\rightarrow$ klik **Simpan**. |
| 5 | **Scanner Barcode** | Lampu merah/putih scanner menyala dan siap membaca | Coba arahkan salah satu tiket uji coba untuk memastikan scanner membaca dengan cepat. |

---

## 3. PANDUAN MELAYANI PENGUNJUNG (ALUR PERMAINAN)

```text
[Pengunjung Datang] 
       │
       ▼
[Arahkan Tiket ke Scanner]
       │
       ├─► (SUKSES: Layar Scan Menutup & Game Terbuka) 
       │         │
       │         ▼
       │   [Pengunjung Menjawab Kuis 5 Soal]
       │         │
       │         ▼
       │   [Hasil: Nilai >= 80% (Koin Cukup)]
       │         ├─► MENANG: Bola hadiah otomatis jatuh di boks bawah!
       │         │           Arahkan pengunjung mengambil hadiah.
       │         └─► BELUM MENANG: Tampilkan pesan motivasi & ucapan terima kasih.
       │
       └─► (DITOLAK: Muncul Notifikasi Merah di Layar)
                 ▼
          (Lihat panduan kode penolakan di Bagian 4)
```

---

## 4. PENANGANAN NOTIFIKASI ERROR (TIKET DITOLAK)

Jika pengunjung melakukan scan dan muncul pesan error merah di layar:

### A. *"Tiket sudah divalidasi / sudah digunakan"*
* **Artinya**: Tiket QR tersebut sudah pernah dipakai bermain sebelumnya dan jatah bermainnya sudah habis.
* **Tindakan**: Jelaskan dengan ramah kepada pengunjung: *"Mohon maaf Kak, tiket ini sudah pernah dipakai bermain gacha sebelumnya. Satu tiket hanya berlaku 1 kali bermain."*

### B. *"Tiket tidak ditemukan"*
* **Artinya**: QR yang di-scan bukan tiket resmi Tempe Park, atau tiket milik merchant/wahana lain.
* **Tindakan**: Minta pengunjung menunjukkan tiket resmi Tempe Park (cetak atau e-voucher dari handphone). Pastikan kode QR bersih dan tidak tertutup jari/pantulan cahaya HP.

### C. *"Tiket telah kedaluwarsa"* atau *"Tiket belum dapat digunakan hari ini"*
* **Artinya**: Tanggal kunjungan tiket bukan untuk hari ini.
* **Tindakan**: Periksa tanggal pada tiket pengunjung. Jika belum hari ini atau sudah lewat tanggalnya, tiket tidak dapat diterima sistem ticketing.

### D. *"Tiket sedang diproses di mesin lain"*
* **Artinya**: Ada anggota keluarga/rombongan yang baru saja men-scan tiket yang sama di mesin gacha sebelah dan sesi kuisnya belum selesai.
* **Tindakan**: Minta pengunjung menunggu sesi di mesin sebelah selesai atau gunakan tiket anggota rombongan lainnya.

### E. *"Server tidak terhubung. Tunggu reconnect..."*
* **Artinya**: Koneksi jaringan internet atau WiFi lokal di PC kiosk terputus ke server pusat.
* **Tindakan**: Periksa kabel LAN di belakang mesin atau hubungi tim IT/Teknisi lapangan.

---

## 5. PANDUAN PENGISIAN STOK BOLA HADIAH (DISPENSER)

> ⚠️ **PENTING**: Sistem gacha mengunci mesin jika stok habis (`0`), agar pengunjung yang menang tidak kecewa karena hadiah tidak keluar.

### Prosedur Isi Ulang Bola:
1. Ambil bola hadiah dari gudang penyimpanan.
2. Buka pintu belakang/samping mesin gacha menggunakan kunci kiosk.
3. Masukkan bola ke dalam tabung dispenser (misalnya diisi **50 bola**).
4. Tutup dan kunci kembali pintu kiosk.
5. **Wajib Sinkronisasi ke Web Management**:
   * Buka browser di handphone/tablet operator atau PC petugas.
   * Masuk ke alamat Web Management: `http://[IP-SERVER-ATAU-DOMAIN]:3011`
   * Login menggunakan akun Operator.
   * Klik menu **"Mesin & Stok"** di bilah navigasi kiri.
   * Cari nomor mesin yang Anda isi (contoh: `gacha-001`).
   * Masukkan angka stok baru (misal: `50`), lalu klik tombol **"Simpan"**.
   * Angka stok di layar mesin akan otomatis ter-update seketika!

---

## 6. MENU RAHASIA TEKNISI / OPERATOR (HOTSPOT PADA LAYAR)

Jika Anda perlu memeriksa nomor mesin, menguji dispenser, atau bypass tanpa scan QR:

### Cara Membuka Panel Pengaturan:
* **Cara 1 (Layar Sentuh)**: Ketuk **1 kali di pojok kanan-atas layar** (area tersembunyi).
* **Cara 2 (Keyboard)**: Tekan tombol **F12**.

### Menu yang Tersedia di Panel:
1. **Machine ID**: Menunjukkan identitas mesin (`gacha-001`, `gacha-002`, `gacha-003`, dsb). Jangan diubah sembarangan!
2. **Status Live**:
   * `WebSocket`: Harus berwarna hijau (*"Terhubung"*).
   * `Dispenser`: Menunjukkan apakah motor penggerak hadiah tersambung normal.
3. **Tombol "Test PUSH"**:
   * Gunakan tombol ini untuk menguji apakah motor dispenser mekanik bisa menjatuhkan 1 bola secara normal.
4. **Tombol Bypass Darurat (F1 / Ketuk Pojok Kiri-Bawah)**:
   * Jika ada tiket VIP khusus manual yang disetujui supervisor untuk langsung main tanpa scan QR, ketuk pojok kiri-bawah layar untuk memulai game.
5. **Tombol "Simpan" / "Tutup"**:
   * Tutup panel setelah selesai agar pengunjung tidak melihat menu teknisi.

---

## 7. PANDUAN AKHIR HARI (CHECKLIST TUTUP BOOTH)

1. Periksa sisa bola di tabung dispenser.
2. Buka menu **Mesin & Stok** di Web CMS dan pastikan sisa bola tercatat sesuai.
3. Matikan TV/layar sentuh dan kunci rapat boks kiosk.
4. Simpan scanner barcode di posisi aman dan bersihkan lensa scanner dengan kain lembut kering.
5. Laporkan total hadiah yang keluar hari ini kepada Supervisor/Leader Booth.
