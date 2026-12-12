# Absensi Digital Toserba YOLA

Aplikasi absensi berbasis React + Vite + Supabase.

## Fitur awal
- Hak akses: ADMIN, HRD, KARYAWAN TOSERBA YOLA, MAGANG.
- Data karyawan, jadwal shift, presensi masuk/pulang, izin/cuti.
- Rekap periode tanggal 25 sampai tanggal 24 bulan berikutnya.
- Riwayat presensi dan ekspor CSV yang dapat dibuka di Excel.
- Row Level Security pada tabel database.

## Pengembangan lokal
1. Salin .env.example menjadi .env.local.
2. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY (publishable key).
3. Jalankan npm install lalu npm run dev.

Jangan pernah menaruh Supabase secret/service-role key di frontend.

## Setup akun pertama
Buat pengguna pertama melalui Supabase Auth Dashboard, lalu buat baris profil role admin melalui SQL Editor dengan user UUID dari Auth > Users. Setelah admin tersedia, admin/HRD dapat mengelola data karyawan dan profil akses.
