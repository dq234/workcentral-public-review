import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Settings, 
  Layout, 
  Star, 
  TrendingUp, 
  Clock, 
  Zap,
  Plus,
  Eye,
  EyeOff,
  Move,
  BarChart3,
  Activity,
  Workflow
} from 'lucide-react';
import { usePersonalizedDashboard } from '@/hooks/usePersonalizedDashboard';
import { useWorkflowShortcuts } from '@/hooks/useWorkflowShortcuts';
import { cn } from '@/lib/utils';

interface PersonalizedDashboardProps {
  className?: string;
}

export const PersonalizedDashboard: React.FC<PersonalizedDashboardProps> = ({ className }) => {
  const {
    widgets,
    settings,
    usagePatterns,
    isLoading,
    saveWidget,
    updateSettings,
    getPersonalizedRecommendations,
    getOptimalLayout
  } = usePersonalizedDashboard();

  const { activeWorkflows, getSuggestedWorkflows } = useWorkflowShortcuts();
  const [editMode, setEditMode] = useState(false);
  const [recommendations] = useState(getPersonalizedRecommendations());

  // Auto-optimize layout based on usage patterns
  useEffect(() => {
    if (recommendations.length > 0 && !editMode) {
      const optimizedWidgets = getOptimalLayout();
      // Could auto-apply optimization here based on user preferences
    }
  }, [recommendations, editMode, getOptimalLayout]);

  const renderWidget = (widget: any) => {
    if (!widget.isVisible && !editMode) return null;

    const WidgetIcon = getWidgetIcon(widget.type);

    return (
      <Card 
        key={widget.id}
        className={cn(
          "relative transition-all duration-200",
          editMode && "border-dashed border-2 hover:border-primary",
          !widget.isVisible && editMode && "opacity-50"
        )}
        style={{
          gridColumn: `span ${widget.position.width}`,
          gridRow: `span ${widget.position.height}`
        }}
      >
        {editMode && (
          <div className="absolute top-2 right-2 z-10 flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => toggleWidgetVisibility(widget.id)}
            >
              {widget.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            </Button>
            <Button size="sm" variant="ghost">
              <Move className="h-3 w-3" />
            </Button>
          </div>
        )}

        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <WidgetIcon className="h-4 w-4" />
            {widget.title}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {renderWidgetContent(widget)}
        </CardContent>
      </Card>
    );
  };

  const renderWidgetContent = (widget: any) => {
    switch (widget.type) {
      case 'metrics':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">47</div>
              <div className="text-xs text-muted-foreground">Active Leads</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">12</div>
              <div className="text-xs text-muted-foreground">Open Tickets</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">89%</div>
              <div className="text-xs text-muted-foreground">Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">$24.5K</div>
              <div className="text-xs text-muted-foreground">Revenue</div>
            </div>
          </div>
        );

      case 'shortcuts':
        return (
          <div className="grid grid-cols-2 gap-2">
            {['Create Lead', 'New Ticket', 'Add Contact', 'Generate Report'].map((action, index) => (
              <Button key={index} variant="outline" size="sm" className="h-auto flex-col gap-1 p-3">
                <Zap className="h-4 w-4" />
                <span className="text-xs">{action}</span>
              </Button>
            ))}
          </div>
        );

      case 'activity':
        return (
          <div className="space-y-3">
            {[
              { action: 'Lead created', time: '2 min ago', user: 'John Doe' },
              { action: 'Ticket resolved', time: '15 min ago', user: 'Jane Smith' },
              { action: 'Invoice sent', time: '1 hour ago', user: 'Mike Johnson' }
            ].map((activity, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <div>
                  <div className="font-medium">{activity.action}</div>
                  <div className="text-muted-foreground text-xs">by {activity.user}</div>
                </div>
                <div className="text-xs text-muted-foreground">{activity.time}</div>
              </div>
            ))}
          </div>
        );

      case 'workflow':
        return (
          <div className="space-y-3">
            {activeWorkflows.slice(0, 3).map((workflow, index) => {
              const completedSteps = workflow.steps.filter(s => s.status === 'completed').length;
              const totalSteps = workflow.steps.length;
              const progress = (completedSteps / totalSteps) * 100;

              return (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium truncate">{workflow.name}</span>
                    <span className="text-xs text-muted-foreground">{completedSteps}/{totalSteps}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {activeWorkflows.length === 0 && (
              <div className="text-center text-muted-foreground text-sm">
                No active workflows
              </div>
            )}
          </div>
        );

      default:
        return <div className="text-muted-foreground text-sm">Widget content</div>;
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'metrics': return BarChart3;
      case 'shortcuts': return Zap;
      case 'activity': return Activity;
      case 'workflow': return Workflow;
      default: return Layout;
    }
  };

  const toggleWidgetVisibility = (widgetId: string) => {
    const widget = widgets.find(w => w.id === widgetId);
    if (widget) {
      saveWidget({ ...widget, isVisible: !widget.isVisible });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-12 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="col-span-6 h-32 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Personal Dashboard</h2>
          <p className="text-muted-foreground">
            Customized for your workflow and preferences
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {recommendations.length > 0 && (
            <Badge variant="outline" className="text-xs">
              <Star className="h-3 w-3 mr-1" />
              {recommendations.length} suggestions
            </Badge>
          )}

          <Button
            variant={editMode ? "default" : "outline"}
            size="sm"
            onClick={() => setEditMode(!editMode)}
          >
            <Layout className="h-4 w-4 mr-2" />
            {editMode ? "Done" : "Customize"}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Dashboard Settings</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Layout Settings */}
                <div className="space-y-3">
                  <h4 className="font-medium">Layout</h4>
                  <Select 
                    value={settings.layout} 
                    onValueChange={(value) => updateSettings({ layout: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grid">Grid Layout</SelectItem>
                      <SelectItem value="masonry">Masonry Layout</SelectItem>
                      <SelectItem value="list">List Layout</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Notification Settings */}
                <div className="space-y-3">
                  <h4 className="font-medium">Notifications</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Email notifications</span>
                      <Switch 
                        checked={settings.notificationPreferences.email}
                        onCheckedChange={(checked) => 
                          updateSettings({
                            notificationPreferences: {
                              ...settings.notificationPreferences,
                              email: checked
                            }
                          })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Push notifications</span>
                      <Switch 
                        checked={settings.notificationPreferences.push}
                        onCheckedChange={(checked) => 
                          updateSettings({
                            notificationPreferences: {
                              ...settings.notificationPreferences,
                              push: checked
                            }
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Workflow Settings */}
                <div className="space-y-3">
                  <h4 className="font-medium">Workflows</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Auto-start suggested workflows</span>
                      <Switch 
                        checked={settings.workflowPreferences.autoStart}
                        onCheckedChange={(checked) => 
                          updateSettings({
                            workflowPreferences: {
                              ...settings.workflowPreferences,
                              autoStart: checked
                            }
                          })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Show workflow progress</span>
                      <Switch 
                        checked={settings.workflowPreferences.showProgress}
                        onCheckedChange={(checked) => 
                          updateSettings({
                            workflowPreferences: {
                              ...settings.workflowPreferences,
                              showProgress: checked
                            }
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* AI Recommendations */}
      {recommendations.length > 0 && !editMode && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm text-amber-800">
              <Star className="h-4 w-4" />
              Personalized Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recommendations.slice(0, 3).map((rec, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">
                    Access {rec.moduleId} more quickly
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(rec.confidence * 100)}% match
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Grid */}
      <div className={cn(
        "grid gap-4",
        settings.layout === 'grid' && "grid-cols-12",
        settings.layout === 'list' && "grid-cols-1",
        settings.layout === 'masonry' && "grid-cols-12"
      )}>
        {widgets
          .sort((a, b) => a.order - b.order)
          .map(renderWidget)}

        {/* Add Widget Button (Edit Mode) */}
        {editMode && (
          <Card className="col-span-4 border-dashed border-2 hover:border-primary cursor-pointer transition-colors">
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center text-muted-foreground">
                <Plus className="h-8 w-8 mx-auto mb-2" />
                <span className="text-sm">Add Widget</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Usage Insights */}
      {usagePatterns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4" />
              Usage Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {usagePatterns.reduce((sum, p) => sum + p.frequency, 0)}
                </div>
                <div className="text-xs text-muted-foreground">Total Sessions</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {Math.round(usagePatterns.reduce((sum, p) => sum + p.timeSpent, 0) / 60)}m
                </div>
                <div className="text-xs text-muted-foreground">Average Session</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {usagePatterns.find(p => p.frequency === Math.max(...usagePatterns.map(pp => pp.frequency)))?.preferredTime || 'Morning'}
                </div>
                <div className="text-xs text-muted-foreground">Peak Usage</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};