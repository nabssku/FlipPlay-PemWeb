import type { Metadata } from 'next';
import { KatalogDetail } from '@/components/KatalogDetail';

export const metadata: Metadata = { title: 'Detail konten — FlipPlay' };

export default async function KatalogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <KatalogDetail id={id} />;
}
