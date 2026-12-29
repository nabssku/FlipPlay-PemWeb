'use client';

import { useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

/**
 * Tombol hapus: minta konfirmasi dulu, kirim DELETE /creator/media/{id},
 * lalu kabari halaman induk lewat onDone supaya daftar konten diperbarui.
 */
export function DeleteMedia({
  id,
  title,
  onDone,
}: {
  id: number;
  title: string;
  onDone: (id: number, notice: 'hapus' | 'hilang' | 'gagal', message?: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    if (!window.confirm(`Hapus "${title}" dari arsip? Sampulnya juga ikut terhapus.`)) return;

    setDeleting(true);
    try {
      await apiFetch(`/creator/media/${id}`, { method: 'DELETE' });
      onDone(id, 'hapus');
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        onDone(id, 'hilang');
      } else if (err instanceof ApiError) {
        onDone(id, 'gagal', err.message);
      } else {
        onDone(id, 'gagal', 'Terjadi kesalahan tak terduga.');
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-danger btn-sm"
      onClick={handleClick}
      disabled={deleting}
      aria-busy={deleting}
      aria-label={`Hapus ${title}`}
    >
      {deleting ? 'Menghapus...' : 'Hapus'}
    </button>
  );
}
