import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FinancePortalAccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setError('No access token provided.');
      return;
    }

    const verify = async () => {
      try {
        const { data, error: fnError } = await supabase.functions.invoke('finance-portal-verify', {
          body: { token },
        });

        if (fnError) throw fnError;

        if (data?.success && data.session) {
          localStorage.setItem('financePortalSession', JSON.stringify(data.session));
          toast.success(`Welcome, ${data.session.clientName}!`);
          navigate('/finance-portal/dashboard', { replace: true });
        } else {
          setError(data?.error || 'Invalid access token.');
        }
      } catch (err) {
        console.error('Verification error:', err);
        setError('Failed to verify access token. It may have expired.');
      }
    };

    verify();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <>
        <Helmet><title>Access Error | Finance Portal</title></Helmet>
        <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
          <Card className="w-full max-w-md text-center">
            <CardContent className="pt-8 pb-8 space-y-4">
              <XCircle className="h-16 w-16 text-destructive mx-auto" />
              <h2 className="text-xl font-semibold text-foreground">Access Error</h2>
              <p className="text-muted-foreground">{error}</p>
              <Button onClick={() => navigate('/finance-portal')}>Request New Link</Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>Verifying Access... | Finance Portal</title></Helmet>
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
        <Card className="w-full max-w-sm text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Verifying your access...</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default FinancePortalAccess;
