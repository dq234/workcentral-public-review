
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InterviewScheduler from '@/components/recruitment/interviews/InterviewScheduler';
import AutomatedWorkflows from '@/components/recruitment/workflows/AutomatedWorkflows';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Calendar,
  Zap,
  BarChart3,
  Settings
} from 'lucide-react';

const PipelinePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState("interviews");

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Pipeline Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage interviews, workflows, and recruitment processes
        </p>
      </div>

      <Tabs defaultValue="interviews" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <TabsList className="grid sm:w-auto w-full grid-cols-3">
            <TabsTrigger value="interviews" className="flex gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden md:inline">Interviews</span>
            </TabsTrigger>
            <TabsTrigger value="workflows" className="flex gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden md:inline">Workflows</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden md:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="interviews" className="mt-0">
          <InterviewScheduler />
        </TabsContent>

        <TabsContent value="workflows" className="mt-0">
          <AutomatedWorkflows />
        </TabsContent>

        <TabsContent value="analytics" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Pipeline Analytics
              </CardTitle>
              <CardDescription>
                Advanced pipeline analytics and insights
              </CardDescription>
            </CardHeader>
            <CardContent className="py-12 text-center">
              <div className="bg-muted/30 rounded-lg p-8">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Advanced Pipeline Analytics</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Detailed pipeline analytics including conversion rates, time-to-hire metrics, 
                  and interviewer performance will be available in the next update.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PipelinePage;
