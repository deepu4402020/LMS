'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { format } from 'date-fns';

export default function CollectionModule() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePaymentLoan, setActivePaymentLoan] = useState<string | null>(null);
  
  // Payment Form State
  const [utrNumber, setUtrNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans/collection');
      setLoans(res.data);
    } catch (error) {
      console.error('Error fetching collection loans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handlePaymentSubmit = async (e: React.FormEvent, loanId: string) => {
    e.preventDefault();
    setError('');
    setPaymentLoading(true);

    try {
      const res = await api.post(`/loans/collection/${loanId}/payment`, {
        utrNumber,
        amount: Number(amount),
        date
      });
      
      if (res.data.loanClosed) {
        alert('Payment recorded! The loan is now fully paid and CLOSED.');
      } else {
        alert('Payment recorded successfully.');
      }
      
      setActivePaymentLoan(null);
      setUtrNumber('');
      setAmount('');
      setDate('');
      fetchLoans();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) return <div>Loading collection module...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Collection Module</h1>
        <p className="text-secondary mt-1">Manage active loans and record borrower payments.</p>
      </div>

      <div className="grid gap-6">
        {loans.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-secondary">No disbursed loans to collect payments for.</div>
            </CardContent>
          </Card>
        ) : (
          loans.map((loan) => {
            const outstanding = Math.max(0, loan.totalRepayment - loan.amountPaid);
            const progress = Math.min(100, (loan.amountPaid / loan.totalRepayment) * 100);
            const isClosed = loan.status === 'CLOSED';

            return (
              <Card key={loan._id} className={`overflow-hidden border-l-4 ${isClosed ? 'border-l-gray-400' : 'border-l-purple-500'}`}>
                <CardHeader className="pb-3 bg-gray-50/30">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{loan.userId.name}</CardTitle>
                      <CardDescription>{loan.userId.email}</CardDescription>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${isClosed ? 'bg-gray-100 text-gray-800 border-gray-200' : 'bg-purple-100 text-purple-800 border-purple-200'}`}>
                      {loan.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="grid grid-cols-3 gap-4 text-sm mb-6">
                    <div>
                      <p className="text-secondary">Total Repayment</p>
                      <p className="font-semibold text-foreground">₹{Math.round(loan.totalRepayment).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-secondary">Amount Paid</p>
                      <p className="font-semibold text-green-600">₹{Math.round(loan.amountPaid).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-secondary">Outstanding</p>
                      <p className="font-semibold text-error">₹{Math.round(outstanding).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
                    <div className={`${isClosed ? 'bg-gray-400' : 'bg-primary'} h-2.5 rounded-full`} style={{ width: `${progress}%` }}></div>
                  </div>

                  {!isClosed && activePaymentLoan !== loan._id && (
                    <Button variant="outline" onClick={() => setActivePaymentLoan(loan._id)} className="w-full">
                      Record Payment
                    </Button>
                  )}

                  {!isClosed && activePaymentLoan === loan._id && (
                    <form onSubmit={(e) => handlePaymentSubmit(e, loan._id)} className="mt-4 p-4 bg-gray-50 border border-border rounded-lg space-y-4">
                      <h4 className="font-medium text-foreground">New Payment Entry</h4>
                      {error && <div className="text-sm text-error">{error}</div>}
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>UTR Number</Label>
                          <Input required value={utrNumber} onChange={e => setUtrNumber(e.target.value)} placeholder="e.g. UTR123456789" />
                        </div>
                        <div className="space-y-2">
                          <Label>Amount (₹)</Label>
                          <Input required type="number" min="1" max={outstanding + 1} value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" />
                        </div>
                        <div className="space-y-2">
                          <Label>Date of Payment</Label>
                          <Input required type="date" value={date} onChange={e => setDate(e.target.value)} />
                        </div>
                      </div>
                      
                      <div className="flex gap-3 justify-end">
                        <Button type="button" variant="ghost" onClick={() => setActivePaymentLoan(null)}>Cancel</Button>
                        <Button type="submit" isLoading={paymentLoading}>Save Payment</Button>
                      </div>
                    </form>
                  )}
                  
                  {loan.payments && loan.payments.length > 0 && (
                     <div className="mt-6">
                       <h5 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Payment History</h5>
                       <ul className="text-sm space-y-2">
                         {loan.payments.map((p: any) => (
                           <li key={p._id} className="flex justify-between items-center bg-white p-2 border border-border rounded">
                             <div className="flex items-center gap-3">
                               <span className="font-mono text-xs text-secondary">{p.utrNumber}</span>
                               <span className="text-xs text-gray-500">{format(new Date(p.date), 'MMM dd, yyyy')}</span>
                             </div>
                             <span className="font-medium text-green-600">+ ₹{p.amount.toLocaleString()}</span>
                           </li>
                         ))}
                       </ul>
                     </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
