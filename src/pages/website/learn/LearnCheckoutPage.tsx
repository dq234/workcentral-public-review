import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, CreditCard, ShieldCheck, Check, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { learnService } from '@/services/learnService';
import { useAuth } from '@/hooks/useAuth';
import { SITE_URL } from '@/config/urls';
import LearnCanonical from '@/components/seo/LearnCanonical';

const LearnCheckoutPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [paymentProvider, setPaymentProvider] = useState<'paystack' | 'flutterwave'>('paystack');

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['learn-course', courseId],
    queryFn: () => learnService.getCourseById(courseId!),
    enabled: !!courseId
  });

  const { data: enrollment } = useQuery({
    queryKey: ['learn-enrollment', courseId],
    queryFn: () => learnService.getEnrollment(courseId!),
    enabled: !!courseId && !!user
  });

  const { mutate: initPayment, isPending: processing } = useMutation({
    mutationFn: () => learnService.initializePayment(courseId!, paymentProvider),
    onSuccess: (data) => {
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to initialize payment');
    }
  });

  const { mutate: enrollFree, isPending: enrolling } = useMutation({
    mutationFn: () => learnService.enrollFreeCourse(courseId!),
    onSuccess: () => {
      toast.success('Enrolled successfully!');
      navigate(`/app/learn/course/${courseId}`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to enroll');
    }
  });

  if (courseLoading || authLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Skeleton className="h-64 w-full" />
          </div>
          <div>
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 text-center">
        <h2 className="text-2xl font-bold">Course not found</h2>
        <Button asChild className="mt-4">
          <Link to="/learn/courses">Browse Courses</Link>
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 text-center">
        <h2 className="text-2xl font-bold">Sign in to enroll</h2>
        <p className="text-muted-foreground mt-2">Create an account or sign in to purchase this course</p>
        <Button asChild className="mt-4">
          <Link to={`/auth?redirect=/learn/checkout/${courseId}`}>Sign In</Link>
        </Button>
      </div>
    );
  }

  if (enrollment) {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
          <Check className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold">Already Enrolled</h2>
        <p className="text-muted-foreground mt-2">You're already enrolled in this course</p>
        <Button asChild className="mt-4">
          <Link to={`/app/learn/course/${courseId}`}>Continue Learning</Link>
        </Button>
      </div>
    );
  }

  const isFree = !course.price || course.price === 0;
  const formattedPrice = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: course.currency || 'NGN'
  }).format(course.price || 0);

  return (
    <>
      <LearnCanonical
        title={`Enroll in ${course.title} | WorkCentral Learning`}
        description={`Complete your enrollment in ${course.title}. Secure checkout with Paystack or Flutterwave.`}
        noIndex
      />

      <div className="container max-w-4xl mx-auto py-12 px-4">
        <Link 
          to={`/learn/courses/${course.slug}`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to course
        </Link>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Complete Your Enrollment</CardTitle>
                <CardDescription>
                  {isFree ? 'Enroll for free and start learning' : 'Select a payment method to continue'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Course Summary */}
                <div className="flex gap-4 p-4 rounded-lg bg-muted">
                  <div className="w-24 h-16 rounded-lg bg-background flex items-center justify-center overflow-hidden">
                    {course.cover_image_url ? (
                      <img 
                        src={course.cover_image_url} 
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <CreditCard className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{course.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {course.instructor_name || 'WorkCentral Learning'}
                    </p>
                  </div>
                  <div className="text-right">
                    {isFree ? (
                      <Badge variant="secondary">Free</Badge>
                    ) : (
                      <span className="font-bold">{formattedPrice}</span>
                    )}
                  </div>
                </div>

                {!isFree && (
                  <>
                    <Separator />

                    {/* Payment Method Selection */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Payment Method</h4>
                      <RadioGroup 
                        value={paymentProvider} 
                        onValueChange={(v) => setPaymentProvider(v as 'paystack' | 'flutterwave')}
                      >
                        <div className="flex items-center space-x-3 p-4 rounded-lg border cursor-pointer hover:bg-accent">
                          <RadioGroupItem value="paystack" id="paystack" />
                          <Label htmlFor="paystack" className="flex-1 cursor-pointer">
                            <div className="font-medium">Paystack</div>
                            <div className="text-sm text-muted-foreground">
                              Pay with card, bank transfer, or USSD
                            </div>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-3 p-4 rounded-lg border cursor-pointer hover:bg-accent">
                          <RadioGroupItem value="flutterwave" id="flutterwave" />
                          <Label htmlFor="flutterwave" className="flex-1 cursor-pointer">
                            <div className="font-medium">Flutterwave</div>
                            <div className="text-sm text-muted-foreground">
                              Pay with card, bank, mobile money
                            </div>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </>
                )}
              </CardContent>
              <CardFooter>
                {isFree ? (
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => enrollFree()}
                    disabled={enrolling}
                  >
                    {enrolling ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enrolling...
                      </>
                    ) : (
                      'Enroll for Free'
                    )}
                  </Button>
                ) : (
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => initPayment()}
                    disabled={processing}
                  >
                    {processing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Pay {formattedPrice}
                      </>
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Course Price</span>
                  <span>{isFree ? 'Free' : formattedPrice}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{isFree ? 'Free' : formattedPrice}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium">Secure Checkout</p>
                    <p className="text-muted-foreground">
                      Your payment is secured with bank-grade encryption
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="text-center text-sm text-muted-foreground">
              <p>30-day money-back guarantee</p>
              <p>Lifetime access to course content</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LearnCheckoutPage;
