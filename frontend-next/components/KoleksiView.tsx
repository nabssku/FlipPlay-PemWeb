'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { Collection, Media, Pengguna } from '@/lib/types';

const PENGGUNA_KEY = 'flipplay_pengguna'; // ingat pengguna terakhir yang dipilih

/**
 * Halaman /koleksi (role user dan creator).
 * Koleksi media dimiliki oleh data "pengguna" (tabel penggunas), bukan akun login.
 * Alurnya:
 *  1. GET /penggunas + GET /media -> pilih pengguna yang koleksinya mau dikelola
 *  2. GET /penggunas/{id}/koleksi -> daftar media milik pengguna itu
 *  3. tombol Tambah -> POST /penggunas/{id}/koleksi { media_id }
 *     tombol Hapus  -> DELETE /penggunas/{id}/koleksi/{mediaId}
 */
export function KoleksiView() {
  const [penggunas, setPenggunas] = useState<Pengguna[]>([]);
  const [penggunaId, setPenggunaId] = useState<number | null>(null);
  const [items, setItems] = useState<Media[]>([]);
  const [koleksi, setKoleksi] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingKoleksi, setLoadingKoleksi] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const loadKoleksi = useCallback(async (id: number) => {
    setLoadingKoleksi(true);
    setError('');
    try {
      const res = await apiFetch<Collection<Media>>(`/penggunas/${id}/koleksi`);
      setKoleksi(res.data ?? []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Koleksi gagal dimuat.');
    } finally {
      setLoadingKoleksi(false);
    }
  }, []);

  useEffect(() => {
    Promise.all([
      apiFetch<Collection<Pengguna>>('/penggunas'),
      apiFetch<Collection<Media>>('/media'),
    ])
      .then(([p, m]) => {
        const list = p.data ?? [];
        setPenggunas(list);
        setItems(m.data ?? []);
        const saved = Number(localStorage.getItem(PENGGUNA_KEY));
        const initial = list.find((x) => x.id === saved)?.id ?? list[0]?.id ?? null;
        setPenggunaId(initial);
        if (initial) return loadKoleksi(initial);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Data koleksi gagal dimuat.');
      })
      .finally(() => setLoading(false));
  }, [loadKoleksi]);

  function handlePenggunaChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = Number(e.target.value);
    setPenggunaId(id);
    setMessage(null);
    localStorage.setItem(PENGGUNA_KEY, String(id));
    loadKoleksi(id);
  }

  async function handleAdd(media: Media) {
    if (!penggunaId) return;
    setBusyId(media.id);
    setMessage(null);
    try {
      await apiFetch(`/penggunas/${penggunaId}/koleksi`, {
        method: 'POST',
        body: { media_id: media.id },
      });
      setKoleksi((list) => [...list, media]);
      setMessage({ ok: true, text: `'${media.title}' berhasil ditambahkan ke koleksi.` });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          // ternyata sudah ada di koleksi (mis. dari tab lain) -> segarkan daftar
          loadKoleksi(penggunaId);
          setMessage({ ok: false, text: err.message });
        } else if (err.status === 422) {
          const detail = Object.values(err.fieldErrors).join(', ');
          setMessage({ ok: false, text: detail || err.message });
        } else {
          setMessage({ ok: false, text: err.message });
        }
      } else {
        setMessage({ ok: false, text: 'Terjadi kesalahan tak terduga.' });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(media: Media) {
    if (!penggunaId) return;
    setBusyId(media.id);
    setMessage(null);
    try {
      await apiFetch(`/penggunas/${penggunaId}/koleksi/${media.id}`, { method: 'DELETE' });
      setKoleksi((list) => list.filter((m) => m.id !== media.id));
      setMessage({ ok: true, text: `'${media.title}' dihapus dari koleksi.` });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 404) loadKoleksi(penggunaId); // sudah tidak ada -> segarkan
        setMessage({ ok: false, text: err.message });
      } else {
        setMessage({ ok: false, text: 'Terjadi kesalahan tak terduga.' });
      }
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="state" aria-busy="true">
        <p className="eyebrow">Memuat koleksi...</p>
        <div className="skeleton" style={{ height: 140, marginTop: 16 }} />
      </div>
    );
  }

  if (error && penggunas.length === 0) {
    return (
      <div className="alert" role="alert">
        <b>Gagal muat</b> {error}
      </div>
    );
  }

  const pengguna = penggunas.find((p) => p.id === penggunaId) || null;
  const jumlahKoleksi = koleksi.length;

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Koleksi Media · Role user &amp; creator</p>
          <h1 className="title">
            Koleksi <span className="thin">Pengguna</span>
          </h1>
          <p className="lede">
            Tambahkan film atau lagu dari katalog ke koleksi seorang pengguna, lalu hapus lagi
            kalau tidak perlu. Datanya tersimpan lewat endpoint{' '}
            <span className="mono">/api/penggunas/&#123;id&#125;/koleksi</span>.
          </p>
        </div>
        <div className="hero-stats">
          <div>
            <b>{loadingKoleksi ? '…' : jumlahKoleksi}</b>Media di koleksi
          </div>
          <div>
            <b>{items.length}</b>Entri katalog
          </div>
        </div>
      </section>

      {penggunas.length === 0 ? (
        <div className="state">
          <h3>Belum ada pengguna</h3>
          <p>
            Koleksi butuh data pengguna dulu. Buat lewat Postman/Bruno (
            <span className="mono">POST /api/penggunas</span>) atau jalankan{' '}
            <span className="mono">php artisan db:seed</span>.
          </p>
        </div>
      ) : (
        <>
          <div className="filterbar">
            <label>
              Koleksi milik pengguna
              <select
                name="pengguna"
                value={penggunaId ?? ''}
                onChange={handlePenggunaChange}
                disabled={busyId !== null}
              >
                {penggunas.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} · {p.name} ({p.email})
                  </option>
                ))}
              </select>
            </label>
            {pengguna && (
              <span className="mono" style={{ color: 'var(--ink-soft)', paddingBottom: 10 }}>
                koleksi: {jumlahKoleksi} media
              </span>
            )}
          </div>

          {message && (
            <p className={`alert ${message.ok ? 'alert-ok' : ''}`} role={message.ok ? 'status' : 'alert'}>
              <b>{message.ok ? 'Berhasil' : 'Gagal'}</b> {message.text}
            </p>
          )}
          {error && (
            <div className="alert" role="alert">
              <b>Gagal muat</b> {error}
            </div>
          )}

          <section className="panel">
            <h2>
              Katalog media <small>{items.length} entri</small>
            </h2>
            {items.length === 0 ? (
              <div className="state">
                <h3>Katalog kosong</h3>
                <p>Belum ada media yang bisa ditambahkan ke koleksi.</p>
              </div>
            ) : (
              <table className="ledger">
                <tbody>
                  {items.map((m) => {
                    const ada = koleksi.some((k) => k.id === m.id);
                    const busy = busyId === m.id;
                    return (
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
                                {ada ? ' · ada di koleksi' : ''}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="acts">
                            <Link href={`/katalog/${m.id}`} className="btn btn-ghost btn-sm">
                              Lihat
                            </Link>
                            {ada ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleRemove(m)}
                                disabled={busyId !== null}
                                aria-busy={busy}
                                aria-label={`Hapus ${m.title} dari koleksi`}
                              >
                                {busy ? 'Menghapus...' : 'Hapus dari koleksi'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => handleAdd(m)}
                                disabled={busyId !== null || loadingKoleksi}
                                aria-busy={busy}
                                aria-label={`Tambah ${m.title} ke koleksi`}
                              >
                                {busy ? 'Menambahkan...' : 'Tambah ke koleksi'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </>
  );
}
