import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, LogIn, LogOut, Timer, Loader2, UserX, Info } from 'lucide-react';
import { format } from 'date-fns';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAttendanceRecords } from '@/hooks/useAttendance';
import { useStaffClockIn, useStaffClockOut } from '@/hooks/useStaffClockRpc';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import MobileAttendanceWidget from './MobileAttendanceWidget';

interface ResolvedEmployee {
  id: string;
  first_name: string;
  last_name: string;
  department: string | null;
  position: string | null;
}

const AttendanceTracker: React.FC = () => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();

  // RPC-based clock mutations (server-enforced identity)
  const clockInMutation = useStaffClockIn();
  const clockOutMutation = useStaffClockOut();
  const isClocking = clockInMutation.isPending || clockOutMutation.isPending;

  // Resolve employee (for display only — RPCs handle identity server-side)
  const { data: employee, isLoading: employeeLoading } = useQuery({
    queryKey: ['current-employee-tracker', user?.id],
    queryFn: async (): Promise<ResolvedEmployee | null> => {
      if (!user?.id) return null;

      // Primary: match by user_id
      let { data } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department, position')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      // Fallback: match by email
      if (!data && user.email) {
        const res = await supabase
          .from('employees')
          .select('id, first_name, last_name, department, position')
          .eq('email', user.email)
          .limit(1)
          .maybeSingle();
        data = res.data;
      }

      return data as ResolvedEmployee | null;
    },
    enabled: !!user?.id,
  });

  const today = new Date().toISOString().split('T')[0];

  // Fetch attendance records for display
  const {
    data: recentRecords = [],
    isLoading: recordsLoading,
  } = useAttendanceRecords(
    employee ? { employee_id: employee.id } : undefined
  );

  // Render mobile widget
  if (isMobile) {
    return <MobileAttendanceWidget />;
  }

  // Loading skeleton
  if (employeeLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
            <CardContent><Skeleton className="h-10 w-full" /></CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
            <CardContent><Skeleton className="h-10 w-full" /></CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
          <CardContent className="space-y-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
          </CardContent>
        </Card>
      </div>
    );
  }

  // No employee yet — show info callout (not a blocker — RPC will auto-provision)
  if (!employee) {
    return (
      <div className="space-y-6">
        <Alert className="max-w-lg mx-auto mt-8">
          <Info className="h-5 w-5" />
          <AlertTitle>No Employee Profile Yet</AlertTitle>
          <AlertDescription>
            Your first clock-in will automatically create your employee profile. Click "Clock In" below to get started.
          </AlertDescription>
        </Alert>
        <div className="flex justify-center">
          <Button
            onClick={() => {
              clockInMutation.mutate(activeWorkspace?.id, {
                onSuccess: (data) => {
                  toast.success(`Clocked in at ${format(new Date(data.clock_in!), 'HH:mm')}`);
                },
              });
            }}
            disabled={isClocking}
            className="px-8"
          >
            {isClocking ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4 mr-2" />
            )}
            Clock In (Auto-Provision)
          </Button>
        </div>
      </div>
    );
  }

  // Derived data
  const todaysRecords = recentRecords.filter(r =>
    r.check_in && r.check_in.startsWith(today)
  );
  const hasOpenSession = todaysRecords.some(r => r.check_in && !r.check_out);
  const last5 = recentRecords.slice(0, 5);

  const handleClockIn = () => {
    clockInMutation.mutate(activeWorkspace?.id, {
      onSuccess: (data) => {
        const time = format(new Date(data.clock_in!), 'HH:mm');
        toast.success(`Clocked in at ${time}`);
      },
    });
  };

  const handleClockOut = () => {
    clockOutMutation.mutate(activeWorkspace?.id, {
      onSuccess: (data) => {
        const time = format(new Date(data.clock_out!), 'HH:mm');
        toast.success(`Clocked out at ${time} (${data.duration_minutes?.toFixed(0)} min)`);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Clock In/Out Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Time Tracking
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {employee.first_name} {employee.last_name}
              {employee.department && ` · ${employee.department}`}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                onClick={handleClockIn}
                disabled={isClocking || hasOpenSession}
                className="flex-1"
                variant="outline"
              >
                {clockInMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4 mr-2 text-primary" />
                )}
                Clock In
              </Button>
              <Button
                onClick={handleClockOut}
                disabled={isClocking || !hasOpenSession}
                className="flex-1"
                variant="outline"
              >
                {clockOutMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4 mr-2 text-destructive" />
                )}
                Clock Out
              </Button>
            </div>
            {hasOpenSession && (
              <p className="text-xs text-muted-foreground text-center">
                You have an active session. Clock out before clocking in again.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Today's Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5" />
              Today's Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Check-ins:</span>
                <span className="font-semibold">{todaysRecords.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Active Now:</span>
                <span className="font-semibold">
                  {hasOpenSession ? 1 : 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Attendance Records */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          {recordsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : last5.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No attendance records yet.
            </p>
          ) : (
            <div className="space-y-2">
              {last5.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium text-sm">
                      {record.check_in ? format(new Date(record.check_in), 'EEE, MMM d') : 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {record.mode === 'remote' ? 'Remote' : 'Hub'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right text-sm">
                      <div>In: {record.check_in ? format(new Date(record.check_in), 'HH:mm') : '—'}</div>
                      <div>Out: {record.check_out ? format(new Date(record.check_out), 'HH:mm') : '—'}</div>
                    </div>
                    <Badge variant={record.check_out ? 'secondary' : 'default'}>
                      {record.check_out ? 'Closed' : 'Open'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendanceTracker;
