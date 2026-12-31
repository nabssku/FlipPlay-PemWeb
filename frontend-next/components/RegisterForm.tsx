'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { saveSession } from '@/lib/auth';
import type { AuthUser } from '@/lib/types';

type AuthResponse = { access_token: string; user: AuthUser };

export function RegisterForm() {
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
      const res = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: {
          name: String(form.get('name') || '').trim(),
          email: String(form.get('email') || '').trim(),
          password: String(form.get('password') || ''),
          password_confirmation: String(form.get('password_confirmation') || ''),
        },
        redirectOn401: false,
      });

      // Register langsung mengembalikan token; role-nya selalu user.
      saveSession(res.access_token, res.user.role, res.user.name, res.user.id);
      router.push('/user?salam=1');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422) {
          setFieldErrors(err.fieldErrors);
          setMessage('Periksa kembali isian yang ditandai.');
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
        <label htmlFor="name">
          Nama <span className="req">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Nama lengkap"
          required
          aria-invalid={fieldErrors.name ? 'true' : undefined}
        />
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
      </div>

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

      <div className="field-row">
        <div className="field">
          <label htmlFor="password">
            Password <span className="req">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 karakter"
            required
            aria-invalid={fieldErrors.password ? 'true' : undefined}
          />
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>
        <div className="field">
          <label htmlFor="password_confirmation">
            Ulangi password <span className="req">*</span>
          </label>
          <input
            id="password_confirmation"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            placeholder="Ketik ulang"
            required
          />
          {fieldErrors.password_confirmation && (
            <p className="field-error">{fieldErrors.password_confirmation}</p>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Mendaftarkan...' : 'Daftar sebagai user'}
        </button>
        <Link href="/login" className="btn btn-ghost">
          Sudah punya akun
        </Link>
      </div>
    </form>
  );
}
