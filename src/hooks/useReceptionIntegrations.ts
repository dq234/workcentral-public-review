import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export interface IntegrationConfig {
  id: string;
  workspace_id: string;
  integration_type: 'slack' | 'teams' | 'email' | 'sms' | 'calendar';
  config_data: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export const useReceptionIntegrations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get user's workspace
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  // Fetch integrations
  const {
    data: integrations = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['reception_integrations', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_integration_configs')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as IntegrationConfig[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Create integration
  const createIntegration = useMutation({
    mutationFn: async (newIntegration: Omit<IntegrationConfig, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('reception_integration_configs')
        .insert({
          ...newIntegration,
          workspace_id: profile.workspace_id,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_integrations'] });
      toast({
        title: "Integration created",
        description: "Integration has been successfully configured.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create integration",
        variant: "destructive",
      });
    },
  });

  // Update integration
  const updateIntegration = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<IntegrationConfig> & { id: string }) => {
      const { data, error } = await supabase
        .from('reception_integration_configs')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_integrations'] });
      toast({
        title: "Integration updated",
        description: "Integration configuration has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update integration",
        variant: "destructive",
      });
    },
  });

  // Delete integration
  const deleteIntegration = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('reception_integration_configs')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_integrations'] });
      toast({
        title: "Integration deleted",
        description: "Integration has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete integration",
        variant: "destructive",
      });
    },
  });

  // Test integration
  const testIntegration = useMutation({
    mutationFn: async (integration: IntegrationConfig) => {
      // Simulate testing - in real implementation, would make actual API calls
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock success for demo
      return { success: true, message: 'Integration test successful' };
    },
    onSuccess: (result) => {
      toast({
        title: "Test successful",
        description: result.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Test failed",
        description: "Integration test failed",
        variant: "destructive",
      });
    },
  });

  return {
    integrations,
    isLoading,
    error,
    createIntegration: createIntegration.mutate,
    updateIntegration: updateIntegration.mutate,
    deleteIntegration: deleteIntegration.mutate,
    testIntegration: testIntegration.mutate,
    isCreating: createIntegration.isPending,
    isUpdating: updateIntegration.isPending,
    isDeleting: deleteIntegration.isPending,
    isTesting: testIntegration.isPending,
  };
};