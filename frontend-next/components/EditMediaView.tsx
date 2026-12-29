'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { Media } from '@/lib/types';
import { MediaForm } from './MediaForm';

/** Isi halaman /creator/[id]/ubah: ambil kontennya dulu, lalu tampilkan form. */
export function EditMediaView({ id }: { id: string }) {
  const [media, setMedia] = useState<Media | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!/^\d+$/.test(id)) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    apiFetch<{ data: Media }>(`/creator/media/${id}`)
      .then((res) => setMedia(res.data))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(err instanceof ApiError ? err.message : 'Konten gagal dimuat.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <p className="eyebrow">
        <Link href="/creator" style={{ textDecoration: 'none' }}>
          ← Creator Studio
        </Link>
        / {/^\d+$/.test(id) ? catalogNo(Number(id)) : 'Ubah'}
      </p>
      <h1 className="title" style={{ marginBottom: 8 }}>
        Ubah <span className="thin">Konten</span>
      </h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        File sampul dikirim lewat FormData dengan method spoofing{' '}
        <span className="mono">_method=PATCH</span>, karena PHP tidak mem-parsing multipart untuk
        PATCH native.
      </p>

      <div className="split">
        <section className="panel" style={{ gridColumn: '1 / -1', maxWidth: 720 }}>
          <h2>
            {media ? media.title : 'Formulir konten'}{' '}
            <small>POST /api/creator/media/{id}?_method=PATCH</small>
          </h2>

          {loading ? (
            <div aria-busy="true">
              <div className="skeleton" style={{ height: 48, marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 48, marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 120 }} />
            </div>
          ) : notFound ? (
            <div className="state">
              <h3>Konten tidak ditemukan</h3>
              <p>Mungkin sudah dihapus dari sesi lain.</p>
              <Link href="/creator" className="btn btn-ghost">
                Kembali ke Creator Studio
              </Link>
            </div>
          ) : error || !media ? (
            <p className="alert" role="alert">
              <b>Gagal muat</b> {error || 'Konten tidak tersedia.'}
            </p>
          ) : (
            <MediaForm mode="update" initial={media} />
          )}
        </section>
      </div>
    </>
  );
}
