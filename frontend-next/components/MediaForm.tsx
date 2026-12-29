'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import type { Media } from '@/lib/types';

/**
 * Form tambah (mode="create") dan ubah (mode="update").
 * Saat submit:
 *  1. semua isian dikumpulkan ke FormData (termasuk file sampul)
 *  2. create: POST /creator/media
 *     update: POST /creator/media/{id} + _method=PATCH
 *     (PHP tidak membaca multipart pada PATCH asli, jadi method dipalsukan)
 *  3. 422 -> error validasi ditampilkan di bawah kolom masing-masing
 *  4. sukses -> kembali ke /creator dengan tanda pesan
 */
export function MediaForm({ mode, initial }: { mode: 'create' | 'update'; initial?: Media }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const raw = new FormData(formEl);

    const fd = new FormData();
    for (const key of ['title', 'type', 'release_year', 'creator', 'genre']) {
      const value = String(raw.get(key) || '').trim();
      if (value !== '') fd.append(key, value);
    }
    const file = raw.get('thumbnail');
    if (file instanceof File && file.size > 0) fd.append('thumbnail', file);

    const isUpdate = mode === 'update' && initial;
    if (isUpdate) fd.append('_method', 'PATCH');

    setSubmitting(true);
    setMessage('');
    setFieldErrors({});

    try {
      await apiFetch(isUpdate ? `/creator/media/${initial.id}` : '/creator/media', {
        method: 'POST',
        body: fd,
      });
      router.push(isUpdate ? '/creator?ubah=1' : '/creator?tambah=1');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422) {
          setFieldErrors(err.fieldErrors);
          setMessage('Periksa kembali isian yang ditandai.');
        } else if (err.status === 403) {
          setMessage('403: hanya role creator yang boleh mengelola konten.');
        } else if (err.status === 404) {
          setMessage('Konten sudah tidak ada. Mungkin dihapus dari sesi lain.');
        } else {
          setMessage(err.message);
        }
      } else {
        setMessage('Terjadi kesalahan tak terduga.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data" noValidate>
      {message && (
        <p className="alert" role="alert">
          <b>Gagal simpan</b> {message}
        </p>
      )}

      <div className="field">
        <label htmlFor="title">
          Judul <span className="req">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={initial?.title || ''}
          placeholder="Judul film atau lagu"
          aria-invalid={fieldErrors.title ? 'true' : undefined}
        />
        {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="type">
            Jenis <span className="req">*</span>
          </label>
          <select
            id="type"
            name="type"
            defaultValue={initial?.type || 'movie'}
            aria-invalid={fieldErrors.type ? 'true' : undefined}
          >
            <option value="movie">Film (movie)</option>
            <option value="song">Lagu (song)</option>
          </select>
          {fieldErrors.type && <p className="field-error">{fieldErrors.type}</p>}
        </div>
        <div className="field">
          <label htmlFor="release_year">
            Tahun rilis <span className="req">*</span>
          </label>
          <input
            id="release_year"
            name="release_year"
            type="number"
            min={1888}
            defaultValue={initial?.release_year ?? ''}
            placeholder="2024"
            aria-invalid={fieldErrors.release_year ? 'true' : undefined}
          />
          {fieldErrors.release_year && (
            <p className="field-error">{fieldErrors.release_year}</p>
          )}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="creator">
            Sutradara / artis <span className="req">*</span>
          </label>
          <input
            id="creator"
            name="creator"
            type="text"
            defaultValue={initial?.creator || ''}
            placeholder="Nama pembuat"
            aria-invalid={fieldErrors.creator ? 'true' : undefined}
          />
          {fieldErrors.creator && <p className="field-error">{fieldErrors.creator}</p>}
        </div>
        <div className="field">
          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            name="genre"
            type="text"
            defaultValue={initial?.genre || ''}
            placeholder="Drama, Pop, Sci-Fi..."
            aria-invalid={fieldErrors.genre ? 'true' : undefined}
          />
          {fieldErrors.genre && <p className="field-error">{fieldErrors.genre}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="thumbnail">Sampul (jpg, jpeg, png, webp · maks 10 MB)</label>
        <input
          id="thumbnail"
          name="thumbnail"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={fieldErrors.thumbnail ? 'true' : undefined}
        />
        {fieldErrors.thumbnail && <p className="field-error">{fieldErrors.thumbnail}</p>}
        <p className="hint" style={{ margin: '4px 0 0' }}>
          {initial?.thumbnail_url
            ? 'Biarkan kosong kalau tidak ingin mengganti sampul.'
            : 'Dikirim sebagai FormData (multipart/form-data) bersama field lain.'}
        </p>
      </div>

      {initial?.thumbnail_url && (
        <div style={{ marginBottom: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={initial.thumbnail_url}
            alt={`Sampul saat ini untuk ${initial.title}`}
            style={{
              width: 150,
              aspectRatio: '16 / 10',
              objectFit: 'cover',
              border: '1.5px solid var(--ink)',
              display: 'block',
            }}
          />
          <p className="mono" style={{ color: 'var(--ink-faint)', marginTop: 4 }}>
            SAMPUL SAAT INI
          </p>
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Menyimpan...' : mode === 'update' ? 'Simpan perubahan' : 'Simpan konten'}
        </button>
        <Link href="/creator" className="btn btn-ghost">
          Batal
        </Link>
      </div>
    </form>
  );
}
