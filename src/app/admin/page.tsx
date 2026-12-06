import type { Metadata } from 'next';
import { AdminOrders } from '@/components/admin/AdminOrders';

export const metadata: Metadata = {
  title: 'Bestellingen',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminOrders />;
}
