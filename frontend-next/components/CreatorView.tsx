'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, ApiError } from '@/lib/api';
import { catalogNo } from '@/lib/media';
import type { Collection, Media } from '@/lib/types';
import { DeleteMedia } from './DeleteMedia';

type Notice = { kind: 'tambah' | 'ubah' | 'hapus' | 'hilang' | 'gagal'; message?: string } | null;

const NOTICE_TEXT: Record<string, { title: string; text: string }> = {
  tambah: { title: 'Tersimpan', text: 'Konten baru masuk arsip dan langsung tampil di katalog.' },
  ubah: { title: 'Diperbarui', text: 'Perubahan konten sudah tersimpan.' },
  hapus: { title: 'Dihapus', text: 'Konten dan sampulnya sudah keluar dari arsip.' },
  hilang: {
    title: 'Tidak ditemukan',
    text: 'Konten itu sudah tidak ada, mungkin dihapus dari sesi lain.',
  },
};

/**
 * Creator Studio (/creator), hanya untuk role creator.
 * Alurnya:
 *  1. Guard memastikan yang membuka benar-benar creator
 *  2. GET /creator/media -> tampilkan daftar
 *  3. tombol Ubah -> /creator/[id]/ubah, Hapus -> DELETE lalu daftar diperbarui
 */
export function CreatorView() {
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<Collection<Media>>('/creator/media');
      setItems(res.data ?? []);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({
          status: err.status,
          message:
            err.status === 403
              ? 'Backend menolak akses: role akun ini bukan creator.'
              : err.message,
        });
      } else {
        setError({ status: 0, message: 'Daftar konten gagal dimuat.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Pesan hasil aksi sebelumnya datang dari alamat halaman, mis. /creator?tambah=1
    const q = new URLSearchParams(window.location.search);
    for (const kind of ['tambah', 'ubah', 'hapus', 'hilang'] as const) {
      if (q.get(kind) === '1') {
        setNotice({ kind });
        window.history.replaceState(null, '', '/creator'); // bersihkan URL
        break;
      }
    }
    loadMedia();
  }, [loadMedia]);

  function handleDeleted(id: number, kind: 'hapus' | 'hilang' | 'gagal', message?: string) {
    if (kind === 'hapus' || kind === 'hilang') {
      setItems((list) => list.filter((m) => m.id !== id));
      setNotice({ kind });
    } else {
      setNotice({ kind: 'gagal', message });
    }
  }

  const noticeText = notice?.kind && notice.kind !== 'gagal' ? NOTICE_TEXT[notice.kind] : null;

  return (
    <>
      <div className="hero">
        <div>
          <p className="eyebrow">Creator Studio · Role creator</p>
          <h1 className="title">
            Meja <span className="thin">Kerja</span> Creator
          </h1>
          <p className="lede">
            Tambah entri baru, perbaiki yang keliru, atau tarik entri dari arsip. Semua aksi di
            sini melewati endpoint <span className="mono">/api/creator/media</span> yang hanya
            bisa diakses role creator.
          </p>
        </div>
        <div className="hero-stats">
          <div>
            <b>{loading ? '…' : items.length}</b>Entri dikelola
          </div>
        </div>
      </div>

      {noticeText && (
        <p className="alert alert-ok" role="status">
          <b>{noticeText.title}</b> {noticeText.text}
        </p>
      )}
      {notice?.kind === 'gagal' && (
        <p className="alert" role="alert">
          <b>Gagal hapus</b> {notice.message}
        </p>
      )}

      {error ? (
        <div className="alert" role="alert">
          <b>{error.status === 403 ? '403 Forbidden' : 'Gagal muat'}</b>
          <span>
            {error.message} {error.status === 403 && <Link href="/user">Kembali ke Halaman Saya</Link>}
          </span>
        </div>
      ) : (
        <div className="split">
          <aside className="panel">
            <h2>
              Aksi cepat <small>creator</small>
            </h2>
            <p className="hint">
              Entri baru dikirim sebagai <span className="mono">FormData</span> supaya berkas
              sampul ikut terunggah.
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              <Link href="/creator/tambah" className="btn">
                + Tambah konten baru
              </Link>
              <Link href="/" className="btn btn-ghost">
                Lihat katalog publik
              </Link>
            </div>
          </aside>

          <section className="panel">
            <h2>
              Daftar konten <small>{items.length} entri</small>
            </h2>
            {loading ? (
              <div aria-busy="true">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 64, marginBottom: 10 }} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="state">
                <h3>Belum ada konten</h3>
                <p>Mulai dari entri pertama lewat tombol tambah.</p>
              </div>
            ) : (
              <table className="ledger">
                <tbody>
                  {items.map((m) => (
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
                              {m.release_year} · {m.creator}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="acts">
                          <Link
                            href={`/creator/${m.id}/ubah`}
                            className="btn btn-ghost btn-sm"
                            aria-label={`Ubah ${m.title}`}
                          >
                            Ubah
                          </Link>
                          <DeleteMedia id={m.id} title={m.title} onDone={handleDeleted} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}
    </>
  );
}
