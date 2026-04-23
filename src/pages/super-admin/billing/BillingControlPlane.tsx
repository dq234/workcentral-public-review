/**
 * Billing Control Plane - Super Admin
 * Zoho-grade billing intelligence dashboard
 */

import React from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Package, Ticket, ArrowLeftRight, RefreshCw, FileText,
  CreditCard, TrendingUp, TrendingDown, AlertTriangle,
  DollarSign, Users, BarChart3, Activity, Layers,
  Building2, Laptop, Calendar, CheckCircle2, Clock, XCircle
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useSuperAdminBillingControlPlane } from '@/hooks/super-admin/useSuperAdminBillingControlPlane';
import { useBillingDashboardMetrics } from '@/hooks/super-admin/useBillingDashboardMetrics';
import BillingPlansEditor from './BillingPlansEditor';
import BillingCouponsManager from './BillingCouponsManager';
import BillingRefundsManager from './BillingRefundsManager';
import { formatNGN } from '@/lib/billing/proration';

const navItems = [
  { path: 'plans', label: 'Plans', icon: Package },
  { path: 'coupons', label: 'Coupons', icon: Ticket },
  { path: 'proration', label: 'Proration', icon: ArrowLeftRight },
  { path: 'refunds', label: 'Refunds', icon: RefreshCw },
  { path: 'invoices', label: 'Invoices', icon: FileText },
];

const SOURCE_LABELS: Record<string, string> = {
  booking: 'Bookings',
  subscription: 'Subscriptions',
  virtual_office: 'Virtual Office',
  finance: 'Finance',
  coworking: 'Coworking',
  private_office: 'Private Office',
};

const PIE_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--chart-2, 160 60% 45%))',
  'hsl(var(--chart-3, 30 80% 55%))',
  'hsl(var(--chart-4, 280 65% 60%))',
  'hsl(var(--chart-5, 200 70% 50%))',
  'hsl(var(--destructive))',
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  virtual_office: Building2,
  private_office: Building2,
  private_office_canonical: Building2,
  coworking: Laptop,
  resource_booking: Calendar,
};

function MetricSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-40 mt-1" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-24" />
      </CardContent>
    </Card>
  );
}

function BillingOverview() {
  const { saasMetrics, isLoading: controlPlaneLoading } = useSuperAdminBillingControlPlane();
  const {
    revenue, trend, sources, lifecycle, entitlements,
    arpu, ltv, isLoading: metricsLoading,
  } = useBillingDashboardMetrics();

  const isLoading = controlPlaneLoading || metricsLoading;
  const totalMRR = saasMetrics?.totalMRR || 0;
  const totalARR = saasMetrics?.totalARR || 0;

  const pieData = sources
    .filter(s => s.total > 0)
    .map(s => ({
      name: SOURCE_LABELS[s.source] || s.source,
      value: s.total,
      count: s.count,
    }));

  const entitlementData = entitlements.map(e => ({
    name: (SOURCE_LABELS[e.service_type] || e.service_type).replace(/_/g, ' '),
    active: e.active,
    expired: e.expired,
    pending: e.pending,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Billing Control Plane</h1>
          <p className="text-muted-foreground">
            Enterprise billing intelligence &amp; management
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          Live from DB
        </Badge>
      </div>

      {/* Row 1: Net Revenue + Receivable Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Net Revenue — large card with chart */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                Net Revenue
              </CardDescription>
              <Badge variant="secondary" className="text-xs">Last 12 months</Badge>
            </div>
            <CardTitle className="text-3xl font-mono text-foreground">
              {isLoading ? <Skeleton className="h-9 w-48" /> : formatNGN(revenue?.totalRevenue || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {isLoading ? (
              <Skeleton className="h-[160px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} className="fill-muted-foreground" />
                  <Tooltip
                    formatter={(value: number) => [formatNGN(value), 'Revenue']}
                    contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revenueGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Receivable Summary */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardDescription>Receivable Summary</CardDescription>
            <CardTitle className="text-2xl font-mono text-foreground">
              {isLoading ? <Skeleton className="h-8 w-40" /> : (
                <>
                  <span className="text-lg text-muted-foreground">Total</span>{' '}
                  {formatNGN(revenue?.totalReceivables || 0)}
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="space-y-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
            ) : (
              <>
                <div className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="text-sm text-foreground">Current</span>
                  </div>
                  <span className="font-mono font-medium text-foreground">
                    {formatNGN(revenue?.currentReceivables || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/10">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-destructive" />
                    <span className="text-sm text-foreground">Overdue</span>
                  </div>
                  <span className="font-mono font-medium text-destructive">
                    {formatNGN(revenue?.overdueReceivables || 0)}
                  </span>
                </div>
                {(revenue?.overdueReceivables || 0) > 0 && (
                  <div className="flex items-center gap-2 text-xs text-destructive">
                    <AlertTriangle className="h-3 w-3" />
                    <span>{((revenue!.overdueReceivables / (revenue!.totalReceivables || 1)) * 100).toFixed(0)}% of receivables overdue</span>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: MRR, Active Subs, ARPU, Churn, LTV */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">MRR</CardDescription>
                <CardTitle className="text-xl font-mono text-foreground">
                  {formatNGN(totalMRR)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-xs text-muted-foreground">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  Recurring revenue
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Active Subscriptions</CardDescription>
                <CardTitle className="text-xl font-mono text-foreground">
                  {lifecycle?.activeSubscriptions || saasMetrics?.activeSubscriptions || 0}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Users className="h-3 w-3 mr-1" />
                  {lifecycle?.pendingPayment || 0} pending payment
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">ARPU</CardDescription>
                <CardTitle className="text-xl font-mono text-foreground">
                  {formatNGN(arpu)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Activity className="h-3 w-3 mr-1" />
                  Per active subscriber
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Churn Rate</CardDescription>
                <CardTitle className="text-xl font-mono text-foreground">
                  {(lifecycle?.churnRate || 0).toFixed(1)}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-xs text-muted-foreground">
                  {(lifecycle?.churnRate || 0) === 0 ? (
                    <><CheckCircle2 className="h-3 w-3 mr-1 text-green-500" />No churn</>
                  ) : (
                    <><TrendingDown className="h-3 w-3 mr-1 text-destructive" />{lifecycle?.cancelled || 0} cancelled</>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">LTV</CardDescription>
                <CardTitle className="text-xl font-mono text-foreground">
                  {formatNGN(ltv)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-xs text-muted-foreground">
                  <CreditCard className="h-3 w-3 mr-1" />
                  ARPU × 12 months
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Row 3: Subscription Summary + Revenue by Source */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Subscription Summary (like Zoho) */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Subscription Summary</CardTitle>
              <Badge variant="secondary" className="text-xs">All time</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : (
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">{lifecycle?.totalEver || 0}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    Signups
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">{lifecycle?.activeSubscriptions || 0}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Active
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">{lifecycle?.cancelled || 0}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-destructive" />
                    Cancelled
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">{lifecycle?.pendingPayment || 0}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-amber-500" />
                    Pending
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue by Source — Pie chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Revenue by Service</CardTitle>
              <Badge variant="secondary" className="text-xs">{revenue?.totalInvoices || 0} invoices</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[180px] w-full" />
            ) : pieData.length === 0 ? (
              <div className="flex items-center justify-center h-[180px] text-muted-foreground text-sm">No invoice data</div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      dataKey="value"
                      stroke="hsl(var(--background))"
                      strokeWidth={2}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatNGN(value)}
                      contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {pieData.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-foreground">{item.name}</span>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{formatNGN(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Entitlement Health by Service */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Service Entitlement Health</CardTitle>
            <Badge variant="secondary" className="text-xs">All services</Badge>
          </div>
          <CardDescription>Active vs expired across all service lines</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : entitlementData.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No entitlement data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={entitlementData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))' }}
                />
                <Legend />
                <Bar dataKey="active" name="Active" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="hsl(var(--chart-3, 45 90% 55%))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expired" name="Expired" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Row 5: Quick Nav */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.path} to={item.path}>
              <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                <CardContent className="p-4 flex flex-col items-center gap-2">
                  <Icon className="h-8 w-8 text-primary" />
                  <span className="font-medium text-foreground">{item.label}</span>
                </CardContent>
              </Card>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

function ProrationConsole() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Proration Console</h1>
        <p className="text-muted-foreground">
          Calculate and apply mid-cycle plan change adjustments
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Proration Engine</CardTitle>
          <CardDescription>
            Proration preview and application will be available here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Use the proration hook directly for now. Full UI coming in Phase 2.1.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function InvoicesManager() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Invoice Management</h1>
        <p className="text-muted-foreground">
          Generate and manage invoice PDFs
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invoice PDF Generation</CardTitle>
          <CardDescription>
            Generate PDFs from billing_invoices records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Use the invoice management from the main Subscriptions page. 
            PDF generation is available per-invoice.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function BillingControlPlane() {
  return (
    <div className="container mx-auto py-6 px-4">
      <Routes>
        <Route index element={<BillingOverview />} />
        <Route path="plans" element={<BillingPlansEditor />} />
        <Route path="coupons" element={<BillingCouponsManager />} />
        <Route path="proration" element={<ProrationConsole />} />
        <Route path="refunds" element={<BillingRefundsManager />} />
        <Route path="invoices" element={<InvoicesManager />} />
        <Route path="*" element={<Navigate to="/super-admin/billing" replace />} />
      </Routes>
    </div>
  );
}
