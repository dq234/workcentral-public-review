
import { useState, useCallback } from 'react';
import { AnalyticsReport, AnalyticsExport } from './types';

export interface ExportConfig {
  name: string;
  type: 'pdf' | 'excel' | 'csv' | 'json';
  dateRange: string;
  includeCharts: boolean;
  includeRawData: boolean;
  includePredictions: boolean;
  sections: string[];
}

export interface ExportJob {
  id: string;
  name: string;
  type: 'pdf' | 'excel' | 'csv' | 'json';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export const useReportGeneration = () => {
  const [reports, setReports] = useState<AnalyticsReport[]>([]);
  const [exports, setExports] = useState<AnalyticsExport[]>([]);
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([]);

  const createReport = useCallback((reportData: Omit<AnalyticsReport, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newReport: AnalyticsReport = {
      ...reportData,
      id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setReports(prev => [...prev, newReport]);
    return newReport;
  }, []);

  const exportReport = useCallback((reportId: string, format: 'pdf' | 'excel' | 'csv' | 'json' = 'pdf') => {
    const report = reports.find(r => r.id === reportId);
    if (!report) {
      return { success: false, error: 'Report not found' };
    }

    const exportRecord: AnalyticsExport = {
      id: `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: format,
      status: 'completed',
      downloadUrl: `/api/reports/${reportId}/export.${format}`,
      createdAt: new Date().toISOString(),
    };

    setExports(prev => [...prev, exportRecord]);
    return { success: true, export: exportRecord };
  }, [reports]);

  const createExportJob = useCallback((config: ExportConfig): Promise<ExportJob> => {
    return new Promise((resolve) => {
      const newJob: ExportJob = {
        id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: config.name,
        type: config.type,
        status: 'processing',
        progress: 0,
        createdAt: new Date().toISOString(),
      };

      setExportJobs(prev => [newJob, ...prev]);

      // Simulate export processing
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          const completedJob = {
            ...newJob,
            status: 'completed' as const,
            progress: 100,
            completedAt: new Date().toISOString(),
            downloadUrl: `/downloads/${config.name.toLowerCase().replace(/\s+/g, '-')}.${config.type}`
          };

          setExportJobs(prev => prev.map(job => 
            job.id === newJob.id ? completedJob : job
          ));
          
          resolve(completedJob);
        } else {
          setExportJobs(prev => prev.map(job => 
            job.id === newJob.id ? { ...job, progress } : job
          ));
        }
      }, 300);
    });
  }, []);

  const getExportHistory = useCallback(() => {
    return exportJobs;
  }, [exportJobs]);

  const downloadExport = useCallback((jobId: string) => {
    const job = exportJobs.find(j => j.id === jobId);
    if (job?.downloadUrl) {
      // Simulate download
      const link = document.createElement('a');
      link.href = job.downloadUrl;
      link.download = `${job.name}.${job.type}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true };
    }
    return { success: false, error: 'Download not available' };
  }, [exportJobs]);

  return {
    reports,
    exports,
    exportJobs,
    createReport,
    exportReport,
    createExportJob,
    getExportHistory,
    downloadExport,
  };
};
