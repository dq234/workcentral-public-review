import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { learnService } from '@/services/learnService';
import { SITE_URL } from '@/config/urls';
import LearnCanonical from '@/components/seo/LearnCanonical';

type VerificationStatus = 'verifying' | 'success' | 'failed' | 'already_verified';

const LearnVerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [error, setError] = useState<string | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const reference = searchParams.get('reference');
  const provider = searchParams.get('provider') as 'paystack' | 'flutterwave' | null;

  const verifyPayment = async () => {
    if (!reference || !provider) {
      setStatus('failed');
      setError('Missing payment reference or provider');
      return;
    }

    try {
      setStatus('verifying');
      setRetrying(true);
      
      const result = await learnService.verifyPayment(reference, provider);
      
      if (result.success) {
        setCourseId(result.courseId);
        setStatus(result.alreadyVerified ? 'already_verified' : 'success');
      } else {
        setStatus('failed');
        setError(result.error || 'Verification failed');
      }
    } catch (err: any) {
      setStatus('failed');
      setError(err.message || 'An error occurred during verification');
    } finally {
      setRetrying(false);
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [reference, provider]);

  const renderContent = () => {
    switch (status) {
      case 'verifying':
        return (
          <Card className="max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
              <CardTitle>Verifying Payment</CardTitle>
              <CardDescription>
                Please wait while we confirm your payment...
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground">
                This usually takes a few seconds
              </p>
            </CardContent>
          </Card>
        );

      case 'success':
      case 'already_verified':
        return (
          <Card className="max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-green-600">
                {status === 'already_verified' ? 'Already Enrolled!' : 'Payment Successful!'}
              </CardTitle>
              <CardDescription>
                {status === 'already_verified' 
                  ? 'You were already enrolled in this course'
                  : 'Your enrollment has been confirmed'}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                You now have full access to the course content. Start learning right away!
              </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button className="w-full" asChild>
                <Link to={courseId ? `/app/learn/course/${courseId}` : '/app/learn'}>
                  Start Learning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/app/learn">Go to Dashboard</Link>
              </Button>
            </CardFooter>
          </Card>
        );

      case 'failed':
        return (
          <Card className="max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-600">Verification Failed</CardTitle>
              <CardDescription>
                We couldn't verify your payment
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                {error || 'Something went wrong during payment verification.'}
              </p>
              <p className="text-sm text-muted-foreground">
                If you were charged, please contact support with your payment reference: 
                <code className="block mt-1 p-2 bg-muted rounded text-xs">{reference}</code>
              </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button 
                className="w-full" 
                onClick={verifyPayment}
                disabled={retrying}
              >
                {retrying ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="mr-2 h-4 w-4" />
                )}
                Try Again
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/learn/courses">Browse Courses</Link>
              </Button>
            </CardFooter>
          </Card>
        );
    }
  };

  return (
    <>
      <LearnCanonical
        title="Payment Verification | WorkCentral Learning"
        description="Verifying your course payment"
        noIndex
      />

      <div className="container mx-auto py-16 px-4">
        {renderContent()}
      </div>
    </>
  );
};

export default LearnVerifyPage;
