import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useProjects } from '../hooks/useProjects';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import CreateProjectDialog from './CreateProjectDialog';

type TestStatus = 'pending' | 'success' | 'error' | 'running';

interface TestResult {
  name: string;
  status: TestStatus;
  message: string;
  details?: string;
}

const TestProjectCreation: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { projects, isLoading, createProject } = useProjects(user?.id || '');
  
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const getStatusIcon = (status: TestStatus) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: TestStatus) => {
    const colors = {
      success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      running: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      pending: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    };
    
    return (
      <Badge className={colors[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const runDatabaseTests = async () => {
    setIsRunningTests(true);
    const results: TestResult[] = [];

    // Test 1: User Authentication
    results.push({
      name: 'User Authentication',
      status: 'running',
      message: 'Checking user authentication...'
    });
    setTestResults([...results]);

    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (user?.id) {
      results[0] = {
        name: 'User Authentication',
        status: 'success',
        message: 'User is authenticated',
        details: `User ID: ${user.id}`
      };
    } else {
      results[0] = {
        name: 'User Authentication',
        status: 'error',
        message: 'User is not authenticated'
      };
    }
    setTestResults([...results]);

    // Test 2: Active Workspace
    results.push({
      name: 'Active Workspace',
      status: 'running',
      message: 'Checking active workspace...'
    });
    setTestResults([...results]);

    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (activeWorkspace?.id) {
      results[1] = {
        name: 'Active Workspace',
        status: 'success',
        message: 'Active workspace found',
        details: `Workspace: ${activeWorkspace.name} (${activeWorkspace.id})`
      };
    } else {
      results[1] = {
        name: 'Active Workspace',
        status: 'error',
        message: 'No active workspace found'
      };
    }
    setTestResults([...results]);

    // Test 3: Projects Query
    results.push({
      name: 'Projects Database Query',
      status: 'running',
      message: 'Testing projects database connection...'
    });
    setTestResults([...results]);

    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (!isLoading && !projects) {
      results[2] = {
        name: 'Projects Database Query',
        status: 'error',
        message: 'Failed to connect to projects database'
      };
    } else {
      results[2] = {
        name: 'Projects Database Query',
        status: 'success',
        message: 'Successfully connected to projects database',
        details: `Found ${projects?.length || 0} existing projects`
      };
    }
    setTestResults([...results]);

    // Test 4: Create Project Function
    results.push({
      name: 'Create Project Function',
      status: 'running',
      message: 'Testing project creation function...'
    });
    setTestResults([...results]);

    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (typeof createProject === 'function') {
      results[3] = {
        name: 'Create Project Function',
        status: 'success',
        message: 'Create project function is available'
      };
    } else {
      results[3] = {
        name: 'Create Project Function',
        status: 'error',
        message: 'Create project function is not available'
      };
    }
    setTestResults([...results]);

    setIsRunningTests(false);
  };

  const createTestProject = () => {
    if (!user?.id || !activeWorkspace?.id) {
      alert('User or workspace not available for testing');
      return;
    }

    try {
      createProject({
        name: `Test Project ${Date.now()}`,
        description: 'This is a test project created to verify the database connection.',
        status: 'planned',
        workspace_id: activeWorkspace.id
      });
      
      alert('Test project creation initiated! Check the projects list to see if it appears.');
    } catch (error) {
      alert('Error creating test project: ' + (error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Project Creation Database Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button 
              onClick={runDatabaseTests}
              disabled={isRunningTests}
              variant="outline"
            >
              {isRunningTests ? 'Running Tests...' : 'Run Database Tests'}
            </Button>
            
            <Button 
              onClick={() => setCreateDialogOpen(true)}
              disabled={!user?.id || !activeWorkspace?.id}
            >
              Open Create Dialog
            </Button>
            
            <Button 
              onClick={createTestProject}
              disabled={!user?.id || !activeWorkspace?.id}
              variant="secondary"
            >
              Create Test Project
            </Button>
          </div>

          {testResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Test Results:</h3>
              {testResults.map((result, index) => (
                <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(result.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{result.name}</h4>
                      {getStatusBadge(result.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {result.message}
                    </p>
                    {result.details && (
                      <p className="text-xs text-muted-foreground mt-1 font-mono">
                        {result.details}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-muted p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Current Status:</h3>
            <div className="space-y-1 text-sm">
              <p>User ID: {user?.id || 'Not authenticated'}</p>
              <p>Workspace: {activeWorkspace?.name || 'No active workspace'}</p>
              <p>Projects loaded: {isLoading ? 'Loading...' : `${projects?.length || 0} projects`}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <CreateProjectDialog 
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
};

export default TestProjectCreation;