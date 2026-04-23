
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Grid3X3, Plus, Settings, TrendingUp, Clock, Target, Activity, DollarSign } from 'lucide-react';
import { useRealTimeWidgetData } from '@/hooks/dashboard/useRealTimeWidgetData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { WidgetMarketplace } from '@/components/dashboard/WidgetMarketplace';
import { toast } from 'sonner';

interface AppWidgetsProps {
  className?: string;
}

export const AppWidgets: React.FC<AppWidgetsProps> = ({ className }) => {
  const { widgetData, isLoading } = useRealTimeWidgetData();
  const [isMarketplaceOpen, setIsMarketplaceOpen] = useState(false);

  // Define widgets with real-time data
  const widgets = [
    {
      id: 1,
      title: 'Daily Tasks',
      type: 'task-tracker',
      data: widgetData.tasks,
      size: 'small'
    },
    {
      id: 2,
      title: 'Revenue This Month',
      type: 'revenue',
      data: widgetData.revenue,
      size: 'medium'
    },
    {
      id: 3,
      title: 'Team Performance',
      type: 'performance',
      data: widgetData.performance,
      size: 'small'
    },
    {
      id: 4,
      title: 'Recent Activity',
      type: 'activity',
      data: widgetData.activity,
      size: 'large'
    }
  ];

  const handleAddWidget = (marketplaceWidget: any) => {
    toast.info(`${marketplaceWidget.name} — Widget marketplace is under development.`, {
      description: 'Custom widgets will be available in an upcoming release.'
    });
    setIsMarketplaceOpen(false);
  };

  const renderWidget = (widget: any) => {
    switch (widget.type) {
      case 'task-tracker':
        return (
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {widget.data.completed}/{widget.data.total}
            </div>
            <p className="text-xs text-muted-foreground">Tasks Completed Today</p>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                {Math.round((widget.data.completed / Math.max(widget.data.total, 1)) * 100)}% Complete
              </Badge>
            </div>
          </div>
        );
      case 'revenue':
        return (
          <div className="text-center">
            <div className="text-2xl font-bold text-success">
              {widget.data.currency === 'NGN' ? '₦' : '$'}{widget.data.amount.toLocaleString()}
            </div>
            <Badge variant={widget.data.change.startsWith('+') ? 'default' : 'destructive'} 
                   className="bg-success/10 text-success">
              <TrendingUp className="h-3 w-3 mr-1" />
              {widget.data.change}
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">Monthly Revenue</p>
          </div>
        );
      case 'performance':
        return (
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">
              {Math.round(widget.data.score)}%
            </div>
            <div className="flex items-center justify-center gap-1 mt-1">
              <TrendingUp className={`h-3 w-3 ${
                widget.data.trend === 'up' ? 'text-success' : 
                widget.data.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
              }`} />
              <span className="text-xs text-muted-foreground capitalize">
                {widget.data.trend}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Performance Score</p>
          </div>
        );
      case 'activity':
        return (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">{widget.data.events} recent events</span>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            {widget.data.recentActivities.length > 0 ? (
              <div className="space-y-2">
                {widget.data.recentActivities.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="text-xs p-2 bg-muted rounded-md">
                    <p className="truncate">{activity.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No recent activity</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">Last update: {widget.data.lastUpdate}</p>
          </div>
        );
      default:
        return <div>Widget content</div>;
    }
  };

  return (
    <Card className="dashboard-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5" />
            My Widgets
          </CardTitle>
          <p className="text-sm text-muted-foreground">Customize your dashboard experience</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hover:scale-105 transition-transform">
            <Settings className="h-4 w-4 mr-1" />
            Customize
          </Button>
          <Button size="sm" className="dashboard-action-button">
            <Plus className="h-4 w-4 mr-1" />
            Add Widget
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-muted-foreground">Loading widget data...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {widgets.map((widget) => (
              <Card key={widget.id} className="premium-card hover:scale-[1.02] transition-all duration-300">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    {widget.type === 'task-tracker' && <Target className="h-4 w-4" />}
                    {widget.type === 'revenue' && <DollarSign className="h-4 w-4" />}
                    {widget.type === 'performance' && <TrendingUp className="h-4 w-4" />}
                    {widget.type === 'activity' && <Activity className="h-4 w-4" />}
                    {widget.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {renderWidget(widget)}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-6 p-6 bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 rounded-lg border border-primary/20 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Grid3X3 className="h-5 w-5 text-primary" />
            <h4 className="font-medium text-primary">Widget Marketplace</h4>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Discover powerful widgets to enhance your dashboard and boost productivity
          </p>
          <Button 
            size="sm" 
            className="dashboard-action-button"
            onClick={() => setIsMarketplaceOpen(true)}
          >
            Browse Widgets
          </Button>
        </div>

        <WidgetMarketplace
          isOpen={isMarketplaceOpen}
          onClose={() => setIsMarketplaceOpen(false)}
          onAddWidget={handleAddWidget}
        />
      </CardContent>
    </Card>
  );
};

export default AppWidgets;
