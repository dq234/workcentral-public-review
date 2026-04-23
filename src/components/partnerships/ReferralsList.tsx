
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Copy, Search, TrendingUp, Users, DollarSign } from 'lucide-react';
import { useReferrals } from '@/hooks/partnerships/useReferrals';
import { toast } from 'sonner';

export const ReferralsList = () => {
  const { referrals, isLoading } = useReferrals();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredReferrals = referrals.filter((referral) => {
    return (
      referral.referral_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      referral.referred_customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      referral.referred_customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const copyReferralCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Referral code copied to clipboard');
  };

  const totalReferrals = filteredReferrals.length;
  const convertedReferrals = filteredReferrals.filter(r => r.conversion_date).length;
  const totalEarned = filteredReferrals.reduce((sum, r) => sum + Number(r.commission_earned), 0);
  const conversionRate = totalReferrals > 0 ? (convertedReferrals / totalReferrals) * 100 : 0;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReferrals}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Converted</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{convertedReferrals}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalEarned.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referral Management</CardTitle>
          <CardDescription>Track and manage all referral links and conversions</CardDescription>
          
          {/* Search */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search referrals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referral Code</TableHead>
                <TableHead>Referrer</TableHead>
                <TableHead>Referred Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Purchase Amount</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReferrals.map((referral) => (
                <TableRow key={referral.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {referral.referral_code}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyReferralCode(referral.referral_code)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{referral.partnerships?.partner_name || 'Unknown'}</p>
                      <p className="text-sm text-muted-foreground">
                        {referral.partnerships?.partner_type?.replace('_', ' ') || 'Unknown Type'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {referral.referred_customer_name ? (
                      <div>
                        <p className="font-medium">{referral.referred_customer_name}</p>
                        <p className="text-sm text-muted-foreground">{referral.referred_customer_email}</p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Not yet converted</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={referral.conversion_date ? 'default' : 'secondary'}>
                      {referral.conversion_date ? 'Converted' : referral.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {referral.purchase_amount ? (
                      `₦${Number(referral.purchase_amount).toLocaleString()}`
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {referral.commission_earned > 0 ? (
                      <span className="font-medium text-green-600">
                        ₦{Number(referral.commission_earned).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">₦0</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(referral.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {referral.conversion_date && (
                      <div className="text-xs text-muted-foreground">
                        Converted: {new Date(referral.conversion_date).toLocaleDateString()}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredReferrals.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No referrals found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
