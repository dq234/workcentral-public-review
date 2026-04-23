import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';

const ClientPortalAuth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Auto-fill from URL parameters if available
  React.useEffect(() => {
    const urlToken = searchParams.get('token');
    const urlEmail = searchParams.get('email');
    
    if (urlToken) setAccessToken(urlToken);
    if (urlEmail) setEmail(decodeURIComponent(urlEmail));
  }, [searchParams]);

  const handleMagicLinkAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('client-portal-auth', {
        body: { email, accessToken }
      });

      if (error) throw error;

      if (data.success) {
        // Store client session
        localStorage.setItem('clientPortalToken', accessToken);
        localStorage.setItem('clientEmail', email);
        toast.success('Access granted! Welcome to your recruitment portal.');
        navigate('/client-portal/dashboard');
      } else {
        toast.error(data.message || 'Invalid access credentials');
      }
    } catch (error) {
      console.error('Portal access error:', error);
      toast.error('Failed to access portal. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Client Portal Access | WorkCentral Recruitment</title>
        <meta name="description" content="Access your dedicated recruitment project portal" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Client Portal Access</CardTitle>
            <p className="text-muted-foreground">
              Enter your email and access token to view your recruitment project
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleMagicLinkAccess} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@company.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accessToken">Access Token</Label>
                <Input
                  id="accessToken"
                  type="text"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Enter the access token from your email"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Check your email for the secure access token
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Access Portal'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p>Don't have access credentials?</p>
              <p>Contact your recruitment specialist for assistance.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default ClientPortalAuth;