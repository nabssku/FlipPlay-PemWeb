# Bruno collection - FlipPlay API (Modul 6)

Lanjutan demo Modul 4 + **JWT, middleware, RBAC, Creator Studio, dan upload file**.

Struktur: `Auth/` -> `Creator Studio/` -> `Media/` -> `Pengguna/` -> `Koleksi/` (jalankan berurutan).

## Cara pakai
1. `php artisan migrate:fresh --seed` lalu `php artisan serve`
2. Bruno -> Open Collection -> folder `bruno/`, pilih environment `local`
3. Run Collection. Urutannya penting:
   - `Auth/Register` + `Auth/Login` menyimpan token user ke `{{token}}`
   - `Auth/Login Creator` menyimpan token creator ke `{{creatorToken}}`
   - CRUD Media butuh `{{creatorToken}}`; `Pengguna`/`Koleksi` butuh `{{token}}`

## Akun hasil seeder
| Role | Email | Password |
|---|---|---|
| creator | `creator@flipplay.test` | `creator123` |
| user (register) | `user@flipplay.test` | `rahasia123` |

## Catatan upload
`Media/ADD Upload Thumbnail (creator).bru` memakai file `@file(sample-thumbnail.png)`.
Ganti dengan gambar di komputermu (jpg/jpeg/png/webp, maks 10 MB) lewat UI Bruno,
atau letakkan `sample-thumbnail.png` di root collection ini.

## Yang diuji
- Auth: register, login, me, logout (token logout tidak valid lagi)
- Proteksi route: tanpa token -> 401
- RBAC: role user -> 403 di Creator Studio
- Creator Studio (`/api/creator/media`): CRUD konten, semua endpoint creator-only
- Upload: validasi tipe/ukuran, URL publik, hapus file lama
