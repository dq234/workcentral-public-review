/**
 * Phase 2: Learner Placement Portal Page
 * Public-facing page for learners to view their placement status
 */

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Target, 
  Briefcase, 
  GraduationCap,
  ArrowRight,
  Building2
} from 'lucide-react';
import { Link } from 'react-router-dom';

import JobReadinessScorecard from '@/modules/placement/components/JobReadinessScorecard';
import { useInternshipRoles, useCohortMembers } from '@/modules/placement/hooks/usePlacementData';

export default function LearnerPlacementPortal() {
  const { user } = useAuth();
  const { internships, loading: loadingInternships } = useInternshipRoles();
  
  // Filter to open internships
  const openInternships = internships.filter(i => i.status === 'open');

  if (!user) {
    return (
      <div className="container mx-auto py-16">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <Target className="h-12 w-12 mx-auto mb-4 text-primary" />
            <CardTitle>Placement Portal</CardTitle>
            <CardDescription>
              Sign in to view your job readiness score and placement opportunities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/auth">
              <Button className="w-full">
                Sign In to Continue
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Target className="h-8 w-8" />
            Your Placement Portal
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your job readiness and explore placement opportunities
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Job Readiness Scorecard */}
        <div className="lg:col-span-1">
          <JobReadinessScorecard 
            userId={user.id} 
            tenantId="default"
            showRecalculate={true}
          />
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="internships" className="space-y-4">
            <TabsList>
              <TabsTrigger value="internships" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Internships
              </TabsTrigger>
              <TabsTrigger value="jobs" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Jobs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="internships" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    Open Internship Opportunities
                  </CardTitle>
                  <CardDescription>
                    Apply to internships matched to your skills and learning progress
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingInternships ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                  ) : openInternships.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No internship opportunities available right now</p>
                      <p className="text-sm">Check back soon for new openings</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {openInternships.map((internship) => (
                        <div
                          key={internship.id}
                          className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-medium">{internship.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {internship.partner_employer?.name || 'Partner Employer'}
                                {internship.location && ` • ${internship.location}`}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary">
                                  {internship.duration_months} months
                                </Badge>
                                {internship.is_paid && (
                                  <Badge variant="outline" className="text-green-600">
                                    Paid
                                  </Badge>
                                )}
                                {internship.is_remote && (
                                  <Badge variant="outline">Remote</Badge>
                                )}
                              </div>
                            </div>
                            <Link to={`/learn/internships/${internship.id}/apply`}>
                              <Button size="sm">
                                Apply
                                <ArrowRight className="h-4 w-4 ml-1" />
                              </Button>
                            </Link>
                          </div>
                          {internship.description && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {internship.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="jobs" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Job Opportunities
                  </CardTitle>
                  <CardDescription>
                    Full-time positions from our partner employers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Browse available jobs</p>
                    <Link to="/careers">
                      <Button variant="outline" className="mt-4">
                        View All Jobs
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Cohort Membership */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Your Cohorts
              </CardTitle>
              <CardDescription>
                Learning cohorts you are enrolled in
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6 text-muted-foreground">
                <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>You are not enrolled in any cohorts yet</p>
                <p className="text-sm">Cohort enrollment is managed by administrators</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
