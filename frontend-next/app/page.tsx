import type { Metadata } from 'next';
import { HomeView } from '@/components/HomeView';

export const metadata: Metadata = {
  title: 'FlipPlay — Arsip Konten',
  description: 'Katalog film dan lagu FlipPlay, dikelola Creator Studio.',
};

export default function HomePage() {
  return <HomeView />;
}
