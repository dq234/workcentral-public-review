import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Play, Loader2 } from 'lucide-react';
import { ZohoMigrationTester } from '@/test-zoho-migration';

interface TestResult {
  step: string;
  success: boolean;
  message: string;
  data?: any;
}

export const ZohoMigrationTestRunner: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [summary, setSummary] = useState<{ passed: number; failed: number; total: number } | null>(null);

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);
    setSummary(null);

    try {
      const tester = new ZohoMigrationTester();
      const testResults = await tester.runProductionReadinessTest();
      const testSummary = tester.getTestSummary();
      
      setResults(testResults);
      setSummary(testSummary);
    } catch (error) {
      console.error('Test execution failed:', error);
      setResults([{
        step: 'Test Execution',
        success: false,
        message: `Test runner failed: ${error}`,
      }]);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <AlertCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getStatusBadge = (success: boolean) => {
    return (
      <Badge variant={success ? "default" : "destructive"}>
        {success ? "PASS" : "FAIL"}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Zoho Migration Center - Production Readiness Test
            <Button onClick={runTests} disabled={isRunning}>
              {isRunning ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Tests
                </>
              )}
            </Button>
          </CardTitle>
          <CardDescription>
            Comprehensive test suite to validate Zoho Books migration functionality
          </CardDescription>
        </CardHeader>
        <CardContent>
          {summary && (
            <div className="mb-6 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold mb-2">Test Summary</h3>
              <div className="flex items-center space-x-4">
                <span className="text-sm">
                  <strong>Total:</strong> {summary.total}
                </span>
                <span className="text-sm text-green-600">
                  <strong>Passed:</strong> {summary.passed}
                </span>
                <span className="text-sm text-red-600">
                  <strong>Failed:</strong> {summary.failed}
                </span>
                <Badge 
                  variant={summary.failed === 0 ? "default" : "destructive"}
                  className="ml-auto"
                >
                  {summary.failed === 0 ? "PRODUCTION READY" : "NOT PRODUCTION READY"}
                </Badge>
              </div>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Test Results:</h3>
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 border rounded-lg"
                >
                  {getStatusIcon(result.success)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm">{result.step}</h4>
                      {getStatusBadge(result.success)}
                    </div>
                    <p className="text-sm text-muted-foreground">{result.message}</p>
                    {result.data && (
                      <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isRunning && results.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Click "Run Tests" to start the production readiness validation
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};