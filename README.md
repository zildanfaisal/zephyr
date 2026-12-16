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
