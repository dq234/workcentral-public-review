import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, AlertTriangle } from 'lucide-react';

const ComplianceCalendar: React.FC = () => {
  const upcomingDeadlines = [
    { id: '1', title: 'GDPR Annual Report', dueDate: '2024-03-15', priority: 'high', type: 'Regulatory' },
    { id: '2', title: 'Employee Training Review', dueDate: '2024-03-20', priority: 'medium', type: 'Training' },
    { id: '3', title: 'Policy Update Approval', dueDate: '2024-03-25', priority: 'low', type: 'Policy' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Compliance Calendar</h3>
        <Button size="sm"><Plus className="h-4 w-4 mr-2" />Add Deadline</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Compliance Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {upcomingDeadlines.map((deadline) => (
              <div key={deadline.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {deadline.priority === 'high' && <AlertTriangle className="h-4 w-4 text-destructive" />}
                  <div>
                    <h4 className="font-medium">{deadline.title}</h4>
                    <p className="text-sm text-muted-foreground">Due: {deadline.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{deadline.type}</Badge>
                  <Badge variant={deadline.priority === 'high' ? 'destructive' : deadline.priority === 'medium' ? 'default' : 'secondary'}>
                    {deadline.priority}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplianceCalendar;