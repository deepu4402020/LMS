'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function AdminHome() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'Admin' || user.role === 'Sales') router.push('/admin/sales');
      else if (user.role === 'Sanction') router.push('/admin/sanction');
      else if (user.role === 'Disbursement') router.push('/admin/disbursement');
      else if (user.role === 'Collection') router.push('/admin/collection');
    }
  }, [user, loading, router]);

  return <div className="p-8 text-center text-secondary">Loading your module...</div>;
}
