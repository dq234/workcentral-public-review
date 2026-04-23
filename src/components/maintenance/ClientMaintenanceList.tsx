import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, AlertCircle, Clock, CheckCircle, Wrench } from 'lucide-react';
import { useClientMaintenanceRequests, STATUS_OPTIONS, MAINTENANCE_CATEGORIES } from '@/hooks/useClientMaintenanceRequests';
import { ClientMaintenanceRequestForm } from './ClientMaintenanceRequestForm';
import { formatDistanceToNow } from 'date-fns';

interface ClientMaintenanceListProps {
  coworkingSpaceId?: string;
}

export const ClientMaintenanceList: React.FC<ClientMaintenanceListProps> = ({
  coworkingSpaceId = 'default-space',
}) => {
  const { requests, isLoading, stats, createRequest, isCreating } = useClientMaintenanceRequests();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');

  const filteredRequests = requests.filter((req) => {
    if (filter === 'all') return true;
    if (filter === 'active') return ['open', 'in_progress', 'pending_parts'].includes(req.status);
    if (filter === 'resolved') return ['resolved', 'closed'].includes(req.status);
    return true;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = STATUS_OPTIONS.find((s) => s.value === status);
    return (
      <Badge className={statusConfig?.color || 'bg-muted'}>
        {statusConfig?.label || status}
      </Badge>
    );
  };

  const getCategoryIcon = (category: string) => {
    const cat = MAINTENANCE_CATEGORIES.find((c) => c.value === category);
    return cat?.icon || '📝';
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.open}</p>
              <p className="text-xs text-muted-foreground">Open</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.inProgress}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.resolved}</p>
              <p className="text-xs text-muted-foreground">Resolved</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
              <Wrench className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-primary" />
              Maintenance Requests
            </CardTitle>
            <CardDescription>Track and manage your reported issues</CardDescription>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Report Issue
          </Button>
        </CardHeader>
        
        <CardContent>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <TabsList>
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="active">Active ({stats.open + stats.inProgress})</TabsTrigger>
              <TabsTrigger value="resolved">Resolved ({stats.resolved})</TabsTrigger>
            </TabsList>

            <TabsContent value={filter} className="mt-4">
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading requests...</div>
              ) : filteredRequests.length === 0 ? (
                <div className="text-center py-8">
                  <Wrench className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">No maintenance requests found</p>
                  <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)}>
                    Report an Issue
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRequests.map((request) => (
                    <div
                      key={request.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{getCategoryIcon(request.category)}</div>
                          <div>
                            <h4 className="font-medium text-foreground">{request.title}</h4>
                            {request.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {request.description}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-2">
                              {getStatusBadge(request.status)}
                              <span className="text-xs text-muted-foreground">
                                Reported {formatDistanceToNow(new Date(request.reported_at), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {request.priority}
                        </Badge>
                      </div>
                      
                      {request.resolution_notes && (
                        <div className="mt-3 p-3 bg-green-50 rounded-md border border-green-100">
                          <p className="text-sm text-green-800">
                            <strong>Resolution:</strong> {request.resolution_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <ClientMaintenanceRequestForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={createRequest}
        isSubmitting={isCreating}
        coworkingSpaceId={coworkingSpaceId}
      />
    </div>
  );
};
