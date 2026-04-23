import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface WhiteLabelConfig {
  id?: string;
  workspace_id: string;
  brand_name: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  custom_css?: string;
  custom_domain?: string;
  favicon_url?: string;
  email_signature_template?: string;
  terms_url?: string;
  privacy_url?: string;
  support_email?: string;
  is_active: boolean;
}

export interface WorkspacePermission {
  id: string;
  workspace_id: string;
  user_id: string;
  module_id: string;
  permissions: Record<string, boolean>;
  granted_by?: string;
  granted_at: string;
  expires_at?: string;
  is_active: boolean;
}

export interface ApiToken {
  id: string;
  name: string;
  permissions: string[];
  created_at: string;
  last_used?: string;
  expires_at?: string;
  is_active: boolean;
  api_key?: string; // Only present when first created
}

export interface UsageAnalytics {
  summary: {
    totalApiCalls: number;
    activeUsers: number;
    mostUsedModule: string;
    dataTransfer: string;
  };
  apiUsage: {
    totalCalls: number;
    dataTransfer: string;
    errorRate: number;
  };
  moduleUsage: {
    topModule: string;
    modules: Record<string, number>;
  };
  userActivity: {
    activeUsers: number;
    sessionDuration: string;
    pageViews: number;
  };
  trends: Array<{
    date: string;
    apiCalls: number;
    activeUsers: number;
  }>;
}

export const useEnterpriseFeatures = (workspaceId?: string) => {
  const { user } = useAuth();
  const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig | null>(null);
  const [permissions, setPermissions] = useState<WorkspacePermission[]>([]);
  const [apiTokens, setApiTokens] = useState<ApiToken[]>([]);
  const [usageAnalytics, setUsageAnalytics] = useState<UsageAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = `https://hlfjigpwjrxxjowzealr.functions.supabase.co/functions/v1/enterprise-features-api`;

  // Fetch white label configuration
  const fetchWhiteLabelConfig = async () => {
    if (!workspaceId) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/white-label', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      setWhiteLabelConfig(data);
    } catch (err) {
      console.error('Error fetching white label config:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch white label config');
    }
  };

  // Update white label configuration
  const updateWhiteLabelConfig = async (config: Partial<WhiteLabelConfig>) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/white-label', {
        method: 'POST',
        body: { ...config, workspace_id: workspaceId }
      });

      if (error) throw error;
      setWhiteLabelConfig(data);
      return data;
    } catch (err) {
      console.error('Error updating white label config:', err);
      throw err;
    }
  };

  // Fetch workspace permissions
  const fetchPermissions = async (userId?: string) => {
    if (!workspaceId) return;

    try {
      const url = userId ? 
        `${baseUrl}/permissions?workspace_id=${workspaceId}&user_id=${userId}` :
        `${baseUrl}/permissions?workspace_id=${workspaceId}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) throw new Error(data.error);
      setPermissions(data);
    } catch (err) {
      console.error('Error fetching permissions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch permissions');
    }
  };

  // Update user permissions
  const updateUserPermissions = async (userId: string, moduleId: string, permissions: Record<string, boolean>) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/permissions', {
        method: 'POST',
        body: { userId, moduleId, permissions, workspace_id: workspaceId }
      });

      if (error) throw error;
      await fetchPermissions(); // Refresh permissions
      return data;
    } catch (err) {
      console.error('Error updating permissions:', err);
      throw err;
    }
  };

  // Fetch API tokens
  const fetchApiTokens = async () => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/api-keys', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      setApiTokens(data);
    } catch (err) {
      console.error('Error fetching API tokens:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch API tokens');
    }
  };

  // Create API token
  const createApiToken = async (name: string, permissions: string[], expiresIn?: number) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/api-keys', {
        method: 'POST',
        body: { name, permissions, expiresIn, workspace_id: workspaceId }
      });

      if (error) throw error;
      await fetchApiTokens(); // Refresh tokens
      return data;
    } catch (err) {
      console.error('Error creating API token:', err);
      throw err;
    }
  };

  // Delete API token
  const deleteApiToken = async (tokenId: string) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/api-keys', {
        method: 'DELETE',
        body: { workspace_id: workspaceId, token_id: tokenId }
      });

      if (error) throw error;
      await fetchApiTokens(); // Refresh tokens
      return data;
    } catch (err) {
      console.error('Error deleting API token:', err);
      throw err;
    }
  };

  // Fetch usage analytics
  const fetchUsageAnalytics = async (timeframe: '7d' | '30d' | '90d' = '30d') => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/usage-analytics', {
        method: 'GET',
        body: { workspace_id: workspaceId, timeframe }
      });

      if (error) throw error;
      setUsageAnalytics(data);
    } catch (err) {
      console.error('Error fetching usage analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch usage analytics');
    }
  };

  // Export workspace data
  const exportWorkspaceData = async (dataTypes: string[], format: 'json' | 'csv' = 'json') => {
    if (!workspaceId) return;

    try {
      const response = await fetch(`${baseUrl}/export-data?workspace_id=${workspaceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataTypes, format })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      // Handle file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workspace-export-${workspaceId}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error exporting data:', err);
      throw err;
    }
  };

  // Fetch audit trail
  const fetchAuditTrail = async () => {
    if (!workspaceId) return [];

    try {
      const { data, error } = await supabase.functions.invoke('enterprise-features-api/audit-trail', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error fetching audit trail:', err);
      throw err;
    }
  };

  // Initialize data on mount
  useEffect(() => {
    if (workspaceId && user) {
      const initializeData = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
          await Promise.all([
            fetchWhiteLabelConfig(),
            fetchPermissions(),
            fetchApiTokens(),
            fetchUsageAnalytics()
          ]);
        } finally {
          setIsLoading(false);
        }
      };

      initializeData();
    }
  }, [workspaceId, user]);

  return {
    // State
    whiteLabelConfig,
    permissions,
    apiTokens,
    usageAnalytics,
    isLoading,
    error,

    // White Label functions
    updateWhiteLabelConfig,

    // Permission functions
    fetchPermissions,
    updateUserPermissions,

    // API Token functions
    createApiToken,
    deleteApiToken,

    // Analytics functions
    fetchUsageAnalytics,

    // Data management functions
    exportWorkspaceData,
    fetchAuditTrail,

    // Refresh functions
    refresh: async () => {
      if (workspaceId && user) {
        await Promise.all([
          fetchWhiteLabelConfig(),
          fetchPermissions(),
          fetchApiTokens(),
          fetchUsageAnalytics()
        ]);
      }
    }
  };
};