'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { Collection, Media } from '@/lib/types';

/**
 * Halaman /koleksi (role user dan creator).
 * Koleksi milik AKUN yang sedang login — backend membaca identitas dari token,
 * jadi tidak ada parameter pengguna di URL dan tidak ada pilihan akun lain.
 * Alurnya:
 *  1. GET /koleksi + GET /media -> daftar koleksi saya dan katalog
 *  2. tombol Tambah -> POST /koleksi { media_id }
 *     tombol Hapus  -> DELETE /koleksi/{mediaId}
 */
export function KoleksiView() {
  const [items, setItems] = useState<Media[]>([]);
  const [koleksi, setKoleksi] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const loadKoleksi = useCallback(async () => {
    const res = await apiFetch<Collection<Media>>('/koleksi');
    setKoleksi(res.data ?? []);
  }, []);

  useEffect(() => {
    Promise.all([
      apiFetch<Collection<Media>>('/media'),
      apiFetch<Collection<Media>>('/koleksi'),
    ])
      .then(([m, k]) => {
        setItems(m.data ?? []);
        setKoleksi(k.data ?? []);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Koleksi gagal dimuat.');
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(media: Media) {
    setBusyId(media.id);
    setMessage(null);
    try {
      await apiFetch('/koleksi', { method: 'POST', body: { media_id: media.id } });
      setKoleksi((list) => [...list, media]);
      setMessage({ ok: true, text: `'${media.title}' berhasil ditambahkan ke koleksi.` });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          // ternyata sudah ada di koleksi (mis. dari tab lain) -> segarkan daftar
          loadKoleksi().catch(() => {});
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
    setBusyId(media.id);
    setMessage(null);
    try {
      await apiFetch(`/koleksi/${media.id}`, { method: 'DELETE' });
      setKoleksi((list) => list.filter((m) => m.id !== media.id));
      setMessage({ ok: true, text: `'${media.title}' dihapus dari koleksi.` });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 404) loadKoleksi().catch(() => {}); // sudah tidak ada -> segarkan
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

  if (error && items.length === 0) {
    return (
      <div className="alert" role="alert">
        <b>Gagal muat</b> {error}
      </div>
    );
  }

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Koleksi Media · Milik akun yang login</p>
          <h1 className="title">
            Koleksi <span className="thin">Saya</span>
          </h1>
          <p className="lede">
            Tambahkan film atau lagu dari katalog ke koleksi pribadimu, lalu hapus lagi kalau
            tidak perlu. Koleksi terikat ke akun yang sedang login lewat{' '}
            <span className="mono">/api/koleksi</span> — akun lain tidak bisa melihat atau
            mengubahnya.
          </p>
        </div>
        <div className="hero-stats">
          <div>
            <b>{koleksi.length}</b>Media di koleksi saya
          </div>
          <div>
            <b>{items.length}</b>Entri katalog
          </div>
        </div>
      </section>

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
                            {ada ? ' · ada di koleksi saya' : ''}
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
                            disabled={busyId !== null}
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
  );
}
