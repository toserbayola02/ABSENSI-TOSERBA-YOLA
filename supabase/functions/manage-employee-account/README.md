# Pengelolaan akun login karyawan

Edge Function: `manage-employee-account`

## Keamanan

- JWT wajib valid (`verify_jwt = true`).
- Pemanggil diverifikasi ulang menggunakan Supabase Auth `getUser(token)`.
- Peran dan status aktif pemanggil dibaca dari `public.profiles`, bukan dari user metadata/JWT metadata.
- ADMIN dapat mengundang ADMIN, HRD, KARYAWAN, dan MAGANG.
- HRD hanya dapat mengundang KARYAWAN dan MAGANG.
- Karyawan harus berstatus aktif dan belum terhubung ke akun lain.
- Profil login dibuat setelah undangan Auth berhasil. Jika insert profil gagal, akun undangan dibatalkan sebagai upaya rollback.
- Service-role key hanya digunakan di Edge Function dan tidak boleh dimasukkan ke aplikasi browser.

## Konfigurasi sebelum deployment

Pastikan Supabase Auth memiliki SMTP/email provider yang dapat mengirim undangan. Atur secrets Edge Function:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side secret; jangan pernah dibagikan ke frontend)
- `APP_ORIGIN` (origin frontend yang diizinkan untuk CORS, misalnya URL produksi)

Setelah secrets dan SMTP siap, deploy fungsi dengan verifikasi JWT tetap aktif. Fungsi belum dideploy otomatis oleh perubahan repository ini.

## Request

POST `/functions/v1/manage-employee-account`

Header: `Authorization: Bearer <access_token>`

Body:

```json
{
  "employeeId": "UUID_DATA_KARYAWAN",
  "email": "nama@example.com",
  "role": "karyawan"
}
```

Role yang diterima: `admin`, `hrd`, `karyawan`, `magang`, dengan batas kewenangan di atas.

Fungsi mengirim undangan email. Pengguna menyelesaikan proses melalui tautan undangan Supabase Auth; tidak ada password awal yang dikirim atau disimpan oleh aplikasi.
