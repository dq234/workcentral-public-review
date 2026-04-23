import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface TestConfig {
  testTypes: string[];
  environments: string[];
  coverage: number;
  parallel: boolean;
  timeout: number;
}

interface TestResults {
  testSuiteId: string;
  passed: number;
  failed: number;
  skipped: number;
  coverage: number;
  duration: number;
  environment: string;
}

export const useAutomatedTestingIntegration = () => {
  const { user } = useAuth();
  const [config, setConfig] = useState<TestConfig>({
    testTypes: ['unit', 'integration', 'e2e'],
    environments: ['staging', 'production'],
    coverage: 80,
    parallel: true,
    timeout: 300000 // 5 minutes
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestResults[]>([]);

  const runTestSuite = useCallback(async (testType: string) => {
    if (!user) return;

    try {
      setIsRunning(true);
      
      // Call automated testing edge function
      const { data, error } = await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'run_automated_tests',
          data: {
            testType,
            config,
            userId: user.id
          }
        }
      });

      if (error) throw error;

      // Process test results
      if (data.success) {
        const results: TestResults = {
          testSuiteId: data.data.suiteId,
          passed: data.data.passed || 0,
          failed: data.data.failed || 0,
          skipped: data.data.skipped || 0,
          coverage: data.data.coverage || 0,
          duration: data.data.duration || 0,
          environment: data.data.environment || 'staging'
        };

        setTestResults(prev => [...prev, results]);
        
        // Store results in database
        await supabase.from('audit_logs').insert({
          action: 'test_result',
          resource_type: 'testing',
          resource_id: results.testSuiteId,
          user_id: user.id,
          details: results as any,
          severity: results.failed > 0 ? 'medium' : 'low'
        });

        toast.success(`${testType} tests completed successfully`);
        return results;
      }
    } catch (error) {
      console.error(`Failed to run ${testType} tests:`, error);
      toast.error(`Failed to run ${testType} tests`);
      throw error;
    } finally {
      setIsRunning(false);
    }
  }, [user, config]);

  const runFullTestSuite = useCallback(async () => {
    if (!user) return;

    try {
      setIsRunning(true);
      const allResults: TestResults[] = [];

      for (const testType of config.testTypes) {
        const results = await runTestSuite(testType);
        if (results) {
          allResults.push(results);
        }
      }

      // Calculate overall metrics
      const totalPassed = allResults.reduce((sum, r) => sum + r.passed, 0);
      const totalFailed = allResults.reduce((sum, r) => sum + r.failed, 0);
      const avgCoverage = allResults.reduce((sum, r) => sum + r.coverage, 0) / allResults.length;

      toast.success(`Full test suite completed: ${totalPassed} passed, ${totalFailed} failed, ${avgCoverage.toFixed(1)}% coverage`);
      return allResults;
    } catch (error) {
      console.error('Failed to run full test suite:', error);
      toast.error('Failed to run full test suite');
      throw error;
    }
  }, [config.testTypes, runTestSuite, user]);

  const updateConfig = useCallback((newConfig: Partial<TestConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const getTestMetrics = useCallback(() => {
    if (testResults.length === 0) return null;

    const totalTests = testResults.reduce((sum, r) => sum + r.passed + r.failed + r.skipped, 0);
    const totalPassed = testResults.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = testResults.reduce((sum, r) => sum + r.failed, 0);
    const avgCoverage = testResults.reduce((sum, r) => sum + r.coverage, 0) / testResults.length;
    const successRate = totalTests > 0 ? (totalPassed / totalTests) * 100 : 0;

    return {
      totalTests,
      totalPassed,
      totalFailed,
      avgCoverage,
      successRate,
      lastRun: testResults[testResults.length - 1]
    };
  }, [testResults]);

  return {
    config,
    isRunning,
    testResults,
    runTestSuite,
    runFullTestSuite,
    updateConfig,
    getTestMetrics
  };
};