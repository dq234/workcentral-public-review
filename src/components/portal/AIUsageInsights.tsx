import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TrendingUp, TrendingDown, BarChart, Users, HeadphonesIcon, CreditCard, Zap } from 'lucide-react';

export const AIUsageInsights: React.FC = () => {
  const [insights] = useState([
    {
      type: 'support',
      title: 'Support Usage',
      metric: '+15%',
      description: 'Support ticket volume increased last month',
      trend: 'up',
      severity: 'medium',
      icon: HeadphonesIcon
    },
    {
      type: 'billing',
      title: 'Cost Savings',
      metric: '-8%',
      description: 'Reduced spending on office utilities',
      trend: 'down',
      severity: 'good',
      icon: CreditCard
    },
    {
      type: 'team',
      title: 'Team Productivity',
      metric: '+23%',
      description: 'Meeting room utilization improved',
      trend: 'up',
      severity: 'good',
      icon: Users
    },
    {
      type: 'ai',
      title: 'AI Interactions',
      metric: '+45%',
      description: 'More customers using AI assistant',
      trend: 'up',
      severity: 'info',
      icon: Zap
    }
  ]);

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? TrendingUp : TrendingDown;
  };

  const getTrendColor = (severity: string) => {
    switch (severity) {
      case 'good': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'good': return 'default' as const;
      case 'medium': return 'secondary' as const;
      case 'info': return 'outline' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <BarChart className="h-4 w-4" />
          <span className="hidden sm:inline">AI Insights</span>
          <Badge variant="secondary" className="hidden sm:flex">
            {insights.length}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72" align="end">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary" />
          AI Usage Insights
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <div className="max-h-80 overflow-y-auto">
          {insights.map((insight, index) => {
            const TrendIcon = getTrendIcon(insight.trend);
            return (
              <DropdownMenuItem key={index} className="p-4 cursor-pointer">
                <div className="flex items-start gap-3 w-full">
                  <div className="p-1.5 rounded-full bg-muted">
                    <insight.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-sm">{insight.title}</p>
                      <div className="flex items-center gap-1">
                        <TrendIcon className={`h-3 w-3 ${getTrendColor(insight.severity)}`} />
                        <span className={`text-sm font-medium ${getTrendColor(insight.severity)}`}>
                          {insight.metric}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {insight.description}
                    </p>
                    <Badge variant={getBadgeVariant(insight.severity)} className="text-xs">
                      {insight.severity === 'good' ? 'Positive' : 
                       insight.severity === 'medium' ? 'Monitor' : 'Info'}
                    </Badge>
                  </div>
                </div>
              </DropdownMenuItem>
            );
          })}
        </div>
        
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Button variant="ghost" className="w-full justify-center">
            <BarChart className="h-4 w-4 mr-2" />
            View Detailed Analytics
          </Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};