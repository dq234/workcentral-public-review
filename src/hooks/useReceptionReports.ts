import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export interface ReceptionReport {
  id: string;
  workspace_id: string;
  report_name: string;
  report_type: 'daily' | 'weekly' | 'monthly' | 'custom';
  parameters: Record<string, any>;
  generated_by?: string;
  generated_at: string;
  report_data: Record<string, any>;
  file_url?: string;
  status: 'generating' | 'completed' | 'failed';
}

export const useReceptionReports = () => {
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

  // Fetch reports
  const {
    data: reports = [],
    isLoading,
  } = useQuery({
    queryKey: ['reception_reports', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_reports')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .order('generated_at', { ascending: false });

      if (error) throw error;
      return data as ReceptionReport[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Generate report
  const generateReport = useMutation({
    mutationFn: async ({ reportType, parameters }: {
      reportType: 'daily' | 'weekly' | 'monthly' | 'custom';
      parameters?: Record<string, any>;
    }) => {
      const { data, error } = await supabase.rpc('generate_reception_report', {
        p_workspace_id: profile.workspace_id,
        p_report_type: reportType,
        p_parameters: parameters || {},
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_reports'] });
      toast({
        title: "Report generated",
        description: "Report has been generated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      });
    },
  });

  // Delete report
  const deleteReport = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('reception_reports')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_reports'] });
      toast({
        title: "Report deleted",
        description: "Report has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete report",
        variant: "destructive",
      });
    },
  });

  // Get enhanced metrics for analytics
  const { data: enhancedMetrics, isLoading: isLoadingMetrics } = useQuery({
    queryKey: ['enhanced_reception_metrics', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('calculate_reception_metrics_enhanced', {
        p_workspace_id: profile.workspace_id,
      });

      if (error) throw error;
      return data;
    },
    enabled: !!profile?.workspace_id,
    refetchInterval: 60000, // Refresh every minute
  });

  return {
    reports,
    enhancedMetrics,
    isLoading,
    isLoadingMetrics,
    generateReport: generateReport.mutate,
    deleteReport: deleteReport.mutate,
    isGenerating: generateReport.isPending,
    isDeleting: deleteReport.isPending,
  };
};