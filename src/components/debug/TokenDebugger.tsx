import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const TokenDebugger: React.FC = () => {
  const [token, setToken] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testToken = async () => {
    if (!token.trim()) {
      toast.error('Please enter a token');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      console.log('Testing token:', token);
      
      // Test the exact query used in the components
      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('invitation_token', token.trim())
        .eq('status', 'pending')
        .single();

      const result = {
        token: token.trim(),
        data: data,
        error: error,
        timestamp: new Date().toISOString()
      };

      console.log('Token test result:', result);
      setResults(result);

      if (error) {
        toast.error(`Error: ${error.message}`);
      } else if (data) {
        toast.success('Token found! Check results below.');
      } else {
        toast.warning('No data found for this token');
      }

    } catch (err) {
      console.error('Token test error:', err);
      setResults({
        token: token.trim(),
        error: err,
        timestamp: new Date().toISOString()
      });
      toast.error('Test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff Invitation Token Debugger</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="token">Invitation Token</Label>
          <Input
            id="token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Enter invitation token to test"
          />
        </div>
        
        <Button onClick={testToken} disabled={loading}>
          {loading ? 'Testing...' : 'Test Token'}
        </Button>

        {results && (
          <div className="space-y-2">
            <h4 className="font-medium">Test Results:</h4>
            <pre className="bg-muted p-4 rounded text-sm overflow-x-auto">
              {JSON.stringify(results, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};