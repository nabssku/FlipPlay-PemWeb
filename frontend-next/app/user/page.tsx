import type { Metadata } from 'next';
import { Guard } from '@/components/Guard';
import { UserView } from '@/components/UserView';

export const metadata: Metadata = { title: 'Halaman Saya — FlipPlay' };

export default function UserPage() {
  return (
    <Guard role="user">
      <UserView />
    </Guard>
  );
}
