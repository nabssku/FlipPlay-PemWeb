'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { clearSession } from '@/lib/auth';
import { useSession } from './useSession';
import { NavLinks } from './NavLinks';

/**
 * Menu menyesuaikan role yang sedang login (dibaca dari localStorage):
 *  - guest   : Katalog · Masuk · Daftar
 *  - user    : Katalog · Halaman Saya · Koleksi
 *  - creator : Katalog · Halaman Saya · Koleksi · Creator Studio
 */
export function SiteHeader() {
  const router = useRouter();
  const { token, role, name, ready } = useSession();

  const links =
    role === 'creator'
      ? [
          { href: '/', label: 'Katalog' },
          { href: '/user', label: 'Halaman Saya' },
          { href: '/koleksi', label: 'Koleksi' },
          { href: '/creator', label: 'Creator Studio' },
        ]
      : role === 'user'
        ? [
            { href: '/', label: 'Katalog' },
            { href: '/user', label: 'Halaman Saya' },
            { href: '/koleksi', label: 'Koleksi' },
          ]
        : [
            { href: '/', label: 'Katalog' },
            { href: '/login', label: 'Masuk' },
            { href: '/register', label: 'Daftar' },
          ];

  // Logout: panggil endpoint logout supaya token dicabut server, lalu hapus dari browser.
  async function handleLogout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST', redirectOn401: false });
    } catch {
      // gagal pun, sesi di browser tetap dihapus
    }
    clearSession();
    window.location.href = '/?keluar=1';
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand" aria-label="FlipPlay, kembali ke katalog">
          <b>FlipPlay</b>
          <span>Arsip Konten</span>
        </Link>
        <nav className="topnav" aria-label="Navigasi utama">
          {ready && (
            <>
              <NavLinks links={links} />
              {token && (
                <>
                  <span className="who" title="Role akun yang sedang login">
                    {name || 'Akun'} · <strong>{role}</strong>
                  </span>
                  <button type="button" className="linkbtn" onClick={handleLogout}>
                    Keluar
                  </button>
                </>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
