# Panduan Belajar & Demo — FlipPlay API Modul 6

Dokumen ini untuk **kamu** saat mempelajari dan mempertanggungjawabkan demo. Isinya: alur sistem,
konsep inti beserta lokasi kodenya, pertanyaan yang biasa ditanya, dan skrip demo live.

---

## 1. Gambaran besar (ceritakan 1 menit)

FlipPlay adalah API katalog film & lagu. Di Modul 4 API-nya terbuka: siapa pun bisa menambah konten.
Di Modul 5 kita tambahkan **3 lapis keamanan + 1 fitur**:

1. **JWT** — user membuktikan identitas dengan token, bukan dengan cookie/session.
2. **Middleware** — pintu: ada pintu publik, ada pintu yang wajib token.
3. **RBAC** — di dalam pintu, ada ruangan khusus role `creator`.
4. **Creator Studio + upload** — tempat creator mengelola konten, termasuk upload gambar.

Alur satu request:

```
Browser/Postman
   │  POST /api/auth/login  {email, password}
   ▼
AuthController@login → guard 'api' (driver jwt) → cek email & hash password
   │
   ▼  balasan: { access_token: "eyJ..." }
   │
   │  GET /api/creator/media   Header: Authorization: Bearer eyJ...
   ▼
Middleware auth:api   → token valid? tidak → 401
   ▼
Middleware role:creator → user->role == 'creator'? tidak → 403
   ▼
MediaController@index → MediaResource → JSON
```

Baca alur itu urut: **401 = belum kenal kamu**, **403 = kenal kamu tapi kamu bukan creator**.
Ini pembeda yang paling sering ditanya.

---

## 2. Lima konsep yang wajib kamu paham

### A. JWT (JSON Web Token)

Isi token 3 bagian dipisah titik: `header.payload.signature`.

- **header** → algoritma (HS256).
- **payload** → data klaim: `sub` (id user), `role`, `iat`, `exp` (kadaluarsa).
- **signature** → tanda tangan pakai `JWT_SECRET`. Kalau payload diubah, tanda tangan tidak cocok
  → server tolak.

Karena itu token **tidak boleh menyimpan password**, dan siapa pun yang punya `JWT_SECRET`
bisa memalsukan token. Jangan commit `.env`.

Lokasi kode:

| Bagian | File |
|---|---|
| Paket | `composer.json` → `php-open-source-saver/jwt-auth` |
| Guard `api` pakai driver `jwt` | `config/auth.php` baris 45-48 |
| User boleh jadi subjek JWT | `app/Models/User.php` → `implements JWTSubject` |
| Isi klaim tambahan | `app/Models/User.php` → `getJWTCustomClaims() { return ['role' => $this->role]; }` |
| Rahasia tanda tangan | `.env` → `JWT_SECRET` |

**Kenapa `getJWTIdentifier()` penting?** Itu id user yang masuk ke klaim `sub`. Tanpa itu library
tidak tahu token ini milik siapa.

**Kenapa token logout tidak bisa dipakai lagi?** Library jwt-auth memakai **blacklist**: saat logout,
token dicatat di cache sampai `exp`-nya habis. Request berikutnya ditolak 401. (Kalau diminta bukti:
logout → pakai token lama ke `/api/auth/me` → 401.)

### B. Middleware

Middleware = kode yang jalan **sebelum** controller. Cocok untuk penjaga pintu.

- `auth:api` → dari Laravel + jwt-auth. Cek header `Authorization: Bearer <token>`.
- `role:creator` → middleware buatan sendiri, di `app/Http/Middleware/CheckRole.php`.

Cara daftarkan alias `role` supaya bisa dipakai singkat di route:
`bootstrap/app.php` → `$middleware->alias(['role' => CheckRole::class])`.

Isi `CheckRole`:

```php
if (!in_array($request->user()?->role, $roles, true)) {
    return response()->json(['message' => 'Forbidden: role tidak punya akses'], 403);
}
```

Perhatikan `string ...$roles` — variadic, jadi `role:creator,admin` bisa menerima banyak role.
Perhatikan juga operator `?->` — kalau belum login, `user()` null, tidak error tapi langsung 403.

**Soal JSON:** secara default Laravel mengarahkan tamu ke route `login` (redirect 302). Untuk API
itu salah. Dua pengaturan di `bootstrap/app.php` memperbaikinya:

```php
$middleware->redirectGuestsTo(fn () => null);              // jangan redirect
$exceptions->shouldRenderJsonWhen(fn ($r, $e) => $r->is('api/*') || $r->expectsJson());
```

### C. Route group

Di `routes/api.php`:

```php
// PUBLIC — tanpa token
Route::post('/auth/register', ...);
Route::post('/auth/login', ...);
Route::get('/media', ...);

// PROTECTED — wajib token
Route::middleware('auth:api')->group(function () {
    Route::get('/auth/me', ...);

    // PROTECTED + ROLE
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', MediaController::class);
    });
});
```

Middleware **menumpuk dari luar ke dalam**: request ke `/api/creator/media` melewati `auth:api`
dulu, baru `role:creator`. Urutan ini penting — kalau dibalik, `$request->user()` masih null
saat cek role, dan hasilnya salah (403 padahal belum login, bukan 401).

**Cara baca hasil `route:list`:** kalau satu route hanya punya `auth:api`, role apa pun boleh.
Kalau ada `role:creator`, hanya creator.

### D. RBAC (Role-Based Access Control)

- Kolom `role` di tabel `users`, **default `user`**:
  `database/migrations/2026_12_08_000001_add_role_to_users_table.php`
- **Tidak ada di `$fillable`** model `User`. Artinya `User::create(['role' => 'creator'])`
  akan **diabaikan** — inilah kunci "role tidak boleh ditentukan dari request register".
- Register hanya memakai `$request->only('name','email','password')`, jadi field `role` dari
  body request dibuang.
- Akun creator dibuat lewat **seeder**: `database/seeders/CreatorSeeder.php`, yang set
  `$creator->role = 'creator'` langsung ke properti (bukan mass assignment).

Kenapa `$user->refresh()` ada di `register()`? Setelah `create()`, objek PHP belum tahu nilai
default yang dibuat MySQL. Tanpa refresh, klaim `role` di token jadi `null`. Refresh = baca ulang
dari database.

Bedakan dua konsep:

| | Artinya | Kode |
|---|---|---|
| **Authentication** | Kamu siapa? | `auth:api`, 401 |
| **Authorization** | Kamu boleh apa? | `role:creator`, 403 |

### E. File upload & storage

1. **Validasi** — `app/Http/Requests/StoreMediaRequest.php`:
   `nullable|image|mimes:jpg,jpeg,png,webp|max:10240` (KB → 10 MB).
   `image` cek isi file benar gambar (bukan cuma ekstensi). `max` batasi ukuran.
2. **Simpan** — `MediaController@store`:
   `$request->file('thumbnail')->store('thumbnails', 'public')`
   → file masuk `storage/app/public/thumbnails/`, yang disimpan di DB hanya **path**-nya.
3. **Akses publik** — `php artisan storage:link` membuat `public/storage` menunjuk ke
   `storage/app/public`. Lalu `MediaResource` mengubah path jadi URL:
   `asset('storage/' . $this->thumbnail_path)`.
4. **Ganti/hapus** — saat update atau delete, file lama dihapus dengan
   `Storage::disk('public')->delete($path)` supaya tidak menumpuk sampah.

Kenapa simpan path, bukan file di DB? Database jadi ringan, file bisa dilayani web server langsung.

Kenapa `except('thumbnail')`? Field `thumbnail` adalah file, bukan kolom tabel. Kalau ikut masuk
`Media::create()`, error karena kolomnya tidak ada.

---

## 3. Peta file (hafalkan 6 ini saja)

| File | Perannya |
|---|---|
| `routes/api.php` | Daftar pintu: publik, wajib token, wajib creator |
| `bootstrap/app.php` | Daftar alias middleware + aturan error JSON |
| `app/Http/Middleware/CheckRole.php` | Penjaga role (403) |
| `app/Http/Controllers/AuthController.php` | register / login / me / logout |
| `app/Http/Controllers/MediaController.php` | CRUD konten + upload |
| `app/Http/Requests/StoreMediaRequest.php` | Aturan validasi (termasuk file) |

Pendukung: `app/Models/User.php` (JWT + role), `app/Http/Resources/MediaResource.php`
(bentuk JSON), `config/auth.php` (guard), `.env` (`JWT_SECRET`, DB).

---

## 4. Pertanyaan yang sering muncul saat demo

**"Bedanya 401 dan 403?"**
401 Unauthenticated — belum/tidak terbukti login. 403 Forbidden — sudah login tapi role tidak berhak.

**"Kenapa creator tidak bisa didaftarkan lewat register?"**
Karena `role` tidak ada di `$fillable`, dan `RegisterRequest` tidak punya aturan `role`. Kalau user
mengirim `role=creator`, nilainya dibuang; DB pakai default `user`. Kalau semua orang bisa
mendaftar sebagai creator, fitur Creator Studio jadi tidak ada artinya.

**"Bagaimana token dibatalkan saat logout?"**
jwt-auth mem-blacklist token sampai waktu `exp`. Bukan menghapus sesi, karena JWT itu stateless.

**"Kalau token dicuri?"**
Pencuri bisa memakainya sampai `exp`. Mitigasi: masa berlaku pendek (`JWT_TTL`), HTTPS, jangan
simpan token di localStorage untuk produksi (lebih aman httpOnly cookie), dan rotasi secret.

**"Kenapa upload harus disk `public`?"**
Supaya file bisa diakses lewat URL tanpa login. Disk `local` disimpan di luar `public`, tidak bisa
dibuka browser.

**"Apa yang terjadi kalau file 20 MB?"**
Validasi `max:10240` menolak → 422 dengan pesan dari `messages()`.

Bedakan dua batas yang berbeda:

| Batas | Tempat | Nilai di project ini |
|---|---|---|
| Batas aplikasi | `StoreMediaRequest` → `max:10240` (KB) | 10 MB |
| Batas PHP | proses server | 12 MB (lewat `./serve.sh`) |

Kalau batas PHP lebih kecil dari batas aplikasi, file ditolak PHP **sebelum** Laravel memvalidasi,
sehingga muncul "The thumbnail failed to upload" — bukan 422 yang rapi. Ini persis yang terjadi
kalau kamu pakai `php artisan serve` biasa di mesin ini (batasnya 2 MB, karena server itu tidak
memuat `php.ini`). Solusinya: jalankan `./serve.sh`.

Sudah kuuji: gambar 2,9 MB dan 5,6 MB → **201**; gambar 11 MB → **422**
"The thumbnail maksimal 10 MB".

**"Kenapa ada dua jalur CRUD (`/api/media` dan `/api/creator/media`)?"**
`/api/media` adalah endpoint Modul 4 yang dipertahankan (baca publik, tulis creator).
`/api/creator/media` adalah area Creator Studio yang eksplisit: **semua** operasinya creator-only,
sesuai ketentuan "seluruh endpoint Creator Studio hanya dapat diakses role creator".

**"Kenapa `thumbnail` ada di `$fillable` Media tapi juga di-`except`?"**
`thumbnail_path` yang masuk `$fillable` (nama kolom DB). `thumbnail` adalah nama field upload dari
request, dan sengaja dibuang sebelum `create()/update()`.

---

## 5. Skrip demo live (5 menit, urut ini)

Jalankan di terminal terpisah: `./serve.sh` (bukan `php artisan serve`, lihat catatan batas upload).
Lalu di Postman/Bruno:

1. **Tanpa token** → `GET /api/auth/me` → **401**. *(pintu terkunci)*
2. **Login user** → `POST /api/auth/login` body `user@flipplay.test` / `rahasia123`
   → dapat `access_token`. Token otomatis tersimpan di environment koleksi.
3. **Me** → `GET /api/auth/me` → **200**, terlihat `"role": "user"`.
4. **Coba Creator Studio** → `GET /api/creator/media` → **403**. *(kenal, tapi bukan creator)*
5. **Login creator** → `creator@flipplay.test` / `creator123` → token creator.
6. **Creator Studio** → `GET /api/creator/media` → **200**.
7. **Upload** → `POST /api/creator/media` mode **form-data**, field `thumbnail` pilih gambar
   → **201** dengan `thumbnail_url`. Buka URL itu di browser → gambar tampil.
8. **Validasi gagal** → kirim `thumbnail` file `.txt` → **422**.
9. **Logout** → token user → **200**. Ulangi `GET /api/auth/me` dengan token lama → **401**.

Tutup dengan satu kalimat: *"Jadi ada tiga lapis: token membuktikan identitas, middleware menjaga
pintu, dan role menentukan ruangan. Creator Studio hanya untuk creator, dan file disimpan di disk
public supaya bisa diakses lewat URL."*

---

## 6. Yang perlu kamu bisa tulis sendiri (latihan)

Kalau bisa melakukan ini tanpa melihat kode, kamu siap ditanya apa pun:

1. Tambah endpoint `GET /api/creator/media/{id}/stats` yang hanya untuk creator.
2. Buat role ketiga `admin` yang boleh menghapus konten **dan** mengelola user.
3. Ganti masa berlaku token jadi 2 jam, jelaskan efeknya.
4. Tambah validasi `genre` wajib untuk tipe `movie`.
5. Jelaskan apa yang terjadi kalau `storage:link` belum dijalankan.

---

## 7. Jebakan yang sering bikin demo gagal

- Lupa `php artisan storage:link` → `thumbnail_url` 404.
- Lupa `php artisan migrate:fresh --seed` → akun creator tidak ada, login creator gagal.
- `JWT_SECRET` kosong → error 500 saat login.
- Kirim upload sebagai **JSON** → file tidak terkirim, harus **form-data**.
- Upload gambar besar lalu gagal tanpa pesan: cek `upload_max_filesize` di `php.ini`, bukan cuma
  aturan `max:` di Form Request. Di mesin ini pakai `./serve.sh` supaya batasnya benar.
- Pakai token user untuk Creator Studio lalu bingung kenapa 403 — itu memang benar.
- Ganti `.env` tapi tidak `php artisan config:clear` → nilai lama masih dipakai.
- `POST` upload lalu `PATCH` lewat form-data: di Laravel butuh field `_method=PATCH`.
