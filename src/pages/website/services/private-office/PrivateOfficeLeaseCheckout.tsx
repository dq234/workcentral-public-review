import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, ArrowLeft, ArrowRight, Building2, CreditCard, User, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

// Step Components
import SuiteSelectionStep from './components/SuiteSelectionStep';
import TermSelectionStep from './components/TermSelectionStep';
import AddonsSelectionStep from './components/AddonsSelectionStep';
import SummaryStep from './components/SummaryStep';
import PaymentStep from './components/PaymentStep';
import CheckoutOrderSummary from './components/CheckoutOrderSummary';

export interface CheckoutState {
  step: number;
  selectedSuiteId: string | null;
  selectedSuite: any | null;
  termMonths: number;
  startDate: Date;
  selectedAddons: string[];
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    companyName: string;
  };
  termsAgreed: boolean;
  paymentProvider: 'paystack' | 'flutterwave' | null;
}

const WIZARD_STEPS = [
  { id: 1, title: 'Suite', icon: Building2, description: 'Select your office' },
  { id: 2, title: 'Term', icon: Calendar, description: 'Choose lease term' },
  { id: 3, title: 'Add-ons', icon: MapPin, description: 'Optional services' },
  { id: 4, title: 'Details', icon: User, description: 'Your information' },
  { id: 5, title: 'Payment', icon: CreditCard, description: 'Complete payment' }
];

const PrivateOfficeLeaseCheckout: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const initialSuiteId = searchParams.get('suite') || null;
  const initialLocationId = searchParams.get('location') || null;

  const [state, setState] = useState<CheckoutState>({
    step: 1,
    selectedSuiteId: initialSuiteId,
    selectedSuite: null,
    termMonths: 12,
    startDate: new Date(),
    selectedAddons: [],
    contactInfo: {
      firstName: '',
      lastName: '',
      email: user?.email || '',
      phone: '',
      companyName: ''
    },
    termsAgreed: false,
    paymentProvider: null
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);

  // Calculate totals
  const totals = useMemo(() => {
    if (!state.selectedSuite) {
      return { deposit: 0, rent: 0, addons: 0, total: 0 };
    }

    const monthlyRent = state.selectedSuite.price_monthly || 0;
    const deposit = monthlyRent; // 1 month deposit
    const rent = monthlyRent * state.termMonths;
    const addons = 0; // Will be calculated from selected addons

    return {
      deposit,
      rent,
      addons,
      total: deposit + rent + addons
    };
  }, [state.selectedSuite, state.termMonths]);

  const updateState = useCallback((updates: Partial<CheckoutState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const nextStep = useCallback(() => {
    if (state.step < 5) {
      updateState({ step: state.step + 1 });
    }
  }, [state.step, updateState]);

  const prevStep = useCallback(() => {
    if (state.step > 1) {
      updateState({ step: state.step - 1 });
    }
  }, [state.step, updateState]);

  const canProceed = useCallback(() => {
    switch (state.step) {
      case 1:
        return !!state.selectedSuiteId && !!state.selectedSuite;
      case 2:
        return state.termMonths > 0 && !!state.startDate;
      case 3:
        return true; // Add-ons are optional
      case 4:
        return (
          state.contactInfo.firstName.trim() !== '' &&
          state.contactInfo.lastName.trim() !== '' &&
          state.contactInfo.email.trim() !== '' &&
          state.contactInfo.phone.trim() !== ''
        );
      case 5:
        return state.termsAgreed && !!state.paymentProvider;
      default:
        return false;
    }
  }, [state]);

  // Create checkout when moving to step 4
  const handleProceedToDetails = useCallback(async () => {
    if (!state.selectedSuiteId || !user?.id) {
      toast.error('Please select a suite and ensure you are logged in');
      return;
    }

    setIsProcessing(true);

    try {
      const { data, error } = await supabase.functions.invoke('po-create-checkout', {
        body: {
          suite_id: state.selectedSuiteId,
          term_months: state.termMonths,
          start_date: state.startDate.toISOString().split('T')[0],
          addons: state.selectedAddons.map(code => ({ code, qty: 1 }))
        }
      });

      if (error || !data?.success) {
        throw new Error(data?.error || 'Failed to create checkout');
      }

      setCheckoutId(data.checkout.id);
      
      // Update totals from server
      updateState({
        step: 4
      });

      toast.success('Checkout created successfully');
    } catch (err: any) {
      console.error('Error creating checkout:', err);
      toast.error(err.message || 'Failed to create checkout');
    } finally {
      setIsProcessing(false);
    }
  }, [state.selectedSuiteId, state.termMonths, state.startDate, state.selectedAddons, user?.id, updateState]);

  // Handle payment submission
  const handlePaymentSubmit = useCallback(async (provider: 'paystack' | 'flutterwave') => {
    if (!checkoutId || !state.termsAgreed) {
      toast.error('Please complete all required steps');
      return;
    }

    setIsProcessing(true);
    updateState({ paymentProvider: provider });

    try {
      // Create invoice
      const { data: invoiceData, error: invoiceError } = await supabase.functions.invoke('po-create-invoice', {
        body: {
          checkout_id: checkoutId,
          provider,
          channel: 'card'
        }
      });

      if (invoiceError || !invoiceData?.success) {
        throw new Error(invoiceData?.error || 'Failed to create invoice');
      }

      const invoice = invoiceData.invoice;
      setInvoiceId(invoice.id);

      // Initialize payment
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke('po-init-payment', {
        body: {
          invoice_id: invoice.id,
          provider,
          channel: 'card'
        }
      });

      if (paymentError || !paymentData?.success) {
        throw new Error(paymentData?.error || 'Failed to initialize payment');
      }

      // Store checkout state for verification
      sessionStorage.setItem('po_checkout_state', JSON.stringify({
        checkoutId,
        invoiceId: invoice.id,
        provider,
        suiteId: state.selectedSuiteId
      }));

      // Redirect to payment gateway
      window.location.href = paymentData.authorization_url;

    } catch (err: any) {
      console.error('Payment error:', err);
      toast.error(err.message || 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  }, [checkoutId, state.termsAgreed, state.selectedSuiteId, updateState]);

  const progress = (state.step / 5) * 100;

  return (
    <>
      <Helmet>
        <title>Private Office Lease Checkout | Workcentral</title>
        <meta name="description" content="Lease a private office suite at Workcentral. Choose your space, term, and complete your booking." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Private Office Lease</h1>
            <p className="text-muted-foreground">Secure your premium office space in a few simple steps</p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <Progress value={progress} className="h-2 mb-6" />
            <div className="flex justify-between">
              {WIZARD_STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = state.step === step.id;
                const isCompleted = state.step > step.id;

                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center gap-2 flex-1 ${
                      isActive ? 'text-primary' : isCompleted ? 'text-primary/70' : 'text-muted-foreground'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : isCompleted
                          ? 'border-primary/70 bg-primary/10 text-primary'
                          : 'border-muted-foreground/30 bg-muted'
                      }`}
                    >
                      {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </div>
                    <div className="text-center hidden sm:block">
                      <p className="text-sm font-medium">{step.title}</p>
                      <p className="text-xs text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Step Content */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>{WIZARD_STEPS[state.step - 1].title}</CardTitle>
                  <CardDescription>{WIZARD_STEPS[state.step - 1].description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {state.step === 1 && (
                    <SuiteSelectionStep
                      selectedSuiteId={state.selectedSuiteId}
                      initialLocationId={initialLocationId}
                      onSuiteSelect={(suiteId, suite) => {
                        updateState({ selectedSuiteId: suiteId, selectedSuite: suite });
                      }}
                    />
                  )}
                  {state.step === 2 && (
                    <TermSelectionStep
                      termMonths={state.termMonths}
                      startDate={state.startDate}
                      monthlyRent={state.selectedSuite?.price_monthly || 0}
                      onTermChange={(months) => updateState({ termMonths: months })}
                      onStartDateChange={(date) => updateState({ startDate: date })}
                    />
                  )}
                  {state.step === 3 && (
                    <AddonsSelectionStep
                      selectedAddons={state.selectedAddons}
                      termMonths={state.termMonths}
                      onAddonsChange={(addons) => updateState({ selectedAddons: addons })}
                    />
                  )}
                  {state.step === 4 && (
                    <SummaryStep
                      contactInfo={state.contactInfo}
                      selectedSuite={state.selectedSuite}
                      termMonths={state.termMonths}
                      startDate={state.startDate}
                      totals={totals}
                      onContactInfoChange={(info) => updateState({ contactInfo: info })}
                    />
                  )}
                  {state.step === 5 && (
                    <PaymentStep
                      termsAgreed={state.termsAgreed}
                      selectedProvider={state.paymentProvider}
                      isProcessing={isProcessing}
                      totals={totals}
                      onTermsChange={(agreed) => updateState({ termsAgreed: agreed })}
                      onPaymentSubmit={handlePaymentSubmit}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={state.step === 1 ? () => navigate('/services/private-offices') : prevStep}
                  disabled={isProcessing}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {state.step === 1 ? 'Back to Offices' : 'Previous'}
                </Button>

                {state.step < 4 && (
                  <Button onClick={nextStep} disabled={!canProceed() || isProcessing}>
                    Next Step
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}

                {state.step === 3 && (
                  <Button 
                    onClick={handleProceedToDetails} 
                    disabled={!canProceed() || isProcessing}
                  >
                    {isProcessing ? 'Creating checkout...' : 'Continue to Details'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}

                {state.step === 4 && (
                  <Button onClick={nextStep} disabled={!canProceed() || isProcessing}>
                    Proceed to Payment
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <CheckoutOrderSummary
                selectedSuite={state.selectedSuite}
                termMonths={state.termMonths}
                startDate={state.startDate}
                selectedAddons={state.selectedAddons}
                totals={totals}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrivateOfficeLeaseCheckout;
