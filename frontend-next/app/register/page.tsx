import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from '@/components/RegisterForm';

export const metadata: Metadata = { title: 'Daftar — FlipPlay' };

export default function RegisterPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="eyebrow">Arsip FlipPlay · Akun Baru</p>
        <h1 className="title">Daftar</h1>
        <p className="hint">
          Akun baru selalu ber-role <strong>user</strong>. Kolom role di request diabaikan
          backend; akun creator hanya dibuat lewat seeder.
        </p>
        <RegisterForm />
        <p className="auth-alt">
          Sudah punya akun? <Link href="/login">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}
