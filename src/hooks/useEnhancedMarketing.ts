import { useState, useEffect } from 'react';
import { 
  enhancedMarketingService, 
  SocialAccount, 
  SocialPost, 
  WebinarRegistration, 
  LeadScore 
} from '@/services/enhancedMarketingService';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export const useEnhancedMarketing = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([]);
  const [webinarRegistrations, setWebinarRegistrations] = useState<WebinarRegistration[]>([]);
  const [leadScores, setLeadScores] = useState<LeadScore[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSocialAccounts = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedMarketingService.getSocialAccounts(activeWorkspaceId);
      setSocialAccounts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch social accounts');
    }
  };

  const fetchSocialPosts = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedMarketingService.getSocialPosts(activeWorkspaceId);
      setSocialPosts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch social posts');
    }
  };

  const fetchWebinarRegistrations = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedMarketingService.getWebinarRegistrations(activeWorkspaceId);
      setWebinarRegistrations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch webinar registrations');
    }
  };

  const fetchLeadScores = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedMarketingService.getLeadScores(activeWorkspaceId);
      setLeadScores(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch lead scores');
    }
  };

  const fetchAnalytics = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedMarketingService.getMarketingAttribution(activeWorkspaceId);
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    }
  };

  const fetchAllData = async () => {
    if (!activeWorkspaceId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchSocialAccounts(),
        fetchSocialPosts(),
        fetchWebinarRegistrations(),
        fetchLeadScores(),
        fetchAnalytics()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch marketing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeWorkspaceId) {
      fetchAllData();
    }
  }, [activeWorkspaceId]);

  // Social Media Actions
  const addSocialAccount = async (account: Omit<SocialAccount, 'id' | 'created_at' | 'updated_at' | 'followers_count'>) => {
    try {
      const newAccount = await enhancedMarketingService.addSocialAccount({
        ...account,
        workspace_id: activeWorkspaceId!
      });
      setSocialAccounts(prev => [newAccount, ...prev]);
      return newAccount;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add social account');
      throw err;
    }
  };

  const updateSocialAccount = async (id: string, updates: Partial<SocialAccount>) => {
    try {
      const updatedAccount = await enhancedMarketingService.updateSocialAccount(id, updates);
      setSocialAccounts(prev => prev.map(a => a.id === id ? updatedAccount : a));
      return updatedAccount;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update social account');
      throw err;
    }
  };

  const deleteSocialAccount = async (id: string) => {
    try {
      await enhancedMarketingService.deleteSocialAccount(id);
      setSocialAccounts(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete social account');
      throw err;
    }
  };

  // Social Posts Actions
  const createSocialPost = async (post: Omit<SocialPost, 'id' | 'created_at' | 'updated_at' | 'engagement_metrics'>) => {
    try {
      const newPost = await enhancedMarketingService.createSocialPost({
        ...post,
        workspace_id: activeWorkspaceId!
      });
      setSocialPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create social post');
      throw err;
    }
  };

  const updateSocialPost = async (id: string, updates: Partial<SocialPost>) => {
    try {
      const updatedPost = await enhancedMarketingService.updateSocialPost(id, updates);
      setSocialPosts(prev => prev.map(p => p.id === id ? updatedPost : p));
      return updatedPost;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update social post');
      throw err;
    }
  };

  const publishPost = async (id: string) => {
    try {
      await enhancedMarketingService.publishPost(id);
      setSocialPosts(prev => prev.map(p => 
        p.id === id ? { ...p, status: 'published', published_at: new Date().toISOString() } : p
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post');
      throw err;
    }
  };

  const schedulePost = async (id: string, scheduledTime: string) => {
    try {
      await enhancedMarketingService.schedulePost(id, scheduledTime);
      setSocialPosts(prev => prev.map(p => 
        p.id === id ? { ...p, status: 'scheduled', scheduled_time: scheduledTime } : p
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule post');
      throw err;
    }
  };

  // Webinar Actions
  const registerForWebinar = async (registration: Omit<WebinarRegistration, 'id' | 'registered_at' | 'attended' | 'attendance_duration'>) => {
    try {
      const newRegistration = await enhancedMarketingService.registerForWebinar({
        ...registration,
        workspace_id: activeWorkspaceId!
      });
      setWebinarRegistrations(prev => [newRegistration, ...prev]);
      return newRegistration;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register for webinar');
      throw err;
    }
  };

  const updateWebinarAttendance = async (id: string, attended: boolean, duration?: number) => {
    try {
      await enhancedMarketingService.updateWebinarAttendance(id, attended, duration);
      setWebinarRegistrations(prev => prev.map(r => 
        r.id === id ? { ...r, attended, attendance_duration: duration } : r
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update webinar attendance');
      throw err;
    }
  };

  // Lead Scoring Actions
  const calculateLeadScore = async (leadId: string) => {
    try {
      const score = await enhancedMarketingService.calculateLeadScore(leadId, activeWorkspaceId!);
      setLeadScores(prev => {
        const existing = prev.find(s => s.lead_id === leadId);
        if (existing) {
          return prev.map(s => s.lead_id === leadId ? score : s);
        }
        return [score, ...prev];
      });
      return score;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate lead score');
      throw err;
    }
  };

  // A/B Testing Actions
  const createABTest = async (test: any) => {
    try {
      const result = await enhancedMarketingService.createABTest({
        ...test,
        workspace_id: activeWorkspaceId!
      });
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create A/B test');
      throw err;
    }
  };

  const trackConversion = async (testName: string, variantName: string) => {
    try {
      await enhancedMarketingService.trackABTestConversion(testName, variantName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to track conversion');
      throw err;
    }
  };

  return {
    // Data
    socialAccounts,
    socialPosts,
    webinarRegistrations,
    leadScores,
    analytics,
    loading,
    error,

    // Social Media Actions
    addSocialAccount,
    updateSocialAccount,
    deleteSocialAccount,
    createSocialPost,
    updateSocialPost,
    publishPost,
    schedulePost,

    // Webinar Actions
    registerForWebinar,
    updateWebinarAttendance,

    // Lead Scoring
    calculateLeadScore,

    // A/B Testing
    createABTest,
    trackConversion,

    // Utilities
    refetch: fetchAllData,
    refreshSocialAccounts: fetchSocialAccounts,
    refreshSocialPosts: fetchSocialPosts,
    refreshWebinars: fetchWebinarRegistrations,
    refreshLeadScores: fetchLeadScores,
    refreshAnalytics: fetchAnalytics
  };
};