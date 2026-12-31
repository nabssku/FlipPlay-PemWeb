'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { AuthUser, Collection, Media } from '@/lib/types';

/**
 * Halaman /user (role user dan creator).
 * Memanggil dua endpoint terproteksi: GET /auth/me dan GET /media.
 * Kalau token tidak valid, apiFetch sendiri yang mengalihkan ke halaman login.
 */
export function UserView() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('salam') === '1') setWelcome(true);

    Promise.all([
      apiFetch<AuthUser>('/auth/me'),
      apiFetch<Collection<Media>>('/media'),
    ])
      .then(([user, catalog]) => {
        setMe(user);
        setItems(catalog.data ?? []);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Data akun gagal dimuat.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="state" aria-busy="true">
        <p className="eyebrow">Memuat halaman saya...</p>
        <div className="skeleton" style={{ height: 140, marginTop: 16 }} />
      </div>
    );
  }

  if (error || !me) {
    return (
      <div className="alert" role="alert">
        <b>Gagal muat</b> {error || 'Data akun tidak tersedia.'}
      </div>
    );
  }

  const role = me.role;
  const films = items.filter((m) => m.type === 'movie').length;
  const songs = items.filter((m) => m.type === 'song').length;

  return (
    <>
      {welcome && (
        <p className="alert alert-ok" role="status">
          <b>Berhasil</b> Akun dibuat dan langsung masuk. Selamat datang di FlipPlay.
        </p>
      )}

      <p className="eyebrow">Halaman Saya · Role {role}</p>
      <h1 className="title" style={{ marginBottom: 22 }}>
        Halaman <span className="thin">Saya</span>
      </h1>

      <div className="split">
        <aside>
          <div className="idcard">
            <p className="eyebrow" style={{ color: '#e8b04b' }}>
              Kartu Anggota · FlipPlay
            </p>
            <p className="who-name">{me.name}</p>
            <p className="who-mail">{me.email}</p>
            <span className={`role-tag ${role === 'creator' ? 'creator' : ''}`}>
              role: {role}
            </span>
          </div>

          <div className="panel" style={{ marginTop: 20 }}>
            <h2>
              Hak akses <small>{role}</small>
            </h2>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-soft)' }}>
              <li>Menelusuri dan menyaring katalog publik.</li>
              <li>Membuka detail konten dan melihat sampulnya.</li>
              {role === 'creator' ? (
                <li>
                  Mengelola konten di{' '}
                  <Link href="/creator" style={{ color: 'var(--cobalt)', fontWeight: 600 }}>
                    Creator Studio
                  </Link>
                  : tambah, ubah, hapus, dan unggah sampul.
                </li>
              ) : (
                <li>
                  <strong>Tidak</strong> membuka Creator Studio. Halaman itu hanya untuk role
                  creator; kalau dipaksa dibuka, route guard mengalihkan ke login.
                </li>
              )}
            </ul>
            {role === 'creator' && (
              <div className="form-actions">
                <Link href="/creator" className="btn btn-sm">
                  Buka Creator Studio
                </Link>
              </div>
            )}
          </div>
        </aside>

        <section className="panel">
          <h2>
            Ringkasan arsip <small>{items.length} entri</small>
          </h2>
          <div className="hero-stats" style={{ marginBottom: 18 }}>
            <div>
              <b>{films}</b>Film
            </div>
            <div>
              <b>{songs}</b>Lagu
            </div>
            <div>
              <b>{Math.round((films / Math.max(items.length, 1)) * 100)}%</b>Porsi film
            </div>
          </div>

          <table className="ledger">
            <tbody>
              {items.slice(0, 5).map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="t">
                      {m.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="thumb" src={m.thumbnail_url} alt="" loading="lazy" />
                      ) : (
                        <div className="thumb thumb-empty">N/A</div>
                      )}
                      <div>
                        <strong>{m.title}</strong>
                        <small>
                          {catalogNo(m.id)} · {m.type === 'movie' ? 'Film' : 'Lagu'} ·{' '}
                          {m.release_year}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link href={`/katalog/${m.id}`} className="btn btn-ghost btn-sm">
                      Lihat
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="form-actions">
            <Link href="/" className="btn">
              Telusuri katalog lengkap
            </Link>
            <Link href="/koleksi" className="btn btn-ghost">
              Kelola koleksi media
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
