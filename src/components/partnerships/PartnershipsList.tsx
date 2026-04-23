
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Search, Filter } from 'lucide-react';
import { usePartnerships } from '@/hooks/partnerships/usePartnerships';
import { Partnership, PartnershipType, PartnershipStatus } from '@/types/partnerships';

export const PartnershipsList = () => {
  const { partnerships, isLoading, updatePartnership, deletePartnership } = usePartnerships();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<PartnershipType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<PartnershipStatus | 'all'>('all');

  const filteredPartnerships = partnerships.filter((partnership) => {
    const matchesSearch = partnership.partner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         partnership.contact_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || partnership.partner_type === filterType;
    const matchesStatus = filterStatus === 'all' || partnership.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleStatusChange = (partnershipId: string, newStatus: PartnershipStatus) => {
    updatePartnership.mutate({ id: partnershipId, status: newStatus });
  };

  const getStatusColor = (status: PartnershipStatus) => {
    switch (status) {
      case 'active': return 'default';
      case 'pending': return 'secondary';
      case 'suspended': return 'destructive';
      case 'terminated': return 'outline';
      default: return 'secondary';
    }
  };

  const getTypeLabel = (type: PartnershipType) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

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
    <Card>
      <CardHeader>
        <CardTitle>All Partnerships</CardTitle>
        <CardDescription>Manage and monitor all your partnership relationships</CardDescription>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={(value: PartnershipType | 'all') => setFilterType(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="franchise">Franchise</SelectItem>
              <SelectItem value="landlord_operator">Landlord/Operator</SelectItem>
              <SelectItem value="agent">Agent</SelectItem>
              <SelectItem value="referral">Referral</SelectItem>
              <SelectItem value="community">Community</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={(value: PartnershipStatus | 'all') => setFilterStatus(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Partner Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Commission Rate</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPartnerships.map((partnership) => (
              <TableRow key={partnership.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{partnership.partner_name}</p>
                    {partnership.company_name && (
                      <p className="text-sm text-muted-foreground">{partnership.company_name}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {getTypeLabel(partnership.partner_type)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm">{partnership.contact_email}</p>
                    {partnership.contact_phone && (
                      <p className="text-sm text-muted-foreground">{partnership.contact_phone}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>{partnership.commission_rate}%</TableCell>
                <TableCell>
                  <Select
                    value={partnership.status}
                    onValueChange={(value: PartnershipStatus) => handleStatusChange(partnership.id, value)}
                  >
                    <SelectTrigger className="w-[120px]">
                      <Badge variant={getStatusColor(partnership.status)}>
                        {partnership.status}
                      </Badge>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="terminated">Terminated</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  {new Date(partnership.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredPartnerships.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No partnerships found matching your criteria.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
