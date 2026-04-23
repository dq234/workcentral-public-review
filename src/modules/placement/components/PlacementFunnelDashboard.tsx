/**
 * Phase 2: Placement Funnel Dashboard Component
 * Analytics view for placement metrics by cohort
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  GraduationCap, 
  Briefcase, 
  TrendingUp,
  Target,
  Award
} from 'lucide-react';
import { usePlacementAnalytics } from '../hooks/usePlacementData';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  description?: string;
  trend?: number;
}

function StatCard({ title, value, icon, description, trend }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
        {trend !== undefined && (
          <div className={`text-xs mt-1 ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend >= 0 ? '+' : ''}{trend}% from last period
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PlacementFunnelDashboard({ tenantId }: { tenantId?: string }) {
  const { funnelMetrics, partnerMetrics, loading } = usePlacementAnalytics(tenantId);

  // Calculate aggregate stats
  const totalLearners = funnelMetrics.reduce((sum, m) => sum + m.total_learners, 0);
  const totalGraduated = funnelMetrics.reduce((sum, m) => sum + m.graduated_learners, 0);
  const totalApplications = funnelMetrics.reduce((sum, m) => sum + m.total_applications, 0);
  const totalHired = funnelMetrics.reduce((sum, m) => sum + m.hired_count, 0);
  const avgPlacementRate = funnelMetrics.length > 0
    ? (funnelMetrics.reduce((sum, m) => sum + m.placement_rate, 0) / funnelMetrics.length).toFixed(1)
    : '0';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Aggregate Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Learners"
          value={totalLearners}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          description="Across all cohorts"
        />
        <StatCard
          title="Graduated"
          value={totalGraduated}
          icon={<GraduationCap className="h-4 w-4 text-muted-foreground" />}
          description={`${totalLearners > 0 ? ((totalGraduated / totalLearners) * 100).toFixed(0) : 0}% completion rate`}
        />
        <StatCard
          title="Applications"
          value={totalApplications}
          icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
          description="Jobs & internships"
        />
        <StatCard
          title="Hired"
          value={totalHired}
          icon={<Award className="h-4 w-4 text-muted-foreground" />}
          description="Successful placements"
        />
        <StatCard
          title="Placement Rate"
          value={`${avgPlacementRate}%`}
          icon={<Target className="h-4 w-4 text-muted-foreground" />}
          description="Average across cohorts"
        />
      </div>

      {/* Cohort Funnel Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Placement Funnel by Cohort
          </CardTitle>
          <CardDescription>
            Track learner progression from enrollment to placement
          </CardDescription>
        </CardHeader>
        <CardContent>
          {funnelMetrics.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No cohort data available yet</p>
              <p className="text-sm">Create cohorts and add learners to see placement metrics</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cohort</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Learners</TableHead>
                  <TableHead className="text-center">Graduated</TableHead>
                  <TableHead className="text-center">Applications</TableHead>
                  <TableHead className="text-center">Hired</TableHead>
                  <TableHead>Placement Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {funnelMetrics.map((metric) => (
                  <TableRow key={metric.cohort_id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{metric.cohort_name}</p>
                        {metric.start_date && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(metric.start_date).toLocaleDateString()}
                            {metric.end_date && ` - ${new Date(metric.end_date).toLocaleDateString()}`}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        metric.cohort_status === 'active' ? 'default' :
                        metric.cohort_status === 'completed' ? 'secondary' :
                        'outline'
                      }>
                        {metric.cohort_status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{metric.total_learners}</TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">{metric.graduated_learners}</span>
                      <span className="text-muted-foreground text-sm ml-1">
                        ({metric.total_learners > 0 
                          ? ((metric.graduated_learners / metric.total_learners) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span>{metric.total_applications}</span>
                        <span className="text-xs text-muted-foreground">
                          ({metric.job_applications} jobs, {metric.internship_applications} internships)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-medium text-green-600">
                      {metric.hired_count}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={metric.placement_rate} className="h-2 w-20" />
                        <span className="text-sm font-medium">{metric.placement_rate}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Partner Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Partner Employer Performance
          </CardTitle>
          <CardDescription>
            Track hiring activity by partner employers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {partnerMetrics.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No partner data available yet</p>
              <p className="text-sm">Add partner employers to see performance metrics</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-center">Jobs</TableHead>
                  <TableHead className="text-center">Internships</TableHead>
                  <TableHead className="text-center">Applications</TableHead>
                  <TableHead className="text-center">Hires</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partnerMetrics.map((metric) => (
                  <TableRow key={metric.partner_id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{metric.partner_name}</span>
                        {metric.verified && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                            Verified
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{metric.industry || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={
                        metric.partnership_tier === 'strategic' ? 'default' :
                        metric.partnership_tier === 'premium' ? 'secondary' :
                        'outline'
                      }>
                        {metric.partnership_tier}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{metric.total_jobs_posted}</TableCell>
                    <TableCell className="text-center">{metric.total_internships_posted}</TableCell>
                    <TableCell className="text-center">
                      {metric.job_applications_received + metric.internship_applications_received}
                    </TableCell>
                    <TableCell className="text-center font-medium text-green-600">
                      {metric.total_hires}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
