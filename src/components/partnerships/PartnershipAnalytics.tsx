
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react';
import { usePartnerships } from '@/hooks/partnerships/usePartnerships';
import { useCommissions } from '@/hooks/partnerships/useCommissions';
import { useReferrals } from '@/hooks/partnerships/useReferrals';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const PartnershipAnalytics = () => {
  const { partnerships } = usePartnerships();
  const { commissions } = useCommissions();
  const { referrals } = useReferrals();

  // Partner type distribution
  const partnerTypeData = partnerships.reduce((acc, partnership) => {
    const type = partnership.partner_type.replace('_', ' ');
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(partnerTypeData).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  // Commission trends by month
  const commissionsByMonth = commissions.reduce((acc, commission) => {
    const month = new Date(commission.earned_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    acc[month] = (acc[month] || 0) + Number(commission.amount);
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(commissionsByMonth).map(([month, amount]) => ({
    month,
    amount
  }));

  // Top performing partners
  const partnerPerformance = partnerships.map(partner => {
    const partnerCommissions = commissions.filter(c => c.partnership_id === partner.id);
    const partnerReferrals = referrals.filter(r => r.referrer_id === partner.id);
    const totalCommissions = partnerCommissions.reduce((sum, c) => sum + Number(c.amount), 0);
    const conversionRate = partnerReferrals.length > 0 
      ? (partnerReferrals.filter(r => r.conversion_date).length / partnerReferrals.length) * 100 
      : 0;

    return {
      ...partner,
      totalCommissions,
      totalReferrals: partnerReferrals.length,
      conversionRate
    };
  }).sort((a, b) => b.totalCommissions - a.totalCommissions).slice(0, 5);

  const totalRevenue = commissions.reduce((sum, c) => sum + Number(c.amount), 0);
  const totalPartners = partnerships.length;
  const activePartners = partnerships.filter(p => p.status === 'active').length;
  const avgCommissionPerPartner = totalPartners > 0 ? totalRevenue / totalPartners : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              From all partnerships
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePartners}</div>
            <p className="text-xs text-muted-foreground">
              Out of {totalPartners} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg per Partner</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{avgCommissionPerPartner.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Average commission earned
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12.5%</div>
            <p className="text-xs text-muted-foreground">
              Partner growth this month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Partner Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Partner Type Distribution</CardTitle>
            <CardDescription>Breakdown of partnerships by type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 mt-4">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Commission Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Commission Trends</CardTitle>
            <CardDescription>Monthly commission earnings over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`₦${Number(value).toLocaleString()}`, 'Commission']}
                />
                <Bar dataKey="amount" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Partners */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Partners</CardTitle>
          <CardDescription>Highest earning partners by total commission</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {partnerPerformance.map((partner, index) => (
              <div key={partner.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{partner.partner_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {partner.partner_type.replace('_', ' ').toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="font-medium">₦{partner.totalCommissions.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Commission</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{partner.totalReferrals}</p>
                    <p className="text-sm text-muted-foreground">Referrals</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{partner.conversionRate.toFixed(1)}%</p>
                    <p className="text-sm text-muted-foreground">Conversion</p>
                  </div>
                  <Badge variant={partner.status === 'active' ? 'default' : 'secondary'}>
                    {partner.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          
          {partnerPerformance.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No performance data available yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
