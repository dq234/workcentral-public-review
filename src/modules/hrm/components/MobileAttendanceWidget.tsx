import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LogIn, LogOut, Clock, CheckCircle2, XCircle, WifiOff } from 'lucide-react';
import { NativeTouchButton } from '@/components/mobile/NativeTouchButton';
import { useSecureClockInOut } from '@/hooks/useAttendance';
import { useAttendanceOfflineSync } from '@/hooks/useAttendanceOfflineSync';
import { useHRData } from '../hooks/useHRData';
import { useAuth } from '@/hooks/useAuth';
import { format, differenceInMinutes } from 'date-fns';
import { cn } from '@/lib/utils';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

type AttendanceStatus = 'not_clocked_in' | 'active' | 'on_break';

const MobileAttendanceWidget: React.FC = () => {
  const { user } = useAuth();
  const { employees, attendanceRecords } = useHRData();
  const { activeWorkspace } = useWorkspace();
  const clockMutation = useSecureClockInOut();
  const { isOnline, addToQueue, pendingCount } = useAttendanceOfflineSync();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Get current employee
  const currentEmployee = employees.find(emp => emp.user_id === user?.id);
  
  // Get today's attendance record
  const today = new Date().toISOString().split('T')[0];
  const todaysRecord = attendanceRecords.find(record => 
    record.employee_id === currentEmployee?.id && 
    record.check_in?.startsWith(today)
  );

  // Determine current status
  const getStatus = (): AttendanceStatus => {
    if (!todaysRecord?.check_in) return 'not_clocked_in';
    if (todaysRecord.check_out) return 'not_clocked_in';
    return 'active';
  };

  const status = getStatus();
  
  // Calculate duration if active
  const getActiveDuration = () => {
    if (status !== 'active' || !todaysRecord?.check_in) return null;
    const checkInTime = new Date(todaysRecord.check_in);
    const minutes = differenceInMinutes(currentTime, checkInTime);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Get current location for offline records
  const getCurrentLocation = (): Promise<GeolocationPosition | undefined> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(undefined);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        () => resolve(undefined),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  };

  const handleClockIn = async () => {
    if (!currentEmployee?.id || !activeWorkspace?.id) return;
    
    if (!isOnline) {
      // Save to offline queue
      const location = await getCurrentLocation();
      await addToQueue(currentEmployee.id, activeWorkspace.id, 'check_in', location);
      return;
    }

    try {
      await clockMutation.mutateAsync({
        employee_id: currentEmployee.id,
        action: 'check_in',
        mode: 'hub',
      });
    } catch (error) {
      // If online request fails, save offline
      const location = await getCurrentLocation();
      await addToQueue(currentEmployee.id, activeWorkspace.id, 'check_in', location);
    }
  };

  const handleClockOut = async () => {
    if (!currentEmployee?.id || !activeWorkspace?.id) return;
    
    if (!isOnline) {
      // Save to offline queue
      const location = await getCurrentLocation();
      await addToQueue(currentEmployee.id, activeWorkspace.id, 'check_out', location);
      return;
    }

    try {
      await clockMutation.mutateAsync({
        employee_id: currentEmployee.id,
        action: 'check_out',
        mode: 'hub',
      });
    } catch (error) {
      // If online request fails, save offline
      const location = await getCurrentLocation();
      await addToQueue(currentEmployee.id, activeWorkspace.id, 'check_out', location);
    }
  };

  const statusConfig = {
    not_clocked_in: {
      label: 'Not Clocked In',
      icon: XCircle,
      bgClass: 'bg-muted',
      textClass: 'text-muted-foreground',
      iconClass: 'text-muted-foreground',
    },
    active: {
      label: 'Active',
      icon: CheckCircle2,
      bgClass: 'bg-[hsl(240,100%,25%)]', // Navy #000080
      textClass: 'text-[hsl(51,100%,50%)]', // Gold #FFD700
      iconClass: 'text-[hsl(174,71%,56%)]', // Turquoise #40E0D0
    },
    on_break: {
      label: 'On Break',
      icon: Clock,
      bgClass: 'bg-warning/20',
      textClass: 'text-warning-foreground',
      iconClass: 'text-warning',
    },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <div className="space-y-4 p-4">
      {/* Offline indicator */}
      {(!isOnline || pendingCount > 0) && (
        <div className={cn(
          'flex items-center justify-center gap-2 py-2 px-4 rounded-lg',
          !isOnline ? 'bg-warning/20 text-warning' : 'bg-info/20 text-info'
        )}>
          <WifiOff className="h-4 w-4" />
          <span className="text-sm font-medium">
            {!isOnline 
              ? 'Offline Mode - Records will sync when connected' 
              : `${pendingCount} record${pendingCount !== 1 ? 's' : ''} pending sync`
            }
          </span>
        </div>
      )}

      {/* Status Card */}
      <Card className={cn('border-2', config.bgClass)}>
        <CardContent className="p-6">
          <div className="text-center space-y-2">
            <p className={cn('text-sm font-medium uppercase tracking-wider', config.textClass)}>
              Current Status
            </p>
            <div className="flex items-center justify-center gap-3">
              <StatusIcon className={cn('h-8 w-8', config.iconClass)} />
              <span className={cn('text-2xl font-bold', config.textClass)}>
                {config.label}
              </span>
            </div>
            {status === 'active' && (
              <div className={cn('space-y-1', config.textClass)}>
                <p className="text-lg font-semibold">{getActiveDuration()}</p>
                <p className="text-sm opacity-80">
                  Since: {todaysRecord?.check_in ? format(new Date(todaysRecord.check_in), 'hh:mm a') : '--'}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <NativeTouchButton
          onClick={handleClockIn}
          disabled={clockMutation.isPending || status === 'active'}
          hapticStyle="heavy"
          variant="outline"
          className={cn(
            'h-14 text-lg font-semibold',
            'border-2 border-success',
            status !== 'active' && 'bg-success/10 hover:bg-success/20',
            'disabled:opacity-50'
          )}
        >
          <LogIn className="h-6 w-6 mr-2 text-success" />
          Clock In
        </NativeTouchButton>
        
        <NativeTouchButton
          onClick={handleClockOut}
          disabled={clockMutation.isPending || status !== 'active'}
          hapticStyle="medium"
          variant="outline"
          className={cn(
            'h-14 text-lg font-semibold',
            'border-2 border-destructive',
            status === 'active' && 'bg-destructive/10 hover:bg-destructive/20',
            'disabled:opacity-50'
          )}
        >
          <LogOut className="h-6 w-6 mr-2 text-destructive" />
          Clock Out
        </NativeTouchButton>
      </div>

      {/* Recent Records (Compact) */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">
            Recent Activity
          </h3>
          <div className="space-y-2">
            {attendanceRecords
              .filter(r => r.employee_id === currentEmployee?.id)
              .slice(0, 3)
              .map((record) => (
                <div 
                  key={record.id} 
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground">
                    {record.check_in ? format(new Date(record.check_in), 'MMM d') : '--'}
                  </span>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-success">
                      In: {record.check_in ? format(new Date(record.check_in), 'HH:mm') : '--'}
                    </span>
                    <span className="text-destructive">
                      Out: {record.check_out ? format(new Date(record.check_out), 'HH:mm') : '--'}
                    </span>
                  </div>
                </div>
              ))}
            {attendanceRecords.filter(r => r.employee_id === currentEmployee?.id).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                No recent activity
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileAttendanceWidget;
