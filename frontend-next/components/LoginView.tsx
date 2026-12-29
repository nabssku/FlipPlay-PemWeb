'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearSession, getSession } from '@/lib/auth';
import { LoginForm } from './LoginForm';

/**
 * Isi halaman /login. Pesan (expired / ditolak / guest) dibaca dari alamat
 * halaman, mis. /login?expired=1, karena pengalihan dari apiFetch & Guard
 * membawa tanda itu di URL.
 */
export function LoginView() {
  const router = useRouter();
  const [flags, setFlags] = useState({ expired: false, ditolak: false, guest: false });
  const [next, setNext] = useState<string | undefined>(undefined);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const f = {
      expired: q.get('expired') === '1',
      ditolak: q.get('ditolak') === '1',
      guest: q.get('guest') === '1',
    };
    setFlags(f);
    const n = q.get('next') || undefined;
    setNext(n);

    // Sudah login? Tidak perlu melihat form lagi: langsung ke halaman role-nya.
    if (f.expired) clearSession();
    const session = getSession();
    if (session.token && !f.ditolak) {
      router.replace(session.role === 'creator' ? '/creator' : '/user');
    }
  }, [router]);

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="eyebrow">Arsip FlipPlay · Pintu Masuk</p>
        <h1 className="title">Masuk</h1>
        <p className="hint">
          Token JWT dari respons API disimpan di localStorage browser, lalu dilampirkan ke
          setiap request ke route terproteksi lewat apiFetch.
        </p>

        {flags.expired && (
          <p className="alert" role="alert">
            <b>Sesi berakhir</b> Token kamu sudah kedaluwarsa atau tidak valid lagi. Silakan
            masuk kembali untuk melanjutkan.
          </p>
        )}
        {flags.ditolak && (
          <p className="alert" role="alert">
            <b>Akses ditolak</b> Akun dengan role <code>user</code> tidak punya hak membuka
            Creator Studio. Masuk dengan akun creator untuk mengelola konten.
          </p>
        )}
        {flags.guest && (
          <p className="alert" role="alert">
            <b>Perlu masuk</b> Halaman yang kamu buka hanya untuk pengguna yang sudah login.
          </p>
        )}

        <LoginForm next={next} />

        <p className="auth-alt">
          Belum punya akun? <Link href="/register">Daftar sebagai user</Link>
        </p>

        <div className="demo-note">
          <b>AKUN DEMO</b>
          <br />
          creator: creator@flipplay.test / creator123
          <br />
          user: user@flipplay.test / rahasia123
        </div>
      </div>
    </div>
  );
}
