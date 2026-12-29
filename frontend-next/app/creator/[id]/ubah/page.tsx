import type { Metadata } from 'next';
import { EditMediaView } from '@/components/EditMediaView';
import { Guard } from '@/components/Guard';

export const metadata: Metadata = { title: 'Ubah konten — Creator Studio' };

export default async function UbahMediaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Guard role="creator">
      <EditMediaView id={id} />
    </Guard>
  );
}
