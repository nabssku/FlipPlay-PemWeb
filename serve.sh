#!/usr/bin/env bash
# Jalankan FlipPlay API dengan batas upload yang sesuai aturan validasi (10 MB).
# `php artisan serve` biasa memakai batas bawaan PHP (2 MB) sehingga upload
# gambar >2 MB gagal sebelum validasi jalan.
set -e
PORT="${1:-8000}"
exec php \
  -d upload_max_filesize=12M \
  -d post_max_size=16M \
  -d memory_limit=256M \
  -S "127.0.0.1:${PORT}" -t public
