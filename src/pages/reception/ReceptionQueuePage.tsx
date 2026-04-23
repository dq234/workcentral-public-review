import React from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Clock, AlertTriangle } from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

const ReceptionQueuePage: React.FC = () => {
  const { getActiveVisitors } = useReceptionData();
  const activeVisitors = getActiveVisitors();

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Queue Management</h1>
            <p className="text-muted-foreground">Manage visitor flow and queue optimization</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Priority Alert
            </Button>
            <Button size="sm">
              <Users className="h-4 w-4 mr-2" />
              Manage Queue
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">In Queue</p>
                  <p className="text-2xl font-bold">{activeVisitors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Wait</p>
                  <p className="text-2xl font-bold">3.2m</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Priority</p>
                  <p className="text-2xl font-bold">2</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Current Queue</CardTitle>
            <CardDescription>Real-time visitor queue status</CardDescription>
          </CardHeader>
          <CardContent>
            {activeVisitors.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No visitors in queue</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeVisitors.map((visitor, index) => (
                  <div key={visitor.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{visitor.first_name} {visitor.last_name}</p>
                        <p className="text-sm text-muted-foreground">{visitor.company || 'No company'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{visitor.host_name}</p>
                        <p className="text-xs text-muted-foreground">
                          Waiting {visitor.check_in_time ? 
                            Math.floor((Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60)) : 0}m
                        </p>
                      </div>
                      <Badge variant={visitor.visitor_type === 'vip' ? 'destructive' : 'default'}>
                        {visitor.visitor_type || 'General'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionQueuePage;