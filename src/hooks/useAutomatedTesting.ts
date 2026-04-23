import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface TestResult {
  id: string;
  test_suite: string;
  test_name: string;
  test_type: 'unit' | 'integration' | 'e2e' | 'security' | 'performance';
  status: 'passed' | 'failed' | 'skipped' | 'error';
  execution_time: number;
  error_message?: string;
  stack_trace?: string;
  test_data: any;
  environment: string;
  created_at: string;
}

interface TestSummary {
  total_tests: number;
  passed: number;
  failed: number;
  skipped: number;
  error: number;
  execution_time: number;
  success_rate: number;
  last_run?: string;
}

interface TestSuite {
  name: string;
  tests: TestResult[];
  summary: TestSummary;
}

export const useAutomatedTesting = () => {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [testSuites, setTestSuites] = useState<TestSuite[]>([]);
  const [summary, setSummary] = useState<TestSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);

  // Load test results
  const loadTestResults = useCallback(async () => {
    try {
      setLoading(true);
      // Use existing audit_logs table for test results
      const { data: results, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('action', 'test_result')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;

      // Transform audit logs to test results format with proper type casting
      const testResults: TestResult[] = (results || []).map(log => {
        const details = log.details as any;
        return {
          id: log.id,
          test_suite: details?.test_suite || 'unknown',
          test_name: details?.test_name || 'unknown',
          test_type: details?.test_type || 'unit',
          status: details?.status || 'failed',
          execution_time: details?.execution_time || 0,
          error_message: details?.error_message,
          stack_trace: details?.stack_trace,
          test_data: details || {},
          environment: details?.environment || 'development',
          created_at: log.created_at
        };
      });

      setTestResults(testResults);

      // Group by test suite
      const suiteMap = new Map<string, TestResult[]>();
      testResults.forEach(result => {
        if (!suiteMap.has(result.test_suite)) {
          suiteMap.set(result.test_suite, []);
        }
        suiteMap.get(result.test_suite)!.push(result);
      });

      const suites: TestSuite[] = Array.from(suiteMap.entries()).map(([name, tests]) => {
        const summary = calculateTestSummary(tests);
        return { name, tests, summary };
      });

      setTestSuites(suites);

      // Calculate overall summary
      if (testResults.length > 0) {
        setSummary(calculateTestSummary(testResults));
      }
    } catch (error) {
      console.error('Failed to load test results:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Calculate test summary
  const calculateTestSummary = (tests: TestResult[]): TestSummary => {
    const total_tests = tests.length;
    const passed = tests.filter(t => t.status === 'passed').length;
    const failed = tests.filter(t => t.status === 'failed').length;
    const skipped = tests.filter(t => t.status === 'skipped').length;
    const error = tests.filter(t => t.status === 'error').length;
    const execution_time = tests.reduce((sum, t) => sum + (t.execution_time || 0), 0);
    const success_rate = total_tests > 0 ? (passed / total_tests) * 100 : 0;
    const last_run = tests.length > 0 ? tests[0].created_at : undefined;

    return {
      total_tests,
      passed,
      failed,
      skipped,
      error,
      execution_time,
      success_rate,
      last_run
    };
  };

  // Run automated tests
  const runTests = useCallback(async (testSuite?: string) => {
    if (!user) return;

    try {
      setRunning(true);
      console.log(`Running automated tests${testSuite ? ` for suite: ${testSuite}` : ''}`);

      const { data, error } = await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'run_automated_tests',
          data: { testSuite }
        }
      });

      if (error) throw error;
      if (data.success) {
        console.log('Tests completed:', data.data);
        // Reload results after tests complete
        setTimeout(loadTestResults, 1000);
      }
    } catch (error) {
      console.error('Failed to run tests:', error);
    } finally {
      setRunning(false);
    }
  }, [user, loadTestResults]);

  // Get test status color
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'passed': return 'text-green-600';
      case 'failed': return 'text-red-600';
      case 'error': return 'text-red-600';
      case 'skipped': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  }, []);

  // Get test status icon
  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'passed': return '✓';
      case 'failed': return '✗';
      case 'error': return '⚠';
      case 'skipped': return '○';
      default: return '?';
    }
  }, []);

  // Load initial data
  useEffect(() => {
    loadTestResults();
  }, [loadTestResults]);

  // Set up real-time updates for new test results
  useEffect(() => {
    const channel = supabase
      .channel('test-results')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'audit_logs'
        },
        () => {
          // Reload results when new tests are added
          loadTestResults();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadTestResults]);

  return {
    testResults,
    testSuites,
    summary,
    loading,
    running,
    runTests,
    refresh: loadTestResults,
    getStatusColor,
    getStatusIcon
  };
};