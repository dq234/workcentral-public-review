import React from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Calendar, MapPin, Building2, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/services/workspaceService";
import { useAuth } from '@/hooks/useAuth';
import { useOfficeSuiteLeases, OfficeSuiteLease } from '@/hooks/useOfficeSuiteLeases';
import { LeaseRenewalCard } from '@/components/offices/LeaseRenewalCard';
import { format, differenceInDays } from 'date-fns';

const OfficeLeasesTab: React.FC = () => {
  const { user } = useAuth();
  const { 
    leases, 
    holds, 
    loading, 
    error, 
    refetch,
    getActiveLeases,
    getPendingLeases,
    getActiveHolds
  } = useOfficeSuiteLeases();

  const activeLeases = getActiveLeases();
  const pendingLeases = getPendingLeases();
  const activeHolds = getActiveHolds();

  // Get leases that need renewal attention (deadline within 30 days)
  const leasesNeedingAttention = activeLeases.filter(lease => {
    const deadline = new Date(lease.renewal_deadline);
    const daysUntil = differenceInDays(deadline, new Date());
    return daysUntil <= 30 && daysUntil > 0;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { className: string; label: string }> = {
      'ACTIVE': { className: 'bg-green-500', label: 'Active' },
      'PENDING': { className: 'bg-yellow-500', label: 'Pending' },
      'RENEWAL_PENDING': { className: 'bg-blue-500', label: 'Renewal Pending' },
      'NOTICE_GIVEN': { className: 'bg-amber-500', label: 'Notice Given' },
      'ENDED': { className: 'bg-gray-500', label: 'Ended' },
      'TERMINATED': { className: 'bg-red-500', label: 'Terminated' },
      'CANCELLED': { className: 'bg-red-500', label: 'Cancelled' },
    };
    const config = statusConfig[status] || { className: 'bg-gray-500', label: status };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[200px] w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          There was a problem loading your office leases. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (leases.length === 0 && holds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Building2 className="h-12 w-12 mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-semibold mb-2">No active office leases</h3>
        <p className="text-muted-foreground mb-6 max-w-md">
          You don't have any active office leases at the moment. Browse available office spaces to find the perfect workspace for your business.
        </p>
        <Button className="mt-2" onClick={() => window.location.href = "/office-solutions/private-offices"}>
          Browse Office Spaces
        </Button>
      </div>
    );
  }

  const LeaseCard = ({ lease }: { lease: OfficeSuiteLease }) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">
            {lease.suite?.name || 'Office Suite'}
          </CardTitle>
          {getStatusBadge(lease.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center text-sm">
          <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
          <span>{lease.suite?.location_id?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Location'}</span>
        </div>
        
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Lease Period:</span>
            <span>
              {format(new Date(lease.start_date), 'MMM d, yyyy')} - {format(new Date(lease.end_date), 'MMM d, yyyy')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Monthly Rent:</span>
            <span>{formatCurrency(lease.monthly_rent)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Term:</span>
            <span>{lease.term_count} {lease.term_unit}(s)</span>
          </div>
          {lease.renewal_deadline && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Renewal Deadline:</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {format(new Date(lease.renewal_deadline), 'MMM d, yyyy')}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Your Office Leases</h2>
        <Button variant="outline" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      {/* Renewal Attention Section */}
      {leasesNeedingAttention.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Renewal Action Needed
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leasesNeedingAttention.map(lease => (
              <LeaseRenewalCard 
                key={lease.id} 
                lease={lease} 
                onRenewalSubmitted={refetch}
              />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeLeases.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingLeases.length})
          </TabsTrigger>
          <TabsTrigger value="holds">
            Holds ({activeHolds.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({leases.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeLeases.map(lease => (
              <LeaseCard key={lease.id} lease={lease} />
            ))}
          </div>
          {activeLeases.length === 0 && (
            <p className="text-muted-foreground text-center py-8">No active leases</p>
          )}
        </TabsContent>

        <TabsContent value="pending" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingLeases.map(lease => (
              <LeaseCard key={lease.id} lease={lease} />
            ))}
          </div>
          {pendingLeases.length === 0 && (
            <p className="text-muted-foreground text-center py-8">No pending leases</p>
          )}
        </TabsContent>

        <TabsContent value="holds" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeHolds.map(hold => (
              <Card key={hold.id}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">Suite Hold</CardTitle>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      Active Hold
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Desired Start:</span>
                    <span>{format(new Date(hold.desired_start_date), 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Hold Expires:</span>
                    <span>{format(new Date(hold.hold_expires_at), 'MMM d, yyyy h:mm a')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Term:</span>
                    <span>{hold.requested_term_count} {hold.requested_term_unit}(s)</span>
                  </div>
                  {hold.deposit_amount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Deposit:</span>
                      <span>
                        {formatCurrency(hold.deposit_amount)}
                        {hold.deposit_paid && <Badge variant="secondary" className="ml-2">Paid</Badge>}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          {activeHolds.length === 0 && (
            <p className="text-muted-foreground text-center py-8">No active holds</p>
          )}
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leases.map(lease => (
              <LeaseCard key={lease.id} lease={lease} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OfficeLeasesTab;
