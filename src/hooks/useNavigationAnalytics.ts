import { useState, useEffect, useCallback } from 'react';
import { useUnifiedRoleAccess } from './useUnifiedRoleAccess';

interface RecentItem {
  id: string;
  title: string;
  href: string;
  timestamp: number;
  visitCount: number;
}

interface PopularItem {
  id: string;
  title: string;
  href: string;
  score: number;
  lastVisited: number;
}

interface AnalyticsData {
  recentItems: RecentItem[];
  popularItems: PopularItem[];
  roleRecommendations: string[];
}

const STORAGE_KEY = 'internal-nav-analytics';
const MAX_RECENT_ITEMS = 10;
const MAX_POPULAR_ITEMS = 8;
const ANALYTICS_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export const useNavigationAnalytics = () => {
  const { currentUserRole } = useUnifiedRoleAccess();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    recentItems: [],
    popularItems: [],
    roleRecommendations: []
  });

  // Load analytics data from localStorage
  const loadAnalytics = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Filter out expired data
        const now = Date.now();
        const validRecentItems = data.recentItems?.filter(
          (item: RecentItem) => (now - item.timestamp) < ANALYTICS_CACHE_DURATION
        ) || [];
        
        setAnalytics({
          recentItems: validRecentItems,
          popularItems: data.popularItems || [],
          roleRecommendations: data.roleRecommendations || []
        });
      }
    } catch (error) {
      console.error('Error loading navigation analytics:', error);
    }
  }, []);

  // Save analytics data to localStorage
  const saveAnalytics = useCallback((data: AnalyticsData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving navigation analytics:', error);
    }
  }, []);

  // Track navigation visit
  const trackVisit = useCallback((id: string, title: string, href: string) => {
    setAnalytics(prevAnalytics => {
      const now = Date.now();
      
      // Update recent items
      const existingRecentIndex = prevAnalytics.recentItems.findIndex(item => item.id === id);
      let newRecentItems = [...prevAnalytics.recentItems];
      
      if (existingRecentIndex >= 0) {
        // Update existing item
        newRecentItems[existingRecentIndex] = {
          ...newRecentItems[existingRecentIndex],
          timestamp: now,
          visitCount: newRecentItems[existingRecentIndex].visitCount + 1
        };
        // Move to front
        const updatedItem = newRecentItems.splice(existingRecentIndex, 1)[0];
        newRecentItems.unshift(updatedItem);
      } else {
        // Add new item
        newRecentItems.unshift({
          id,
          title,
          href,
          timestamp: now,
          visitCount: 1
        });
      }
      
      // Keep only MAX_RECENT_ITEMS
      newRecentItems = newRecentItems.slice(0, MAX_RECENT_ITEMS);
      
      // Update popular items
      const existingPopularIndex = prevAnalytics.popularItems.findIndex(item => item.id === id);
      let newPopularItems = [...prevAnalytics.popularItems];
      
      if (existingPopularIndex >= 0) {
        // Update existing popular item
        const item = newPopularItems[existingPopularIndex];
        newPopularItems[existingPopularIndex] = {
          ...item,
          score: item.score + 1,
          lastVisited: now
        };
      } else {
        // Add new popular item
        newPopularItems.push({
          id,
          title,
          href,
          score: 1,
          lastVisited: now
        });
      }
      
      // Sort by score and recency, keep top items
      newPopularItems = newPopularItems
        .sort((a, b) => {
          const scoreWeight = 0.7;
          const recencyWeight = 0.3;
          const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
          
          const aRecencyScore = Math.max(0, 1 - (now - a.lastVisited) / maxAge);
          const bRecencyScore = Math.max(0, 1 - (now - b.lastVisited) / maxAge);
          
          const aTotal = (a.score * scoreWeight) + (aRecencyScore * recencyWeight);
          const bTotal = (b.score * scoreWeight) + (bRecencyScore * recencyWeight);
          
          return bTotal - aTotal;
        })
        .slice(0, MAX_POPULAR_ITEMS);
      
      const newAnalytics = {
        ...prevAnalytics,
        recentItems: newRecentItems,
        popularItems: newPopularItems
      };
      
      // Save to localStorage
      saveAnalytics(newAnalytics);
      
      return newAnalytics;
    });
  }, [saveAnalytics]);

  // Get role-based recommendations
  const getRoleRecommendations = useCallback((availableItems: any[]) => {
    if (!currentUserRole) return [];
    
    const roleSpecificItems: Record<string, string[]> = {
      'super_admin': ['system-monitoring', 'analytics', 'users', 'teams'],
      'admin': ['crm-hq', 'analytics', 'users', 'system-monitoring'],
      'manager': ['projects-hq', 'crm-hq', 'analytics', 'collaboration-hq'],
      'sales_team': ['crm-hq', 'sales', 'analytics'],
      'support_team': ['customer-support', 'crm-hq', 'reception-visitors'],
      'finance_team': ['finance', 'crm-hq', 'analytics'],
      'hr_team': ['hr', 'recruitment-ats', 'lms-hq'],
      'marketing_team': ['marketing-hq', 'analytics', 'crm-hq'],
      'legal_team': ['legal', 'crm-hq'],
      'reception_team': ['reception-visitors', 'customer-support']
    };
    
    const recommendedIds = roleSpecificItems[currentUserRole] || [];
    return availableItems.filter(item => recommendedIds.includes(item.id));
  }, [currentUserRole]);

  // Get contextual quick actions based on current route
  const getContextualActions = useCallback((currentPath: string, availableItems: any[]) => {
    const contextualMappings: Record<string, string[]> = {
      '/internal/sales': ['crm-hq', 'analytics', 'marketing-hq'],
      '/internal/crm': ['sales', 'customer-support', 'marketing-hq'],
      '/internal/support': ['crm-hq', 'reception-visitors', 'analytics'],
      '/internal/finance': ['crm-hq', 'analytics', 'sales'],
      '/internal/marketing': ['crm-hq', 'analytics', 'sales'],
      '/internal/hr': ['recruitment-ats', 'lms-hq', 'analytics'],
      '/internal/projects': ['collaboration-hq', 'crm-hq', 'analytics'],
      '/internal': ['crm-hq', 'projects-hq', 'analytics']
    };
    
    const contextualIds = contextualMappings[currentPath] || [];
    return availableItems.filter(item => contextualIds.includes(item.id));
  }, []);

  // Clear analytics data
  const clearAnalytics = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAnalytics({
      recentItems: [],
      popularItems: [],
      roleRecommendations: []
    });
  }, []);

  // Load analytics on mount
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return {
    analytics,
    trackVisit,
    getRoleRecommendations,
    getContextualActions,
    clearAnalytics
  };
};
