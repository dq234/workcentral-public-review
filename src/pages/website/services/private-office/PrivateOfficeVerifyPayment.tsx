import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2, FileText, Home, Phone, Building } from 'lucide-react';

type VerifyStatus = 'verifying' | 'success' | 'failed' | 'already_paid';

interface VerifyResult {
  status: string;
  invoice_status?: string;
  lease_id?: string;
  message?: string;
}

const PrivateOfficeVerifyPayment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<VerifyStatus>('verifying');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reference = searchParams.get('reference') || searchParams.get('trxref') || searchParams.get('tx_ref');
  const provider = searchParams.get('provider') || 'paystack';

  useEffect(() => {
    const verifyPayment = async () => {
      if (!reference) {
        setStatus('failed');
        setError('No payment reference found');
        return;
      }

      try {
        const { data, error: fnError } = await supabase.functions.invoke('po-verify-payment', {
          body: { reference, provider }
        });

        if (fnError) throw fnError;

        setResult(data);
        
        if (data.status === 'paid' || data.invoice_status === 'paid') {
          setStatus('success');
        } else if (data.status === 'already_paid') {
          setStatus('already_paid');
        } else {
          setStatus('failed');
          setError(data.message || 'Payment verification failed');
        }
      } catch (err: any) {
        console.error('Verification error:', err);
        setStatus('failed');
        setError(err.message || 'Failed to verify payment');
      }
    };

    verifyPayment();
  }, [reference, provider]);

  const renderContent = () => {
    switch (status) {
      case 'verifying':
        return (
          <div className="text-center py-12">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-2">Verifying Your Payment</h2>
            <p className="text-muted-foreground">Please wait while we confirm your payment...</p>
          </div>
        );

      case 'success':
      case 'already_paid':
        return (
          <div className="text-center py-12">
            <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-green-700 mb-2">
              {status === 'already_paid' ? 'Payment Already Confirmed' : 'Payment Successful!'}
            </h2>
            <p className="text-muted-foreground mb-8">
              Your private office lease has been activated. You will receive a confirmation email shortly.
            </p>

            <div className="bg-muted/50 rounded-lg p-6 mb-8 max-w-md mx-auto">
              <h3 className="font-semibold mb-4 flex items-center justify-center gap-2">
                <Building className="h-5 w-5" />
                What's Next?
              </h3>
              <ul className="text-sm text-left space-y-3">
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">1</span>
                  <span>Check your email for lease details and access instructions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">2</span>
                  <span>Download your invoice and offer letter from the portal</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">3</span>
                  <span>Visit your office on the start date to collect keys</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate('/app/private-offices')} className="gap-2">
                <Home className="h-4 w-4" />
                Go to Portal
              </Button>
              <Button variant="outline" className="gap-2">
                <FileText className="h-4 w-4" />
                Download Receipt
              </Button>
            </div>
          </div>
        );

      case 'failed':
        return (
          <div className="text-center py-12">
            <XCircle className="h-20 w-20 text-red-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-red-700 mb-2">Payment Verification Failed</h2>
            <p className="text-muted-foreground mb-4">
              {error || 'We could not verify your payment. Please try again or contact support.'}
            </p>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 max-w-md mx-auto">
              <p className="text-sm text-red-700">
                If you believe this is an error and your payment was deducted, please contact our support team with your payment reference: <strong>{reference}</strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate('/services/private-office/checkout')} variant="default">
                Try Again
              </Button>
              <Button variant="outline" className="gap-2">
                <Phone className="h-4 w-4" />
                Contact Support
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center border-b">
            <CardTitle className="text-xl">Private Office Lease Payment</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {renderContent()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PrivateOfficeVerifyPayment;
