
import { useState, useEffect } from 'react';

interface DashboardPreferences {
  layout: 'compact' | 'standard' | 'expanded';
  theme: 'light' | 'dark' | 'auto';
  widgets: {
    serviceOverview: { visible: boolean; order: number };
    quickActions: { visible: boolean; order: number };
    recentActivity: { visible: boolean; order: number };
    serviceHealth: { visible: boolean; order: number };
    aiInsights: { visible: boolean; order: number };
    billingInfo: { visible: boolean; order: number };
  };
  notifications: {
    email: boolean;
    browser: boolean;
    serviceUpdates: boolean;
    billingAlerts: boolean;
  };
}

const defaultPreferences: DashboardPreferences = {
  layout: 'standard',
  theme: 'auto',
  widgets: {
    serviceOverview: { visible: true, order: 1 },
    quickActions: { visible: true, order: 2 },
    serviceHealth: { visible: true, order: 3 },
    aiInsights: { visible: true, order: 4 },
    recentActivity: { visible: true, order: 5 },
    billingInfo: { visible: true, order: 6 }
  },
  notifications: {
    email: true,
    browser: true,
    serviceUpdates: true,
    billingAlerts: true
  }
};

export const useDashboardPersonalization = () => {
  const [preferences, setPreferences] = useState<DashboardPreferences>(defaultPreferences);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('dashboard-preferences');
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences);
        setPreferences({ ...defaultPreferences, ...parsed });
      } catch (error) {
        console.error('Error parsing dashboard preferences:', error);
      }
    }
  }, []);

  // Save preferences to localStorage
  const updatePreferences = (newPreferences: DashboardPreferences) => {
    setPreferences(newPreferences);
    localStorage.setItem('dashboard-preferences', JSON.stringify(newPreferences));
  };

  // Reset to default preferences
  const resetToDefaults = () => {
    setPreferences(defaultPreferences);
    localStorage.setItem('dashboard-preferences', JSON.stringify(defaultPreferences));
  };

  // Helper functions
  const isWidgetVisible = (widgetId: keyof typeof preferences.widgets) => {
    return preferences.widgets[widgetId]?.visible ?? true;
  };

  const getWidgetOrder = (widgetId: keyof typeof preferences.widgets) => {
    return preferences.widgets[widgetId]?.order ?? 999;
  };

  const getSortedWidgets = () => {
    return Object.entries(preferences.widgets)
      .filter(([_, config]) => config.visible)
      .sort(([_, a], [__, b]) => a.order - b.order)
      .map(([widgetId]) => widgetId);
  };

  const updateLayout = (layout: DashboardPreferences['layout']) => {
    updatePreferences({ ...preferences, layout });
  };

  const updateTheme = (theme: DashboardPreferences['theme']) => {
    updatePreferences({ ...preferences, theme });
  };

  const updateWidgetVisibility = (widgetId: keyof typeof preferences.widgets, visible: boolean) => {
    updatePreferences({
      ...preferences,
      widgets: {
        ...preferences.widgets,
        [widgetId]: { ...preferences.widgets[widgetId], visible }
      }
    });
  };

  const updateWidgetOrder = (widgetId: keyof typeof preferences.widgets, order: number) => {
    updatePreferences({
      ...preferences,
      widgets: {
        ...preferences.widgets,
        [widgetId]: { ...preferences.widgets[widgetId], order }
      }
    });
  };

  return {
    preferences,
    updatePreferences,
    resetToDefaults,
    isWidgetVisible,
    getWidgetOrder,
    getSortedWidgets,
    updateLayout,
    updateTheme,
    updateWidgetVisibility,
    updateWidgetOrder
  };
};
