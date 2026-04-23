/**
 * PaymentReturnPage - Handles payment verification after provider redirect
 * Calls learn-verify-payment edge function
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useVerifyPayment } from '@/hooks/learn/useStudentEnrollments';

const PaymentReturnPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reference = searchParams.get('reference');
  const provider = searchParams.get('provider') as 'paystack' | 'flutterwave' | null;
  
  const verifyPayment = useVerifyPayment();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (reference && provider && !verified && !verifyPayment.isPending) {
      verifyPayment.mutate({ reference, provider }, {
        onSuccess: (data) => {
          setVerified(true);
          if (data.success && data.courseId) {
            setTimeout(() => {
              navigate(`/student/courses/${data.courseId}`);
            }, 3000);
          }
        },
        onError: () => {
          setVerified(true);
        }
      });
    }
  }, [reference, provider]);

  if (!reference || !provider) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-500" />
              Invalid Payment Return
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Missing payment reference or provider information.
            </p>
            <Button asChild className="w-full">
              <Link to="/courses">Browse Courses</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verifyPayment.isPending || !verified) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <h2 className="text-xl font-semibold mb-2">Verifying Payment...</h2>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verifyPayment.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              Payment Verification Failed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {verifyPayment.error?.message || 'Unable to verify payment. Please contact support.'}
              </AlertDescription>
            </Alert>
            <div className="flex gap-2">
              <Button variant="outline" asChild className="flex-1">
                <Link to="/courses">Back to Courses</Link>
              </Button>
              <Button asChild className="flex-1">
                <Link to="/support">Contact Support</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Payment Successful!
          </CardTitle>
          <CardDescription>You are now enrolled in the course</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Redirecting you to your course...
          </p>
          <Button asChild className="w-full">
            <Link to="/student/courses">Go to My Courses</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentReturnPage;
