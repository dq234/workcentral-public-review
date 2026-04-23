
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Users, Briefcase, Search, Calendar, UserCheck, TrendingUp } from 'lucide-react';
import { SurveyManagementDashboard } from '@/components/recruitment/surveys/SurveyManagementDashboard';

const RecruitmentManagement: React.FC = () => {
  const { toast } = useToast();

  const handleJobPost = () => {
    toast({
      title: "Job Posted",
      description: "Your job posting has been published successfully.",
    });
  };

  const handleCandidateSearch = () => {
    toast({
      title: "Candidate Search",
      description: "Searching for qualified candidates...",
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Recruitment Management</h1>
        <p className="text-muted-foreground">
          Manage your recruitment process, leads, and find the best talent
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="survey-leads">Survey Leads</TabsTrigger>
          <TabsTrigger value="jobs">Job Postings</TabsTrigger>
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-green-600">+3 this week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Survey Leads</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-blue-600">8 new this week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Applications</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">156</div>
                <p className="text-xs text-green-600">+12% this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23%</div>
                <p className="text-xs text-green-600">Survey to job conversion</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Postings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <button 
                  onClick={handleJobPost}
                  className="w-full p-4 border rounded-lg hover:bg-gray-50"
                >
                  Create New Job Posting
                </button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Candidate Search
                </CardTitle>
              </CardHeader>
              <CardContent>
                <button 
                  onClick={handleCandidateSearch}
                  className="w-full p-4 border rounded-lg hover:bg-gray-50"
                >
                  Find Candidates
                </button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="survey-leads">
          <SurveyManagementDashboard />
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          <div className="text-center py-12">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Job Management</h3>
            <p className="text-muted-foreground mb-4">
              This module is actively being developed. Request early access to be among the first to use it.
            </p>
            <button 
              onClick={handleJobPost}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
            >
              Create Job Posting
            </button>
          </div>
        </TabsContent>

        <TabsContent value="candidates" className="space-y-6">
          <div className="text-center py-12">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Candidate Management</h3>
            <p className="text-muted-foreground mb-4">
              Advanced candidate tracking and management features are being enhanced.
            </p>
            <button 
              onClick={handleCandidateSearch}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
            >
              Search Candidates
            </button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RecruitmentManagement;
