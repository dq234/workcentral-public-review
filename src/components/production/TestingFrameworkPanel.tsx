import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertTriangle, Clock, Target, TestTube, Play } from 'lucide-react';
import { toast } from 'sonner';
import { useAutomatedTestingIntegration } from '@/hooks/useAutomatedTestingIntegration';

interface TestSuite {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  progress: number;
  tests: TestCase[];
}

interface TestCase {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  duration?: number;
  error?: string;
}

export const TestingFrameworkPanel = () => {
  const { 
    config, 
    isRunning: automatedRunning, 
    runTestSuite: runAutomatedTest, 
    runFullTestSuite,
    getTestMetrics 
  } = useAutomatedTestingIntegration();
  const [testSuites, setTestSuites] = useState<TestSuite[]>([
    {
      id: 'unit',
      name: 'Unit Tests',
      status: 'pending',
      progress: 0,
      tests: [
        { id: 'auth', name: 'Authentication Tests', status: 'pending' },
        { id: 'security', name: 'Security Tests', status: 'pending' },
        { id: 'performance', name: 'Performance Tests', status: 'pending' },
        { id: 'database', name: 'Database Tests', status: 'pending' }
      ]
    },
    {
      id: 'integration',
      name: 'Integration Tests',
      status: 'pending',
      progress: 0,
      tests: [
        { id: 'api', name: 'API Integration', status: 'pending' },
        { id: 'workflow', name: 'Workflow Tests', status: 'pending' },
        { id: 'realtime', name: 'Real-time Features', status: 'pending' }
      ]
    },
    {
      id: 'e2e',
      name: 'End-to-End Tests',
      status: 'pending',
      progress: 0,
      tests: [
        { id: 'user-flows', name: 'User Flows', status: 'pending' },
        { id: 'critical-paths', name: 'Critical Paths', status: 'pending' },
        { id: 'edge-cases', name: 'Edge Cases', status: 'pending' }
      ]
    }
  ]);

  const [overallCoverage, setOverallCoverage] = useState(85);
  const [running, setRunning] = useState(false);

  const runTestSuite = async (suiteId: string) => {
    setRunning(true);
    
    // Update suite status to running
    setTestSuites(prev => prev.map(suite => 
      suite.id === suiteId 
        ? { ...suite, status: 'running', progress: 0 }
        : suite
    ));

    const suite = testSuites.find(s => s.id === suiteId);
    if (!suite) return;

    // Simulate running tests
    for (let i = 0; i < suite.tests.length; i++) {
      const test = suite.tests[i];
      
      // Update test status to running
      setTestSuites(prev => prev.map(s => 
        s.id === suiteId 
          ? {
              ...s,
              tests: s.tests.map(t => 
                t.id === test.id 
                  ? { ...t, status: 'running' }
                  : t
              )
            }
          : s
      ));

      // Simulate test execution time
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

      // Randomly pass/fail tests (90% pass rate)
      const passed = Math.random() > 0.1;
      const duration = Math.floor(100 + Math.random() * 500);

      setTestSuites(prev => prev.map(s => 
        s.id === suiteId 
          ? {
              ...s,
              progress: ((i + 1) / s.tests.length) * 100,
              tests: s.tests.map(t => 
                t.id === test.id 
                  ? { 
                      ...t, 
                      status: passed ? 'passed' : 'failed',
                      duration,
                      error: passed ? undefined : 'Test assertion failed'
                    }
                  : t
              )
            }
          : s
      ));
    }

    // Update suite final status
    const finalSuite = testSuites.find(s => s.id === suiteId);
    const allPassed = finalSuite?.tests.every(t => t.status === 'passed');
    
    setTestSuites(prev => prev.map(suite => 
      suite.id === suiteId 
        ? { ...suite, status: allPassed ? 'passed' : 'failed', progress: 100 }
        : suite
    ));

    toast.success(`${suite.name} completed`);
    setRunning(false);
  };

  const runAllTests = async () => {
    setRunning(true);
    for (const suite of testSuites) {
      await runTestSuite(suite.id);
    }
    setRunning(false);
    toast.success('All test suites completed');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'running': return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'default';
      case 'failed': return 'destructive';
      case 'running': return 'secondary';
      default: return 'outline';
    }
  };

  const totalTests = testSuites.reduce((sum, suite) => sum + suite.tests.length, 0);
  const passedTests = testSuites.reduce((sum, suite) => 
    sum + suite.tests.filter(t => t.status === 'passed').length, 0
  );

  return (
    <div className="grid gap-6">
      {/* Test Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Code Coverage</p>
                <p className="text-2xl font-bold">{overallCoverage}%</p>
              </div>
              <TestTube className="h-8 w-8 text-blue-500" />
            </div>
            <Progress value={overallCoverage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Tests</p>
                <p className="text-2xl font-bold">{totalTests}</p>
              </div>
              <Target className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Passed</p>
                <p className="text-2xl font-bold text-green-500">{passedTests}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold text-red-500">
                  {totalTests - passedTests}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Test Suites */}
      <div className="grid gap-6 md:grid-cols-1">
        {testSuites.map((suite) => (
          <Card key={suite.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(suite.status)}
                  {suite.name}
                  <Badge variant={getStatusColor(suite.status)}>
                    {suite.status}
                  </Badge>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => runTestSuite(suite.id)}
                  disabled={running || suite.status === 'running'}
                >
                  <Play className="h-4 w-4 mr-1" />
                  Run
                </Button>
              </CardTitle>
              <CardDescription>
                {suite.tests.length} tests • {suite.progress.toFixed(0)}% complete
              </CardDescription>
              {suite.status === 'running' && (
                <Progress value={suite.progress} className="mt-2" />
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {suite.tests.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(test.status)}
                      <span className="text-sm">{test.name}</span>
                      {test.error && (
                        <Badge variant="destructive" className="text-xs">
                          {test.error}
                        </Badge>
                      )}
                    </div>
                    {test.duration && (
                      <span className="text-xs text-muted-foreground">
                        {test.duration}ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Test Actions</CardTitle>
          <CardDescription>Run comprehensive test suites</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button 
              onClick={runAllTests} 
              disabled={running}
              className="flex items-center gap-2"
            >
              <TestTube className="h-4 w-4" />
              {running ? 'Running Tests...' : 'Run All Tests'}
            </Button>
            <Button 
              onClick={runFullTestSuite} 
              disabled={automatedRunning}
              variant="outline"
              className="flex items-center gap-2"
            >
              <TestTube className="h-4 w-4" />
              {automatedRunning ? 'Running Automated Tests...' : 'Run Automated Suite'}
            </Button>
            <Button variant="outline" disabled={running}>
              Generate Coverage Report
            </Button>
            <Button variant="outline" disabled={running}>
              Export Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};