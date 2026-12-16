# Zephyr: Spesifikasi Project

Zephyr adalah website profile/portofolio pribadi milik **Zildan** (Fullstack Web Developer) dengan panel admin untuk mengelola isinya.

## 1. Instruksi untuk AI

- Baca seluruh dokumen ini sebelum menulis kode.
- Kerjakan **satu fase per satu waktu** (bagian 11). Berhenti setelah tiap fase untuk direview.
- Jangan menambah fitur atau library di luar dokumen ini tanpa bertanya.
- Gunakan TypeScript strict, tanpa `any`.
- Nama kode (variabel, tabel, komponen) berbahasa Inggris. Teks UI tersedia dalam Indonesia dan Inggris.
- Ikuti dokumentasi sesuai versi library yang **terpasang**. Cara konfigurasi Next.js, Prisma, dan Auth.js berbeda antarversi.
- Jika ada yang tidak jelas, tanyakan.

## 2. Tech stack

| Kebutuhan | Teknologi |
|---|---|
| Framework (frontend + backend) | Next.js (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| Database | MariaDB (provider Prisma: `mysql`) |
| ORM | Prisma |
| Autentikasi | Auth.js, Credentials provider, satu admin |
| Dua bahasa | next-intl (`id`, `en`) |
| Tema | next-themes (light, dark, system) |
| Validasi | Zod |
| Deployment | VPS sendiri, Docker Compose, Nginx |

## 3. Fitur publik

### Halaman utama (`/{locale}`), urut dari atas
1. **Header** tetap saat scroll: nama, menu (Project, Tentang, Kontak), tombol ID/EN, tombol tema.
2. **Hero**: headline, tombol "Lihat project", link "Unduh CV".
3. **Project**: hanya yang `isPublished`. Yang `isFeatured` tampil dulu, lalu urut `sortOrder`.
4. **Tentang**: teks dan foto.
5. **Pengalaman**: urut `sortOrder`. `endDate` kosong ditampilkan "Sekarang".
6. **Tech stack**: dikelompokkan per kategori, tanpa progress bar.
7. **Kontak**: link email, GitHub, LinkedIn, WhatsApp. Tanpa form.

### Detail project (`/{locale}/projects/{slug}`)
Judul, ringkasan, deskripsi, peran, teknologi, galeri screenshot, link demo dan repository. Project draft atau slug tidak dikenal menghasilkan 404.

### Umum
- Locale: `id` (default) dan `en`. Ganti bahasa tetap di halaman yang sama.
- Pilihan bahasa dan tema tersimpan. Tema awal mengikuti perangkat.
- Responsif (mobile first), navigasi keyboard, `alt` pada gambar.
- SEO: metadata per bahasa, Open Graph, `sitemap.xml`, `robots.txt`.
- Field opsional yang kosong tidak ditampilkan.

## 4. Fitur admin (`/admin`)

Panel admin tidak memakai prefix locale. UI-nya berbahasa Indonesia.

- **Login** (`/admin/login`): email dan password. Tidak ada registrasi.
- **Projects**: CRUD, upload thumbnail dan galeri, pilih teknologi, toggle featured dan publish, atur urutan.
- **Technologies**: CRUD.
- **Experiences**: CRUD.
- **Profile**: edit satu data profil, upload foto dan CV.
- Form konten dua bahasa memakai tab "Indonesia" dan "English".
- Konfirmasi sebelum menghapus. Tampilkan pesan sukses atau error setelah aksi.

## 5. Keamanan

- Cek sesi di **setiap** Server Action dan Route Handler yang mengubah data, bukan hanya di halaman.
- Password di-hash dengan bcrypt atau argon2.
- Batasi percobaan login.
- Validasi semua input dengan Zod di server.
- Upload: hanya JPG, PNG, WebP (maks 2 MB) dan PDF untuk CV (maks 5 MB). Periksa isi file, buat nama file acak.
- Secret hanya di `.env`, dan `.env` masuk `.gitignore`.

## 6. Skema database

Relasi: `Project` 1:N `ProjectImage`, `Project` N:M `Technology`. Akhiran `Idn` = Indonesia, `En` = Inggris.

```prisma
model User {
  id           Int      @id @default(autoincrement())
  name         String
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Profile {
  id          Int      @id @default(1)
  fullName    String
  headlineIdn String
  headlineEn  String
  aboutIdn    String   @db.Text
  aboutEn     String   @db.Text
  photoUrl    String?
  cvUrl       String?
  email       String
  githubUrl   String?
  linkedinUrl String?
  whatsapp    String?
  updatedAt   DateTime @updatedAt
}

model Project {
  id             Int                 @id @default(autoincrement())
  slug           String              @unique
  titleIdn       String
  titleEn        String
  summaryIdn     String              @db.Text
  summaryEn      String              @db.Text
  descriptionIdn String              @db.Text
  descriptionEn  String              @db.Text
  roleIdn        String?
  roleEn         String?
  thumbnailUrl   String?
  demoUrl        String?
  repoUrl        String?
  isFeatured     Boolean             @default(false)
  isPublished    Boolean             @default(false)
  sortOrder      Int                 @default(0)
  createdAt      DateTime            @default(now())
  updatedAt      DateTime            @updatedAt
  images         ProjectImage[]
  technologies   ProjectTechnology[]
}

model ProjectImage {
  id         Int     @id @default(autoincrement())
  projectId  Int
  imageUrl   String
  captionIdn String?
  captionEn  String?
  sortOrder  Int     @default(0)
  project    Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
}

enum TechCategory {
  FRONTEND
  BACKEND
  DATABASE
  TOOLS
}

model Technology {
  id        Int                 @id @default(autoincrement())
  name      String              @unique
  category  TechCategory
  iconUrl   String?
  sortOrder Int                 @default(0)
  projects  ProjectTechnology[]
}

model ProjectTechnology {
  projectId    Int
  technologyId Int
  project      Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  technology   Technology @relation(fields: [technologyId], references: [id], onDelete: Cascade)

  @@id([projectId, technologyId])
}

model Experience {
  id             Int       @id @default(autoincrement())
  company        String
  positionIdn    String
  positionEn     String
  descriptionIdn String    @db.Text
  descriptionEn  String    @db.Text
  startDate      DateTime  @db.Date
  endDate        DateTime? @db.Date
  sortOrder      Int       @default(0)
}
```

## 7. Desain

Prinsip: **minimalis, satu kolom, mudah dipakai**. Screenshot project adalah pusat perhatian.

| Token | Light | Dark |
|---|---|---|
| `background` | `#FFFFFF` | `#14171C` |
| `foreground` | `#1C2128` | `#E6E9EE` |
| `muted` | `#5B6472` | `#9BA4B2` |
| `accent` | `#2347C5` | `#8EA8FF` |

- Teks di atas tombol `accent`: putih (light), `#14171C` (dark).
- Font: Figtree (`next/font`). Teks isi 16–18px.
- Lebar konten maks 1040px, paragraf maks 70 karakter.
- Item project: desktop screenshot di kiri dan teks di kanan; mobile screenshot di atas. Seluruh blok bisa diklik.
- Tanpa loading screen, popup, gradien dekoratif, atau animasi per section.

## 8. Struktur folder

```
src/
  app/
    [locale]/           # halaman publik
    admin/              # panel admin
    api/                # auth dan penyajian file upload
  components/
    public/
    admin/
    ui/
  lib/                  # db, auth, upload, validasi
  actions/              # Server Actions
  i18n/
messages/               # id.json, en.json
prisma/                 # schema, migrations, seed
```

## 9. Development lokal dan environment variables

| Service | Port di laptop | Port di container |
|---|---|---|
| Next.js (`npm run dev`) | 3010 | - |
| MariaDB | 3310 | 3306 |

Gunakan hanya port di atas. Port lain di mesin ini sudah dipakai project lain, jadi jangan mengubah atau menghentikan container di luar project Zephyr.

- Script dev di `package.json`: `next dev -p 3010`.
- Saat development, hanya database yang berjalan di Docker (`docker-compose.yml`):

```yaml
name: zephyr
services:
  db:
    image: mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MARIADB_DATABASE: zephyr
    ports:
      - "127.0.0.1:3310:3306"
    volumes:
      - db_data:/var/lib/mysql

volumes:
  db_data:
```

`.env` untuk lokal:

```
DB_ROOT_PASSWORD=ganti_password_ini
DATABASE_URL=mysql://root:ganti_password_ini@localhost:3310/zephyr
AUTH_SECRET=
AUTH_URL=http://localhost:3010
ADMIN_EMAIL=
ADMIN_PASSWORD=
UPLOAD_DIR=./uploads
```

- Di VPS: host database `db:3306`, pakai user non-root, `UPLOAD_DIR=/app/uploads`, `AUTH_URL` berisi domain. File compose produksi dipisah (`docker-compose.prod.yml`).
- `ADMIN_EMAIL` dan `ADMIN_PASSWORD` hanya dipakai script seed.
- Sediakan `.env.example`. Folder `uploads/` masuk `.gitignore`.

## 10. Deployment (VPS)

- Docker Compose produksi berisi service `app` (Next.js, output `standalone`) dan `db` (MariaDB).
- File upload disimpan di volume pada `UPLOAD_DIR`, disajikan lewat Route Handler. Jangan simpan di `public/`.
- Data database di volume terpisah. Port database tidak dibuka ke publik.
- Nginx sebagai reverse proxy dengan HTTPS (Let's Encrypt).
- Jalankan `prisma migrate deploy` saat rilis.
- Backup database dan folder upload secara berkala.

## 11. Fase pengerjaan

- [ ] **Fase 1:** setup Next.js, Tailwind, Prisma, MariaDB (Docker), migrasi, seed.
- [ ] **Fase 2:** login admin dan proteksi.
- [ ] **Fase 3:** CRUD Technologies dan Projects, termasuk upload.
- [ ] **Fase 4:** CRUD Experiences dan edit Profile.
- [ ] **Fase 5:** halaman publik, dua bahasa, dark mode.
- [ ] **Fase 6:** SEO, aksesibilitas, deployment.

## 12. Kriteria selesai

- Admin bisa membuat project, mem-publish, dan project langsung muncul di halaman publik.
- Project draft tidak bisa diakses publik.
- Aksi ubah data tanpa login ditolak.
- Semua halaman publik benar dalam `id` dan `en`, light dan dark, mobile dan desktop.
- `build` dan `lint` lolos tanpa error.
- File upload tetap ada setelah container di-restart atau dibuat ulang.
