'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';

export default function DisbursementModule() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans/disbursement');
      setLoans(res.data);
    } catch (error) {
      console.error('Error fetching disbursement loans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleDisburse = async (id: string) => {
    if (!confirm('Are you sure you want to mark this loan as disbursed?')) return;
    
    setProcessingId(id);
    try {
      await api.post(`/loans/disbursement/${id}`);
      fetchLoans();
    } catch (error) {
      console.error('Error disbursing loan:', error);
      alert('Failed to disburse loan');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div>Loading disbursement module...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Disbursement Module</h1>
        <p className="text-secondary mt-1">Release funds for sanctioned loans.</p>
      </div>

      <div className="grid gap-6">
        {loans.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-secondary">No approved loans waiting for disbursement.</div>
            </CardContent>
          </Card>
        ) : (
          loans.map((loan) => (
            <Card key={loan._id} className="border-l-4 border-l-green-500">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{loan.userId.name}</CardTitle>
                    <CardDescription>{loan.userId.email} • Sanctioned</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">₹{loan.loanAmount.toLocaleString()}</p>
                    <p className="text-xs text-secondary mt-1">Disbursement Amount</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-secondary">
                    Account details would normally be verified here.
                  </div>
                  <Button 
                    onClick={() => handleDisburse(loan._id)}
                    isLoading={processingId === loan._id}
                    disabled={processingId !== null}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Mark as Disbursed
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
