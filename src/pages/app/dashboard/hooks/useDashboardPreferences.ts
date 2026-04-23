
import { useState, useEffect } from 'react';

interface DashboardWidgetSettings {
  visible: boolean;
  order: number;
}

export interface DashboardPreferences {
  widgets: {
    quickActions?: DashboardWidgetSettings;
    serviceHealth?: DashboardWidgetSettings;
    aiInsights?: DashboardWidgetSettings;
    recentActivity?: DashboardWidgetSettings;
    serviceOverview?: DashboardWidgetSettings;
  };
  layout: 'compact' | 'standard' | 'expanded';
  theme: 'system' | 'light' | 'dark';
}

const defaultPreferences: DashboardPreferences = {
  widgets: {
    quickActions: { visible: true, order: 1 },
    serviceHealth: { visible: true, order: 2 },
    aiInsights: { visible: true, order: 3 },
    recentActivity: { visible: true, order: 4 },
    serviceOverview: { visible: true, order: 0 },
  },
  layout: 'standard',
  theme: 'system',
};

const LOCAL_STORAGE_KEY = 'dashboard_preferences';

export const useDashboardPreferences = () => {
  const [preferences, setPreferences] = useState<DashboardPreferences>(defaultPreferences);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Load preferences from localStorage on component mount
  useEffect(() => {
    const storedPreferences = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedPreferences) {
      try {
        const parsedPreferences = JSON.parse(storedPreferences);
        setPreferences(parsedPreferences);
      } catch (error) {
        console.error('Error parsing dashboard preferences:', error);
        // If there's an error, reset to default
        setPreferences(defaultPreferences);
      }
    }
    setIsLoaded(true);
  }, []);
  
  // Save preferences to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(preferences));
    }
  }, [preferences, isLoaded]);
  
  const updateWidgetVisibility = (widgetId: keyof DashboardPreferences['widgets'], visible: boolean) => {
    setPreferences(prev => ({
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
  
  const updateWidgetOrder = (widgetId: keyof DashboardPreferences['widgets'], order: number) => {
    setPreferences(prev => ({
      ...prev,
      widgets: {
        ...prev.widgets,
        [widgetId]: {
          ...prev.widgets[widgetId],
          order
        }
      }
    }));
  };
  
  const updateLayout = (layout: DashboardPreferences['layout']) => {
    setPreferences(prev => ({
      ...prev,
      layout
    }));
  };
  
  const updateTheme = (theme: DashboardPreferences['theme']) => {
    setPreferences(prev => ({
      ...prev,
      theme
    }));
  };
  
  const resetToDefaults = () => {
    setPreferences(defaultPreferences);
  };
  
  // Get sorted widgets based on order
  const getSortedWidgets = () => {
    const widgetEntries = Object.entries(preferences.widgets);
    return widgetEntries
      .filter(([_, settings]) => settings.visible)
      .sort((a, b) => a[1].order - b[1].order)
      .map(([key]) => key);
  };
  
  return {
    preferences,
    isWidgetVisible: (widgetId: keyof DashboardPreferences['widgets']) => 
      preferences.widgets[widgetId]?.visible ?? false,
    updateWidgetVisibility,
    updateWidgetOrder,
    updateLayout,
    updateTheme,
    resetToDefaults,
    getSortedWidgets
  };
};
