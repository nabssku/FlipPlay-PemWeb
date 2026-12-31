'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { Media } from '@/lib/types';
import { ReviewSection } from '@/components/ReviewSection';

/** Halaman detail publik /katalog/[id]: GET /media/{id}. */
export function KatalogDetail({ id }: { id: string }) {
  const [media, setMedia] = useState<Media | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!/^\d+$/.test(id)) {
      setError('Nomor katalog tidak valid.');
      setLoading(false);
      return;
    }
    apiFetch<{ data: Media }>(`/media/${id}`)
      .then((res) => setMedia(res.data))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          setError('Konten tidak ditemukan di arsip.');
        } else {
          setError(err instanceof ApiError ? err.message : 'Detail gagal dimuat.');
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="state" aria-busy="true">
        <p className="eyebrow">Memuat entri {id ? catalogNo(Number(id)) : ''}...</p>
        <div className="skeleton" style={{ height: 280, marginTop: 16 }} />
      </div>
    );
  }

  if (error || !media) {
    return (
      <div className="state" role="alert">
        <p className="eyebrow vermilion">Tidak bisa ditampilkan</p>
        <h3>{error || 'Konten tidak ditemukan.'}</h3>
        <div className="form-actions" style={{ justifyContent: 'center' }}>
          <Link href="/" className="btn">
            Kembali ke katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
    <article>
      <p className="eyebrow">
        <Link href="/" style={{ textDecoration: 'none' }}>
          ← Katalog
        </Link>{' '}
        / {catalogNo(media.id)}
      </p>
      <div className="split" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)' }}>
        <div>
          {media.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={media.thumbnail_url}
              alt={`Sampul ${media.title}`}
              style={{
                width: '100%',
                display: 'block',
                border: '1.5px solid var(--ink)',
                boxShadow: '8px 8px 0 var(--ink)',
                background: 'var(--paper-deep)',
              }}
            />
          ) : (
            <div className="card-thumb-empty" style={{ border: '1.5px solid var(--ink)' }}>
              Belum ada sampul
            </div>
          )}
        </div>
        <div>
          <span className={`stamp stamp-${media.type}`}>
            {media.type === 'movie' ? 'Film' : 'Lagu'}
          </span>
          <h1 className="title" style={{ fontSize: 'clamp(2.2rem, 6vw, 4rem)', marginTop: 10 }}>
            {media.title}
          </h1>
          <table className="ledger" style={{ marginTop: 18 }}>
            <tbody>
              <tr>
                <td className="mono" style={{ width: 130, color: 'var(--ink-faint)' }}>
                  {media.type === 'movie' ? 'SUTRADARA' : 'ARTIS'}
                </td>
                <td>
                  <strong>{media.creator}</strong>
                </td>
              </tr>
              <tr>
                <td className="mono" style={{ color: 'var(--ink-faint)' }}>
                  TAHUN RILIS
                </td>
                <td>{media.release_year}</td>
              </tr>
              <tr>
                <td className="mono" style={{ color: 'var(--ink-faint)' }}>
                  GENRE
                </td>
                <td>{media.genre || '—'}</td>
              </tr>
              <tr>
                <td className="mono" style={{ color: 'var(--ink-faint)' }}>
                  NO. KATALOG
                </td>
                <td className="mono">{catalogNo(media.id)}</td>
              </tr>
            </tbody>
          </table>
          <div className="form-actions">
            <Link href="/" className="btn btn-ghost">
              Kembali ke katalog
            </Link>
          </div>
        </div>
      </div>
    </article>
    <div style={{ marginTop: 34 }}>
      <ReviewSection mediaId={media.id} />
    </div>
    </>
  );
}
