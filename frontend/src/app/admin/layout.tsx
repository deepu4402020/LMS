'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Waves, LogOut, Users, FileCheck, Landmark, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/');
      } else if (user.role === 'Borrower') {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const isAdmin = user.role === 'Admin';

  const navItems = [
    { label: 'Sales Module', path: '/admin/sales', icon: <Users size={18} className="mr-3" />, roles: ['Admin', 'Sales'] },
    { label: 'Sanction Module', path: '/admin/sanction', icon: <FileCheck size={18} className="mr-3" />, roles: ['Admin', 'Sanction'] },
    { label: 'Disbursement Module', path: '/admin/disbursement', icon: <Landmark size={18} className="mr-3" />, roles: ['Admin', 'Disbursement'] },
    { label: 'Collection Module', path: '/admin/collection', icon: <ReceiptText size={18} className="mr-3" />, roles: ['Admin', 'Collection'] },
  ];

  const visibleNavItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0a0a0a] text-white border-r border-border/10 md:min-h-screen flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg text-white">
            <Waves size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">CreditSea Ops</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {visibleNavItems.map((item) => (
            <Button
              key={item.path}
              variant="ghost"
              className={`w-full justify-start ${pathname.startsWith(item.path) ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              onClick={() => router.push(item.path)}
            >
              {item.icon}
              {item.label}
            </Button>
          ))}
          {visibleNavItems.length === 0 && (
            <div className="px-4 py-3 text-sm text-gray-500">No modules available</div>
          )}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="mb-4 px-2">
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.role}</p>
          </div>
          <Button variant="outline" className="w-full text-error hover:text-white hover:bg-error/90 border-error/50 bg-transparent" onClick={logout}>
            <LogOut className="mr-2" size={16} />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
