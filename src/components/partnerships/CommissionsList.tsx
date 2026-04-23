
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, Search } from 'lucide-react';
import { useCommissions } from '@/hooks/partnerships/useCommissions';
import { CommissionStatus } from '@/types/partnerships';

export const CommissionsList = () => {
  const { commissions, isLoading, updateCommissionStatus } = useCommissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<CommissionStatus | 'all'>('all');

  const filteredCommissions = commissions.filter((commission) => {
    const matchesSearch = 
      commission.transaction_reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      commission.customer_reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      commission.service_type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || commission.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (commissionId: string, newStatus: CommissionStatus) => {
    updateCommissionStatus.mutate({ 
      id: commissionId, 
      status: newStatus,
      payment_reference: newStatus === 'paid' ? `PAY-${Date.now()}` : undefined
    });
  };

  const getStatusColor = (status: CommissionStatus) => {
    switch (status) {
      case 'paid': return 'default';
      case 'approved': return 'secondary';
      case 'pending': return 'outline';
      case 'disputed': return 'destructive';
      default: return 'secondary';
    }
  };

  const totalCommissions = filteredCommissions.reduce((sum, c) => sum + Number(c.amount), 0);
  const paidCommissions = filteredCommissions
    .filter(c => c.status === 'paid')
    .reduce((sum, c) => sum + Number(c.amount), 0);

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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commissions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalCommissions.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Commissions</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{paidCommissions.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{(totalCommissions - paidCommissions).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Commission Management</CardTitle>
          <CardDescription>Track and manage all partner commissions</CardDescription>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search commissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={(value: CommissionStatus | 'all') => setFilterStatus(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Partner</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Earned Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCommissions.map((commission) => (
                <TableRow key={commission.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{commission.partnerships?.partner_name || 'Unknown Partner'}</p>
                      <p className="text-sm text-muted-foreground">
                        {commission.partnerships?.partner_type?.replace('_', ' ') || 'Unknown Type'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    ₦{Number(commission.amount).toLocaleString()}
                  </TableCell>
                  <TableCell>{commission.commission_rate}%</TableCell>
                  <TableCell>{commission.service_type || 'N/A'}</TableCell>
                  <TableCell>
                    {new Date(commission.earned_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={commission.status}
                      onValueChange={(value: CommissionStatus) => handleStatusChange(commission.id, value)}
                    >
                      <SelectTrigger className="w-[120px]">
                        <Badge variant={getStatusColor(commission.status)}>
                          {commission.status}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="disputed">Disputed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {commission.payment_reference && (
                      <p className="text-xs text-muted-foreground">
                        Ref: {commission.payment_reference}
                      </p>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredCommissions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No commissions found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
