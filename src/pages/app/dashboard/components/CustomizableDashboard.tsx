
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Settings, 
  LayoutGrid, 
  Save, 
  RotateCcw, 
  EyeOff,
  Layers,
  BarChart,
  AlertCircle,
  Activity
} from "lucide-react";
import { toast } from "sonner";

// For demonstration purposes - in a real app this would be stored in user preferences
interface DashboardWidget {
  id: string;
  name: string;
  description: string;
  category: 'services' | 'analytics' | 'activity' | 'tools';
  enabled: boolean;
  position: number;
  defaultVisible: boolean;
}

interface CustomizableDashboardProps {
  onSavePreferences: (preferences: any) => void;
}

const CustomizableDashboard: React.FC<CustomizableDashboardProps> = ({ onSavePreferences }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('widgets');
  const [widgets, setWidgets] = useState<DashboardWidget[]>([
    // Services widgets
    { id: 'business_setup', name: 'Business Setup', description: 'Business registration status', category: 'services', enabled: true, position: 0, defaultVisible: true },
    { id: 'virtual_office', name: 'Virtual Office', description: 'Virtual office subscriptions', category: 'services', enabled: true, position: 1, defaultVisible: true },
    { id: 'physical_office', name: 'Physical Office', description: 'Office space and bookings', category: 'services', enabled: true, position: 2, defaultVisible: true },
    { id: 'digital_tools', name: 'Digital Tools', description: 'Digital tools and software', category: 'services', enabled: true, position: 3, defaultVisible: true },
    { id: 'recruitment', name: 'Recruitment', description: 'Hiring and talent acquisition', category: 'services', enabled: true, position: 4, defaultVisible: true },
    { id: 'training', name: 'Training', description: 'Professional development courses', category: 'services', enabled: true, position: 5, defaultVisible: true },
    
    // Analytics widgets
    { id: 'service_usage', name: 'Service Usage', description: 'Usage metrics across services', category: 'analytics', enabled: true, position: 0, defaultVisible: true },
    { id: 'billing_summary', name: 'Billing Summary', description: 'Upcoming and recent payments', category: 'analytics', enabled: true, position: 1, defaultVisible: true },
    { id: 'performance_metrics', name: 'Performance Metrics', description: 'Key performance indicators', category: 'analytics', enabled: false, position: 2, defaultVisible: false },
    
    // Activity widgets
    { id: 'recent_activity', name: 'Recent Activity', description: 'Latest actions and updates', category: 'activity', enabled: true, position: 0, defaultVisible: true },
    { id: 'notifications', name: 'Notifications', description: 'Important alerts and messages', category: 'activity', enabled: true, position: 1, defaultVisible: true },
    { id: 'upcoming_events', name: 'Upcoming Events', description: 'Calendar events and deadlines', category: 'activity', enabled: false, position: 2, defaultVisible: false },
    
    // Tools widgets
    { id: 'quick_tools', name: 'Quick Tools', description: 'Frequently used tools', category: 'tools', enabled: true, position: 0, defaultVisible: true },
    { id: 'ai_insights', name: 'AI Insights', description: 'AI-generated recommendations', category: 'tools', enabled: true, position: 1, defaultVisible: true },
  ]);
  
  const [displayPreferences, setDisplayPreferences] = useState({
    compactMode: false,
    darkMode: false,
    autoRefresh: true,
    refreshInterval: 5,
  });
  
  const handleToggleWidget = (id: string) => {
    setWidgets(prev => prev.map(widget => 
      widget.id === id ? { ...widget, enabled: !widget.enabled } : widget
    ));
  };
  
  const handleMoveWidget = (id: string, direction: 'up' | 'down') => {
    const widgetIndex = widgets.findIndex(w => w.id === id);
    if (widgetIndex === -1) return;
    
    const widget = widgets[widgetIndex];
    const category = widget.category;
    const categoryWidgets = widgets.filter(w => w.category === category);
    const categoryIndex = categoryWidgets.findIndex(w => w.id === id);
    
    if ((direction === 'up' && categoryIndex === 0) || 
        (direction === 'down' && categoryIndex === categoryWidgets.length - 1)) {
      return;
    }
    
    const newCategoryWidgets = [...categoryWidgets];
    const targetIndex = direction === 'up' ? categoryIndex - 1 : categoryIndex + 1;
    [newCategoryWidgets[categoryIndex], newCategoryWidgets[targetIndex]] = 
      [newCategoryWidgets[targetIndex], newCategoryWidgets[categoryIndex]];
    
    // Update positions
    newCategoryWidgets.forEach((widget, idx) => {
      widget.position = idx;
    });
    
    // Merge back with other categories
    setWidgets(prev => [
      ...prev.filter(w => w.category !== category),
      ...newCategoryWidgets
    ]);
  };
  
  const handleSavePreferences = () => {
    // In a real app, this would save to a database or local storage
    onSavePreferences({
      widgets: widgets.map(({ id, enabled, position }) => ({ id, enabled, position })),
      displayPreferences
    });
    toast.success("Dashboard preferences saved successfully");
    setIsOpen(false);
  };
  
  const handleResetDefaults = () => {
    setWidgets(prev => prev.map(widget => ({
      ...widget,
      enabled: widget.defaultVisible,
      position: widget.position, // Keep original position
    })));
    
    setDisplayPreferences({
      compactMode: false,
      darkMode: false,
      autoRefresh: true,
      refreshInterval: 5,
    });
    
    toast.info("Dashboard preferences reset to default");
  };
  
  return (
    <>
      <Button 
        variant="ghost" 
        size="sm" 
        className="gap-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Settings className="h-4 w-4" />
        Customize Dashboard
      </Button>
      
      {isOpen && (
        <Card className="mt-4 border border-muted-foreground/20 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <LayoutGrid className="h-5 w-5 mr-2 text-primary" />
              Dashboard Customization
            </CardTitle>
            <CardDescription>
              Personalize your dashboard by choosing which widgets to display and how they appear.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-2 mb-4">
                <TabsTrigger value="widgets">Widgets & Layout</TabsTrigger>
                <TabsTrigger value="display">Display Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="widgets" className="space-y-4">
                <div className="space-y-4">
                  {/* Services Widgets */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Layers className="h-4 w-4 text-primary" />
                      <h3 className="font-medium">Services</h3>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                      {widgets
                        .filter(widget => widget.category === 'services')
                        .sort((a, b) => a.position - b.position)
                        .map(widget => (
                          <div key={widget.id} className="flex items-center justify-between py-1">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`widget-${widget.id}`}
                                checked={widget.enabled}
                                onCheckedChange={() => handleToggleWidget(widget.id)}
                              />
                              <Label htmlFor={`widget-${widget.id}`} className="flex flex-col">
                                <span>{widget.name}</span>
                                <span className="text-xs text-muted-foreground">{widget.description}</span>
                              </Label>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'up')}
                                disabled={widgets.filter(w => w.category === 'services')[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up">
                                  <path d="m18 15-6-6-6 6"/>
                                </svg>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'down')}
                                disabled={widgets.filter(w => w.category === 'services').slice(-1)[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down">
                                  <path d="m6 9 6 6 6-6"/>
                                </svg>
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  {/* Analytics Widgets */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <BarChart className="h-4 w-4 text-primary" />
                      <h3 className="font-medium">Analytics</h3>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                      {widgets
                        .filter(widget => widget.category === 'analytics')
                        .sort((a, b) => a.position - b.position)
                        .map(widget => (
                          <div key={widget.id} className="flex items-center justify-between py-1">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`widget-${widget.id}`}
                                checked={widget.enabled}
                                onCheckedChange={() => handleToggleWidget(widget.id)}
                              />
                              <Label htmlFor={`widget-${widget.id}`} className="flex flex-col">
                                <span>{widget.name}</span>
                                <span className="text-xs text-muted-foreground">{widget.description}</span>
                              </Label>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'up')}
                                disabled={widgets.filter(w => w.category === 'analytics')[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up">
                                  <path d="m18 15-6-6-6 6"/>
                                </svg>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'down')}
                                disabled={widgets.filter(w => w.category === 'analytics').slice(-1)[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down">
                                  <path d="m6 9 6 6 6-6"/>
                                </svg>
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  {/* Activity Widgets */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="h-4 w-4 text-primary" />
                      <h3 className="font-medium">Activity</h3>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                      {widgets
                        .filter(widget => widget.category === 'activity')
                        .sort((a, b) => a.position - b.position)
                        .map(widget => (
                          <div key={widget.id} className="flex items-center justify-between py-1">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`widget-${widget.id}`}
                                checked={widget.enabled}
                                onCheckedChange={() => handleToggleWidget(widget.id)}
                              />
                              <Label htmlFor={`widget-${widget.id}`} className="flex flex-col">
                                <span>{widget.name}</span>
                                <span className="text-xs text-muted-foreground">{widget.description}</span>
                              </Label>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'up')}
                                disabled={widgets.filter(w => w.category === 'activity')[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up">
                                  <path d="m18 15-6-6-6 6"/>
                                </svg>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'down')}
                                disabled={widgets.filter(w => w.category === 'activity').slice(-1)[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down">
                                  <path d="m6 9 6 6 6-6"/>
                                </svg>
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  {/* Tools Widgets */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Settings className="h-4 w-4 text-primary" />
                      <h3 className="font-medium">Tools</h3>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                      {widgets
                        .filter(widget => widget.category === 'tools')
                        .sort((a, b) => a.position - b.position)
                        .map(widget => (
                          <div key={widget.id} className="flex items-center justify-between py-1">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`widget-${widget.id}`}
                                checked={widget.enabled}
                                onCheckedChange={() => handleToggleWidget(widget.id)}
                              />
                              <Label htmlFor={`widget-${widget.id}`} className="flex flex-col">
                                <span>{widget.name}</span>
                                <span className="text-xs text-muted-foreground">{widget.description}</span>
                              </Label>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'up')}
                                disabled={widgets.filter(w => w.category === 'tools')[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up">
                                  <path d="m18 15-6-6-6 6"/>
                                </svg>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0"
                                onClick={() => handleMoveWidget(widget.id, 'down')}
                                disabled={widgets.filter(w => w.category === 'tools').slice(-1)[0].id === widget.id}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down">
                                  <path d="m6 9 6 6 6-6"/>
                                </svg>
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="display" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-3">Display Options</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="compact-mode">Compact Mode</Label>
                          <div className="text-xs text-muted-foreground">Reduce spacing and size of widgets</div>
                        </div>
                        <Switch 
                          id="compact-mode" 
                          checked={displayPreferences.compactMode}
                          onCheckedChange={(checked) => setDisplayPreferences(prev => ({ ...prev, compactMode: checked }))}
                        />
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="auto-refresh">Auto Refresh</Label>
                          <div className="text-xs text-muted-foreground">Automatically refresh dashboard data</div>
                        </div>
                        <Switch 
                          id="auto-refresh" 
                          checked={displayPreferences.autoRefresh}
                          onCheckedChange={(checked) => setDisplayPreferences(prev => ({ ...prev, autoRefresh: checked }))}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between pl-6">
                        <div className="space-y-0.5">
                          <Label htmlFor="refresh-interval">Refresh Interval (minutes)</Label>
                        </div>
                        <select 
                          id="refresh-interval"
                          className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                          value={displayPreferences.refreshInterval}
                          onChange={(e) => setDisplayPreferences(prev => ({ 
                            ...prev, 
                            refreshInterval: parseInt(e.target.value) 
                          }))}
                          disabled={!displayPreferences.autoRefresh}
                        >
                          <option value="1">1</option>
                          <option value="5">5</option>
                          <option value="10">10</option>
                          <option value="15">15</option>
                          <option value="30">30</option>
                        </select>
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-start gap-4">
                        <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5" />
                        <div className="text-sm text-muted-foreground">
                          <p>Dashboard customizations are saved to your profile and will persist across sessions.</p>
                          <p className="mt-1">You can reset to default settings at any time.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="flex justify-between mt-6">
              <Button 
                variant="outline" 
                size="sm"
                className="gap-2"
                onClick={handleResetDefaults}
              >
                <RotateCcw className="h-4 w-4" />
                Reset to Default
              </Button>
              
              <div className="space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="gap-2"
                  onClick={() => setIsOpen(false)}
                >
                  <EyeOff className="h-4 w-4" />
                  Cancel
                </Button>
                <Button 
                  size="sm"
                  className="gap-2"
                  onClick={handleSavePreferences}
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default CustomizableDashboard;
