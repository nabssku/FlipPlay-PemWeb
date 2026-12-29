import type { Metadata } from 'next';
import { Bebas_Neue, Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';

const display = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});
const body = Archivo({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});
const mono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FlipPlay — Arsip Konten',
  description: 'Katalog film dan lagu FlipPlay, dikelola Creator Studio.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SiteHeader />
        <main className="shell">{children}</main>
        <footer className="foot">
          <div className="foot-inner">
            <span>FlipPlay · Arsip Konten</span>
            <span>Laravel JWT · Next.js App Router</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
