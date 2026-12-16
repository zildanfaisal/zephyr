# Zephyr

Website portofolio pribadi Zildan, dibuat dengan Next.js, TypeScript, Tailwind CSS, Prisma, dan MariaDB.

## Menjalankan lokal

1. Salin `.env.example` menjadi `.env`, lalu isi nilai lokal untuk `DB_ROOT_PASSWORD`, `DATABASE_URL`, `SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, dan `AUTH_SECRET`. Pastikan password pada `DATABASE_URL` sama dengan `DB_ROOT_PASSWORD`, dan `SITE_URL` berisi origin publik aplikasi.
2. Jalankan database:

   ```bash
   docker compose up -d db
   ```

3. Terapkan migrasi dan isi akun admin:

   ```bash
   npm run db:migrate -- --name init
   npm run db:seed
   ```

4. Jalankan aplikasi pada port 3010:

   ```bash
   npm run dev
   ```

Validasi tambahan: `npm run db:generate`, `npm run typecheck`, `npm run lint`, dan `npm run build`.

Seed membuat atau memperbarui satu akun admin berdasarkan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`. Password disimpan sebagai hash bcrypt. File `.env` dan folder `uploads/` tidak dilacak Git.

Login admin tersedia di `/admin/login`; sesi JWT dikelola Auth.js. Percobaan gagal dibatasi hingga lima kali per email selama 15 menit. Pembatas ini disimpan di memori proses, sesuai konfigurasi satu service aplikasi pada deployment saat ini.

Halaman publik tersedia di `/id` dan `/en`; `/` menggunakan bahasa Indonesia. Sitemap dan robots menggunakan `SITE_URL`, dan daftar project pada sitemap dibaca saat request.

Thumbnail, gambar galeri, dan foto profile disimpan di direktori `UPLOAD_DIR` (default `./uploads`), bukan di `public/`. Gambar JPG, PNG, dan WebP dibatasi 2 MB; CV PDF dibatasi 5 MB. File diperiksa dari isinya sebelum disimpan.

## Deployment Docker di VPS

Deployment produksi menggunakan Compose terpisah agar tidak berbagi volume database development.

1. Pasang Docker Engine dan Compose plugin pada VPS, lalu clone repository.
2. Salin `.env.production.example` menjadi `.env.production`, lalu batasi aksesnya dengan `chmod 600 .env.production`. Isi semua nilai rahasia dan ganti `AUTH_URL` serta `SITE_URL` dengan origin HTTPS domain produksi. Buat nilai acak untuk password database dan `AUTH_SECRET` (contoh: `openssl rand -hex 32` untuk password database dan `openssl rand -base64 32` untuk `AUTH_SECRET`). Password database berupa hex supaya aman digunakan dalam URL koneksi.
3. Jalankan:

   ```bash
   docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
   ```

   Compose membangun image Next.js standalone, menunggu MariaDB sehat, menerapkan migrasi, lalu menjalankan aplikasi. App dapat diakses dari host VPS pada `127.0.0.1:3000` (atau `APP_PORT` yang diatur).
4. Buat akun admin pada deployment pertama:

   ```bash
   docker compose --env-file .env.production -f docker-compose.prod.yml run --rm migrate npx prisma7 db seed
   ```

   Seed membuat atau memperbarui akun sesuai `ADMIN_EMAIL` dan `ADMIN_PASSWORD`.
5. Atur Nginx di host VPS untuk reverse proxy ke `http://127.0.0.1:3000`, teruskan header `Host`, `X-Forwarded-For`, dan `X-Forwarded-Proto`, serta aktifkan HTTPS. Batasi akses publik hanya ke port 80/443; port aplikasi di-bind ke loopback dan MariaDB tidak dipublikasikan.

Database dan upload menggunakan named volumes Docker (`zephyr-prod_db_data` dan `zephyr-prod_uploads`) sehingga bertahan ketika container dibuat ulang. Saat merilis versi baru, ambil perubahan Git lalu jalankan lagi perintah Compose build di atas. Buat backup database dan volume upload secara berkala; jangan menghapus volume saat memperbarui aplikasi.
