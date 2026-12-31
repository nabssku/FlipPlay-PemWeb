# Bruno Collection — FlipPlay API (Modul 6 / Proyek UAP)

Collection untuk menguji seluruh endpoint FlipPlay: JWT, middleware `auth:api`,
RBAC `user`/`creator`, Creator Studio (`/api/creator/media`), upload thumbnail
(multipart), Pengguna, dan Koleksi.

## Cara pakai

1. Backend jalan: `./serve.sh 8000` dari root project (bukan `php artisan serve`
   biasa — batas upload PHP-nya 2 MB).
2. Bruno → **Open Collection** → pilih folder `bruno/` → pilih environment **local**.
3. Klik kanan collection → **Run Collection** (urutan folder sudah diatur lewat `seq`):

| # | Folder | Isi |
|---|---|---|
| 1 | `Auth/` | Register, Login (`{{token}}`), Login Creator (`{{creatorToken}}`), Me, dan skenario gagal 401/422 |
| 2 | `CreatorStudio/` | `/api/creator/media`: list, create, show, update, upload thumbnail, hapus — plus yang 403/401 |
| 3 | `Media/` | Katalog publik `/api/media`, `?search=`, dan jalur tulis `/api/media` (creator-only) |
| 4 | `Pengguna/` | `/api/penggunas` (protected, user & creator) |
| 5 | `Koleksi/` | Data lama: tambah/list/hapus media dari koleksi pengguna 1 (`/api/penggunas/1/koleksi`, termasuk 409 & 422) |
| 6 | `Koleksi Akun (login)` | **Koleksi milik akun yang login**: `/api/koleksi` — list, tambah, duplikat 409, media invalid 422, tanpa token 401, hapus 200, hapus ulang 404 |
| 7 | `Review/` | **Review media**: list publik, tulis (400 pendek/panjang/spasi, 401, 201, duplikat 409), ubah (200, 400, 403 user lain, 401), hapus (403, 401, 200, ulang 404), media tidak ada 404 |
| 8 | `Logout (akhir)` | Logout `{{token}}` lalu `Me` dengan token itu → 401 |

Folder **Logout (akhir)** sengaja paling akhir: token user harus tetap valid
untuk tes protected di folder sebelumnya.

## Akun hasil seeder

| Role | Email | Password |
|---|---|---|
| creator | `creator@flipplay.test` | `creator123` |
| user (register) | `user@flipplay.test` | `rahasia123` |

> Kalau `user@flipplay.test` belum ada (database baru), jalankan dulu
> `Auth/Register (user demo)`. Request itu menerima 201 (baru) atau 422 (sudah ada).

## Hal yang perlu diketahui

- **Judul/email dinamis.** Request `Create Konten`, `Upload Thumbnail`, `ADD`,
  `Register Akun Baru`, `Create Pengguna` membuat nama unik dengan `Date.now()`
  lalu menyimpannya sebagai variabel runtime (`bru.setVar`), supaya collection
  bisa dijalankan berulang tanpa bentrok "judul sudah dipakai".
- **Id tidak di-hardcode.** Id konten hasil create disimpan ke `{{mediaId}}` /
  `{{uploadId}}` / `{{legacyId}}`, lalu dipakai untuk show, update, dan hapus.
  Request `Media/GET` menyimpan id media pertama yang ADA di DB ke
  `{{mediaKoleksi}}`; folder `Koleksi` dan `Koleksi Akun` memakai id itu, jadi
  tetap jalan walau isi DB tidak lengkap. Data seeder tidak disentuh, kecuali dibaca untuk tes.
- **Koleksi akun** memakai token `{{token}}` (akun user yang login). Tidak ada
  parameter pengguna di URL — backend membaca identitas dari token.
- **Upload sampul** memakai `@file(sample-thumbnail.png)` — file ada di root
  collection ini. Ganti gambar lewat UI Bruno kalau mau file sendiri
  (jpg/jpeg/png/webp, maks 10 MB).
- **Token tersimpan otomatis** ke `environments/local.bru` setiap kali request
  Login dijalankan (perilaku Bruno). Sebelum commit/push, kosongkan lagi
  `token` dan `creatorToken` di file itu.
- **Data sisa run.** Register/Pengguna membuat baris baru (`baru...`, `nakal...`,
  `zahra...`) dan tidak dihapus otomatis (tidak ada endpoint hapus user).
  Kalau mau database bersih lagi: `php artisan migrate:fresh --seed`.

## Hasil uji (Bruno CLI 4.4.0)

Dijalankan lewat CLI (`npx @usebruno/cli run --env local`) pada database
`uap_demo`: **78 request, 78 lolos, 99/99 test**.
