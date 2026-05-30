'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { format } from 'date-fns';

export default function SalesModule() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const res = await api.get('/loans/sales');
        setLeads(res.data);
      } catch (error) {
        console.error('Error fetching leads:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  if (loading) return <div>Loading sales leads...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales Module</h1>
        <p className="text-secondary mt-1">Manage leads (registered users without active applications).</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registered Leads ({leads.length})</CardTitle>
          <CardDescription>Follow up with these users to encourage loan application.</CardDescription>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <div className="text-center py-8 text-secondary">No leads found. All users have applied for loans!</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-secondary uppercase bg-gray-50/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Registered On</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-4 font-medium text-foreground">{lead.name}</td>
                      <td className="px-4 py-4 text-secondary">{lead.email}</td>
                      <td className="px-4 py-4 text-secondary">{format(new Date(lead.createdAt), 'MMM dd, yyyy')}</td>
                      <td className="px-4 py-4 text-right">
                        <button className="text-primary hover:underline font-medium focus:outline-none">Contact</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
