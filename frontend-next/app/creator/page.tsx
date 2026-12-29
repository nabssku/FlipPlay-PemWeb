import type { Metadata } from 'next';
import { CreatorView } from '@/components/CreatorView';
import { Guard } from '@/components/Guard';

export const metadata: Metadata = { title: 'Creator Studio — FlipPlay' };

export default function CreatorPage() {
  return (
    <Guard role="creator">
      <CreatorView />
    </Guard>
  );
}
