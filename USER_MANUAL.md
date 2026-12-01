# Panduan Pengguna (User Manual): Sistem Web Server Gacha & Quiz Management

Dokumen panduan teknis dan operasional untuk mengelola dua layanan web utama pada mesin Gacha Tempe Park:
1. **`server-quiz-tempe`** (Core Engine Gacha, Gateway Vendor Ticketing, & WebSocket Unity) — Port `3012`
2. **`quiz-management-tempe`** (CMS Manajemen Kuis, Soal, Pengguna, dan Stok Mesin) — Port `3011`

---

## 1. Arsitektur & Peran Layanan

```mermaid
graph TD
    Unity["Mesin Kiosk Gacha (Unity C#)"] -->|"WebSocket (ws://localhost:3012)"| ServerGacha["server-quiz-tempe (Port 3012)<br>Engine & Ledger Gacha"]
    Unity -->|"HTTP GET Soal (/api/quiz)"| QuizMgmt["quiz-management-tempe (Port 3011)<br>CMS & Bank Soal"]
    ServerGacha -->|"HMAC-SHA256 Auth"| VendorAPI["API Vendor Ticketing<br>(https://3a-api-dev.ainosi.id/)"]
    ServerGacha <-->|"Sync Stok Hadiah & Sisa Main"| QuizMgmt
    Admin["Browser Petugas / Teknisi"] -->|"Dashboard CMS: http://localhost:3011"| QuizMgmt
    Admin -->|"Dashboard Ledger: http://localhost:3012"| ServerGacha
```

---

## 2. Persyaratan Sistem & Dependensi

* **Sistem Operasi**: Windows 10/11 atau Windows Server (x64)
* **Runtime**: Node.js v18 ke atas (Direkomendasikan Node.js LTS v20.x)
* **Database**: SQLite (terintegrasi otomatis lewat Prisma di `quiz-management-tempe/prisma/dev.db`)

---

## 3. Konfigurasi Environment (`.env`)

### A. Konfigurasi `server-quiz-tempe/.env`
Lokasi file: `server-quiz-tempe/.env`

```env
# Mode Validasi Tiket: "VENDOR_API" (live) atau "LOCAL_FORMAT" (offline)
SCAN_MODE=VENDOR_API

# Alamat Server API Vendor
VENDOR_BASE_URL=https://3a-api-dev.ainosi.id/

# Kredensial Resmi dari Vendor
VENDOR_API_KEY=mk_815aaa2b56767ffa4a59067f70803b83
VENDOR_SECRET=7ba3f0cf1323dc84bd6d87eecb235bc05b76ac5a532d3ff08a53cd291881c713

# Daftar Serial Number Mesin Gacha (pisahkan koma jika multi-device)
DEVICE_SNS=gacha-001,gacha-002,gacha-003,gacha-004

# Batas Kesempatan Bermain per Tiket
MAX_GAME_ATTEMPTS=3

# Integrasi Stok dengan CMS Quiz Management
QUIZ_MANAGEMENT_URL=http://localhost:3011
INTERNAL_API_KEY=c762c4b2545d918060d7d4edca7faf04cfd9d03bc30e6fbbd2a55e423e91c437

# JWT Secret untuk otentikasi dashboard internal
JWT_SECRET=b1bae7d944bdd10606eda2e5aca74411f8f7c28d864e1c0df8316e71f29efa3288e3e25f9fbb8ae05610ae0e22116cdb
```

### B. Konfigurasi `quiz-management-tempe/.env`
Lokasi file: `quiz-management-tempe/.env`

```env
DATABASE_URL="file:./dev.db"
PORT=3011

# Sinkronisasi balik ke server gacha
SERVER_GACHA_URL=http://localhost:3012
INTERNAL_API_KEY=c762c4b2545d918060d7d4edca7faf04cfd9d03bc30e6fbbd2a55e423e91c437

# JWT Secret untuk login Admin/Operator
JWT_SECRET=b1bae7d944bdd10606eda2e5aca74411f8f7c28d864e1c0df8316e71f29efa3288e3e25f9fbb8ae05610ae0e22116cdb
```

---

## 4. Cara Menjalankan Layanan (Manual Execution)

Buka terminal PowerShell pada direktori utama `E:\web\2026\tempe-park\Gacha`:

### 1. Menjalankan `quiz-management-tempe` (Port 3011)
```powershell
cd E:\web\2026\tempe-park\Gacha\quiz-management-tempe
node server.js
```
* **Output Berhasil**: `Server running on port 3011`
* **Akses Dashboard**: Buka browser di [http://localhost:3011](http://localhost:3011)

### 2. Menjalankan `server-quiz-tempe` (Port 3012)
Buka terminal baru:
```powershell
cd E:\web\2026\tempe-park\Gacha\server-quiz-tempe
node server.js
```
* **Output Berhasil**:
  ```text
  ========================================
  VENDOR_BASE_URL = https://3a-api-dev.ainosi.id/
  DEVICE_SNS      = gacha-001, gacha-002, gacha-003, gacha-004
  WebSocket       : ws://localhost:3012
  Dashboard       : http://localhost:3012
  ========================================
  🚀 [INIT] Melakukan registrasi & inisialisasi device ke Vendor API...
  ```
* **Akses Monitor Ledger**: Buka browser di [http://localhost:3012](http://localhost:3012)

---

## 5. Prosedur Pendaftaran Device ke Vendor

Jika ada pergantian atau penambahan unit mesin baru:
1. Buka file `server-quiz-tempe/.env`.
2. Tambahkan serial number mesin pada variabel `DEVICE_SNS` (contoh: `gacha-001,gacha-002,gacha-003,gacha-004,gacha-005`).
3. Jalankan script pendaftaran:
   ```powershell
   cd E:\web\2026\tempe-park\Gacha\server-quiz-tempe
   node register-devices.js
   ```
4. Hubungi tim vendor ticketing untuk menyetujui aktivasi (`ACTIVE`) terhadap device yang berstatus `PENDING`.

---

## 6. Fitur & Penggunaan Dashboard

### A. Quiz Management Dashboard (`http://localhost:3011`)
* **Manajemen Soal Kuis**: Tambah, ubah, atau nonaktifkan pertanyaan kuis interaktif yang ditampilkan pada mesin gacha.
* **Manajemen Stok Hadiah Kiosk**: Memantau kapasitas bola/hadiah pada tabung dispenser masing-masing mesin. Jika stok diatur `0`, sistem otomatis menolak penarikan hadiah dan meminta pengisian ulang.
* **Manajemen Hak Akses**: Pengaturan peran pengguna (Admin, Operator Kiosk, Teknisi).

### B. Server Gacha Ledger Dashboard (`http://localhost:3012`)
* **Real-time Monitoring**: Melihat daftar tiket pengunjung yang sedang bermain (`pending`) atau sudah selesai (`used`).
* **Koneksi Mesin Unity**: Menampilkan jumlah mesin kiosk yang saat ini terhubung via WebSocket.
* **Release Manual**: Tombol untuk membuka kunci tiket jika terjadi kendala pemain meninggalkan mesin sebelum game selesai.

---

## 7. Troubleshooting & Pemecahan Masalah

| Kendala | Penyebab | Solusi |
|---|---|---|
| **EADDRINUSE (Port sudah dipakai)** | Node.js masih berjalan di background | Cek proses via `Get-Process node`, lalu hentikan dengan `Stop-Process -Name node -Force` kemudian jalankan ulang. |
| **Unity: "Server Terputus"** | Layanan `server-quiz-tempe` belum aktif / port salah | Pastikan server port 3012 berjalan. Di Unity, tekan **F12** dan pastikan URL Server adalah `ws://IP_SERVER:3012`. |
| **Vendor Response 401: Invalid Credentials** | Signature HMAC tidak cocok atau jam PC meleset | Pastikan jam Windows tersinkron otomatis (NTP). Periksa kecocokan `VENDOR_API_KEY` dan `VENDOR_SECRET`. |
| **Vendor Response 403: Device Belum Aktif** | Serial mesin masih berstatus `PENDING` di sistem vendor | Jalankan `node register-devices.js` lalu minta tim vendor melakukan approval/aktivasi. |
| **Vendor Response 409: Already Used** | Tiket QR sudah pernah divalidasi dan jatah main habis | Tiket hanya berlaku 1 kali (atau sesuai kuota). Gunakan tiket pengunjung baru. |
