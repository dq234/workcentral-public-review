import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { Clock, CheckCircle, XCircle, Calendar } from 'lucide-react';

const SimpleAttendanceTracker: React.FC = () => {
  const { attendanceRecords, employees, isLoading } = useComprehensiveHR();

  if (isLoading) {
    return <div>Loading attendance data...</div>;
  }

  const getEmployeeName = (employeeId: string) => {
    const employee = employees?.find(e => e.id === employeeId);
    return employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown Employee';
  };

  const todaysRecords = attendanceRecords?.filter(record => {
    const recordDate = new Date(record.check_in || record.created_at);
    const today = new Date();
    return recordDate.toDateString() === today.toDateString();
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-4">Attendance Tracker</h2>
          <p className="text-muted-foreground">Real-time attendance monitoring and reporting</p>
        </div>
        <Button>
          <Clock className="h-4 w-4 mr-2" />
          Check In/Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Check-ins</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysRecords.length}</div>
            <p className="text-xs text-muted-foreground">Active today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Rate</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {todaysRecords.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">{getEmployeeName(record.employee_id)}</div>
                    <div className="text-sm text-muted-foreground">
                      Check-in: {record.check_in ? new Date(record.check_in).toLocaleTimeString() : 'Not checked in'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={record.check_out ? 'secondary' : 'default'}>
                    {record.check_out ? 'Checked Out' : 'Present'}
                  </Badge>
                  {record.total_hours && (
                    <span className="text-sm text-muted-foreground">
                      {record.total_hours}h
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {todaysRecords.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No attendance records for today
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleAttendanceTracker;