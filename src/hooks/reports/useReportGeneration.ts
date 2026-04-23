import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AnalyticsReport {
  id: string;
  name: string;
  description: string;
  configuration: {
    metrics: string[];
    dimensions: string[];
    filters: Record<string, any>;
    visualizationType: string;
    dateRange: {
      from: string;
      to: string;
      preset?: string;
    };
  };
  schedule?: {
    enabled: boolean;
    frequency: string;
    recipients: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsExport {
  id: string;
  type: 'pdf' | 'csv' | 'excel' | 'json';
  status: 'generating' | 'completed' | 'failed';
  downloadUrl?: string;
  createdAt: string;
}

export const useReportGeneration = () => {
  const [reports, setReports] = useState<AnalyticsReport[]>([]);
  const [exports, setExports] = useState<AnalyticsExport[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const createReport = useCallback(async (reportData: Omit<AnalyticsReport, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('analytics_reports')
        .insert([{
          name: reportData.name,
          report_type: 'custom',
          configuration: reportData.configuration,
          date_range: reportData.configuration.dateRange,
          filters: reportData.configuration.filters,
          is_scheduled: reportData.schedule?.enabled || false,
          schedule_config: reportData.schedule || null,
          workspace_id: null, // Will be set by RLS
          user_id: null // Will be set by RLS
        }])
        .select()
        .single();

      if (error) throw error;

      const newReport: AnalyticsReport = {
        id: data.id,
        name: data.name,
        description: reportData.description,
        configuration: data.configuration as any,
        schedule: data.schedule_config as any,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
      
      setReports(prev => [...prev, newReport]);
      toast.success('Report created successfully');
      return newReport;
    } catch (error) {
      console.error('Error creating report:', error);
      toast.error('Failed to create report');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const generateReport = useCallback(async (reportId: string, format: 'pdf' | 'csv' | 'excel' | 'json' = 'pdf') => {
    setIsLoading(true);
    try {
      // Create export record
      const exportRecord: AnalyticsExport = {
        id: `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: format,
        status: 'generating',
        createdAt: new Date().toISOString(),
      };

      setExports(prev => [...prev, exportRecord]);
      toast.info('Generating report...');

      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update export status
      const completedExport: AnalyticsExport = {
        ...exportRecord,
        status: 'completed',
        downloadUrl: `/api/reports/${reportId}/export/${exportRecord.id}`,
      };

      setExports(prev => prev.map(exp => 
        exp.id === exportRecord.id ? completedExport : exp
      ));

      toast.success('Report generated successfully');
      return { success: true, export: completedExport };
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
      return { success: false, error: 'Report generation failed' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const exportReport = useCallback(async (reportId: string, format: 'pdf' | 'csv' | 'excel' | 'json' = 'pdf') => {
    return generateReport(reportId, format);
  }, [generateReport]);

  const deleteReport = useCallback(async (reportId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('analytics_reports')
        .delete()
        .eq('id', reportId);

      if (error) throw error;

      setReports(prev => prev.filter(report => report.id !== reportId));
      toast.success('Report deleted successfully');
    } catch (error) {
      console.error('Error deleting report:', error);
      toast.error('Failed to delete report');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('analytics_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedReports: AnalyticsReport[] = data.map(report => ({
        id: report.id,
        name: report.name,
        description: (report.configuration as any)?.description || '',
        configuration: report.configuration as any,
        schedule: report.schedule_config as any,
        createdAt: report.created_at,
        updatedAt: report.updated_at,
      }));

      setReports(formattedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to fetch reports');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    reports,
    exports,
    isLoading,
    createReport,
    generateReport,
    exportReport,
    deleteReport,
    fetchReports,
  };
};