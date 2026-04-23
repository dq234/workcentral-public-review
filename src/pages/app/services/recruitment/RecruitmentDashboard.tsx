import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  Briefcase, 
  Users, 
  ListFilter, 
  BarChart4, 
  Settings,
  Calendar,
  Mail,
  Brain,
  FileText
} from 'lucide-react';
import JobPostingsList from './components/jobs/JobPostingsList';
import CandidatesList from './components/candidates/CandidatesList';
import { PipelineBoard } from './components/pipeline';
import { RecruitmentAnalytics } from './components/analytics';
import { InterviewsDashboard } from './components/interviews';
import { EmailsDashboard } from './components/emails';
import { AIMatchingDashboard } from './components/ai';
import { AssessmentsDashboard } from './components/assessments';

const RecruitmentDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState("jobs");

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Recruitment Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage job postings, candidates, and the hiring process
        </p>
      </div>

      <Tabs defaultValue="jobs" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <TabsList className="grid sm:w-auto w-full grid-cols-4 lg:grid-cols-8">
            <TabsTrigger value="jobs" className="flex gap-2">
              <Briefcase className="h-4 w-4" />
              <span className="hidden lg:inline">Jobs</span>
            </TabsTrigger>
            <TabsTrigger value="candidates" className="flex gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden lg:inline">Candidates</span>
            </TabsTrigger>
            <TabsTrigger value="pipeline" className="flex gap-2">
              <ListFilter className="h-4 w-4" />
              <span className="hidden lg:inline">Pipeline</span>
            </TabsTrigger>
            <TabsTrigger value="interviews" className="flex gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden lg:inline">Interviews</span>
            </TabsTrigger>
            <TabsTrigger value="assessments" className="flex gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden lg:inline">Assessments</span>
            </TabsTrigger>
            <TabsTrigger value="ai-matching" className="flex gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden lg:inline">AI Match</span>
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex gap-2">
              <Mail className="h-4 w-4" />
              <span className="hidden lg:inline">Emails</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex gap-2">
              <BarChart4 className="h-4 w-4" />
              <span className="hidden lg:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        <TabsContent value="jobs" className="mt-0">
          <JobPostingsList />
        </TabsContent>
        <TabsContent value="candidates" className="mt-0">
          <CandidatesList />
        </TabsContent>
        <TabsContent value="pipeline" className="mt-0">
          <PipelineBoard />
        </TabsContent>
        <TabsContent value="interviews" className="mt-0">
          <InterviewsDashboard />
        </TabsContent>
        <TabsContent value="assessments" className="mt-0">
          <AssessmentsDashboard />
        </TabsContent>
        <TabsContent value="ai-matching" className="mt-0">
          <AIMatchingDashboard />
        </TabsContent>
        <TabsContent value="emails" className="mt-0">
          <EmailsDashboard />
        </TabsContent>
        <TabsContent value="analytics" className="mt-0">
          <RecruitmentAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RecruitmentDashboard;
