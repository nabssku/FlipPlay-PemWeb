// Sesi login disimpan di localStorage browser.
// Isinya sama dengan yang dibutuhkan frontend: token JWT, role, dan nama.
// Tidak ada cookie atau server action: semua berjalan di browser.

export const TOKEN_KEY = 'flipplay_token';
export const ROLE_KEY = 'flipplay_role';
export const NAME_KEY = 'flipplay_name';

/** Event kecil supaya header langsung tahu kalau sesi berubah (login/logout). */
export const AUTH_EVENT = 'flipplay-auth';

export type Role = 'guest' | 'user' | 'creator';

export type Session = {
  token: string | null;
  role: Role;
  name: string | null;
};

/** Baca sesi dari localStorage. Saat render di server (belum ada window) anggap guest. */
export function getSession(): Session {
  if (typeof window === 'undefined') return { token: null, role: 'guest', name: null };
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return { token: null, role: 'guest', name: null };
  const role = (localStorage.getItem(ROLE_KEY) as Role) || 'user';
  const name = localStorage.getItem(NAME_KEY);
  return { token, role, name };
}

/** Dipanggil setelah login/register berhasil: simpan token + role dari respons API. */
export function saveSession(token: string, role: string, name: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
  localStorage.setItem(NAME_KEY, name);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** Hapus token + role dari browser. */
export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(NAME_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}
