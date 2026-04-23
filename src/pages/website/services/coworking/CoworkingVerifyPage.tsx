/**
 * Coworking Payment Verification Page
 * Route: /services/coworking/verify
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  ArrowRight,
  Download,
  Calendar,
  MapPin,
  QrCode,
  Home,
  UserPlus
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

type VerificationStatus = 'verifying' | 'success' | 'failed' | 'already_paid';

interface VerificationResult {
  status: VerificationStatus;
  orderId?: string;
  passType?: string;
  locationName?: string;
  validFrom?: string;
  validUntil?: string;
  invoiceNumber?: string;
  amount?: number;
  error?: string;
}

const CoworkingVerifyPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const reference = searchParams.get('reference');
  const provider = searchParams.get('provider');
  
  const [result, setResult] = useState<VerificationResult>({ status: 'verifying' });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });
  }, []);
  useEffect(() => {
    if (!reference || !provider) {
      toast.error('Invalid payment reference');
      navigate('/services/coworking');
      return;
    }

    verifyPayment();
  }, [reference, provider]);

  const verifyPayment = async () => {
    try {
      // Call edge function to verify payment
      const response = await fetch(
        'https://hlfjigpwjrxxjowzealr.supabase.co/functions/v1/cw-verify-payment',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'sb_publishable_qms5W7YefN6mhKuLiPU7Sg_IGSPJzEj'
          },
          body: JSON.stringify({
            provider,
            reference
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        // Handle already paid (idempotent)
        if (data.status === 'already_paid') {
          setResult({
            status: 'already_paid',
            orderId: data.orderId,
            passType: data.passType,
            locationName: data.locationName,
            validFrom: data.validFrom,
            validUntil: data.validUntil,
            invoiceNumber: data.invoiceNumber,
            amount: data.amount
          });
        } else {
          setResult({
            status: 'success',
            orderId: data.orderId,
            passType: data.passType,
            locationName: data.locationName,
            validFrom: data.validFrom,
            validUntil: data.validUntil,
            invoiceNumber: data.invoiceNumber,
            amount: data.amount
          });
          toast.success('Payment verified successfully!');
        }
        
        // Clear session storage
        sessionStorage.removeItem('coworking_selection');
        sessionStorage.removeItem('coworking_payment_ref');
      } else {
        setResult({
          status: 'failed',
          error: data.error || data.providerMessage || 'Payment verification failed'
        });
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      setResult({
        status: 'failed',
        error: 'Failed to verify payment. Please contact support.'
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-12 pt-24">
        <div className="container mx-auto px-4 max-w-2xl">
          {result.status === 'verifying' && (
            <Card className="premium-card border-0 text-center">
              <CardContent className="py-16">
                <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-2">Verifying Payment</h2>
                <p className="text-muted-foreground">
                  Please wait while we confirm your payment...
                </p>
              </CardContent>
            </Card>
          )}

          {result.status === 'success' && (
            <Card className="premium-card border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-secondary to-secondary/80 p-8 text-center text-secondary-foreground">
                <CheckCircle className="h-16 w-16 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
                <p className="opacity-90">Your coworking access has been activated</p>
              </div>
              
              <CardContent className="p-6 space-y-6">
                {/* Access Details */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Access Type</span>
                    <Badge variant="secondary">{result.passType}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Location
                    </span>
                    <span className="font-medium">{result.locationName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Valid From
                    </span>
                    <span className="font-medium">{result.validFrom && formatDate(result.validFrom)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Valid Until
                    </span>
                    <span className="font-medium">{result.validUntil && formatDate(result.validUntil)}</span>
                  </div>
                </div>

                {/* Invoice Info */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Invoice Number</span>
                    <span className="font-mono text-sm">{result.invoiceNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Amount Paid</span>
                    <span className="font-bold text-primary">{result.amount && formatNaira(result.amount)}</span>
                  </div>
                </div>

                {/* QR Code Placeholder */}
                <div className="text-center py-4">
                  <div className="w-32 h-32 mx-auto bg-muted rounded-lg flex items-center justify-center mb-2">
                    <QrCode className="h-16 w-16 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {isAuthenticated 
                      ? 'Your access QR code will be available in your dashboard'
                      : 'Create an account to access your QR code and manage bookings'}
                  </p>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  {isAuthenticated ? (
                    <Button 
                      className="w-full premium-button" 
                      size="lg"
                      onClick={() => navigate('/app/coworking')}
                    >
                      Go to My Coworking Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button 
                      className="w-full premium-button" 
                      size="lg"
                      onClick={() => navigate('/auth?redirect=/app/coworking')}
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Create Account to Access Dashboard
                    </Button>
                  )}
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={() => toast.info('Download is being prepared')}>
                      <Download className="h-4 w-4 mr-2" />
                      Receipt
                    </Button>
                    <Button variant="outline" onClick={() => navigate('/')}>
                      <Home className="h-4 w-4 mr-2" />
                      Home
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  A confirmation email has been sent to your email address with your access details and receipt.
                </p>
              </CardContent>
            </Card>
          )}

          {result.status === 'failed' && (
            <Card className="premium-card border-0 text-center">
              <CardContent className="py-16">
                <XCircle className="h-16 w-16 text-destructive mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-2">Payment Failed</h2>
                <p className="text-muted-foreground mb-6">
                  {result.error || 'We could not verify your payment. Please try again.'}
                </p>
                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    onClick={() => navigate('/services/coworking')}
                  >
                    Try Again
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/contact')}
                  >
                    Contact Support
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {result.status === 'already_paid' && (
            <Card className="premium-card border-0 text-center">
              <CardContent className="py-16">
                <CheckCircle className="h-16 w-16 text-secondary mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-2">Already Processed</h2>
                <p className="text-muted-foreground mb-6">
                  This payment has already been processed.
                  {isAuthenticated 
                    ? ' Check your dashboard for details.'
                    : ' Create an account to manage your bookings.'}
                </p>
                {isAuthenticated ? (
                  <Button onClick={() => navigate('/app/coworking')}>
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={() => navigate('/auth?redirect=/app/coworking')}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create Account to Access Dashboard
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CoworkingVerifyPage;
