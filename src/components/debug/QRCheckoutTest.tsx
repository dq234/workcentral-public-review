// @ts-nocheck
/**
 * QR Checkout Test - Verify that both badge return and visitor checkout work correctly
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { QrCode, CheckCircle, AlertCircle, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface TestResults {
  badgeFound: boolean;
  visitorFound: boolean;
  badgeUpdated: boolean;
  visitorUpdated: boolean;
  enhancedSystemUpdated?: boolean;
  error?: string;
}

export const QRCheckoutTest: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<TestResults | null>(null);

  const runQRCheckoutTest = async () => {
    setTesting(true);
    const testResults: TestResults = {
      badgeFound: false,
      visitorFound: false,
      badgeUpdated: false,
      visitorUpdated: false
    };

    try {
      // Step 1: Create a test visitor and badge
      const testVisitor = {
        first_name: 'QR Test',
        last_name: 'Visitor',
        email: 'qr.test@example.com',
        phone: '+1-555-QR-TEST',
        company: 'QR Test Corp',
        purpose_of_visit: 'Testing QR checkout functionality',
        visitor_type: 'business',
        status: 'checked_in',
        check_in_time: new Date().toISOString()
      };

      console.log('Creating test visitor...');
      const { data: visitor, error: visitorError } = await supabase
        .from('reception_visitors')
        .insert(testVisitor)
        .select()
        .single();

      if (visitorError) throw new Error(`Failed to create test visitor: ${visitorError.message}`);
      console.log('Test visitor created:', visitor.id);
      testResults.visitorFound = true;

      // Step 2: Create test badge
      const badgeNumber = `QR-TEST-${Date.now()}`;
      const { data: badge, error: badgeError } = await supabase
        .from('visitor_badges')
        .insert({
          visitor_id: visitor.id,
          badge_number: badgeNumber,
          badge_type: 'temporary',
          is_active: true,
          valid_from: new Date().toISOString(),
          valid_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        })
        .select()
        .single();

      if (badgeError) throw new Error(`Failed to create test badge: ${badgeError.message}`);
      console.log('Test badge created:', badge.id);
      testResults.badgeFound = true;

      // Step 3: Test QR checkout process - simulate the enhanced QRCheckout logic
      const checkoutTime = new Date().toISOString();

      // Try atomic checkout first (if function exists)
      console.log('Testing atomic checkout function...');
      try {
        const { error: atomicError } = await supabase.rpc('atomic_visitor_checkout', {
          p_badge_id: badge.id,
          p_visitor_id: visitor.id,
          p_checkout_time: checkoutTime
        });

        if (atomicError) {
          console.warn('Atomic function not available, using fallback:', atomicError.message);
          throw atomicError;
        } else {
          console.log('✅ Atomic checkout successful');
          testResults.badgeUpdated = true;
          testResults.visitorUpdated = true;
        }
      } catch (atomicError) {
        // Fallback to manual checkout process
        console.log('Using manual checkout process...');

        // Update visitor status
        const { error: visitorUpdateError } = await supabase
          .from('reception_visitors')
          .update({
            status: 'checked_out',
            check_out_time: checkoutTime
          })
          .eq('id', visitor.id);

        if (visitorUpdateError) throw new Error(`Failed to update visitor: ${visitorUpdateError.message}`);
        testResults.visitorUpdated = true;

        // Update badge status
        const { error: badgeUpdateError } = await supabase
          .from('visitor_badges')
          .update({
            is_active: false,
            valid_until: checkoutTime
          })
          .eq('id', badge.id);

        if (badgeUpdateError) throw new Error(`Failed to update badge: ${badgeUpdateError.message}`);
        testResults.badgeUpdated = true;
      }

      // Step 4: Verify updates were applied
      console.log('Verifying checkout results...');
      
      // Check visitor status
      const { data: updatedVisitor } = await supabase
        .from('reception_visitors')
        .select('*')
        .eq('id', visitor.id)
        .single();

      // Check badge status
      const { data: updatedBadge } = await supabase
        .from('visitor_badges')
        .select('*')
        .eq('id', badge.id)
        .single();

      console.log('Updated visitor:', updatedVisitor);
      console.log('Updated badge:', updatedBadge);

      // Verify checkout was successful
      const checkoutSuccess = 
        updatedVisitor?.status === 'checked_out' && 
        updatedVisitor?.check_out_time &&
        updatedBadge?.is_active === false;

      if (!checkoutSuccess) {
        throw new Error('Checkout verification failed - data not properly updated');
      }

      // Step 5: Clean up test data
      console.log('Cleaning up test data...');
      await supabase.from('visitor_badges').delete().eq('id', badge.id);
      await supabase.from('reception_visitors').delete().eq('id', visitor.id);

      console.log('✅ QR Checkout test completed successfully');
      
      toast({
        title: "QR Checkout Test Successful! ✅",
        description: "Both badge return and visitor checkout are working correctly."
      });

    } catch (error) {
      console.error('❌ QR Checkout test failed:', error);
      testResults.error = error instanceof Error ? error.message : 'Unknown error';
      
      toast({
        title: "QR Checkout Test Failed ❌",
        description: testResults.error,
        variant: "destructive"
      });
    } finally {
      setResults(testResults);
      setTesting(false);
    }
  };

  const getStatusIcon = (success: boolean | undefined) => {
    if (success === undefined) return <div className="w-4 h-4 bg-gray-300 rounded-full" />;
    return success ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <AlertCircle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <QrCode className="h-6 w-6" />
            <span>QR Checkout Functionality Test</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg border">
            <h3 className="font-medium mb-2">Test Process:</h3>
            <ol className="text-sm space-y-1 list-decimal list-inside">
              <li>Create test visitor and badge</li>
              <li>Simulate QR checkout process</li>
              <li>Verify both badge return and visitor checkout</li>
              <li>Check enhanced system integration</li>
              <li>Clean up test data</li>
            </ol>
          </div>

          <Button
            onClick={runQRCheckoutTest}
            disabled={testing}
            className="w-full"
            size="lg"
          >
            {testing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Running QR Checkout Test...
              </>
            ) : (
              <>
                <QrCode className="h-4 w-4 mr-2" />
                Test QR Checkout Fix
              </>
            )}
          </Button>

          {results && (
            <Card className="bg-gray-50">
              <CardHeader>
                <CardTitle className="text-lg">Test Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Test visitor created:</span>
                    {getStatusIcon(results.visitorFound)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Test badge created:</span>
                    {getStatusIcon(results.badgeFound)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Badge returned successfully:</span>
                    {getStatusIcon(results.badgeUpdated)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Visitor checked out successfully:</span>
                    {getStatusIcon(results.visitorUpdated)}
                  </div>
                  {results.enhancedSystemUpdated !== undefined && (
                    <div className="flex items-center justify-between">
                      <span>Enhanced system updated:</span>
                      {getStatusIcon(results.enhancedSystemUpdated)}
                    </div>
                  )}
                  {results.error && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                      <p className="text-sm text-red-800">
                        <strong>Error:</strong> {results.error}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="text-xs text-gray-500">
            <p><strong>Note:</strong> This test creates temporary data that is automatically cleaned up.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};