# Dokumentasi Endpoint API — FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`
Semua response JSON. Endpoint ber-Auth memerlukan header:

```
Authorization: Bearer <access_token>
Accept: application/json
```

Token diperoleh dari `POST /auth/register` atau `POST /auth/login` (field `access_token`).
Token yang sudah logout masuk blacklist → 401 walau belum kedaluwarsa.

## Ringkasan Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/api/auth/register` | Tidak | — | Mendaftarkan akun baru (role selalu `user`, kolom role dari request diabaikan) |
| POST | `/api/auth/login` | Tidak | — | Login, mengembalikan `access_token` + data user |
| GET | `/api/auth/me` | Ya (Bearer) | user, creator | Profil pengguna yang sedang login |
| POST | `/api/auth/logout` | Ya (Bearer) | user, creator | Mengakhiri sesi; token masuk blacklist |
| GET | `/api/media` | Tidak | — | Katalog FlipPlay (publik). Mendukung `?search=` dan `?type=movie\|song` |
| GET | `/api/media/{id}` | Tidak | — | Detail satu konten |
| POST | `/api/media` | Ya (Bearer) | creator | Menambah konten (mendukung upload thumbnail via multipart) |
| PUT/PATCH | `/api/media/{id}` | Ya (Bearer) | creator | Mengubah konten (mendukung ganti thumbnail) |
| DELETE | `/api/media/{id}` | Ya (Bearer) | creator | Menghapus konten (beserta file thumbnail-nya) |
| GET | `/api/creator/media` | Ya (Bearer) | creator | List konten (Creator Studio) |
| POST | `/api/creator/media` | Ya (Bearer) | creator | Menambah konten via Creator Studio |
| GET | `/api/creator/media/{id}` | Ya (Bearer) | creator | Detail konten (Creator Studio) |
| PUT/PATCH | `/api/creator/media/{id}` | Ya (Bearer) | creator | Mengubah konten via Creator Studio |
| DELETE | `/api/creator/media/{id}` | Ya (Bearer) | creator | Menghapus konten via Creator Studio |
| GET | `/api/penggunas` | Ya (Bearer) | user, creator | Daftar pengguna |
| POST | `/api/penggunas` | Ya (Bearer) | user, creator | Menambah pengguna |
| GET | `/api/penggunas/{id}` | Ya (Bearer) | user, creator | Detail pengguna |
| GET | `/api/penggunas/{id}/koleksi` | Ya (Bearer) | user, creator | Koleksi media milik pengguna |
| POST | `/api/penggunas/{id}/koleksi` | Ya (Bearer) | user, creator | Menambah media ke koleksi |
| DELETE | `/api/penggunas/{id}/koleksi/{mediaId}` | Ya (Bearer) | user, creator | Menghapus media dari koleksi |
| GET | `/api/koleksi` | Ya (Bearer) | user, creator | **Koleksi milik akun yang login** (dibaca dari token). Tidak ada parameter pengguna di URL |
| POST | `/api/koleksi` | Ya (Bearer) | user, creator | Menambah media ke koleksi sendiri, body `{ "media_id": 1 }` (409 kalau sudah ada, 422 kalau media tidak ada) |
| DELETE | `/api/koleksi/{mediaId}` | Ya (Bearer) | user, creator | Menghapus media dari koleksi sendiri (404 kalau tidak ada di koleksi) |
| GET | `/api/media/{mediaId}/reviews` | Tidak | — | Daftar review media beserta nama pemberi (publik) |
| POST | `/api/media/{mediaId}/reviews` | Ya (Bearer) | user, creator | Menulis review, body `{ "content": "..." }` (400 isi tidak valid, 409 sudah pernah review, 404 media tidak ada) |
| PUT | `/api/reviews/{reviewId}` | Ya (Bearer) | pemilik | Mengubah review sendiri (403 bukan pemilik, 400 isi tidak valid, 404 tidak ada) |
| DELETE | `/api/reviews/{reviewId}` | Ya (Bearer) | pemilik | Menghapus review sendiri (403 bukan pemilik, 404 tidak ada) |

### Review media: `/api/media/{mediaId}/reviews` dan `/api/reviews/{reviewId}`

Tersimpan di tabel `reviews` (user_id + media_id unik). Identitas pengguna diambil dari token JWT, tidak dari body.
Isi review wajib 10 sampai 500 karakter setelah spasi awal/akhir dipangkas.

```json
{
  "data": [
    {
      "id": 1,
      "media_id": 7,
      "user_id": 2,
      "user_name": "User FlipPlay",
      "content": "Filmnya seru sekali!",
      "created_at": "2026-12-31T11:37:00.000000Z",
      "updated_at": "2026-12-31T11:37:00.000000Z"
    }
  ]
}
```

| Status | Arti |
|---|---|
| 200 / 201 | Berhasil (GET/PUT / POST) |
| 400 | Isi review kosong, hanya spasi, kurang dari 10, atau lebih dari 500 karakter |
| 401 | Belum login / token tidak valid |
| 403 | Bukan pemilik review (PUT/DELETE) |
| 404 | Media atau review tidak ditemukan |
| 409 | Pengguna sudah punya review untuk media itu |

## Detail Request/Response

### Koleksi milik akun sendiri: `/api/koleksi`

Berbeda dengan `/api/penggunas/{id}/koleksi` (data lama, pengguna harus menyebut
`id` di URL), tiga endpoint ini **tidak punya parameter pengguna sama sekali**.
Identitas diambil dari token JWT (`auth:api`), jadi akun A hanya bisa membaca
dan mengubah koleksinya sendiri — tidak ada URL yang bisa dipakai untuk
melihat koleksi akun lain. Tersimpan di tabel `koleksi_user` (user_id + media_id, unik).

```json
{
  "data": [
    {
      "id": 1,
      "title": "Spider-Man: Across the Spider-Verse",
      "type": "movie",
      "release_year": 2023,
      "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/abc.jpg"
    }
  ]
}
```

| Status | Arti |
|---|---|
| 200 / 201 | Berhasil (GET / POST) |
| 401 | Belum login, token salah, atau sudah logout |
| 409 | Media sudah ada di koleksi akun ini |
| 422 | `media_id` kosong / tidak ada di tabel media |
| 404 | Media tidak ada di koleksi saat DELETE |

Contoh:

```bash
# lihat koleksi sendiri
curl -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  http://127.0.0.1:8000/api/koleksi

# tambah media id 1 ke koleksi sendiri
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  -H "Content-Type: application/json" -d '{"media_id":1}' \
  http://127.0.0.1:8000/api/koleksi

# hapus media id 1 dari koleksi sendiri
curl -X DELETE -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" \
  http://127.0.0.1:8000/api/koleksi/1
```

### POST `/api/auth/register`

```json
{
  "name": "User FlipPlay",
  "email": "user@flipplay.test",
  "password": "rahasia123",
  "password_confirmation": "rahasia123"
}
```

Response **201**:

```json
{
  "access_token": "eyJ0eXAi...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": 3, "name": "User FlipPlay", "email": "user@flipplay.test", "role": "user" }
}
```

Error **422**: email duplikat / password lemah — `errors` berisi pesan per field.

### POST `/api/auth/login`

Request: `{ "email": "...", "password": "..." }`
Response **200**: sama seperti register. Error **401**: `Email atau password salah`.

### POST `/api/media` dan POST `/api/creator/media` (multipart/form-data)

| Field | Wajib | Ketentuan |
|---|---|---|
| `title` | Ya | String maks 255, unik |
| `type` | Ya | `movie` atau `song` |
| `release_year` | Ya | Integer 1888–(tahun sekarang+1) |
| `creator` | Ya | String maks 255 (sutradara/artis) |
| `genre` | Tidak | String maks 100 |
| `thumbnail` | Tidak | Gambar jpg/jpeg/png/webp, maks 10 MB |

Response **201**:

```json
{
  "data": {
    "id": 5,
    "title": "Konten Baru",
    "type": "movie",
    "release_year": 2024,
    "creator": "Studio Flip",
    "genre": "Drama",
    "thumbnail_path": "thumbnails/abc123.jpg",
    "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/abc123.jpg",
    "details": "[Movie] Konten Baru (2024) - Sutradara: Studio Flip"
  }
}
```

`thumbnail_url` bisa langsung dibuka di browser `<img>`.

> **Update dengan file:** PHP tidak mem-parsing multipart untuk PATCH/PUT.
> Kirim `POST` + field tersembunyi `_method=PATCH` (method spoofing Laravel)
> seperti yang dilakukan `frontend/creator.html`.

### Kode error umum

| Status | Arti | Contoh |
|---|---|---|
| 401 | Belum login / token salah / kedaluwarsa / sudah logout | `{"message": "Unauthenticated."}` |
| 403 | Sudah login tapi role tidak berhak | `{"message": "Forbidden: role tidak punya akses"}` |
| 404 | Data tidak ditemukan | `{"message": "No query results for model ..."}` |
| 422 | Validasi gagal | `{"message": "...", "errors": {"title": ["Judul konten wajib diisi"]}}` |

## Contoh cepat (curl)

```bash
# Login creator
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"creator@flipplay.test","password":"creator123"}' \
  | php -r '$d=json_decode(stream_get_contents(STDIN),true); echo $d["access_token"];')

# Katalog publik
curl http://127.0.0.1:8000/api/media

# Tambah konten + upload thumbnail
curl -X POST http://127.0.0.1:8000/api/creator/media \
  -H "Authorization: Bearer $TOKEN" \
  -F "title=Konten Baru" -F "type=movie" -F "release_year=2024" \
  -F "creator=Studio Flip" -F "thumbnail=@gambar.png"

# Hapus konten
curl -X DELETE http://127.0.0.1:8000/api/creator/media/5 \
  -H "Authorization: Bearer $TOKEN"
```
