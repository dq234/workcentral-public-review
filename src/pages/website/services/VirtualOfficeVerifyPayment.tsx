import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Loader2, FileText, Download, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSubscriptionAnalytics } from '@/hooks/virtualOffice/useSubscriptionAnalytics';

type VerificationStatus = 'loading' | 'success' | 'failed' | 'already_verified';

interface VerificationResult {
  status: VerificationStatus;
  subscription?: {
    id: string;
    planName: string;
    periodEnd: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    total: number;
    currency: string;
  };
  message?: string;
}

const VirtualOfficeVerifyPayment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const analytics = useSubscriptionAnalytics();
  const [result, setResult] = useState<VerificationResult>({ status: 'loading' });
  
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const gateway = searchParams.get('gateway') || 'paystack';
  const status = searchParams.get('status');
  
  useEffect(() => {
    if (!reference) {
      setResult({
        status: 'failed',
        message: 'No payment reference provided'
      });
      analytics.trackEvent('payment_verification_failed', { reason: 'no_reference' });
      return;
    }
    
    verifyPayment();
  }, [reference]);
  
  const verifyPayment = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('vo-verify-payment', {
        body: {
          reference,
          gateway,
          providedStatus: status
        }
      });
      
      if (error) throw error;
      
      if (data.success) {
        const newStatus = data.alreadyVerified ? 'already_verified' : 'success';
        setResult({
          status: newStatus,
          subscription: data.subscription,
          invoice: data.invoice,
          message: data.message
        });
        
        // Track successful conversion
        if (!data.alreadyVerified && data.subscription && data.invoice) {
          analytics.trackConversion(
            data.subscription.id,
            data.subscription.planName,
            data.invoice.total
          );
        }
        
        analytics.trackEvent('payment_verification_success', {
          subscriptionId: data.subscription?.id,
          planName: data.subscription?.planName,
          alreadyVerified: data.alreadyVerified
        });
      } else {
        setResult({
          status: 'failed',
          message: data.error || 'Payment verification failed'
        });
        analytics.trackEvent('payment_verification_failed', { reason: data.error });
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setResult({
        status: 'failed',
        message: err.message || 'Failed to verify payment'
      });
      analytics.trackEvent('payment_verification_error', { error: err.message });
    }
  };
  
  const renderContent = () => {
    switch (result.status) {
      case 'loading':
        return (
          <div className="text-center py-12">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Verifying your payment...</h2>
            <p className="text-muted-foreground">Please wait while we confirm your transaction</p>
          </div>
        );
        
      case 'success':
      case 'already_verified':
        return (
          <div className="text-center py-8">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              {result.status === 'already_verified' ? 'Payment Already Verified' : 'Payment Successful!'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {result.status === 'already_verified' 
                ? 'Your payment was already processed and your subscription is active.'
                : 'Your Virtual Office subscription is now active.'}
            </p>
            
            {result.subscription && (
              <Card className="max-w-md mx-auto mb-6 text-left">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Subscription Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan:</span>
                    <span className="font-medium">{result.subscription.planName}</span>
                  </div>
                  {result.invoice && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Invoice:</span>
                        <span className="font-medium">{result.invoice.invoiceNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount Paid:</span>
                        <span className="font-medium">
                          {result.invoice.currency} {result.invoice.total.toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valid Until:</span>
                    <span className="font-medium">
                      {new Date(result.subscription.periodEnd).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate('/app/virtual-office')} className="gap-2">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={() => navigate('/app/billing')} className="gap-2">
                <FileText className="h-4 w-4" /> View Invoice
              </Button>
            </div>
          </div>
        );
        
      case 'failed':
        return (
          <div className="text-center py-8">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
              <XCircle className="h-12 w-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">Payment Failed</h2>
            <p className="text-muted-foreground mb-6">
              {result.message || 'We could not verify your payment. Please try again or contact support.'}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate('/services/virtual-office/subscribe')} className="gap-2">
                Try Again
              </Button>
              <Button variant="outline" onClick={() => navigate('/contact')}>
                Contact Support
              </Button>
            </div>
          </div>
        );
    }
  };
  
  return (
    <>
      <Helmet>
        <title>Payment Verification | Workcentral Virtual Office</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardContent className="pt-6">
            {renderContent()}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default VirtualOfficeVerifyPayment;
