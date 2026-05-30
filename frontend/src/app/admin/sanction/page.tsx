'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';

export default function SanctionModule() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans/sanction');
      setLoans(res.data);
    } catch (error) {
      console.error('Error fetching sanction loans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleAction = async (id: string, action: 'APPROVE' | 'REJECT') => {
    let reason = '';
    if (action === 'REJECT') {
      reason = prompt('Please enter rejection reason:') || '';
      if (!reason) return; // Cancelled
    }

    setProcessingId(id);
    try {
      await api.post(`/loans/sanction/${id}`, { action, reason });
      fetchLoans(); // Refresh list
    } catch (error) {
      console.error(`Error processing ${action}:`, error);
      alert('Failed to process loan');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div>Loading sanction module...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Sanction Module</h1>
        <p className="text-secondary mt-1">Review applied loans and approve or reject them.</p>
      </div>

      <div className="grid gap-6">
        {loans.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-secondary">No pending loan applications to sanction.</div>
            </CardContent>
          </Card>
        ) : (
          loans.map((loan) => (
            <Card key={loan._id}>
              <CardHeader className="border-b border-border bg-gray-50/30">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{loan.userId.name}</CardTitle>
                    <CardDescription>{loan.userId.email} • Applied on {format(new Date(loan.createdAt), 'MMM dd, yyyy')}</CardDescription>
                  </div>
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">
                    {loan.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm mb-6">
                  <div>
                    <p className="text-secondary mb-1">Loan Amount</p>
                    <p className="font-semibold text-lg">₹{loan.loanAmount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-secondary mb-1">Tenure</p>
                    <p className="font-medium text-foreground">{loan.tenureDays} days</p>
                  </div>
                  <div>
                    <p className="text-secondary mb-1">Monthly Salary</p>
                    <p className="font-medium text-foreground">₹{loan.monthlySalary.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-secondary mb-1">Total Repayment</p>
                    <p className="font-medium text-foreground">₹{Math.round(loan.totalRepayment).toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
                  <a href={`http://127.0.0.1:5001${loan.salarySlipUrl}`} target="_blank" rel="noreferrer" className="text-primary text-sm hover:underline font-medium flex items-center mr-auto">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                    View Salary Slip
                  </a>
                  <Button 
                    variant="danger" 
                    onClick={() => handleAction(loan._id, 'REJECT')}
                    isLoading={processingId === loan._id}
                    disabled={processingId !== null}
                  >
                    Reject
                  </Button>
                  <Button 
                    onClick={() => handleAction(loan._id, 'APPROVE')}
                    isLoading={processingId === loan._id}
                    disabled={processingId !== null}
                    className="bg-accent hover:bg-accent/90"
                  >
                    Approve
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
