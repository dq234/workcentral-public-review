
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  Check, Gauge, Layout, LayoutDashboard, 
  Palette, Sliders, Space, ZoomIn 
} from "lucide-react";
import { 
  DragDropContext, 
  Draggable, 
  Droppable,
  DropResult 
} from '@hello-pangea/dnd';
import { toast } from "sonner";
import { DashboardPreferences } from '../hooks/useDashboardPreferences';

interface DashboardPreferencesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preferences: DashboardPreferences;
  onUpdatePreferences: (preferences: DashboardPreferences) => void;
  onResetToDefaults: () => void;
}

const DashboardPreferencesDialog: React.FC<DashboardPreferencesDialogProps> = ({
  open,
  onOpenChange,
  preferences,
  onUpdatePreferences,
  onResetToDefaults
}) => {
  const [localPreferences, setLocalPreferences] = useState<DashboardPreferences>(preferences);
  const [activeTab, setActiveTab] = useState('widgets');
  
  // Reset local preferences when dialog opens
  React.useEffect(() => {
    if (open) {
      setLocalPreferences(preferences);
    }
  }, [open, preferences]);
  
  const handleSave = () => {
    onUpdatePreferences(localPreferences);
    toast.success('Dashboard preferences saved', {
      description: 'Your dashboard layout has been updated'
    });
    onOpenChange(false);
  };
  
  const handleReset = () => {
    onResetToDefaults();
    toast.info('Dashboard preferences reset', {
      description: 'Your dashboard has been reset to default settings'
    });
    onOpenChange(false);
  };
  
  const updateWidgetVisibility = (widgetId: keyof DashboardPreferences['widgets'], visible: boolean) => {
    setLocalPreferences(prev => ({
      ...prev,
      widgets: {
        ...prev.widgets,
        [widgetId]: {
          ...prev.widgets[widgetId],
          visible
        }
      }
    }));
  };
  
  const updateLayout = (layout: DashboardPreferences['layout']) => {
    setLocalPreferences(prev => ({
      ...prev,
      layout
    }));
  };
  
  const updateTheme = (theme: DashboardPreferences['theme']) => {
    setLocalPreferences(prev => ({
      ...prev,
      theme
    }));
  };
  
  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    
    // Dropped outside the list
    if (!destination) return;
    
    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;
    
    // Get all visible widgets
    const widgetIds = Object.entries(localPreferences.widgets)
      .filter(([_, settings]) => settings.visible)
      .map(([id]) => id as keyof DashboardPreferences['widgets'])
      .sort((a, b) => 
        (localPreferences.widgets[a]?.order || 0) - 
        (localPreferences.widgets[b]?.order || 0)
      );
    
    // Remove the dragged widget
    const newWidgetOrder = [...widgetIds];
    newWidgetOrder.splice(source.index, 1);
    
    // Insert the widget at the new position
    newWidgetOrder.splice(
      destination.index, 
      0, 
      draggableId as keyof DashboardPreferences['widgets']
    );
    
    // Update all widget orders
    const updatedWidgets = { ...localPreferences.widgets };
    newWidgetOrder.forEach((widgetId, index) => {
      updatedWidgets[widgetId] = {
        ...updatedWidgets[widgetId],
        order: index
      };
    });
    
    setLocalPreferences(prev => ({
      ...prev,
      widgets: updatedWidgets
    }));
  };
  
  // Get sorted visible widgets
  const visibleWidgets = Object.entries(localPreferences.widgets)
    .filter(([_, settings]) => settings.visible)
    .sort((a, b) => a[1].order - b[1].order)
    .map(([id]) => id as keyof DashboardPreferences['widgets']);
  
  const getWidgetLabel = (widgetId: string) => {
    switch(widgetId) {
      case 'quickActions': return 'Quick Actions';
      case 'serviceHealth': return 'Service Health';
      case 'aiInsights': return 'AI Insights';
      case 'recentActivity': return 'Recent Activity';
      case 'serviceOverview': return 'Service Overview';
      default: return widgetId;
    }
  };
  
  const getWidgetIcon = (widgetId: string) => {
    switch(widgetId) {
      case 'quickActions': return <ZoomIn className="h-4 w-4 text-indigo-500" />;
      case 'serviceHealth': return <Gauge className="h-4 w-4 text-green-500" />;
      case 'aiInsights': return <Palette className="h-4 w-4 text-amber-500" />;
      case 'recentActivity': return <Layout className="h-4 w-4 text-blue-500" />;
      case 'serviceOverview': return <LayoutDashboard className="h-4 w-4 text-purple-500" />;
      default: return <Space className="h-4 w-4" />;
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sliders className="h-5 w-5" />
            Dashboard Preferences
          </DialogTitle>
          <DialogDescription>
            Customize how your dashboard appears and functions
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="widgets">Widgets</TabsTrigger>
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="widgets" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Widget Visibility</h3>
                <div className="space-y-2">
                  {Object.entries(localPreferences.widgets).map(([widgetId, settings]) => (
                    <div key={widgetId} className="flex items-center justify-between">
                      <Label htmlFor={`widget-${widgetId}`} className="flex items-center gap-2 cursor-pointer">
                        {getWidgetIcon(widgetId)}
                        {getWidgetLabel(widgetId)}
                      </Label>
                      <Switch 
                        id={`widget-${widgetId}`}
                        checked={settings.visible}
                        onCheckedChange={(checked) => 
                          updateWidgetVisibility(widgetId as keyof DashboardPreferences['widgets'], checked)
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Widget Order</h3>
                <p className="text-xs text-muted-foreground">Drag to reorder visible widgets</p>
                
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="widgets">
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="space-y-2 mt-3"
                      >
                        {visibleWidgets.map((widgetId, index) => (
                          <Draggable 
                            key={widgetId} 
                            draggableId={widgetId} 
                            index={index}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className="p-3 bg-muted/30 rounded-md flex items-center justify-between"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="text-muted-foreground text-xs">{index + 1}</div>
                                  {getWidgetIcon(widgetId)}
                                  <span>{getWidgetLabel(widgetId)}</span>
                                </div>
                                <div className="text-muted-foreground text-sm">
                                  ⠿
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="layout" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Dashboard Layout</h3>
              <RadioGroup 
                value={localPreferences.layout} 
                onValueChange={(value) => updateLayout(value as DashboardPreferences['layout'])}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="compact" id="layout-compact" />
                  <Label htmlFor="layout-compact">Compact</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="layout-standard" />
                  <Label htmlFor="layout-standard">Standard</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expanded" id="layout-expanded" />
                  <Label htmlFor="layout-expanded">Expanded</Label>
                </div>
              </RadioGroup>
            </div>
          </TabsContent>
          
          <TabsContent value="appearance" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Theme Preference</h3>
              <RadioGroup 
                value={localPreferences.theme} 
                onValueChange={(value) => updateTheme(value as DashboardPreferences['theme'])}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="system" id="theme-system" />
                  <Label htmlFor="theme-system">System Default</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="light" id="theme-light" />
                  <Label htmlFor="theme-light">Light</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="dark" id="theme-dark" />
                  <Label htmlFor="theme-dark">Dark</Label>
                </div>
              </RadioGroup>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter className="gap-2 mt-4">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} className="flex items-center gap-1">
            <Check className="h-4 w-4" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DashboardPreferencesDialog;
