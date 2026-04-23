import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

const fmt = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: currency || 'NGN' }).format(amount);

const statusColor = (status: string) => {
  switch (status) {
    case 'paid': return 'default' as const;
    case 'overdue': return 'destructive' as const;
    default: return 'secondary' as const;
  }
};

const FinancePortalInvoices: React.FC = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const session = (() => {
    try {
      const raw = localStorage.getItem('financePortalSession');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  })();

  useEffect(() => {
    if (!session) { navigate('/finance-portal', { replace: true }); return; }
    if (new Date(session.expiresAt) < new Date()) {
      localStorage.removeItem('financePortalSession');
      navigate('/finance-portal', { replace: true });
      return;
    }
    fetchInvoices(1);
  }, []);

  const fetchInvoices = async (page: number) => {
    setLoading(true);
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/finance-portal-data?view=invoices&page=${page}`;
      const res = await fetch(url, {
        headers: {
          'x-portal-token': session.token,
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '',
        },
      });
      const data = await res.json();
      setInvoices(data.invoices || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet><title>Invoices | Finance Portal</title></Helmet>
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/finance-portal/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Dashboard
            </Button>
            <h1 className="text-xl font-bold text-foreground">All Invoices</h1>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Invoices <span className="text-muted-foreground font-normal">({pagination.total})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : invoices.length === 0 ? (
                <p className="text-muted-foreground text-center py-12">No invoices found.</p>
              ) : (
                <>
                  <div className="space-y-2">
                    {invoices.map((inv: any) => (
                      <Link
                        key={inv.id}
                        to={`/finance-portal/invoices/${inv.id}`}
                        className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{inv.invoice_number || 'Draft'}</p>
                          <div className="flex gap-3 text-sm text-muted-foreground">
                            <span>Issued: {new Date(inv.invoice_date).toLocaleDateString()}</span>
                            <span>Due: {new Date(inv.due_date).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={statusColor(inv.status)}>{inv.status}</Badge>
                          <span className="font-semibold text-foreground min-w-[100px] text-right">
                            {fmt(inv.total_amount || inv.amount, inv.currency)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                  {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                      <Button
                        variant="outline" size="sm"
                        disabled={pagination.page <= 1}
                        onClick={() => fetchInvoices(pagination.page - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" /> Previous
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <Button
                        variant="outline" size="sm"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => fetchInvoices(pagination.page + 1)}
                      >
                        Next <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
};

export default FinancePortalInvoices;
