import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface DashboardWidget {
  id: string;
  type: 'metrics' | 'shortcuts' | 'activity' | 'workflow' | 'chart' | 'list';
  title: string;
  position: { x: number; y: number; width: number; height: number };
  config: Record<string, any>;
  isVisible: boolean;
  order: number;
}

interface PersonalizedSettings {
  layout: 'grid' | 'masonry' | 'list';
  theme: 'light' | 'dark' | 'auto';
  quickAccess: string[];
  favoriteModules: string[];
  notificationPreferences: {
    email: boolean;
    push: boolean;
    inApp: boolean;
    frequency: 'immediate' | 'hourly' | 'daily';
  };
  workflowPreferences: {
    autoStart: boolean;
    showProgress: boolean;
    favoriteWorkflows: string[];
  };
}

interface UsagePattern {
  moduleId: string;
  frequency: number;
  lastAccessed: Date;
  timeSpent: number;
  preferredTime: string; // 'morning' | 'afternoon' | 'evening'
}

export const usePersonalizedDashboard = () => {
  const { user } = useAuth();
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [settings, setSettings] = useState<PersonalizedSettings>({
    layout: 'grid',
    theme: 'auto',
    quickAccess: [],
    favoriteModules: [],
    notificationPreferences: {
      email: true,
      push: true,
      inApp: true,
      frequency: 'immediate'
    },
    workflowPreferences: {
      autoStart: false,
      showProgress: true,
      favoriteWorkflows: []
    }
  });
  const [usagePatterns, setUsagePatterns] = useState<UsagePattern[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user preferences from database (mock for now until tables are available)
  useEffect(() => {
    if (!user) return;

    const loadUserPreferences = async () => {
      try {
        setIsLoading(true);
        
        // TODO: Enable when database tables are available
        // For now, use localStorage for persistence
        const savedWidgets = localStorage.getItem(`dashboard_widgets_${user.id}`);
        if (savedWidgets) {
          setWidgets(JSON.parse(savedWidgets));
        }

        const savedSettings = localStorage.getItem(`dashboard_settings_${user.id}`);
        if (savedSettings) {
          setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
        }

        const savedPatterns = localStorage.getItem(`activity_patterns_${user.id}`);
        if (savedPatterns) {
          setUsagePatterns(JSON.parse(savedPatterns).map((u: any) => ({
            ...u,
            lastAccessed: new Date(u.lastAccessed)
          })));
        }

      } catch (error) {
        console.error('Error loading user preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserPreferences();
  }, [user]);

  // Default widget templates
  const defaultWidgets = useMemo((): DashboardWidget[] => [
    {
      id: 'quick-metrics',
      type: 'metrics',
      title: 'Key Metrics',
      position: { x: 0, y: 0, width: 6, height: 3 },
      config: {
        metrics: ['active_leads', 'open_tickets', 'monthly_revenue', 'team_size'],
        refreshInterval: 300000 // 5 minutes
      },
      isVisible: true,
      order: 0
    },
    {
      id: 'quick-actions',
      type: 'shortcuts',
      title: 'Quick Actions',
      position: { x: 6, y: 0, width: 6, height: 3 },
      config: {
        actions: ['create_lead', 'new_ticket', 'add_contact', 'schedule_meeting'],
        showIcons: true
      },
      isVisible: true,
      order: 1
    },
    {
      id: 'recent-activity',
      type: 'activity',
      title: 'Recent Activity',
      position: { x: 0, y: 3, width: 8, height: 4 },
      config: {
        limit: 10,
        types: ['all'],
        showTimestamp: true
      },
      isVisible: true,
      order: 2
    },
    {
      id: 'workflow-progress',
      type: 'workflow',
      title: 'Active Workflows',
      position: { x: 8, y: 3, width: 4, height: 4 },
      config: {
        showProgress: true,
        showSteps: false
      },
      isVisible: true,
      order: 3
    }
  ], []);

  // Initialize default widgets if none exist
  useEffect(() => {
    if (!isLoading && widgets.length === 0) {
      setWidgets(defaultWidgets);
    }
  }, [isLoading, widgets.length, defaultWidgets]);

  // Save widget configuration
  const saveWidget = useCallback(async (widget: DashboardWidget) => {
    if (!user) return;

    try {
      // TODO: Enable when database tables are available
      // For now, use localStorage
      setWidgets(prev => {
        const updated = prev.map(w => w.id === widget.id ? widget : w);
        localStorage.setItem(`dashboard_widgets_${user.id}`, JSON.stringify(updated));
        return updated;
      });
    } catch (error) {
      console.error('Error saving widget:', error);
    }
  }, [user]);

  // Update user settings
  const updateSettings = useCallback(async (newSettings: Partial<PersonalizedSettings>) => {
    if (!user) return;

    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);

      // TODO: Enable when database tables are available
      localStorage.setItem(`dashboard_settings_${user.id}`, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  }, [user, settings]);

  // Track module usage
  const trackModuleUsage = useCallback(async (moduleId: string, timeSpent: number = 0) => {
    if (!user) return;

    try {
      const now = new Date();
      const hour = now.getHours();
      const preferredTime = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

      // Update usage patterns
      const existingPattern = usagePatterns.find(p => p.moduleId === moduleId);
      
      if (existingPattern) {
        const updatedPattern = {
          ...existingPattern,
          frequency: existingPattern.frequency + 1,
          lastAccessed: now,
          timeSpent: existingPattern.timeSpent + timeSpent,
          preferredTime
        };

        setUsagePatterns(prev => {
          const updated = prev.map(p => p.moduleId === moduleId ? updatedPattern : p);
          // TODO: Enable when database tables are available
          localStorage.setItem(`activity_patterns_${user.id}`, JSON.stringify(updated));
          return updated;
        });
      } else {
        const newPattern: UsagePattern = {
          moduleId,
          frequency: 1,
          lastAccessed: now,
          timeSpent,
          preferredTime
        };

        setUsagePatterns(prev => {
          const updated = [...prev, newPattern];
          // TODO: Enable when database tables are available
          localStorage.setItem(`activity_patterns_${user.id}`, JSON.stringify(updated));
          return updated;
        });
      }
    } catch (error) {
      console.error('Error tracking module usage:', error);
    }
  }, [user, usagePatterns]);

  // Get personalized recommendations
  const getPersonalizedRecommendations = useCallback(() => {
    if (usagePatterns.length === 0) return [];

    // Sort by frequency and recency
    const sortedPatterns = [...usagePatterns]
      .sort((a, b) => {
        const aScore = a.frequency * 0.7 + (Date.now() - a.lastAccessed.getTime()) * -0.0001;
        const bScore = b.frequency * 0.7 + (Date.now() - b.lastAccessed.getTime()) * -0.0001;
        return bScore - aScore;
      });

    return sortedPatterns.slice(0, 5).map(pattern => ({
      moduleId: pattern.moduleId,
      reason: `Used ${pattern.frequency} times recently`,
      confidence: Math.min(pattern.frequency / 10, 1)
    }));
  }, [usagePatterns]);

  // Get optimal layout based on usage patterns
  const getOptimalLayout = useCallback(() => {
    const recommendations = getPersonalizedRecommendations();
    const frequentModules = recommendations.slice(0, 3).map(r => r.moduleId);

    // Suggest widgets based on frequent modules
    const suggestedWidgets = widgets.map(widget => {
      let priority = widget.order;
      
      // Boost priority for widgets related to frequently used modules
      if (widget.type === 'shortcuts' && frequentModules.some(m => widget.config.actions?.includes(m))) {
        priority -= 10;
      }
      if (widget.type === 'metrics' && frequentModules.some(m => widget.config.metrics?.includes(m))) {
        priority -= 5;
      }

      return { ...widget, order: priority };
    }).sort((a, b) => a.order - b.order);

    return suggestedWidgets;
  }, [widgets, getPersonalizedRecommendations]);

  return {
    widgets,
    settings,
    usagePatterns,
    isLoading,
    saveWidget,
    updateSettings,
    trackModuleUsage,
    getPersonalizedRecommendations,
    getOptimalLayout,
    defaultWidgets
  };
};