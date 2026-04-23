
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface RecruitmentMetrics {
  totalCandidates: number;
  activeCandidates: number;
  hiredThisMonth: number;
  hiredLastMonth: number;
  openPositions: number;
  applicationsThisMonth: number;
  applicationsLastMonth: number;
  averageTimeToHire: number;
  offerAcceptanceRate: number;
  interviewsScheduled: number;
  interviewsCompleted: number;
}

export interface PipelineMetrics {
  new: number;
  screening: number;
  interview: number;
  offer: number;
  hired: number;
  rejected: number;
}

export interface SourceMetrics {
  source: string;
  count: number;
  hiredCount: number;
  conversionRate: number;
}

export interface TimelineMetrics {
  date: string;
  applications: number;
  hires: number;
}

export interface DepartmentMetrics {
  department: string;
  openPositions: number;
  candidates: number;
  hires: number;
}

export const useRecruitmentAnalytics = () => {
  const [metrics, setMetrics] = useState<RecruitmentMetrics | null>(null);
  const [pipelineMetrics, setPipelineMetrics] = useState<PipelineMetrics | null>(null);
  const [sourceMetrics, setSourceMetrics] = useState<SourceMetrics[]>([]);
  const [timelineMetrics, setTimelineMetrics] = useState<TimelineMetrics[]>([]);
  const [departmentMetrics, setDepartmentMetrics] = useState<DepartmentMetrics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

      // Use canonical tables: candidates, jobs, applications
      const { data: candidates, error: candidatesError } = await supabase
        .from('candidates')
        .select('id, status, source, created_at');

      if (candidatesError) throw candidatesError;

      // Fetch all jobs using canonical 'jobs' table
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id, status, department, created_at');

      if (jobsError) throw jobsError;

      // Fetch all applications using canonical 'applications' table
      const { data: applications, error: appsError } = await supabase
        .from('applications')
        .select('id, status, created_at');

      if (appsError) throw appsError;

      // Fetch interviews
      const { data: interviews, error: interviewsError } = await supabase
        .from('interviews')
        .select('id, status, scheduled_at');

      if (interviewsError) throw interviewsError;

      // Calculate metrics
      const totalCandidates = candidates?.length || 0;
      const activeCandidates = candidates?.filter(c => 
        !['hired', 'rejected'].includes(c.status || '')
      ).length || 0;

      const hiredThisMonth = candidates?.filter(c => 
        c.status === 'hired' && 
        new Date(c.created_at!) >= startOfMonth
      ).length || 0;

      const hiredLastMonth = candidates?.filter(c => 
        c.status === 'hired' && 
        new Date(c.created_at!) >= startOfLastMonth &&
        new Date(c.created_at!) <= endOfLastMonth
      ).length || 0;

      const openPositions = jobs?.filter(j => j.status === 'open').length || 0;

      const applicationsThisMonth = applications?.filter(a => 
        new Date(a.created_at!) >= startOfMonth
      ).length || 0;

      const applicationsLastMonth = applications?.filter(a => 
        new Date(a.created_at!) >= startOfLastMonth &&
        new Date(a.created_at!) <= endOfLastMonth
      ).length || 0;

      const interviewsScheduled = interviews?.filter(i => i.status === 'scheduled').length || 0;
      const interviewsCompleted = interviews?.filter(i => i.status === 'completed').length || 0;

      // Calculate offer acceptance rate
      const offersExtended = candidates?.filter(c => 
        c.status === 'offer' || c.status === 'hired'
      ).length || 0;
      const offersAccepted = candidates?.filter(c => c.status === 'hired').length || 0;
      const offerAcceptanceRate = offersExtended > 0 
        ? Math.round((offersAccepted / offersExtended) * 100) 
        : 0;

      // Average time to hire (mock calculation - would need more detailed tracking)
      const averageTimeToHire = 21; // Days - placeholder

      setMetrics({
        totalCandidates,
        activeCandidates,
        hiredThisMonth,
        hiredLastMonth,
        openPositions,
        applicationsThisMonth,
        applicationsLastMonth,
        averageTimeToHire,
        offerAcceptanceRate,
        interviewsScheduled,
        interviewsCompleted
      });

      // Pipeline metrics
      const pipelineCounts: PipelineMetrics = {
        new: candidates?.filter(c => c.status === 'new' || c.status === 'active').length || 0,
        screening: candidates?.filter(c => c.status === 'screening').length || 0,
        interview: candidates?.filter(c => c.status === 'interview').length || 0,
        offer: candidates?.filter(c => c.status === 'offer').length || 0,
        hired: candidates?.filter(c => c.status === 'hired').length || 0,
        rejected: candidates?.filter(c => c.status === 'rejected').length || 0
      };
      setPipelineMetrics(pipelineCounts);

      // Source metrics
      const sourceMap = new Map<string, { count: number; hiredCount: number }>();
      candidates?.forEach(c => {
        const source = c.source || 'Direct';
        const current = sourceMap.get(source) || { count: 0, hiredCount: 0 };
        current.count++;
        if (c.status === 'hired') current.hiredCount++;
        sourceMap.set(source, current);
      });

      const sourcesData: SourceMetrics[] = Array.from(sourceMap.entries())
        .map(([source, data]) => ({
          source,
          count: data.count,
          hiredCount: data.hiredCount,
          conversionRate: data.count > 0 ? Math.round((data.hiredCount / data.count) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      setSourceMetrics(sourcesData);

      // Timeline metrics (last 6 months)
      const timelineData: TimelineMetrics[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        
        const monthApplications = applications?.filter(a => {
          const date = new Date(a.created_at!);
          return date >= monthStart && date <= monthEnd;
        }).length || 0;

        const monthHires = candidates?.filter(c => {
          if (c.status !== 'hired') return false;
          const date = new Date(c.created_at!);
          return date >= monthStart && date <= monthEnd;
        }).length || 0;

        timelineData.push({
          date: monthStart.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          applications: monthApplications,
          hires: monthHires
        });
      }
      setTimelineMetrics(timelineData);

      // Department metrics
      const deptMap = new Map<string, DepartmentMetrics>();
      jobs?.forEach(j => {
        const dept = j.department || 'Other';
        const current = deptMap.get(dept) || { department: dept, openPositions: 0, candidates: 0, hires: 0 };
        if (j.status === 'open') current.openPositions++;
        deptMap.set(dept, current);
      });

      // Add candidate counts per department (simplified - would need job-candidate linking)
      const deptData = Array.from(deptMap.values()).slice(0, 5);
      setDepartmentMetrics(deptData);

    } catch (err: any) {
      console.error('Error loading analytics:', err);
      setError(err.message);
      toast.error('Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return {
    metrics,
    pipelineMetrics,
    sourceMetrics,
    timelineMetrics,
    departmentMetrics,
    isLoading,
    error,
    refresh: loadAnalytics
  };
};
