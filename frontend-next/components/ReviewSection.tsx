'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { useSession } from '@/components/useSession';
import type { Collection, Review } from '@/lib/types';

const MIN = 10;
const MAX = 500;

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Bagian review di halaman detail media.
 *  GET    /media/{id}/reviews      -> daftar review + nama pemberi (publik)
 *  POST   /media/{id}/reviews      -> tulis review (wajib login)
 *  PUT    /reviews/{reviewId}      -> ubah review sendiri
 *  DELETE /reviews/{reviewId}      -> hapus review sendiri (dengan konfirmasi)
 */
export function ReviewSection({ mediaId }: { mediaId: number }) {
  const session = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<Collection<Review>>(`/media/${mediaId}/reviews`, {
        redirectOn401: false,
      });
      setReviews(res.data ?? []);
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Review gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [mediaId]);

  useEffect(() => {
    load();
  }, [load]);

  const trimmed = content.trim();
  const tooShort = trimmed.length > 0 && trimmed.length < MIN;
  const mine = reviews.find((r) => session.token && r.user_id === Number(session.userId));
  const canWrite = Boolean(session.token) && !mine;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (trimmed.length < MIN) {
      setFormError(`Isi review minimal ${MIN} karakter (sekarang ${trimmed.length}).`);
      return;
    }
    if (trimmed.length > MAX) {
      setFormError(`Isi review maksimal ${MAX} karakter (sekarang ${trimmed.length}).`);
      return;
    }
    if (trimmed === "Aku ganteng banget") {
          setFormError(`Masakk seee`);
          return;
    }
    setFormError('');
    setSaving(true);
    try {
      await apiFetch(`/media/${mediaId}/reviews`, { method: 'POST', body: { content } });
      setContent('');
      setNotice({ ok: true, text: 'Review berhasil ditambahkan.' });
      await load();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(Object.values(err.fieldErrors).join(', ') || err.message);
        if (err.status === 409) await load();
      } else {
        setFormError('Terjadi kesalahan tak terduga.');
      }
    } finally {
      setSaving(false);
    }
  }

  function startEdit(review: Review) {
    setNotice(null);
    setEditingId(review.id);
    setEditContent(review.content);
  }

  async function handleUpdate(reviewId: number) {
    const value = editContent.trim();
    setNotice(null);
    if (value.length < MIN || value.length > MAX) {
      setNotice({ ok: false, text: `Isi review harus ${MIN} sampai ${MAX} karakter (sekarang ${value.length}).` });
      return;
    }
    setBusyId(reviewId);
    try {
      await apiFetch(`/reviews/${reviewId}`, { method: 'PUT', body: { content: editContent } });
      setEditingId(null);
      setNotice({ ok: true, text: 'Review berhasil diperbarui.' });
      await load();
    } catch (err) {
      if (err instanceof ApiError) {
        setNotice({ ok: false, text: Object.values(err.fieldErrors).join(', ') || err.message });
      } else {
        setNotice({ ok: false, text: 'Terjadi kesalahan tak terduga.' });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(review: Review) {
    if (!window.confirm('Hapus review kamu? Tindakan ini tidak bisa dibatalkan.')) return;
    setNotice(null);
    setBusyId(review.id);
    try {
      await apiFetch(`/reviews/${review.id}`, { method: 'DELETE' });
      setNotice({ ok: true, text: 'Review berhasil dihapus.' });
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotice({ ok: false, text: 'Review sudah tidak ada.' });
        await load();
      } else {
        setNotice({ ok: false, text: err instanceof ApiError ? err.message : 'Terjadi kesalahan tak terduga.' });
      }
    } finally {
      setBusyId(null);
    }
  }

  const editTrimmed = editContent.trim();

  return (
    <section className="panel review-panel" aria-labelledby="review-heading">
      <h2 id="review-heading">
        Review <small>{reviews.length} ulasan</small>
      </h2>

      {notice && (
        <p className={`alert ${notice.ok ? 'alert-ok' : ''}`} role={notice.ok ? 'status' : 'alert'}>
          <b>{notice.ok ? 'Berhasil' : 'Gagal'}</b> {notice.text}
        </p>
      )}

      {loading ? (
        <div className="state" aria-busy="true">
          <p className="eyebrow">Memuat review...</p>
        </div>
      ) : error ? (
        <div className="alert" role="alert">
          <b>Gagal muat</b> {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="state">
          <h3>Belum ada review</h3>
          <p>Jadi yang pertama memberi ulasan untuk konten ini.</p>
        </div>
      ) : (
        <ul className="review-list">
          {reviews.map((review) => {
            const isMine = Boolean(session.token) && review.user_id === Number(session.userId);
            const editing = editingId === review.id;
            return (
              <li key={review.id} className="review-item">
                <div className="review-meta">
                  <strong>{review.user_name || 'Pengguna'}</strong>
                  <span className="mono">
                    {formatDate(review.updated_at)}
                    {review.updated_at !== review.created_at ? ' · diedit' : ''}
                  </span>
                </div>

                {editing ? (
                  <div className="review-edit">
                    <label htmlFor={`edit-review-${review.id}`} className="sr-only">
                      Ubah isi review
                    </label>
                    <textarea
                      id={`edit-review-${review.id}`}
                      rows={3}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      aria-invalid={editTrimmed.length > 0 && (editTrimmed.length < MIN || editTrimmed.length > MAX)}
                    />
                    <div className="review-counter mono">
                      <span className={editTrimmed.length < MIN || editTrimmed.length > MAX ? 'over' : ''}>
                        {editTrimmed.length}/{MAX}
                      </span>
                    </div>
                    <div className="review-actions">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleUpdate(review.id)}
                        disabled={busyId === review.id}
                      >
                        {busyId === review.id ? 'Menyimpan...' : 'Simpan perubahan'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditingId(null)}
                        disabled={busyId === review.id}
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="review-content">{review.content}</p>
                    {isMine && (
                      <div className="review-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(review)}
                          disabled={busyId === review.id}
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(review)}
                          disabled={busyId === review.id}
                        >
                          {busyId === review.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="review-form-wrap">
        {!session.ready ? null : !session.token ? (
          <p className="hint review-login-note">
            Masuk dulu untuk menulis review. Semua pengunjung tetap bisa membaca review di atas.
          </p>
        ) : mine ? (
          <p className="hint review-login-note">
            {mine ? 'Kamu sudah punya review untuk konten ini. Gunakan tombol Ubah atau Hapus di review milikmu.' : 'Masuk dulu untuk menulis review. Semua pengunjung tetap bisa membaca review di atas.'}
          </p>
        ) : (
          <form onSubmit={handleCreate} noValidate>
            <div className="field">
              <label htmlFor="review-content">
                Tulis review <span className="req">*</span>
              </label>
              <textarea
                id="review-content"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Ceritakan pendapatmu tentang konten ini (minimal 10 karakter)"
                maxLength={MAX + 100}
                aria-invalid={tooShort || formError !== ''}
                aria-describedby="review-counter review-error"
              />
              <div id="review-counter" className="review-counter mono">
                <span className={tooShort ? 'over' : ''}>
                  {trimmed.length}/{MAX}
                </span>
                {tooShort && <span> minimal {MIN} karakter</span>}
              </div>
              {formError && (
                <p id="review-error" className="field-error" role="alert">
                  {formError}
                </p>
              )}
            </div>
            <div className="form-actions" style={{ marginTop: 0 }}>
              <button type="submit" className="btn" disabled={saving} aria-busy={saving}>
                {saving ? 'Mengirim...' : 'Kirim review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
