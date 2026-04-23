import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useUnifiedVisitorSystem } from '@/hooks/useUnifiedVisitorSystem';
import { Users, UserPlus, Clock, CheckCircle, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';

export const UnifiedVisitorDashboard = () => {
  const { 
    visitors = [], 
    stats, 
    isLoading, 
    checkOutVisitor, 
    isCheckingOut,
    getActiveVisitors,
    getTodaysVisitors 
  } = useUnifiedVisitorSystem();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredVisitors = visitors.filter(visitor => {
    const matchesSearch = (
      visitor.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.host_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesStatus = statusFilter === 'all' || visitor.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'checked_in': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'checked_out': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      case 'expected': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getSourceBadge = (source: string) => {
    switch (source) {
      case 'reception': return <Badge variant="outline" className="text-xs">Legacy</Badge>;
      case 'enhanced': return <Badge variant="outline" className="text-xs text-primary">Enhanced</Badge>;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading visitor data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Visitors</p>
                <p className="text-2xl font-bold">{stats?.total || 0}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Currently Checked In</p>
                <p className="text-2xl font-bold text-green-600">{stats?.checkedIn || 0}</p>
              </div>
              <UserPlus className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expected Today</p>
                <p className="text-2xl font-bold text-yellow-600">{stats?.expected || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Total</p>
                <p className="text-2xl font-bold text-blue-600">{stats?.todayTotal || 0}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Visitor Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search visitors by name, company, or host..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              <option value="all">All Status</option>
              <option value="checked_in">Checked In</option>
              <option value="checked_out">Checked Out</option>
              <option value="expected">Expected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>

          {/* Visitor List */}
          <div className="space-y-4">
            {filteredVisitors.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No visitors found matching your criteria</p>
              </div>
            ) : (
              filteredVisitors.map((visitor) => (
                <Card key={visitor.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium">
                            {visitor.first_name?.charAt(0)}{visitor.last_name?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">
                              {visitor.first_name} {visitor.last_name}
                            </h3>
                            {getSourceBadge(visitor.source)}
                          </div>
                          <div className="text-sm text-muted-foreground space-y-1">
                            {visitor.company && (
                              <p>Company: {visitor.company}</p>
                            )}
                            <p>Host: {visitor.host_name || 'Not assigned'}</p>
                            <p>Purpose: {visitor.purpose_of_visit}</p>
                            {visitor.check_in_time && (
                              <p>Checked in: {format(new Date(visitor.check_in_time), 'MMM dd, yyyy HH:mm')}</p>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(visitor.status)}>
                          {visitor.status?.replace('_', ' ')}
                        </Badge>
                        
                        {visitor.status === 'checked_in' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => checkOutVisitor(visitor.id)}
                            disabled={isCheckingOut}
                          >
                            Check Out
                          </Button>
                        )}
                        
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};