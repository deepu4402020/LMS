'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Waves, LogOut, LayoutDashboard, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/');
      } else if (user.role !== 'Borrower') {
        router.push('/admin');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-border md:min-h-screen flex flex-col">
        <div className="p-6 border-b border-border flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg text-white">
            <Waves size={20} />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">CreditSea</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <Button variant="ghost" className="w-full justify-start text-secondary hover:text-primary" onClick={() => router.push('/dashboard')}>
            <LayoutDashboard className="mr-3" size={18} />
            My Loans
          </Button>
          <Button variant="ghost" className="w-full justify-start text-secondary hover:text-primary" onClick={() => router.push('/dashboard/apply')}>
            <FileText className="mr-3" size={18} />
            Apply for Loan
          </Button>
        </nav>

        <div className="p-4 border-t border-border">
          <div className="mb-4 px-2">
            <p className="text-sm font-medium text-foreground">{user.name}</p>
            <p className="text-xs text-secondary truncate">{user.email}</p>
          </div>
          <Button variant="outline" className="w-full text-error hover:text-error hover:bg-error/10 border-error/20" onClick={logout}>
            <LogOut className="mr-2" size={16} />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
