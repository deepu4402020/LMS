'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

export default function DashboardHome() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const res = await api.get('/loans/my-loans');
        setLoans(res.data);
      } catch (error) {
        console.error('Error fetching loans:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
      case 'APPLIED': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'APPROVED': return 'bg-green-100 text-green-800 border-green-200';
      case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200';
      case 'DISBURSED': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CLOSED': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return <div>Loading your loans...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Loans</h1>
        <p className="text-secondary mt-1">View and manage your loan applications.</p>
      </div>

      {loans.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No loans found</h3>
            <p className="text-secondary mb-6">You haven't applied for any loans yet.</p>
            <Button onClick={() => router.push('/dashboard/apply')}>Apply for a Loan</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {loans.map((loan) => (
            <Card key={loan._id} className="relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardDescription>Applied on {format(new Date(loan.createdAt), 'MMM dd, yyyy')}</CardDescription>
                    <CardTitle className="mt-1">₹{loan.loanAmount.toLocaleString()}</CardTitle>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusColor(loan.status)}`}>
                    {loan.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                  <div>
                    <p className="text-secondary">Tenure</p>
                    <p className="font-medium text-foreground">{loan.tenureDays} days</p>
                  </div>
                  <div>
                    <p className="text-secondary">Interest Rate</p>
                    <p className="font-medium text-foreground">{loan.interestRate}% p.a.</p>
                  </div>
                  <div>
                    <p className="text-secondary">Total Repayment</p>
                    <p className="font-medium text-foreground">₹{Math.round(loan.totalRepayment).toLocaleString()}</p>
                  </div>
                </div>
                {loan.status === 'REJECTED' && loan.rejectionReason && (
                  <div className="mt-4 p-3 bg-error/10 border border-error/20 rounded-lg">
                    <p className="text-sm text-error font-medium">Rejection Reason:</p>
                    <p className="text-sm text-error/80 mt-1">{loan.rejectionReason}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
