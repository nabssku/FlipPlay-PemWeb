'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import type { Collection, Media } from '@/lib/types';
import { MediaCard } from './MediaCard';
import { useSession } from './useSession';

/**
 * Halaman utama (katalog publik).
 * Saat pertama dibuka: GET /media, lalu tampilkan kartu-kartunya.
 * Filter cuma menambah ?search=...&type=... ke request yang sama.
 */
export function HomeView() {
  const { role, name, ready } = useSession();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(false); // "berhasil keluar"
  const [filtering, setFiltering] = useState(false);

  async function loadMedia(searchValue: string, typeValue: string) {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (searchValue.trim()) qs.set('search', searchValue.trim());
      if (typeValue === 'movie' || typeValue === 'song') qs.set('type', typeValue);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      const res = await apiFetch<Collection<Media>>(`/media${suffix}`);
      setItems(res.data ?? []);
      setFiltering(Boolean(searchValue.trim() || typeValue));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Katalog gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // /?keluar=1 dikirim setelah logout.
    const q = new URLSearchParams(window.location.search);
    if (q.get('keluar') === '1') setNotice(true);
    loadMedia('', '');
  }, []);

  function handleFilter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    loadMedia(search, type);
  }

  function handleReset() {
    setSearch('');
    setType('');
    loadMedia('', '');
  }

  const films = items.filter((m) => m.type === 'movie').length;
  const songs = items.filter((m) => m.type === 'song').length;

  return (
    <>
      {notice && (
        <p className="alert alert-ok" role="status">
          <b>Keluar</b> Sesi berakhir dan token sudah dicabut di server. Sampai jumpa lagi.
        </p>
      )}

      <section className="hero">
        <div>
          <p className="eyebrow">Arsip FlipPlay · Katalog Publik</p>
          <h1 className="title">
            Film &amp; lagu, <span className="thin">tercatat</span> rapi.
          </h1>
          <p className="lede">
            {!ready
              ? 'Semua orang bisa menelusuri arsip ini. Masuk dengan akun creator untuk menambah, mengubah, atau menghapus entri.'
              : role === 'guest'
                ? 'Semua orang bisa menelusuri arsip ini. Masuk dengan akun creator untuk menambah, mengubah, atau menghapus entri.'
                : role === 'creator'
                  ? `Halo ${name || 'Creator'}, kamu masuk sebagai creator. Kelola entri baru di Creator Studio.`
                  : `Halo ${name || 'Pengguna'}, kamu masuk sebagai user. Kamu bisa menelusuri seluruh arsip dan membuka Halaman Saya.`}
          </p>
          <div className="form-actions">
            {ready && role === 'guest' && (
              <>
                <Link className="btn" href="/login">
                  Masuk ke arsip
                </Link>
                <Link className="btn btn-ghost" href="/register">
                  Daftar akun user
                </Link>
              </>
            )}
            {ready && role === 'user' && (
              <Link className="btn" href="/user">
                Buka Halaman Saya
              </Link>
            )}
            {ready && role === 'creator' && (
              <>
                <Link className="btn" href="/creator">
                  Buka Creator Studio
                </Link>
                <Link className="btn btn-ghost" href="/creator/tambah">
                  Tambah konten
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-stats" aria-label="Ringkasan katalog">
          <div>
            <b>{loading ? '…' : items.length}</b>
            {filtering ? 'Hasil' : 'Entri'}
          </div>
          {!filtering && !loading && (
            <>
              <div>
                <b>{films}</b>Film
              </div>
              <div>
                <b>{songs}</b>Lagu
              </div>
            </>
          )}
        </div>
      </section>

      <form className="filterbar" role="search" onSubmit={handleFilter}>
        <label className="grow">
          Cari judul
          <input
            type="search"
            name="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="mis. Spider, Taylor, Inception..."
          />
        </label>
        <label>
          Jenis
          <select name="type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Semua</option>
            <option value="movie">Film</option>
            <option value="song">Lagu</option>
          </select>
        </label>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Memuat...' : 'Saring'}
        </button>
        {filtering && (
          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            Reset
          </button>
        )}
      </form>

      {loading ? (
        <div className="skeleton-grid" aria-label="Memuat katalog" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      ) : error ? (
        <div className="alert" role="alert">
          <b>Gagal muat</b>
          <span>
            {error} Pastikan backend Laravel berjalan di <code>./serve.sh</code>.
          </span>
        </div>
      ) : items.length === 0 ? (
        <div className="state">
          <h3>Tidak ada entri</h3>
          {filtering ? (
            <p>
              Tidak ada konten yang cocok dengan saringan ini.{' '}
              <button type="button" className="linkbtn" onClick={handleReset}>
                Lihat semua
              </button>
              .
            </p>
          ) : (
            <p>Arsip masih kosong. Masuk sebagai creator untuk menambah entri pertama.</p>
          )}
        </div>
      ) : (
        <div className="grid">
          {items.map((m) => (
            <MediaCard key={m.id} media={m} href={`/katalog/${m.id}`} />
          ))}
        </div>
      )}
    </>
  );
}
