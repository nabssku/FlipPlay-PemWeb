import type { Metadata } from 'next';
import { Guard } from '@/components/Guard';
import { KoleksiView } from '@/components/KoleksiView';

export const metadata: Metadata = { title: 'Koleksi Media — FlipPlay' };

export default function KoleksiPage() {
  return (
    <Guard role="user">
      <KoleksiView />
    </Guard>
  );
}
