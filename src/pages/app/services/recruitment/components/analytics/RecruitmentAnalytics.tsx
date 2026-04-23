import React from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Clock, 
  CheckCircle2,
  Calendar,
  RefreshCw
} from 'lucide-react';
import { useRecruitmentAnalytics } from '@/hooks/recruitment/useRecruitmentAnalytics';
import MetricCard from './MetricCard';
import PipelineChart from './PipelineChart';
import SourceChart from './SourceChart';
import TimelineChart from './TimelineChart';

const RecruitmentAnalytics: React.FC = () => {
  const {
    metrics,
    pipelineMetrics,
    sourceMetrics,
    timelineMetrics,
    isLoading,
    refresh
  } = useRecruitmentAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const applicationsTrend = metrics 
    ? calculateTrend(metrics.applicationsThisMonth, metrics.applicationsLastMonth)
    : 0;

  const hiresTrend = metrics
    ? calculateTrend(metrics.hiredThisMonth, metrics.hiredLastMonth)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Recruitment Analytics</h2>
          <p className="text-muted-foreground">
            Track your hiring performance and pipeline metrics
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Candidates"
          value={metrics?.totalCandidates || 0}
          subtitle={`${metrics?.activeCandidates || 0} active`}
          icon={<Users className="h-5 w-5 text-primary" />}
        />
        <MetricCard
          title="Open Positions"
          value={metrics?.openPositions || 0}
          icon={<Briefcase className="h-5 w-5 text-primary" />}
        />
        <MetricCard
          title="Applications"
          value={metrics?.applicationsThisMonth || 0}
          subtitle="this month"
          trend={applicationsTrend !== 0 ? {
            value: applicationsTrend,
            label: 'vs last month'
          } : undefined}
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
        <MetricCard
          title="Hires"
          value={metrics?.hiredThisMonth || 0}
          subtitle="this month"
          trend={hiresTrend !== 0 ? {
            value: hiresTrend,
            label: 'vs last month'
          } : undefined}
          icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Avg. Time to Hire"
          value={`${metrics?.averageTimeToHire || 0}`}
          subtitle="days"
          icon={<Clock className="h-5 w-5 text-primary" />}
        />
        <MetricCard
          title="Offer Acceptance Rate"
          value={`${metrics?.offerAcceptanceRate || 0}%`}
          icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
        />
        <MetricCard
          title="Interviews Scheduled"
          value={metrics?.interviewsScheduled || 0}
          subtitle={`${metrics?.interviewsCompleted || 0} completed`}
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PipelineChart data={pipelineMetrics} />
        <SourceChart data={sourceMetrics} />
      </div>

      {/* Charts Row 2 */}
      <TimelineChart data={timelineMetrics} />
    </div>
  );
};

export default RecruitmentAnalytics;
