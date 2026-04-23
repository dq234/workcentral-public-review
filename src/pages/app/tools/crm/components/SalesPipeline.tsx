import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  TrendingUp, 
  Target, 
  ArrowRight,
  Plus,
  MoreHorizontal,
  Calendar,
  User,
  Building2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

const SalesPipeline: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const { activeWorkspaceId } = useTenantIsolation();

  const { data: dbDeals = [] } = useQuery({
    queryKey: ['crm-deals-pipeline', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('crm_deals')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('updated_at', { ascending: false });
      if (error) { console.error('Error fetching pipeline deals:', error); return []; }
      return data || [];
    },
    enabled: !!activeWorkspaceId,
  });

  const stageConfig = [
    { id: 'prospecting', name: 'Prospecting', color: 'bg-blue-500' },
    { id: 'qualification', name: 'Qualification', color: 'bg-yellow-500' },
    { id: 'proposal', name: 'Proposal', color: 'bg-orange-500' },
    { id: 'negotiation', name: 'Negotiation', color: 'bg-purple-500' },
    { id: 'closed', name: 'Closed Won', color: 'bg-green-500' },
  ];

  const pipelineStages = stageConfig.map(stage => {
    const stageDeals = dbDeals.filter(d => 
      d.stage?.toLowerCase() === stage.name.toLowerCase() || 
      d.stage?.toLowerCase() === stage.id
    );
    return {
      ...stage,
      deals: stageDeals.map(d => ({
        id: d.id,
        title: d.deal_name,
        value: d.deal_value || 0,
        contact: d.assigned_to || 'Unassigned',
        company: d.deal_source || '',
        probability: d.probability || 0,
        daysInStage: Math.floor((Date.now() - new Date(d.updated_at).getTime()) / (1000 * 60 * 60 * 24)),
      })),
      totalValue: stageDeals.reduce((s, d) => s + (d.deal_value || 0), 0),
    };
  });

  const totalPipelineValue = pipelineStages.reduce((sum, stage) => sum + stage.totalValue, 0);
  const weightedValue = pipelineStages.reduce((sum, stage) => {
    return sum + stage.deals.reduce((stageSum, deal) => stageSum + (deal.value * deal.probability / 100), 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Pipeline Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Pipeline</p>
                <p className="text-2xl font-bold">${totalPipelineValue.toLocaleString()}</p>
                <p className="text-xs text-success">+22% from last quarter</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Weighted Pipeline</p>
                <p className="text-2xl font-bold">${Math.round(weightedValue).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Based on probabilities</p>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold">24%</p>
                <p className="text-xs text-success">+3% from last quarter</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Pipeline</CardTitle>
          <CardDescription>
            Visual representation of your sales funnel and deal progression
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Pipeline Flow */}
            <div className="flex items-center justify-between gap-4 overflow-x-auto pb-4">
              {pipelineStages.map((stage, index) => (
                <div key={stage.id} className="flex items-center gap-4">
                  <div className="flex flex-col items-center min-w-[200px]">
                    <div className={`w-4 h-4 rounded-full ${stage.color} mb-2`} />
                    <h3 className="font-semibold text-center">{stage.name}</h3>
                    <p className="text-sm text-muted-foreground text-center">
                      {stage.deals.length} deals
                    </p>
                    <p className="text-lg font-bold text-center">
                      ${stage.totalValue.toLocaleString()}
                    </p>
                    <div className="w-full mt-2">
                      <Progress 
                        value={(stage.totalValue / totalPipelineValue) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                  
                  {index < pipelineStages.length - 1 && (
                    <ArrowRight className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>

            {/* Pipeline Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              {pipelineStages.map((stage) => (
                <Card key={stage.id} className="min-h-[400px]">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        {stage.name}
                      </CardTitle>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <CardDescription className="text-xs">
                      {stage.deals.length} deals • ${stage.totalValue.toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {stage.deals.map((deal) => (
                      <Card key={deal.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium text-sm leading-tight">{deal.title}</h4>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <MoreHorizontal className="h-3 w-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Edit Deal</DropdownMenuItem>
                                <DropdownMenuItem>Move to Next Stage</DropdownMenuItem>
                                <DropdownMenuItem>Add Activity</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          
                          <div className="space-y-1">
                            <p className="text-lg font-bold">${deal.value.toLocaleString()}</p>
                            <Badge variant="outline" className="text-xs">
                              {deal.probability}% probability
                            </Badge>
                          </div>
                          
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {deal.contact}
                            </div>
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {deal.company}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {deal.daysInStage} days in stage
                            </div>
                          </div>
                          
                          <Progress value={deal.probability} className="h-1" />
                        </div>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Stage Conversion Rates</CardTitle>
            <CardDescription>
              How deals move through your pipeline
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pipelineStages.slice(0, -1).map((stage, index) => {
                const nextStage = pipelineStages[index + 1];
                const conversionRate = 0; // No data available yet
                
                return (
                  <div key={stage.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                      <span className="text-sm">{stage.name} → {nextStage.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{conversionRate}%</span>
                      <Progress value={conversionRate} className="w-20 h-2 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Time in Stage</CardTitle>
            <CardDescription>
              How long deals typically spend in each stage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pipelineStages.map((stage) => {
                const avgDays = 0; // No data available yet
                
                return (
                  <div key={stage.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                      <span className="text-sm">{stage.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{avgDays} days</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SalesPipeline;