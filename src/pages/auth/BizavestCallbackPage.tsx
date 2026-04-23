/**
 * Bizavest SSO Callback Page
 * 
 * Handles the OAuth callback from Bizavest after authentication
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useBizavestSSO } from '@/hooks/auth/useBizavestSSO';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const BizavestCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleBizavestCallback } = useBizavestSSO();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const processCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const error = searchParams.get('error');
      const errorDescription = searchParams.get('error_description');
      
      // Handle OAuth error from Bizavest
      if (error) {
        setStatus('error');
        setErrorMessage(errorDescription || error || 'Authentication was denied');
        return;
      }
      
      // Validate required parameters
      if (!code || !state) {
        setStatus('error');
        setErrorMessage('Invalid callback - missing authorization code or state');
        return;
      }
      
      // Process the callback
      const result = await handleBizavestCallback(code, state);
      
      if (result.success) {
        setStatus('success');
        // Redirect to dashboard after short delay
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1500);
      } else {
        setStatus('error');
        setErrorMessage(result.error || 'Authentication failed');
      }
    };

    processCallback();
  }, [searchParams, handleBizavestCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bizavest-blue/5 via-bizavest-cyan/5 to-bizavest-yellow/5">
      <div className="bg-card p-8 rounded-lg shadow-sm border max-w-md w-full mx-4 text-center">
        {status === 'loading' && (
          <>
            <LoadingSpinner className="mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Signing you in...</h2>
            <p className="text-muted-foreground">
              Completing Bizavest authentication
            </p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-green-700">
              Authentication Successful
            </h2>
            <p className="text-muted-foreground">
              Welcome to the Member Portal. Redirecting to dashboard...
            </p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-destructive">
              Authentication Failed
            </h2>
            <p className="text-muted-foreground mb-4">
              {errorMessage}
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => navigate('/auth')} 
                className="w-full"
              >
                Return to Login
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.location.reload()} 
                className="w-full"
              >
                Try Again
              </Button>
            </div>
          </>
        )}
        
        <div className="mt-6 pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            Powered by Bizavest
          </p>
        </div>
      </div>
    </div>
  );
};

export default BizavestCallbackPage;
