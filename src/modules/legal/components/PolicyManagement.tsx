import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Plus, Users, Check } from 'lucide-react';

const PolicyManagement: React.FC = () => {
  const policies = [
    { 
      id: '1', 
      title: 'Employee Code of Conduct', 
      version: '2.1', 
      status: 'active',
      acknowledgmentRate: 85,
      totalEmployees: 120,
      acknowledged: 102
    },
    { 
      id: '2', 
      title: 'Data Protection Policy', 
      version: '1.3', 
      status: 'review',
      acknowledgmentRate: 92,
      totalEmployees: 120,
      acknowledged: 110
    },
    { 
      id: '3', 
      title: 'Remote Work Guidelines', 
      version: '1.0', 
      status: 'draft',
      acknowledgmentRate: 0,
      totalEmployees: 120,
      acknowledged: 0
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Policy Management</h3>
        <Button size="sm"><Plus className="h-4 w-4 mr-2" />New Policy</Button>
      </div>
      
      <div className="grid gap-4">
        {policies.map((policy) => (
          <Card key={policy.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5" />
                <div>
                  <h4 className="font-medium">{policy.title}</h4>
                  <p className="text-sm text-muted-foreground">Version {policy.version}</p>
                </div>
              </div>
              <Badge variant={policy.status === 'active' ? 'default' : policy.status === 'review' ? 'secondary' : 'outline'}>
                {policy.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Acknowledgment Progress
                  </span>
                  <span>{policy.acknowledged}/{policy.totalEmployees} employees</span>
                </div>
                <Progress value={policy.acknowledgmentRate} className="h-2" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{policy.acknowledgmentRate}% complete</span>
                  <Button variant="outline" size="sm">
                    <Check className="h-4 w-4 mr-2" />
                    Track
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PolicyManagement;