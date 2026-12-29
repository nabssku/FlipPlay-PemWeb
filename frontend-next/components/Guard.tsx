'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getSession } from '@/lib/auth';

/**
 * Route guard sederhana di browser.
 * Bungkus halaman terproteksi dengan komponen ini:
 *
 *   <Guard role="creator"> ...isi halaman... </Guard>
 *
 * Cara kerjanya:
 *  1. belum ada token di localStorage -> dialihkan ke /login?guest=1
 *  2. halaman butuh creator tapi role bukan creator -> /login?ditolak=1
 *  3. lolos -> tampilkan isi halaman
 */
export function Guard({ role, children }: { role: 'user' | 'creator'; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const session = getSession();

    if (!session.token) {
      router.replace(`/login?guest=1&next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (role === 'creator' && session.role !== 'creator') {
      router.replace('/login?ditolak=1');
      return;
    }
    setAllowed(true);
  }, [pathname, role, router]);

  if (!allowed) {
    return (
      <div className="state" aria-busy="true">
        <p className="eyebrow">Memeriksa akses...</p>
      </div>
    );
  }
  return <>{children}</>;
}
