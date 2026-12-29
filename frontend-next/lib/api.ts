// Konfigurasi API terpusat.
// Base URL dibaca dari environment variable NEXT_PUBLIC_API_URL (lihat .env.local).
// Awalan NEXT_PUBLIC_ wajib supaya nilainya boleh dibaca kode yang jalan di browser.
import { clearSession, getSession } from './auth';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';


export class ApiError extends Error {
  status: number;
  payload: any;

  constructor(status: number, payload: any) {
    super(payload?.message || `Request gagal (${status})`);
    this.status = status;
    this.payload = payload || {};
  }

  /** Pesan error validasi per field: { title: ['Judul wajib diisi'], ... } */
  get fieldErrors(): Record<string, string> {
    const errors = this.payload?.errors as Record<string, string[]> | undefined;
    if (!errors) return {};
    return Object.fromEntries(
      Object.entries(errors).map(([field, msgs]) => [field, msgs.join(', ')]),
    );
  }
}

type Options = {
  method?: string;
  body?: any; // object -> dikirim sebagai JSON; FormData -> dikirim apa adanya (upload file)
  redirectOn401?: boolean; // false saat login (401 = password salah, bukan sesi habis)
};


export async function apiFetch<T = any>(path: string, opts: Options = {}): Promise<T> {
  const { method = 'GET', body, redirectOn401 = true } = opts;

  const { token } = getSession();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // browser mengisi sendiri header multipart + boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, { message: 'Tidak bisa menghubungi server API. Pastikan backend berjalan.' });
  }

  const text = await res.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  // 401 = token kedaluwarsa / sudah logout / rusak -> satu penanganan untuk semua halaman.
  if (res.status === 401 && redirectOn401) {
    clearSession();
    window.location.href = '/login?expired=1';
  }

  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
