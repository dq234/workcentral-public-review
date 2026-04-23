import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { DollarSign, FileText, AlertTriangle, CheckCircle, LogOut, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StatementData {
  clientName: string;
  clientEmail: string;
  currency: string;
  summary: {
    totalInvoiced: number;
    totalPaid: number;
    totalOutstanding: number;
    totalOverdue: number;
    invoiceCount: number;
  };
  recentInvoices: any[];
}

function usePortalSession() {
  const navigate = useNavigate();
  const raw = localStorage.getItem('financePortalSession');
  if (!raw) {
    navigate('/finance-portal', { replace: true });
    return null;
  }
  try {
    const session = JSON.parse(raw);
    if (new Date(session.expiresAt) < new Date()) {
      localStorage.removeItem('financePortalSession');
      navigate('/finance-portal', { replace: true });
      return null;
    }
    return session;
  } catch {
    navigate('/finance-portal', { replace: true });
    return null;
  }
}

const fmt = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: currency || 'NGN' }).format(amount);

const statusColor = (status: string) => {
  switch (status) {
    case 'paid': return 'default';
    case 'overdue': return 'destructive';
    case 'pending': case 'sent': return 'secondary';
    default: return 'outline';
  }
};

const FinancePortalDashboard: React.FC = () => {
  const session = usePortalSession();
  const navigate = useNavigate();
  const [data, setData] = useState<StatementData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    // supabase.functions.invoke doesn't support GET with query params well, use fetch
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/finance-portal-data?view=statement`;
    fetch(url, {
      headers: {
        'x-portal-token': session.token,
        'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '',
      },
    })
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { console.error(e); setLoading(false); });
  }, [session]);

  const handleLogout = () => {
    localStorage.removeItem('financePortalSession');
    navigate('/finance-portal', { replace: true });
  };

  if (!session) return null;

  return (
    <>
      <Helmet><title>Dashboard | Finance Portal</title></Helmet>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground">Finance Portal</h1>
              <p className="text-sm text-muted-foreground">{session.clientName}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link to="/finance-portal/invoices">
                  <FileText className="h-4 w-4 mr-1" /> All Invoices
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : data?.summary ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10"><DollarSign className="h-5 w-5 text-primary" /></div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Invoiced</p>
                        <p className="text-xl font-bold text-foreground">{fmt(data.summary.totalInvoiced, data.currency)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-500/10"><CheckCircle className="h-5 w-5 text-green-600" /></div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Paid</p>
                        <p className="text-xl font-bold text-foreground">{fmt(data.summary.totalPaid, data.currency)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-yellow-500/10"><FileText className="h-5 w-5 text-yellow-600" /></div>
                      <div>
                        <p className="text-sm text-muted-foreground">Outstanding</p>
                        <p className="text-xl font-bold text-foreground">{fmt(data.summary.totalOutstanding, data.currency)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-destructive/10"><AlertTriangle className="h-5 w-5 text-destructive" /></div>
                      <div>
                        <p className="text-sm text-muted-foreground">Overdue</p>
                        <p className="text-xl font-bold text-foreground">{fmt(data.summary.totalOverdue, data.currency)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Invoices */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Recent Invoices</CardTitle>
                  <Button variant="link" size="sm" asChild>
                    <Link to="/finance-portal/invoices">View All <ArrowRight className="h-4 w-4 ml-1" /></Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {data.recentInvoices.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No invoices found.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.recentInvoices.map((inv: any) => (
                        <Link
                          key={inv.id}
                          to={`/finance-portal/invoices/${inv.id}`}
                          className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                        >
                          <div>
                            <p className="font-medium text-foreground">{inv.invoice_number || 'Draft'}</p>
                            <p className="text-sm text-muted-foreground">{new Date(inv.invoice_date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right flex items-center gap-3">
                            <Badge variant={statusColor(inv.status)}>{inv.status}</Badge>
                            <span className="font-semibold text-foreground">{fmt(inv.total_amount || inv.amount, inv.currency)}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Unable to load statement data.</p>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </>
  );
};

export default FinancePortalDashboard;
