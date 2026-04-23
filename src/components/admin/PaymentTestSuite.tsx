
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PaymentTest {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'success' | 'error';
  result?: string;
  gateway: 'paystack' | 'flutterwave' | 'stripe';
}

const PaymentTestSuite = () => {
  const [tests, setTests] = useState<PaymentTest[]>([
    {
      id: 'paystack-initialize',
      name: 'Paystack Initialization',
      description: 'Test Paystack payment initialization',
      status: 'pending',
      gateway: 'paystack'
    },
    {
      id: 'flutterwave-initialize',
      name: 'Flutterwave Initialization',
      description: 'Test Flutterwave payment initialization',
      status: 'pending',
      gateway: 'flutterwave'
    },
    {
      id: 'stripe-initialize',
      name: 'Stripe Initialization',
      description: 'Test Stripe payment initialization',
      status: 'pending',
      gateway: 'stripe'
    },
    {
      id: 'webhook-processing',
      name: 'Webhook Processing',
      description: 'Test payment webhook handling',
      status: 'pending',
      gateway: 'paystack'
    }
  ]);

  const [isRunning, setIsRunning] = useState(false);

  const runPaymentTest = async (testId: string) => {
    setTests(prev => prev.map(test => 
      test.id === testId 
        ? { ...test, status: 'running' }
        : test
    ));

    try {
      // Test payment initialization
      const response = await fetch('/api/test-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          testId,
          amount: 1000, // Test amount in kobo/cents
          email: 'test@workcentral.ng'
        })
      });

      const result = await response.json();

      setTests(prev => prev.map(test => 
        test.id === testId 
          ? { 
              ...test, 
              status: result.success ? 'success' : 'error',
              result: result.message || result.error
            }
          : test
      ));
    } catch (error) {
      setTests(prev => prev.map(test => 
        test.id === testId 
          ? { 
              ...test, 
              status: 'error',
              result: error instanceof Error ? error.message : 'Unknown error'
            }
          : test
      ));
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    for (const test of tests) {
      await runPaymentTest(test.id);
      // Add delay between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    setIsRunning(false);
  };

  const getStatusIcon = (status: PaymentTest['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'running':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: PaymentTest['status']) => {
    const variants = {
      pending: 'secondary',
      running: 'default',
      success: 'default',
      error: 'destructive'
    } as const;

    return (
      <Badge variant={variants[status]} className={
        status === 'success' ? 'bg-green-100 text-green-800' : ''
      }>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Payment Gateway Tests</h2>
          <p className="text-muted-foreground">
            Test all payment gateways to ensure they're working correctly
          </p>
        </div>
        <Button 
          onClick={runAllTests} 
          disabled={isRunning}
          className="min-w-32"
        >
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </Button>
      </div>

      <div className="grid gap-4">
        {tests.map(test => (
          <Card key={test.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(test.status)}
                  <div>
                    <CardTitle className="text-lg">{test.name}</CardTitle>
                    <CardDescription>{test.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(test.status)}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => runPaymentTest(test.id)}
                    disabled={test.status === 'running' || isRunning}
                  >
                    Test
                  </Button>
                </div>
              </div>
            </CardHeader>
            {test.result && (
              <CardContent>
                <div className={`p-3 rounded-md text-sm ${
                  test.status === 'success' 
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {test.result}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Test Results Summary</CardTitle>
          <CardDescription>
            Overall payment gateway health check
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-600">
                {tests.filter(t => t.status === 'pending').length}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {tests.filter(t => t.status === 'running').length}
              </div>
              <div className="text-sm text-muted-foreground">Running</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {tests.filter(t => t.status === 'success').length}
              </div>
              <div className="text-sm text-muted-foreground">Passed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {tests.filter(t => t.status === 'error').length}
              </div>
              <div className="text-sm text-muted-foreground">Failed</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentTestSuite;
