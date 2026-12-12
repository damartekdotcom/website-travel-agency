# Website Travel Agency

Website agensi travel (outdoor learning dan rekreasi sekolah) dengan tampilan seperti aplikasi HP:
ikon menu, menu bawah melayang, tombol pesan di tengah, dan tombol WhatsApp melayang.

Dibuat dengan Node.js (Express) + Bootstrap 5 + Bootstrap Icons.

## Menjalankan

```bash
npm install
cp .env.example .env      # lalu isi COOKIE_SECRET
npm start                 # buka http://127.0.0.1:3000
```

Untuk mencoba di komputer sendiri tanpa .env cukup `npm install` lalu `npm start`.

## Yang perlu Anda isi

Semua isi ada di `data/content.js`:

- "Nama Travel" adalah nama contoh. Ganti dengan nama agensi di `data/content.js`, `public/index.html`, `public/manifest.webmanifest`, dan `public/img/hero.svg`.

- `site`: nomor WhatsApp, telepon, email, alamat kantor, link Google Maps, jam buka.
- `packages`: nama paket, isi, dan harga (saat ini **contoh**).
- `gallery`: taruh foto/video kegiatan di `public/img/galeri/` lalu isi `src`.
- `testimonials`: isi hanya dengan testimoni asli yang sudah diizinkan sekolah.
- Setelah semua data asli terisi, ubah `isPlaceholder` menjadi `false`.

Permintaan dari formulir pemesanan disimpan di `data/enquiries.jsonl` (satu baris per permintaan).

## Keamanan yang sudah dipasang

- Header keamanan dengan Helmet: Content-Security-Policy ketat (hanya file dari server sendiri,
  tanpa script inline), HSTS di produksi, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- Proteksi CSRF pada formulir (token acak + cookie bertanda tangan, httpOnly, SameSite=Strict,
  `__Host-` di produksi) dan pengecekan Origin.
- Pembatas permintaan: 400 per 15 menit per IP, formulir 5 kali per jam per IP.
- Validasi semua isian di server, batas ukuran data 10 KB, kolom jebakan bot (honeypot).
- Semua teks ditampilkan dengan escape (aman dari XSS).
- Pesan error tidak membocorkan detail server. Rahasia hanya di `.env`, tidak di kode.
- File permintaan disimpan dengan izin 600 (hanya pemilik server yang bisa membaca).

## Pemasangan di server (saran)

- Jalankan dengan `NODE_ENV=production` di belakang Nginx/Apache dengan HTTPS (Let's Encrypt).
- Isi `TRUST_PROXY=1` bila di belakang reverse proxy, supaya pembatas permintaan membaca IP asli.
- Gunakan pm2 atau systemd agar server hidup terus, dan jalankan `npm audit` secara berkala.

## Pratinjau tanpa server

`npm run build:preview` membuat `preview/index.html`, satu file yang bisa dibuka langsung di browser.
Di pratinjau, formulir tidak mengirim data.
