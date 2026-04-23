
import { useState, useCallback } from 'react';
import { DashboardWidget } from './types';

export const useWidgetManagement = () => {
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);

  const saveWidget = useCallback((widget: Omit<DashboardWidget, 'id'>) => {
    const newWidget: DashboardWidget = {
      ...widget,
      id: `widget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    
    setWidgets(prev => [...prev, newWidget]);
    return newWidget;
  }, []);

  const deleteWidget = useCallback((widgetId: string) => {
    setWidgets(prev => prev.filter(widget => widget.id !== widgetId));
  }, []);

  const updateWidget = useCallback((widgetId: string, updates: Partial<DashboardWidget>) => {
    setWidgets(prev => prev.map(widget => 
      widget.id === widgetId ? { ...widget, ...updates } : widget
    ));
  }, []);

  return {
    widgets,
    saveWidget,
    deleteWidget,
    updateWidget,
  };
};
