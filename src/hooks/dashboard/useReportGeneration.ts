import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Report {
  id: string;
  name: string;
  type: 'comprehensive' | 'financial' | 'operational' | 'custom';
  status: 'generating' | 'completed' | 'failed';
  createdAt: string;
  downloadUrl?: string;
  description?: string;
}

interface ReportParams {
  type: 'comprehensive' | 'financial' | 'operational' | 'custom';
  format?: 'pdf' | 'excel' | 'csv';
  dateRange: string;
  includeCharts?: boolean;
  sections?: string[];
}

export const useReportGeneration = () => {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      name: 'Monthly Business Report - December 2024',
      type: 'comprehensive',
      status: 'completed',
      createdAt: '2024-12-15T10:30:00Z',
      downloadUrl: '/reports/monthly-december-2024.pdf',
      description: 'Complete business overview including revenue, users, and performance metrics'
    },
    {
      id: '2',
      name: 'Financial Analysis Q4 2024',
      type: 'financial',
      status: 'completed',
      createdAt: '2024-12-10T14:20:00Z',
      downloadUrl: '/reports/financial-q4-2024.xlsx',
      description: 'Detailed financial analysis with profit/loss, cash flow, and projections'
    },
    {
      id: '3',
      name: 'Operational Efficiency Report',
      type: 'operational',
      status: 'generating',
      createdAt: '2024-12-16T09:00:00Z',
      description: 'System performance, user engagement, and operational metrics'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const generateReport = useCallback(async (params: ReportParams) => {
    try {
      setLoading(true);
      setError(null);

      // Create new report entry
      const newReport: Report = {
        id: Date.now().toString(),
        name: `${capitalize(params.type)} Report - ${new Date().toLocaleDateString()}`,
        type: params.type,
        status: 'generating',
        createdAt: new Date().toISOString(),
        description: getReportDescription(params.type)
      };

      setReports(prev => [newReport, ...prev]);

      // Simulate report generation (in real app, this would call an edge function)
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update report status
      setReports(prev => 
        prev.map(report => 
          report.id === newReport.id 
            ? { 
                ...report, 
                status: 'completed',
                downloadUrl: `/reports/${params.type}-${Date.now()}.${params.format || 'pdf'}`
              }
            : report
        )
      );

      toast({
        title: "Report Generated",
        description: `${newReport.name} has been successfully generated`,
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate report';
      setError(errorMessage);
      
      // Update failed report
      setReports(prev => 
        prev.map(report => 
          report.createdAt === new Date().toISOString() 
            ? { ...report, status: 'failed' }
            : report
        )
      );

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const exportReport = useCallback(async (params: ReportParams) => {
    try {
      setLoading(true);

      // In a real application, this would call a report generation edge function
      const { data, error } = await supabase.functions.invoke('generate-report', {
        body: {
          type: params.type,
          format: params.format,
          dateRange: params.dateRange,
          includeCharts: params.includeCharts || false,
          timestamp: new Date().toISOString()
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      // Create download link (mock)
      const blob = new Blob(['Mock report content'], { type: getMimeType(params.format || 'pdf') });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `business-report-${Date.now()}.${params.format || 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export Successful",
        description: `Report exported as ${params.format?.toUpperCase() || 'PDF'}`,
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export report';
      toast({
        title: "Export Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const deleteReport = useCallback(async (reportId: string) => {
    try {
      setReports(prev => prev.filter(report => report.id !== reportId));
      
      toast({
        title: "Report Deleted",
        description: "Report has been successfully deleted",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to delete report",
        variant: "destructive",
      });
    }
  }, [toast]);

  const scheduleReport = useCallback(async (params: {
    type: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    recipients: string[];
  }) => {
    try {
      // In real app, this would set up a scheduled job
      toast({
        title: "Report Scheduled",
        description: `${capitalize(params.type)} report will be generated ${params.frequency}`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to schedule report",
        variant: "destructive",
      });
    }
  }, [toast]);

  return {
    reports,
    loading,
    error,
    generateReport,
    exportReport,
    deleteReport,
    scheduleReport
  };
};

// Helper functions
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getReportDescription(type: string): string {
  const descriptions = {
    comprehensive: 'Complete business overview including revenue, users, and performance metrics',
    financial: 'Detailed financial analysis with profit/loss, cash flow, and projections',
    operational: 'System performance, user engagement, and operational metrics',
    custom: 'Customized report based on selected metrics and parameters'
  };
  return descriptions[type as keyof typeof descriptions] || 'Business intelligence report';
}

function getMimeType(format: string): string {
  const mimeTypes = {
    pdf: 'application/pdf',
    excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv'
  };
  return mimeTypes[format as keyof typeof mimeTypes] || 'application/pdf';
}