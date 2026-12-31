'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { saveSession } from '@/lib/auth';
import type { AuthUser } from '@/lib/types';

type AuthResponse = { access_token: string; user: AuthUser };

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    setSubmitting(true);
    setMessage('');
    setFieldErrors({});

    try {
      const res = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: {
          email: String(form.get('email') || '').trim(),
          password: String(form.get('password') || ''),
        },
        redirectOn401: false, // 401 di sini artinya email/password salah
      });

      // Simpan token + role dari respons API, lalu masuk ke halaman tujuan.
      saveSession(res.access_token, res.user.role, res.user.name, res.user.id);
      router.push(next && next.startsWith('/') ? next : '/');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422) {
          setFieldErrors(err.fieldErrors);
          setMessage('Periksa kembali isian yang ditandai.');
        } else if (err.status === 401) {
          setMessage('Email atau password salah.');
        } else {
          setMessage(err.message);
        }
      } else {
        setMessage('Terjadi kesalahan tak terduga.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {message && (
        <p className="alert" role="alert">
          <b>Gagal</b> {message}
        </p>
      )}

      <div className="field">
        <label htmlFor="email">
          Email <span className="req">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
          aria-invalid={fieldErrors.email ? 'true' : undefined}
        />
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
      </div>

      <div className="field">
        <label htmlFor="password">
          Password <span className="req">*</span>
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          aria-invalid={fieldErrors.password ? 'true' : undefined}
        />
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Memeriksa...' : 'Masuk'}
        </button>
        <Link href="/" className="btn btn-ghost">
          Kembali ke katalog
        </Link>
      </div>
    </form>
  );
}
