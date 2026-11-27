# KAS.IN GANGGA

Alur: Website (Next.js) → API Route → Google Apps Script → Google Sheets + Drive.

## 1. Spreadsheet + Apps Script
1. Buat Google Spreadsheet baru, dan buat satu folder di Google Drive untuk bukti (salin ID folder dari URL-nya).
2. Di spreadsheet: Extensions > Apps Script. Tempel isi `apps-script/Code.gs`.
3. Ganti `SECRET` (kode rahasia panjang bebas) dan `FOLDER_ID`.
4. Pilih fungsi `setup` lalu Run (setujui izin akses). Ini membuat sheet `Config` dan `Submissions`.
5. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**. Salin URL berakhiran `/exec`.
6. Di sheet `Config`, atur `nominal` dan nama 6 bulan (kolom B).

Setiap kali kode Code.gs diubah: Deploy > Manage deployments > Edit > New version.

## 2. Website
1. Ganti `public/qris.png` dengan QRIS asli (nama file tetap sama).
2. Lokal: `cp .env.example .env.local`, isi `GAS_URL` dan `GAS_SECRET`, lalu `npm install && npm run dev`.
3. Deploy: upload proyek ke GitHub, import di vercel.com, tambahkan env var `GAS_URL` dan `GAS_SECRET`, Deploy.

## 3. Kerja bendahara
Buka sheet `Submissions`. Satu baris = satu bulan. Klik link di kolom Bukti, cek, lalu ubah kolom Status (Pending / Verified / Rejected). Rejected membuka kembali bulan itu agar bisa dikirim ulang.
