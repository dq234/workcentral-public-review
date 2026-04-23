/**
 * Coworking Checkout Page
 * Route: /services/coworking/checkout
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  CreditCard, 
  Building2, 
  Lock, 
  Shield,
  Loader2,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingAccessSelection, CoworkingPriceBreakdown } from '@/types/coworking';

type PaymentProvider = 'paystack' | 'flutterwave';

interface CheckoutData extends CoworkingAccessSelection {
  priceBreakdown: CoworkingPriceBreakdown;
}

const CoworkingCheckoutPage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>('paystack');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Customer info (pre-filled if logged in)
  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: ''
  });

  // Load checkout data from session storage
  useEffect(() => {
    const stored = sessionStorage.getItem('coworking_selection');
    if (!stored) {
      toast.error('No selection found. Please start over.');
      navigate('/services/coworking');
      return;
    }
    
    try {
      const data = JSON.parse(stored) as CheckoutData;
      setCheckoutData(data);
    } catch {
      toast.error('Invalid selection data. Please start over.');
      navigate('/services/coworking');
    }
  }, [navigate]);

  // Pre-fill customer info from auth
  useEffect(() => {
    if (user?.email) {
      setCustomerInfo(prev => ({
        ...prev,
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleInputChange = (field: keyof typeof customerInfo, value: string) => {
    setCustomerInfo(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!customerInfo.email || !customerInfo.firstName || !customerInfo.lastName) {
      toast.error('Please fill in all required fields');
      return false;
    }
    if (!agreedToTerms) {
      toast.error('Please agree to the terms and conditions');
      return false;
    }
    return true;
  };

  const handlePayment = async () => {
    if (!validateForm() || !checkoutData) return;
    
    setIsProcessing(true);
    
    try {
      // Generate idempotency key
      const idempotencyKey = `cw_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Call edge function to initialize payment
      const response = await fetch(
        'https://hlfjigpwjrxxjowzealr.supabase.co/functions/v1/cw-init-payment',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'sb_publishable_qms5W7YefN6mhKuLiPU7Sg_IGSPJzEj'
          },
          body: JSON.stringify({
            locationId: checkoutData.locationId,
            passTypeCode: checkoutData.passTypeCode,
            tier: checkoutData.tier || 'standard',
            packageIds: checkoutData.packageIds || [],
            // Day pass date (timezone-safe: pass as YYYY-MM-DD)
            selectedDate: checkoutData.startDate
              ? (() => {
                  const d = new Date(checkoutData.startDate);
                  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                })()
              : undefined,
            quantity: checkoutData.quantity || 1,
            customerInfo: {
              email: customerInfo.email,
              firstName: customerInfo.firstName,
              lastName: customerInfo.lastName,
              phone: customerInfo.phone || undefined
            },
            provider: paymentProvider,
            idempotencyKey,
            userId: user?.id || undefined
          })
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to initialize payment');
      }

      // Store reference for verification page fallback
      sessionStorage.setItem('coworking_payment_ref', JSON.stringify({
        reference: result.providerReference,
        provider: paymentProvider,
        orderId: result.orderId
      }));

      // Redirect to payment gateway
      toast.info('Redirecting to payment gateway...');
      
      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
      } else {
        // Fallback if no redirect URL (shouldn't happen)
        navigate(`/services/coworking/verify?reference=${result.providerReference}&provider=${paymentProvider}`);
      }
      
    } catch (error) {
      console.error('Payment initialization failed:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to initialize payment. Please try again.');
      setIsProcessing(false);
    }
  };

  if (authLoading || !checkoutData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  const isMembership = checkoutData.passTypeCode === 'month';

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-12 pt-24">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            className="mb-6"
            onClick={() => navigate('/services/coworking')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Selection
          </Button>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Left: Checkout Form */}
            <div className="md:col-span-2 space-y-6">
              <Card className="premium-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    Your Information
                  </CardTitle>
                  <CardDescription>
                    {user ? 'Confirm your details' : 'Enter your details to continue'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input 
                        id="firstName"
                        value={customerInfo.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        placeholder="John"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input 
                        id="lastName"
                        value={customerInfo.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        placeholder="Doe"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input 
                      id="email"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone"
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+234 800 000 0000"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="premium-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Payment Method
                  </CardTitle>
                  <CardDescription>
                    Choose your preferred payment provider
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RadioGroup 
                    value={paymentProvider} 
                    onValueChange={(v) => setPaymentProvider(v as PaymentProvider)}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-3 p-4 border rounded-lg hover:border-primary/50 transition-colors">
                      <RadioGroupItem value="paystack" id="paystack" />
                      <Label htmlFor="paystack" className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Paystack</p>
                            <p className="text-sm text-muted-foreground">Card, Bank Transfer, USSD</p>
                          </div>
                          <Badge variant="secondary">Popular</Badge>
                        </div>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-4 border rounded-lg hover:border-primary/50 transition-colors">
                      <RadioGroupItem value="flutterwave" id="flutterwave" />
                      <Label htmlFor="flutterwave" className="flex-1 cursor-pointer">
                        <div>
                          <p className="font-medium">Flutterwave</p>
                          <p className="text-sm text-muted-foreground">Card, Mobile Money, Bank</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Terms */}
              <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
                <Checkbox 
                  id="terms" 
                  checked={agreedToTerms}
                  onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                />
                <Label htmlFor="terms" className="text-sm cursor-pointer">
                  I agree to the{' '}
                  <a href="/terms" className="text-primary hover:underline" target="_blank">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="/privacy" className="text-primary hover:underline" target="_blank">
                    Privacy Policy
                  </a>
                  {isMembership && (
                    <>. I understand this is a recurring monthly subscription that I can cancel anytime.</>
                  )}
                </Label>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="md:sticky md:top-24 h-fit">
              <Card className="premium-card border-0 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {/* Day Pass Date (if applicable) */}
                  {checkoutData.startDate && (
                    <div>
                      <p className="text-sm text-muted-foreground">Day Pass Date</p>
                      <p className="font-semibold">
                        {new Date(checkoutData.startDate).toLocaleDateString('en-NG', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-muted-foreground">Access Type</p>
                    <p className="font-semibold capitalize">
                      {isMembership ? 'Monthly Membership' : `${checkoutData.passTypeCode}ly Pass`}
                    </p>
                    {checkoutData.tier !== 'standard' && (
                      <Badge variant="secondary" className="mt-1 capitalize">{checkoutData.tier}</Badge>
                    )}
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    {checkoutData.priceBreakdown.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>{item.label}</span>
                        <span>{formatNaira(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">
                      {formatNaira(checkoutData.priceBreakdown.total)}
                    </span>
                  </div>

                  <Button 
                    className="w-full premium-button" 
                    size="lg"
                    onClick={handlePayment}
                    disabled={isProcessing || !agreedToTerms}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Pay {formatNaira(checkoutData.priceBreakdown.total)}
                      </>
                    )}
                  </Button>

                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Shield className="h-3 w-3" />
                    Secure payment powered by {paymentProvider === 'paystack' ? 'Paystack' : 'Flutterwave'}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CoworkingCheckoutPage;
