import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const SimpleHROperationsHQ = () => {
  const { employees, isLoading } = useComprehensiveHR();
  
  const metrics = [
    { 
      title: 'Total Employees', 
      value: employees?.length?.toString() || '0', 
      change: '+' + (employees?.filter(e => e.employment_status === 'full_time').length || 0), 
      trend: 'up' 
    },
    { 
      title: 'Attendance Rate', 
      value: '94%', 
      change: '+2.3%', 
      trend: 'up' 
    },
    { 
      title: 'Active Reviews', 
      value: '12', 
      change: '+4', 
      trend: 'up' 
    },
    { 
      title: 'Training Completion', 
      value: '87%', 
      change: '+5.2%', 
      trend: 'up' 
    },
    { 
      title: 'Benefits Enrollment', 
      value: employees?.filter(e => e.employment_status !== 'terminated').length?.toString() || '0', 
      change: '+8', 
      trend: 'up' 
    }
  ];

  if (isLoading) {
    return <div>Loading HR data...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">HR Operations HQ</h1>
        <p className="text-muted-foreground">Comprehensive human resources management dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground">
                {metric.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Employee Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Employees</span>
                <span className="font-medium">{employees?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Full-time</span>
                <span className="font-medium">
                  {employees?.filter(e => e.employment_status === 'full_time').length || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Part-time</span>
                <span className="font-medium">
                  {employees?.filter(e => e.employment_status === 'part_time').length || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Contract</span>
                <span className="font-medium">
                  {employees?.filter(e => e.employment_status === 'contract').length || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>No recent HR activities to display</div>
              <div className="text-muted-foreground">
                Activities will appear here as they happen
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SimpleHROperationsHQ;