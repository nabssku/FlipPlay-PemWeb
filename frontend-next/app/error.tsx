'use client';

import Link from 'next/link';

/**
 * Penangkap error level halaman: apa pun yang gagal (API mati, 500, dsb.)
 * tampil sebagai pesan yang jelas, bukan layar crash bawaan Next.js.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="state" role="alert">
      <p className="eyebrow vermilion">Terjadi gangguan</p>
      <h3>Halaman ini tidak bisa ditampilkan</h3>
      <p>
        {error.message || 'Permintaan ke server API gagal.'} Coba muat ulang; kalau masih
        berlanjut, pastikan backend berjalan dan alamat API di <code>.env.local</code> benar.
      </p>
      <div className="form-actions" style={{ justifyContent: 'center' }}>
        <button type="button" className="btn" onClick={() => reset()}>
          Coba lagi
        </button>
        <Link href="/" className="btn btn-ghost">
          Ke katalog
        </Link>
      </div>
    </div>
  );
}
