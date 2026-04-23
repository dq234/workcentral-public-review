
import React from 'react';
import { Helmet } from "react-helmet-async";
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { useWorkspaceSetup } from '@/hooks/useWorkspaceSetup';
import CustomerDashboard from '@/components/dashboard/CustomerDashboard';
import RoleBasedNavigation from '@/components/navigation/RoleBasedNavigation';
import { PersonalizedDashboard } from '@/components/dashboard/PersonalizedDashboard';
import { WorkflowShortcutsPanel } from '@/components/navigation/WorkflowShortcutsPanel';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Layout, Workflow } from 'lucide-react';

interface UnifiedDashboardPageProps {
  defaultTab?: string;
}

const UnifiedDashboardPage: React.FC<UnifiedDashboardPageProps> = ({ defaultTab }) => {
  const { user, loading } = useAuth();
  const { currentUserRole, loading: roleLoading } = useUnifiedRoleAccess();
  const { hasWorkspaceError } = useWorkspaceSetup();

  console.log('UnifiedDashboard rendering:', {
    user: !!user,
    currentUserRole,
    loading,
    roleLoading
  });

  if (loading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Dashboard | WorkCentral</title>
        <meta name="description" content="Your business dashboard - manage all your services, tools, and team activities from one place." />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        {hasWorkspaceError && (
          <div className="container mx-auto p-6">
            <Alert className="mb-6 border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                There was an issue setting up your workspace, but you can still access your dashboard. 
                Some features may be limited. Please contact support if this persists.
              </AlertDescription>
            </Alert>
          </div>
        )}
        
        <div className="container mx-auto p-6">
          <RoleBasedNavigation />
        </div>
        
        <div className="container mx-auto p-6">
          <Tabs defaultValue="operations" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="operations" className="flex items-center gap-2">
                <Layout className="h-4 w-4" />
                Operations
              </TabsTrigger>
              <TabsTrigger value="personal" className="flex items-center gap-2">
                <Layout className="h-4 w-4" />
                Personal
              </TabsTrigger>
              <TabsTrigger value="workflows" className="flex items-center gap-2">
                <Workflow className="h-4 w-4" />
                Workflows
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="operations">
              <CustomerDashboard defaultTab={defaultTab} />
            </TabsContent>
            
            <TabsContent value="personal">
              <PersonalizedDashboard />
            </TabsContent>
            
            <TabsContent value="workflows">
              <WorkflowShortcutsPanel />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default UnifiedDashboardPage;
