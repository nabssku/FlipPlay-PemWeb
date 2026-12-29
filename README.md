# FlipPlay API + Frontend — Demo Modul 6

Lanjutan **Demo Modul 5** (Laravel JWT, RBAC, Creator Studio, upload) yang kini
dihubungkan dengan **frontend JavaScript murni**: halaman register/login,
penyimpanan token, menu berdasarkan role, CRUD konten via UI, upload file
(FormData), loading state, dan penanganan error — plus dokumentasi lengkap agar
project bisa dijalankan ulang siapa pun.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 12, MySQL, JWT (`php-open-source-saver/jwt-auth`) |
| Frontend (utama) | **Next.js 15** (App Router, React 19, TypeScript) — CSS murni tanpa Tailwind |
| Frontend (alternatif) | HTML + CSS + JavaScript murni (`frontend/`), `fetch` + `apiFetch` terpusat |
| Testing | Postman Collection + Bruno Collection |
| Deployment (materi) | Railway (backend) + Vercel (frontend) — tidak termasuk penilaian |

## Fitur Modul 6

| # | Fitur | Keterangan |
|---|---|---|
| 1 | Autentikasi frontend | `register.html` & `login.html`; token + role disimpan di `localStorage` setelah login; token dilampirkan otomatis ke setiap request lewat `apiFetch`; logout memanggil endpoint + menghapus token. |
| 2 | Role & akses halaman | Menu **Creator Studio** hanya tampil untuk role `creator`. Buka `creator.html` tanpa login / sebagai `user` → dialihkan (route guard). Respon 401/403 tampil sebagai pesan jelas, halaman tidak crash. |
| 3 | Integrasi data | Katalog FlipPlay tampil dari API di `index.html`; creator tambah/edit/hapus konten via form. |
| 4 | File upload | Upload thumbnail pakai `FormData` (multipart); file tampil melalui `thumbnail_url` dari API. |
| 5 | Loading & error | Setiap request menampilkan loading state + tombol submit dinonaktifkan (`setLoading`); error validasi 422 tampil **per field** (`showFieldErrors`). |
| 6 | Token kedaluwarsa | Respons 401 ditangani terpusat di `apiFetch` → token dihapus, user diarahkan ke `login.html` dengan pesan "Sesi berakhir". |
| 7 | Konfigurasi & dokumentasi | Base URL terpusat di `frontend/js/config.js`; README + `API.md` + `.env.example` + Postman Collection tersedia. |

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
| User | `/user` | Halaman saya: identitas akun, hak akses, pintasan katalog. Tidak ada menu Creator Studio. |
| Creator | `/creator`, `/creator/tambah`, `/creator/[id]/ubah` | Studio: daftar konten (tabel ledger), tambah/edit via FormData (update pakai `POST` + `_method=PATCH`), hapus dengan konfirmasi. |

### Logika frontend Next.js (4 aturan saja)

Semua logika jalan di browser. Server Next.js hanya mengirim halaman dan CSS.

| # | Aturan | Ada di file |
|---|---|---|
| 1 | **Simpan sesi:** setelah login/register, `token`, `role`, `name` dari respons API disimpan ke `localStorage` (`flipplay_token`, `flipplay_role`, `flipplay_name`). Logout menghapus ketiganya. | `lib/auth.ts` |
| 2 | **Satu pintu request:** semua panggilan API lewat `apiFetch(path, opsi)`. Ia menempelkan `Authorization: Bearer <token>`, mengirim JSON atau FormData, dan kalau dapat **401** otomatis menghapus sesi lalu melempar ke `/login?expired=1`. | `lib/api.ts` |
| 3 | **Penjaga halaman:** halaman `/user` dan `/creator*` dibungkus `<Guard role="...">`. Tidak ada token → `/login?guest=1`; role `user` buka halaman creator → `/login?ditolak=1`. Menu di header membaca role yang sama. | `components/Guard.tsx`, `components/SiteHeader.tsx` |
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

## Pengujian API

**Postman:** import `postman/FlipPlay-Modul6.postman_collection.json` dan
`postman/FlipPlay-Modul6.postman_environment.json`. Jalankan request
`Register`/`Login` dulu — token tersimpan otomatis ke variabel environment.

**Bruno:** Open Collection → folder `bruno/`, environment `local`. Urutan
penting: `Auth/Register` + `Login` (token user), `Login Creator` (token creator).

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
