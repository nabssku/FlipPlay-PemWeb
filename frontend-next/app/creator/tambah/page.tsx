import type { Metadata } from 'next';
import Link from 'next/link';
import { Guard } from '@/components/Guard';
import { MediaForm } from '@/components/MediaForm';

export const metadata: Metadata = { title: 'Tambah konten — Creator Studio' };

export default function TambahMediaPage() {
  return (
    <Guard role="creator">
      <p className="eyebrow">
        <Link href="/creator" style={{ textDecoration: 'none' }}>
          ← Creator Studio
        </Link>{' '}
        / Entri baru
      </p>
      <h1 className="title" style={{ marginBottom: 8 }}>
        Tambah <span className="thin">Konten</span>
      </h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        Isian yang tidak valid dikembalikan backend sebagai error per field (422) dan
        ditampilkan tepat di bawah kolomnya.
      </p>

      <div className="split">
        <section className="panel" style={{ gridColumn: '1 / -1', maxWidth: 720 }}>
          <h2>
            Formulir konten <small>POST /api/creator/media</small>
          </h2>
          <MediaForm mode="create" />
        </section>
      </div>
    </Guard>
  );
}
