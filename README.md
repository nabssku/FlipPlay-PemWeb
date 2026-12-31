# FlipPlay API + Frontend — Demo Modul 6

FlipPlay adalah platform katalog film & lagu hasil praktikum Pemrograman Web.
Aplikasi ini melanjutkan **Demo Modul 5** (API Laravel dengan JWT, middleware,
RBAC, Creator Studio, dan upload file) lalu menghubungkannya dengan **frontend
Next.js**: halaman register/login, penyimpanan token di browser, menu sesuai
role, halaman terpisah per role, CRUD konten lewat UI, upload sampul via
FormData, loading state, dan penanganan error 401/403/422 — plus dokumentasi
lengkap agar project bisa dijalankan ulang siapa pun.

> Dokumen ini disusun mengikuti ketentuan dokumentasi **UAP Praktikum
> Pemrograman Web**: memuat deskripsi proyek, langkah instalasi/konfigurasi/cara
> menjalankan, daftar fitur beserta cara penggunaannya, dan catatan status
> pasca-UAP (bagian *Development Challenge*).

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 12, MySQL, JWT (`php-open-source-saver/jwt-auth`) |
| Frontend (utama) | **Next.js 15** (App Router, React 19, TypeScript) — CSS murni tanpa Tailwind |
| Frontend (alternatif) | HTML + CSS + JavaScript murni (`frontend/`), `fetch` + `apiFetch` terpusat |
| Testing | Postman Collection + Bruno Collection |
| Deployment (materi) | Railway (backend) + Vercel (frontend) — tidak termasuk penilaian |

## Daftar Fitur & Cara Penggunaan

Semua fitur Modul 6 dikerjakan di **frontend Next.js (`frontend-next/`)**.
Frontend vanilla (`frontend/`) tetap ada sebagai alternatif dengan fitur setara.

| # | Fitur | Cara menggunakan | Kode utama |
|---|---|---|---|
| 1 | **Register akun user** | Buka `/register`, isi nama, email, password, ulangi password → klik **Daftar sebagai user**. Akun otomatis ber-role `user`, langsung masuk, diarahkan ke `/user`. Role `creator` tidak bisa dipilih di sini (kolom role dari request dibuang backend). | `components/RegisterForm.tsx`, `app/register/page.tsx` |
| 2 | **Login & logout** | Buka `/login`, isi email + password → **Masuk**. Token, role, dan nama dari respons API disimpan di `localStorage`. Keluar lewat tombol **Keluar** di header → endpoint `POST /api/auth/logout` dipanggil, token dihapus dari browser. | `components/LoginForm.tsx`, `lib/auth.ts`, `components/SiteHeader.tsx` |
| 3 | **Token ditempel otomatis** | Tidak ada langkah manual. Semua panggilan API lewat `apiFetch` (`lib/api.ts`) yang menambahkan header `Authorization: Bearer <token>` dari `localStorage`. Bukti di DevTools → Network → Headers. | `lib/api.ts` |
| 4 | **Menu & halaman per role** | Menu header menyesuaikan role: guest (Katalog · Masuk · Daftar), user (Katalog · Halaman Saya · Koleksi), creator (Katalog · Halaman Saya · Koleksi · Creator Studio). Halaman: `/` (guest), `/login`, `/register`, `/katalog/[id]` (publik), `/user`, `/koleksi` (user & creator), `/creator`, `/creator/tambah`, `/creator/[id]/ubah` (creator). | `components/SiteHeader.tsx`, `components/useSession.ts` |
| 5 | **Route guard** | Buka URL `/user`, `/koleksi`, atau `/creator*` tanpa token → dialihkan ke `/login?guest=1` dengan pesan "Perlu masuk". Role `user` membuka `/creator` → dialihkan ke `/login?ditolak=1` dengan pesan "Akses ditolak". Halaman dibungkus `<Guard role="...">`. | `components/Guard.tsx` |
| 6 | **Katalog dari API + filter** | Buka `/`. Katalog diambil dari `GET /api/media`. Isi kolom **Cari judul** dan/atau pilih **Jenis** (Film/Lagu) lalu klik **Saring**; **Reset** untuk menampilkan semua. Klik kartu → `/katalog/[id]` menampilkan detail + sampul. | `components/HomeView.tsx`, `components/KatalogDetail.tsx`, `components/MediaCard.tsx` |
| 7 | **Halaman Saya** | Login lalu buka `/user`: kartu anggota (nama, email, role), daftar hak akses, ringkasan arsip, pintasan katalog dan koleksi. Datanya dari `GET /api/auth/me` dan `GET /api/media`. | `components/UserView.tsx` |
| 8 | **Creator Studio — daftar konten** | Login sebagai creator, klik **Creator Studio** di menu (atau buka `/creator`): tabel seluruh konten dengan sampul, tombol **Ubah** dan **Hapus** per baris. Data dari `GET /api/creator/media`. | `components/CreatorView.tsx` |
| 9 | **Tambah konten** | `/creator` → **+ Tambah konten baru** → isi Judul, Jenis, Tahun rilis, Sutradara/artis, Genre (opsional), pilih sampul (opsional) → **Simpan konten**. Dikirim sebagai `POST /api/creator/media` multipart/FormData. Sukses → kotak hijau "Tersimpan", entri masuk daftar dan katalog. | `components/MediaForm.tsx`, `app/creator/tambah/page.tsx` |
| 10 | **Ubah konten** | `/creator` → **Ubah** pada baris konten → ubah isian (sampul boleh dibiarkan kosong) → **Simpan perubahan**. Dikirim `POST /api/creator/media/{id}` + `_method=PATCH`. Sukses → "Diperbarui". | `components/EditMediaView.tsx`, `components/MediaForm.tsx` |
| 11 | **Hapus konten** | `/creator` → **Hapus** → setujui dialog konfirmasi. `DELETE /api/creator/media/{id}`; konten dan file sampulnya ikut terhapus, daftar & katalog berubah. | `components/DeleteMedia.tsx` |
| 12 | **Upload sampul (FormData)** | Di form tambah/ubah pilih file jpg/jpeg/png/webp maks 10 MB. Dikirim sebagai `FormData`; API membalas `thumbnail_url` yang langsung dipakai `<img>` di katalog, detail, dan daftar studio. Perlu `php artisan storage:link`. | `components/MediaForm.tsx`, `app/Http/Requests/StoreMediaRequest.php` |
| 13 | **Loading state & tombol terkunci** | Otomatis: saat request berjalan tombol submit `disabled` dan teksnya berubah ("Menyimpan...", "Memeriksa..." dan sejenisnya); daftar katalog menampilkan skeleton, daftar studio menampilkan skeleton. | `HomeView.tsx`, `CreatorView.tsx`, semua form |
| 14 | **Error validasi per field** | Kirim form kosong atau data tidak valid → backend membalas 422; pesan tampil tepat di bawah kolom masing-masing + kotak "Gagal simpan — Periksa kembali isian yang ditandai." | `ApiError.fieldErrors`, semua form |
| 15 | **Pesan 401/403 yang jelas** | 401 (token habis/rusak/sudah logout) ditangani terpusat di `apiFetch`: sesi dihapus, dialihkan ke `/login?expired=1` dengan pesan "Sesi berakhir". 403 (bukan creator) tampil sebagai pesan "Backend menolak akses: role akun ini bukan creator." Halaman tidak crash. | `lib/api.ts`, `components/CreatorView.tsx`, `components/LoginView.tsx` |
| 16 | **Halaman error & loading Next.js** | Error tak terduga saat render ditangkap `app/error.tsx` (tombol "Coba lagi"); `app/loading.tsx` menampilkan kerangka saat halaman dimuat. | `app/error.tsx`, `app/loading.tsx` |
| 17 | **Base URL terpusat** | Ubah satu tempat: env `NEXT_PUBLIC_API_URL` di `frontend-next/.env.local` (dibaca `lib/api.ts`). Frontend vanilla: `window.FLIPPLAY_API_URL` di `frontend/js/config.js`. | `lib/api.ts`, `frontend/js/config.js` |
| 18 | **Dokumentasi & koleksi uji** | README ini, `API.md` (tabel Method · Endpoint · Auth · Role · Deskripsi), `.env.example` (backend & frontend), `PANDUAN-DEMO.md`, `PANDUAN-BELAJAR-MODUL6.pdf`, Postman Collection, Bruno Collection. | `API.md`, `postman/`, `bruno/` |
| 19 | **CORS untuk frontend** | Origin `http://127.0.0.1:3000` dan `http://localhost:3000` sudah diizinkan di `config/cors.php`; origin lain ditolak browser. | `config/cors.php` |
| 20 | **Koleksi media** | Login lalu buka `/koleksi` (menu **Koleksi**). Halaman langsung menampilkan **koleksi milik akun yang sedang login** — tidak ada pilihan pengguna lain. Datanya dari `GET /api/koleksi` (backend membaca akun dari token) + katalog `GET /api/media`. Tiap baris katalog punya tombol **Tambah ke koleksi** (`POST /api/koleksi` body `{"media_id": ...}`) atau **Hapus dari koleksi** (`DELETE /api/koleksi/{mediaId}`). Media yang sudah ada di koleksi ditandai "ada di koleksi saya" di bawah judul. Sukses → kotak hijau berisi pesan dari API; 409 (sudah ada) dan 404 (sudah dihapus) tampil sebagai pesan gagal lalu daftar disegarkan. Akun A dan akun B punya koleksi terpisah; tidak ada URL untuk melihat koleksi akun lain (endpoint `/api/koleksi` tanpa parameter pengguna). | `components/KoleksiView.tsx`, `app/koleksi/page.tsx`, `app/Http/Controllers/KoleksiController.php` |
| 21 | **Review media** | Buka detail konten `/katalog/[id]`. Semua pengunjung melihat daftar review beserta nama dan waktunya (kosong → "Belum ada review"). Login lalu tulis review di formulir (penghitung karakter, wajib 10–500 karakter setelah spasi dipangkas). Review milik sendiri menampilkan tombol **Ubah** dan **Hapus** (dengan konfirmasi). Satu akun satu review per media. | `components/ReviewSection.tsx`, `app/Http/Controllers/ReviewController.php`, `database/migrations/2026_12_31_000002_create_reviews_table.php` |

## Cara Penggunaan per Role (ringkas)

| Role | Yang bisa dilakukan | Halaman |
|---|---|---|
| **Guest** (belum login) | Melihat katalog + filter judul/jenis, membuka detail konten, mendaftar akun baru, masuk. | `/`, `/katalog/[id]`, `/login`, `/register` |
| **User** (hasil register) | Semua yang bisa guest + membuka Halaman Saya (identitas, hak akses, ringkasan arsip) + mengelola koleksi media pengguna (tambah/hapus). **Tidak** bisa masuk Creator Studio: menu tidak tampil, URL langsung dialihkan. | `/user`, `/koleksi` |
| **Creator** (akun seeder) | Semua yang bisa user (termasuk koleksi) + Creator Studio: tambah, ubah, hapus konten, upload sampul. | `/user`, `/koleksi`, `/creator`, `/creator/tambah`, `/creator/[id]/ubah` |

Contoh langkah pertama kali mencoba:

1. Jalankan backend + frontend (bagian *Cara menjalankan*).
2. Buka `http://127.0.0.1:3000` → katalog tampil.
3. Register akun baru → masuk sebagai user → coba buka `http://127.0.0.1:3000/creator` → diarahkan ke login dengan pesan "Akses ditolak".
4. Keluar, login `creator@flipplay.test / creator123` → menu Creator Studio muncul → tambah konten + upload sampul.
5. Lihat katalog di `/` → konten baru tampil; buka detail untuk melihat sampul.

## Struktur folder

```
demo_modul6/
├── app/                  # Backend Laravel (controller, request, middleware, resource)
├── routes/api.php        # Definisi route: publik, protected, creator-only
├── config/cors.php       # CORS: daftar origin frontend yang boleh akses API
├── database/seeders/     # CreatorSeeder (akun creator), MediaSeeder
├── frontend-next/        # FRONTEND UTAMA (Next.js App Router)
│   ├── app/              # Halaman per role + globals.css (desain "Kartu Indeks Arsip")
│   │   ├── page.tsx              # Guest: katalog publik + filter
│   │   ├── login/ register/      # Guest: masuk / daftar akun user
│   │   ├── katalog/[id]/         # Guest: detail konten publik
│   │   ├── user/                 # Role user: halaman saya
│   │   ├── koleksi/              # Role user & creator: tambah/hapus media ke koleksi pengguna
│   │   └── creator/              # Role creator: studio, tambah, [id]/ubah
│   ├── components/       # Tampilan: SiteHeader, HomeView, CreatorView, MediaForm, Guard, dll.
│   ├── lib/              # api.ts (apiFetch + 401), auth.ts (token di localStorage), types.ts, media.ts
│   └── .env.example      # NEXT_PUBLIC_API_URL backend
├── frontend/             # FRONTEND alternatif (JavaScript murni)
│   ├── index.html        # Katalog konten (publik) + menu sesuai role
│   ├── login.html        # Halaman login
│   ├── register.html     # Halaman register (role selalu user)
│   ├── creator.html      # Creator Studio (route guard + CRUD + upload)
│   ├── css/style.css     # Styling
│   └── js/
│       ├── config.js     # BASE URL API — konfigurasi terpusat
│       └── api.js        # apiFetch, Auth (token), setLoading, error 422 per field
├── postman/              # Postman Collection + Environment
├── bruno/                # Bruno Collection (alternatif Postman)
├── .env.example          # Template konfigurasi backend
├── API.md                # Dokumentasi endpoint API
└── serve.sh              # php serve dengan batas upload 10 MB
```

## Cara menjalankan

### Prasyarat
- PHP >= 8.2, Composer, MySQL
- Node.js >= 20 untuk `frontend-next/` (frontend vanilla tidak butuh Node)

### 1. Backend

```bash
# 1) Salin konfigurasi & isi sesuai komputermu
cp .env.example .env
# edit DB_DATABASE, DB_USERNAME, DB_PASSWORD, dsb.

# 2) Install dependency
composer install

# 3) Generate kunci aplikasi + kunci JWT
php artisan key:generate
php artisan jwt:secret

# 4) Buat tabel database + akun creator
php artisan migrate:fresh --seed

# 5) Buat symlink folder upload agar bisa diakses publik
php artisan storage:link

# 6) Jalankan server (pakai serve.sh, BUKAN php artisan serve,
#    karena batas upload bawaan PHP hanya 2 MB)
./serve.sh 8000
```

Backend berjalan di `http://127.0.0.1:8000`.

### 2. Frontend Next.js (utama)

Butuh **Node.js >= 20**.

```bash
cd frontend-next
cp .env.example .env.local   # isi NEXT_PUBLIC_API_URL jika backend bukan http://127.0.0.1:8000/api
npm install
npm run dev                  # http://127.0.0.1:3000
# atau produksi: npm run build && npm start
```

Halaman per role:

| Role | Halaman | Isi |
|---|---|---|
| Guest | `/`, `/login`, `/register`, `/katalog/[id]` | Katalog publik + filter judul/jenis, detail konten, masuk/daftar akun `user`. |
| User | `/user`, `/koleksi` | Halaman saya: identitas akun, hak akses, pintasan katalog. Koleksi: tambah/hapus media ke koleksi **akun sendiri** lewat `/api/koleksi` (identitas dari token, tanpa parameter pengguna). Tidak ada menu Creator Studio. |
| Creator | `/user`, `/koleksi`, `/creator`, `/creator/tambah`, `/creator/[id]/ubah` | Semua halaman user (termasuk koleksi — endpoint koleksi terbuka untuk user & creator) + Studio: daftar konten (tabel ledger), tambah/edit via FormData (update pakai `POST` + `_method=PATCH`), hapus dengan konfirmasi. |

### Logika frontend Next.js (4 aturan saja)

Semua logika jalan di browser. Server Next.js hanya mengirim halaman dan CSS.

| # | Aturan | Ada di file |
|---|---|---|
| 1 | **Simpan sesi:** setelah login/register, `token`, `role`, `name` dari respons API disimpan ke `localStorage` (`flipplay_token`, `flipplay_role`, `flipplay_name`). Logout menghapus ketiganya. | `lib/auth.ts` |
| 2 | **Satu pintu request:** semua panggilan API lewat `apiFetch(path, opsi)`. Ia menempelkan `Authorization: Bearer <token>`, mengirim JSON atau FormData, dan kalau dapat **401** otomatis menghapus sesi lalu melempar ke `/login?expired=1`. | `lib/api.ts` |
| 3 | **Penjaga halaman:** halaman `/user`, `/koleksi`, dan `/creator*` dibungkus `<Guard role="...">`. Tidak ada token → `/login?guest=1`; role `user` buka halaman creator → `/login?ditolak=1`. Menu di header membaca role yang sama. | `components/Guard.tsx`, `components/SiteHeader.tsx` |
| 4 | **Form:** tiap form punya `submitting`, `message`, dan `fieldErrors`. Saat kirim tombol dinonaktifkan; error 422 dari backend ditampilkan di bawah kolom masing-masing. | `components/LoginForm.tsx`, `RegisterForm.tsx`, `MediaForm.tsx` |

Catatan teknis:
- Request ke backend dilakukan dari browser, jadi **CORS berlaku**: origin `http://127.0.0.1:3000` dan `http://localhost:3000` sudah terdaftar di `config/cors.php`. Ganti domain saat deploy? Tambahkan domainnya ke `allowed_origins`.
- Alur 401 hanya ada di satu tempat (`apiFetch`), jadi tidak ada penanganan ganda di tiap halaman.
- Error validasi 422 tampil per field lewat `err.fieldErrors`; tombol submit nonaktif selama proses.
- Font (Bebas Neue, Archivo, IBM Plex Mono) diambil via `next/font/google` — build pertama butuh koneksi internet.

### 2b. Frontend vanilla (alternatif, tetap tersedia)

Tidak ada build. Buka folder `frontend/` dengan Live Server (VS Code) atau
server statis apa pun:

```bash
cd frontend
php -S 127.0.0.1:5500   # atau python3 -m http.server 5500
```

Buka `http://127.0.0.1:5500` (atau `login.html`).

> **CORS:** origin frontend sudah terdaftar di `config/cors.php`
> (127.0.0.1:5500 / localhost:3000). Ganti port? Tambahkan origin-nya ke
> `allowed_origins`, lalu `php artisan config:clear`.

### 3. Konfigurasi base URL API (frontend)

Edit satu file: `frontend/js/config.js`

```js
window.FLIPPLAY_API_URL = 'http://127.0.0.1:8000/api';
```

Saat deploy, cukup ubah ke alamat backend production — tanpa menyentuh file JS lain.

## Akun demo

| Role | Email | Password | Cara dibuat |
|---|---|---|---|
| creator | `creator@flipplay.test` | `creator123` | Seeder (jalankan `php artisan migrate:fresh --seed`) |
| user | `user@flipplay.test` | `rahasia123` | Registrasi via API/frontend (`register.html`) |

> Role `creator` **tidak bisa** didapat lewat register: kolom role diabaikan
> dari request dan hanya di-set oleh seeder. Register selalu menghasilkan `user`.

## Alur demo yang diharapkan (urutan klik saat demo — versi Next.js)

1. Buka `http://127.0.0.1:3000` sebagai guest → katalog tampil dari API, filter judul/jenis jalan.
2. Klik konten → `/katalog/[id]` menampilkan detail dan sampul dari `thumbnail_url`.
3. Buka `/creator` langsung → dialihkan ke `/login?guest=1`; `/user` juga.
4. Register di `/register` → otomatis login sebagai `user` (token tersimpan di localStorage), diarahkan ke `/user`. Menu Creator Studio tidak tampil.
5. Paksa buka `/creator` sebagai `user` → dialihkan ke `/login?ditolak=1` dengan pesan "Akses ditolak".
6. Login `creator@flipplay.test / creator123` → menu Creator Studio tampil.
7. `/creator` → tabel konten. Klik **Tambah konten baru** → `/creator/tambah`, kirim kosong → error 422 per field.
8. Isi form + pilih sampul (FormData) → tersimpan, diarahkan ke `/creator?tambah=1`, entri muncul di ledger dan katalog.
9. **Ubah** (`/creator/[id]/ubah`, `POST` + `_method=PATCH`) → `/creator?ubah=1`.
10. **Hapus** (dengan konfirmasi browser) → `/creator?hapus=1`, sampul ikut terhapus.
11. Buka DevTools → Application → Local Storage, hapus/rusak `flipplay_token`, lalu buka `/creator` → apiFetch dapat 401, sesi dibersihkan, dialihkan ke `/login?expired=1` dengan pesan "Sesi berakhir".
12. Login lagi, lalu klik **Keluar** → endpoint logout dipanggil, token di localStorage dihapus, kembali ke `/?keluar=1` "Sesi berakhir dan token sudah dicabut".

Alur demo untuk frontend vanilla (`frontend/`) tetap sama seperti sebelumnya:

1. Register akun baru di `register.html` → otomatis login, role `user`.
2. `index.html` menampilkan katalog dari API. Menu **Creator Studio tidak tampil**.
3. Coba buka `creator.html` langsung → dialihkan (route guard, bukan creator).
4. Logout, lalu login sebagai `creator@flipplay.test / creator123`.
5. Menu **Creator Studio tampil**. Buka → form tambah konten.
6. Kirim form kosong → error validasi **per field** (422), tanpa alert generik.
7. Tambah konten + pilih file thumbnail (FormData) → tersimpan, muncul di daftar
   dan di katalog `index.html`, file bisa dibuka via `thumbnail_url`.
8. Edit salah satu konten (kirim `POST` + `_method=PATCH` karena multipart) atau hapus (dengan konfirmasi).
9. Hapus `token` di DevTools → Application → Local Storage, lalu klik aksi protected
   → dialihkan ke `login.html` dengan pesan **"Sesi berakhir"** (401 terpusat).
10. Login kembali, lalu **Logout** → token dihapus + endpoint logout dipanggil.
11. Setelah logout, coba aksi protected → request ditolak (401).

## Status Implementasi Pasca-UAP

Catatan untuk dokumentasi pasca-UAP: bagian ini memuat status fitur yang sudah
berjalan, fitur yang belum selesai, dan kendala yang masih ada.

**Development Challenge:** belum diisi di sini — challenge ditentukan pada saat
UAP berlangsung. Bagian ini wajib diperbarui setelah fitur challenge selesai
dikerjakan (deskripsi fitur baru + daftar bagian yang belum selesai bila ada).

### Fitur yang sudah berjalan (terverifikasi)

| Fitur | Status | Keterangan |
|---|---|---|
| Register & login frontend, token + role tersimpan, logout | ✓ | Dicoba di browser pada build produksi |
| Token otomatis di request (apiFetch) | ✓ | Terverifikasi lewat DevTools Network + curl |
| Menu sesuai role, halaman per role | ✓ | Guest / user / creator, 10 halaman ter-generate saat build (termasuk `/koleksi`) |
| Route guard (`Guard`) | ✓ | Guest → `/login?guest=1`; user ke `/creator` → `/login?ditolak=1` |
| Katalog dari API + filter judul/jenis | ✓ | Terverifikasi di browser |
| Tambah / ubah / hapus konten di Creator Studio | ✓ | Termasuk upload sampul FormData |
| Upload sampul → `thumbnail_url` tampil | ✓ | HTTP 200 image/png dicek via curl |
| Error 422 per field, tombol submit nonaktif saat request | ✓ | Terverifikasi di browser |
| 401 → `/login?expired=1` "Sesi berakhir" | ✓ | Token rusak di localStorage diuji di browser |
| 403 → pesan jelas, halaman tidak crash | ✓ | User di Creator Studio via API + guard |
| Koleksi media (`/koleksi`) | ✓ | Koleksi milik akun login (tabel `koleksi_user`, endpoint `/api/koleksi` tanpa parameter pengguna): user dan creator punya koleksi terpisah, tidak ada dropdown akun lain; 409/404 ditangani; data uji dikembalikan (kosong) |
| CORS origin lokal (`:3000`, `:5500`) | ✓ | Preflight OPTIONS 204 |
| `npm run build` tanpa error | ✓ | 10 halaman |

### Fitur / bagian yang belum selesai atau masih ada kendala

- **Belum diuji di aplikasi Postman/Bruno langsung** — koleksi valid, semua
  endpoint diuji lewat curl; menjalankan collection di aplikasi Postman/Bruno
  masih perlu dilakukan manual sebelum demonstrasi.
- **Langkah demo hapus token lewat DevTools secara manual** belum dikerjakan
  tangan; jalur 401 sudah dibuktikan dengan token rusak di localStorage dan curl.
- **Frontend vanilla (`frontend/`)** hanya diuji lewat curl, belum klik manual di browser.
- **Upload gambar > 2 MB** gagal bila server dijalankan dengan `php artisan serve`
  biasa (batas PHP 2 MB). Solusi: jalankan `./serve.sh 8000` (sudah diuji sampai 10 MB).
- **Batas upload** aplikasi 10 MB (`max:10240`), batas PHP di `serve.sh` 12 MB.
- **Deployment Railway/Vercel** belum dikerjakan (materi pendukung, tidak dinilai).
- **Fitur Development Challenge UAP** belum ada; akan ditambahkan saat UAP.

## Pengujian API (Postman)

Collection: `postman/FlipPlay-Modul6.postman_collection.json`
Environment: `postman/FlipPlay-Modul6.postman_environment.json`
(sampul contoh: `postman/sample-thumbnail.png`)

Cara pakai:

1. Import collection + environment ke Postman, pilih environment **FlipPlay Modul 6 - Local**.
2. Jalankan folder **Auth**: `Register` / `Login` (token user tersimpan otomatis ke `{{token}}`), `Login Creator` (token creator → `{{creatorToken}}`).
3. Jalankan sisanya per folder: **Katalog (public)**, **Creator Studio** (creator), **Creator Studio (creator-only)** (`/api/creator/media`), **Pengguna (protected)**, **Koleksi (protected)**, **Koleksi Akun (login)** (`/api/koleksi` — koleksi milik akun sendiri).
4. Skenario gagal ada di request berlabel `(fail)`: tanpa token → 401, role user ke Creator Studio → 403, password salah → 401, validasi gagal → 422, token setelah logout → 401.

Dokumentasi endpoint lengkap (method, endpoint, Auth, Role, deskripsi): lihat **[API.md](API.md)**.

## Deployment (ringkas — materi pendukung, tidak dinilai)

- **Backend → Railway:** push repo (`.env` di-`.gitignore`, cukup `.env.example`),
  buat project dari GitHub repo, tambah database MySQL, isi variabel dari
  `.env.example` (`APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY`, `JWT_SECRET`,
  kredensial DB, `LOG_CHANNEL=stderr`), lalu di shell container:
  `php artisan migrate --force` dan `php artisan storage:link`. Tambahkan Volume
  mount path `/app/storage/app/public` agar file upload tidak hilang saat redeploy.
- **Frontend Next.js → Vercel:** push folder `frontend-next/`, preset **Next.js**, isi env `NEXT_PUBLIC_API_URL` ke domain Railway, deploy, lalu tambahkan domain Vercel ke `allowed_origins` di `config/cors.php`.
- **Frontend vanilla → Vercel:** push folder `frontend/`, Framework Preset **Other**,
  Build Command kosong, Output Directory `./`. Setelah live: ubah
  `window.FLIPPLAY_API_URL` di `config.js` ke domain Railway, dan tambahkan
  domain Vercel ke `allowed_origins` di `config/cors.php`.

Dokumentasi endpoint lengkap (method, endpoint, Auth, Role, deskripsi): lihat **[API.md](API.md)**.
