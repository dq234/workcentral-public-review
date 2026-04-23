import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Star,
  Heart,
  Target
} from 'lucide-react';
import { useAdvancedCRM } from '@/hooks/crm/useAdvancedCRM';

const CustomerLifecycleBoard: React.FC = () => {
  const { useCustomerLifecycles, updateCustomerLifecycle } = useAdvancedCRM();
  const { data: lifecycles, isLoading } = useCustomerLifecycles();

  if (isLoading) {
    return <div className="p-6">Loading customer lifecycles...</div>;
  }

  const stageConfig = {
    prospect: { label: 'Prospects', icon: Users, color: 'bg-blue-500' },
    lead: { label: 'Leads', icon: Target, color: 'bg-purple-500' },
    opportunity: { label: 'Opportunities', icon: TrendingUp, color: 'bg-yellow-500' },
    customer: { label: 'Customers', icon: Heart, color: 'bg-green-500' },
    advocate: { label: 'Advocates', icon: Star, color: 'bg-emerald-500' },
    churned: { label: 'Churned', icon: AlertTriangle, color: 'bg-red-500' }
  };

  const groupedLifecycles = lifecycles?.reduce((acc, lifecycle) => {
    if (!acc[lifecycle.stage]) acc[lifecycle.stage] = [];
    acc[lifecycle.stage].push(lifecycle);
    return acc;
  }, {} as Record<string, typeof lifecycles>) || {};

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Calculate metrics
  const averageEngagement = lifecycles?.reduce((acc, l) => acc + l.engagement_score, 0) / (lifecycles?.length || 1) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Customer Lifecycle</h1>
          <p className="text-muted-foreground">Manage customer relationships throughout their journey</p>
        </div>
      </div>

      <Tabs defaultValue="board" className="space-y-4">
        <TabsList>
          <TabsTrigger value="board">Lifecycle Board</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="board">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {Object.entries(stageConfig).map(([stage, config]) => {
              const stageLifecycles = groupedLifecycles[stage] || [];
              const Icon = config.icon;

              return (
                <Card key={stage} className="h-fit">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-md ${config.color} text-white`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <CardTitle className="text-sm">{config.label}</CardTitle>
                      </div>
                      <Badge variant="outline">{stageLifecycles.length}</Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {stageLifecycles.map((lifecycle) => (
                      <Card key={lifecycle.id} className="p-3 hover:shadow-sm transition-shadow">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">Customer #{lifecycle.customer_id.slice(-6)}</span>
                            <span className={`text-xs font-medium ${getHealthScoreColor(lifecycle.engagement_score)}`}>
                              {lifecycle.engagement_score}%
                            </span>
                          </div>

                          <Progress value={lifecycle.engagement_score} className="h-1" />

                          <div className="flex items-center justify-between text-xs">
                            <Badge variant="secondary" className="text-xs">
                              {lifecycle.stage}
                            </Badge>
                            <span className="text-muted-foreground">
                              Next: {lifecycle.next_expected_stage}
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}

                    {stageLifecycles.length === 0 && (
                      <div className="text-center text-muted-foreground text-sm py-4">
                        No customers in this stage
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{averageEngagement.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground">
                  Engagement score across all customers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{lifecycles?.length || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Active customers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Active Stages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Object.keys(groupedLifecycles).length}</div>
                <p className="text-xs text-muted-foreground">
                  Customer lifecycle stages
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Stage Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(groupedLifecycles).map(([stage, customers]) => (
                  <div key={stage} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-md ${stageConfig[stage as keyof typeof stageConfig]?.color || 'bg-gray-500'} text-white`}>
                        {React.createElement(stageConfig[stage as keyof typeof stageConfig]?.icon || Users, { className: "w-4 h-4" })}
                      </div>
                      <div>
                        <h4 className="font-medium">{stageConfig[stage as keyof typeof stageConfig]?.label || stage}</h4>
                        <p className="text-sm text-muted-foreground">{customers.length} customers</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{((customers.length / (lifecycles?.length || 1)) * 100).toFixed(0)}%</p>
                      <p className="text-xs text-muted-foreground">of total</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomerLifecycleBoard;