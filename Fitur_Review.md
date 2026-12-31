# Fitur Review FlipPlay

Ringkasan fitur Review yang ditambahkan ke proyek UAP `demo_uap` sesuai PRD *Fitur Review FlipPlay*.

## Ringkasan

Pengguna dapat menulis, melihat, mengubah, dan menghapus review pada media di katalog. Semua pengunjung bisa membaca review, tetapi hanya pemilik yang bisa mengubah dan menghapus. Identitas pengguna diambil dari token JWT, bukan dari body permintaan.

## Yang ditambahkan

### Backend (Laravel)

| Berkas | Status | Isi |
|---|---|---|
| `database/migrations/2026_12_31_000002_create_reviews_table.php` | Baru | Tabel `reviews`: `id`, `user_id` (FK `users`), `media_id` (FK `media`), `content` varchar(500), `created_at`, `updated_at`, unique `(user_id, media_id)` |
| `app/Models/Review.php` | Baru | Model `Review` dengan relasi `user()` dan `media()` |
| `app/Http/Controllers/ReviewController.php` | Baru | `index`, `store`, `update`, `destroy` + validasi isi + cek pemilik |
| `routes/api.php` | Diubah | 4 route review (1 publik, 3 wajib login) |
| `app/Models/User.php` | Diubah | Relasi `reviews()` (hasMany) |
| `app/Models/Media.php` | Diubah | Relasi `reviews()` (hasMany) |
| `tests/Feature/ReviewTest.php` | Baru | 9 tes fitur review |

### Frontend (Next.js, `frontend-next/`)

| Berkas | Status | Isi |
|---|---|---|
| `components/ReviewSection.tsx` | Baru | Bagian Review di halaman detail: daftar review, keadaan kosong, formulir dengan penghitung karakter, tombol Ubah dan Hapus (konfirmasi) untuk review sendiri |
| `components/KatalogDetail.tsx` | Diubah | Menampilkan `<ReviewSection mediaId={media.id} />` di bawah detail media |
| `lib/types.ts` | Diubah | Tipe `Review` |
| `lib/auth.ts` | Diubah | Menyimpan `user_id` di sesi (`flipplay_user_id`) untuk mencocokkan review milik sendiri |
| `components/LoginForm.tsx`, `components/RegisterForm.tsx`, `components/useSession.ts` | Diubah | Meneruskan dan membaca `userId` sesi |
| `app/globals.css` | Diubah | Gaya `.review-*`, `.sr-only` |

### Dokumentasi

| Berkas | Status | Isi |
|---|---|---|
| `API.md` | Diubah | 4 endpoint review + contoh respons + tabel status |
| `README.md` | Diubah | Fitur #21 Review media |
| `Fitur_Review.md` | Baru | Dokumen ini |
| `bruno/Review/` | Baru | 17 request Bruno untuk semua endpoint review (sukses dan gagal) |
| `bruno/README.md` | Diubah | Folder `Review/` ditambahkan ke tabel urutan |
| `bruno/KoleksiAkun/folder.bru`, `bruno/Logout/folder.bru` | Diubah | Urutan folder digeser (Review jadi ke-7, Logout tetap paling akhir) |

## Endpoint API

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Autentikasi | Fungsi |
|---|---|---|---|
| GET | `/media/{mediaId}/reviews` | Tidak wajib | Daftar review media beserta nama pemberi dan waktu |
| POST | `/media/{mediaId}/reviews` | Wajib (Bearer) | Menulis review, body `{ "content": "..." }` |
| PUT | `/reviews/{reviewId}` | Wajib, pemilik | Mengubah isi review sendiri |
| DELETE | `/reviews/{reviewId}` | Wajib, pemilik | Menghapus review sendiri |

Contoh respons `GET /api/media/7/reviews`:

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

## Aturan bisnis dan validasi

1. Isi review dipangkas spasi awal/akhirnya dulu, lalu wajib 10 sampai 500 karakter. Lebih pendek atau lebih panjang ditolak.
2. Isi kosong atau hanya spasi ditolak backend (400).
3. Satu pengguna hanya boleh punya satu review per media. Unique constraint `(user_id, media_id)` menjaga saat ada permintaan bersamaan (409).
4. Hanya pemilik review yang bisa mengubah dan menghapus (403 untuk pengguna lain).
5. Setelah diubah, `updated_at` diperbarui dan `created_at` tetap.
6. Identitas pengguna selalu dari token JWT, tidak pernah dari body permintaan.

## Kode respons

| Status | Arti |
|---|---|
| 200 / 201 | Berhasil (GET/PUT / POST) |
| 400 | Isi review tidak valid (kosong, hanya spasi, < 10, > 500 karakter) |
| 401 | Belum login / token tidak valid |
| 403 | Bukan pemilik review (PUT/DELETE) |
| 404 | Media atau review tidak ditemukan |
| 409 | Pengguna sudah punya review untuk media itu |

## Tampilan

- Halaman detail media (`/katalog/[id]`) menampilkan daftar review beserta nama pemberi dan waktunya.
- Jika belum ada review, tampil keterangan "Belum ada review".
- Formulir review punya penghitung karakter (`0/500`) dan pesan kesalahan yang jelas.
- Tombol **Ubah** dan **Hapus** hanya muncul pada review milik pengguna yang login. Hapus minta konfirmasi dulu.
- Pengunjung yang belum login tetap bisa membaca review; mereka melihat keterangan untuk masuk sebelum menulis.

## Cara menjalankan

```bash
cd ~/PemWeb/uap/demo_uap
php artisan migrate --force     # membuat tabel reviews
./serve.sh 8000                 # backend API
cd frontend-next && npm run dev # frontend Next.js di port 3000
```

## Hasil pengujian

- `php artisan test`: 11 lulus (40 assertion), termasuk 9 tes baru di `tests/Feature/ReviewTest.php`:
  - isi 10 dan 500 karakter diterima, 9 dan 501 ditolak
  - kosong dan hanya spasi ditolak backend
  - review kedua pengguna yang sama ditolak 409
  - semua pengguna bisa melihat review beserta nama
  - tanpa login ditolak 401
  - pengguna lain tidak bisa mengubah atau menghapus (403)
  - pemilik bisa mengubah, `updated_at` berubah dan `created_at` tetap
  - pemilik bisa menghapus lalu menulis lagi
  - media atau review tidak ada (404)
- Uji langsung ke API dan klik di browser headless (1280 px dan 375 px): tulis, ubah, batal hapus, hapus semua jalan tanpa error konsol. Data uji sudah dihapus.
- Bruno CLI (`npx @usebruno/cli run --env local`): 78 request lulus semua, 99/99 test. Folder baru `Review/` berisi 17 request: list publik, media tidak ada 404, tulis tanpa token 401, terlalu pendek/panjang/spasi 400, tulis 201, duplikat 409, list setelah tulis, ubah 200/400/403/401, hapus 403/401/200, hapus ulang 404.

## Yang belum dikerjakan (di luar lingkup PRD)

Rating bintang, balasan review, suka/tidak suka, dan moderasi admin tidak dibuat karena di luar lingkup.
