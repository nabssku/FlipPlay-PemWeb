'use client';

import { useEffect, useState } from 'react';
import { AUTH_EVENT, getSession, type Session } from '@/lib/auth';

/**
 * Hook kecil untuk membaca sesi di komponen browser.
 * Awalnya guest (biar sama dengan HTML dari server), lalu setelah halaman
 * siap ia membaca localStorage dan ikut berubah saat login/logout.
 */
export function useSession(): Session & { ready: boolean } {
  const [session, setSession] = useState<Session>({ token: null, role: 'guest', name: null, userId: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSession(getSession());
    sync();
    setReady(true);
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return { ...session, ready };
}
