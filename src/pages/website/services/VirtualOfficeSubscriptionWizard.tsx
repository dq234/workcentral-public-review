
import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, ArrowLeft, ArrowRight, Building2, CreditCard, User, Package } from 'lucide-react';
import { virtualOfficePlans, virtualOfficeAddOns, BILLING_MONTHS } from '@/components/virtual-office/constants';
import { BillingCycle, PaymentGateway, SubscriptionWizardState } from '@/components/virtual-office/types';
import WizardPlanConfirmation from './components/WizardPlanConfirmation';
import WizardAddOns from './components/WizardAddOns';
import WizardContactInfo from './components/WizardContactInfo';
import WizardPayment from './components/WizardPayment';
import WizardOrderSummary from './components/WizardOrderSummary';
import { useAuth } from '@/hooks/useAuth';
import { useSubscriptionAnalytics } from '@/hooks/virtualOffice/useSubscriptionAnalytics';
import { toast } from 'sonner';

const WIZARD_STEPS = [
  { id: 1, title: 'Plan', icon: Package, description: 'Confirm your plan' },
  { id: 2, title: 'Add-ons', icon: Building2, description: 'Select add-ons' },
  { id: 3, title: 'Details', icon: User, description: 'Your information' },
  { id: 4, title: 'Payment', icon: CreditCard, description: 'Complete payment' }
];

const VirtualOfficeSubscriptionWizard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const analytics = useSubscriptionAnalytics();
  
  const initialPlan = searchParams.get('plan') || 'standard';
  const initialBilling = (searchParams.get('billing') as BillingCycle) || 'monthly';
  
  const [wizardState, setWizardState] = useState<SubscriptionWizardState>({
    step: 1,
    selectedPlan: initialPlan,
    billingCycle: initialBilling,
    selectedAddOns: [],
    contactInfo: {
      firstName: '',
      lastName: '',
      email: user?.email || '',
      phone: '',
      companyName: '',
      businessType: ''
    },
    termsAgreed: false
  });
  
  const [isProcessing, setIsProcessing] = useState(false);

  // Track initial funnel entry
  useEffect(() => {
    analytics.trackFunnelStep(1, 'plan_selection', {
      initialPlan,
      initialBilling,
      source: searchParams.get('utm_source') || 'direct'
    });
  }, []);

  const selectedPlanData = useMemo(() => 
    virtualOfficePlans.find(p => p.id === wizardState.selectedPlan) || virtualOfficePlans[1],
    [wizardState.selectedPlan]
  );

  const calculateTotal = useMemo(() => {
    let planPrice = 0;
    switch (wizardState.billingCycle) {
      case 'monthly':
        planPrice = selectedPlanData.monthlyPrice;
        break;
      case 'quarterly':
        planPrice = selectedPlanData.quarterlyPrice;
        break;
      case 'biannual':
        planPrice = selectedPlanData.biannualPrice;
        break;
      case 'yearly':
        planPrice = selectedPlanData.yearlyPrice;
        break;
    }
    
    const addOnsTotal = wizardState.selectedAddOns.reduce((sum, addOnId) => {
      const addOn = virtualOfficeAddOns.find(a => a.id === addOnId);
      if (addOn) {
        return sum + (addOn.price * BILLING_MONTHS[wizardState.billingCycle]);
      }
      return sum;
    }, 0);
    
    return planPrice + addOnsTotal;
  }, [selectedPlanData, wizardState.billingCycle, wizardState.selectedAddOns]);

  const updateWizardState = (updates: Partial<SubscriptionWizardState>) => {
    setWizardState(prev => ({ ...prev, ...updates }));
    
    // Track plan/billing changes
    if (updates.selectedPlan || updates.billingCycle) {
      const plan = updates.selectedPlan || wizardState.selectedPlan;
      const billing = updates.billingCycle || wizardState.billingCycle;
      const planData = virtualOfficePlans.find(p => p.id === plan);
      if (planData) {
        analytics.trackPlanSelected(plan, planData.name, billing, calculateTotal);
      }
    }
    
    // Track add-on changes
    if (updates.selectedAddOns) {
      const currentAddOns = wizardState.selectedAddOns;
      const newAddOns = updates.selectedAddOns;
      
      // Find added
      newAddOns.filter(id => !currentAddOns.includes(id)).forEach(id => {
        const addOn = virtualOfficeAddOns.find(a => a.id === id);
        if (addOn) analytics.trackAddOnToggled(id, addOn.name, true);
      });
      
      // Find removed
      currentAddOns.filter(id => !newAddOns.includes(id)).forEach(id => {
        const addOn = virtualOfficeAddOns.find(a => a.id === id);
        if (addOn) analytics.trackAddOnToggled(id, addOn.name, false);
      });
    }
  };

  const nextStep = () => {
    if (wizardState.step < 4) {
      const newStep = wizardState.step + 1;
      updateWizardState({ step: newStep });
      analytics.trackFunnelStep(newStep, WIZARD_STEPS[newStep - 1].title.toLowerCase(), {
        plan: wizardState.selectedPlan,
        billing: wizardState.billingCycle,
        addOns: wizardState.selectedAddOns.length
      });
    }
  };

  const prevStep = () => {
    if (wizardState.step > 1) {
      updateWizardState({ step: wizardState.step - 1 });
    }
  };

  const canProceed = () => {
    switch (wizardState.step) {
      case 1:
        return !!wizardState.selectedPlan && !!wizardState.billingCycle;
      case 2:
        return true; // Add-ons are optional
      case 3:
        return (
          wizardState.contactInfo.firstName.trim() !== '' &&
          wizardState.contactInfo.lastName.trim() !== '' &&
          wizardState.contactInfo.email.trim() !== '' &&
          wizardState.contactInfo.phone.trim() !== '' &&
          wizardState.contactInfo.companyName.trim() !== ''
        );
      case 4:
        return wizardState.termsAgreed && wizardState.paymentGateway;
      default:
        return false;
    }
  };

  const handlePaymentSubmit = async (gateway: PaymentGateway) => {
    if (!wizardState.termsAgreed) {
      toast.error('Please agree to the terms and conditions');
      return;
    }

    setIsProcessing(true);
    updateWizardState({ paymentGateway: gateway });

    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: { user } } = await supabase.auth.getUser();
      
      // Step 1: Create subscription with pricing snapshot
      const { data: subscriptionData, error: subscriptionError } = await supabase.functions.invoke('vo-create-subscription', {
        body: {
          planSlug: wizardState.selectedPlan,
          billingCycle: wizardState.billingCycle,
          addOnSlugs: wizardState.selectedAddOns,
          contactInfo: {
            firstName: wizardState.contactInfo.firstName,
            lastName: wizardState.contactInfo.lastName,
            email: wizardState.contactInfo.email,
            phone: wizardState.contactInfo.phone,
            companyName: wizardState.contactInfo.companyName,
            businessType: wizardState.contactInfo.businessType
          },
          userId: user?.id
        }
      });

      if (subscriptionError || !subscriptionData?.success) {
        throw new Error(subscriptionData?.error || 'Failed to create subscription');
      }

      console.log('Subscription created:', subscriptionData);

      // Step 2: Initialize payment with the invoice
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke('vo-init-payment', {
        body: {
          invoiceId: subscriptionData.invoice.id,
          paymentGateway: gateway,
          paymentMethod: 'card',
          saveCard: true
        }
      });

      if (paymentError || !paymentData?.success) {
        throw new Error(paymentData?.error || 'Failed to initialize payment');
      }

      // Track payment initiated
      analytics.trackPaymentInitiated(gateway, calculateTotal, subscriptionData.subscription.id);

      // Store subscription data for verification page
      sessionStorage.setItem('vo_subscription_state', JSON.stringify({
        ...wizardState,
        subscriptionId: subscriptionData.subscription.id,
        invoiceId: subscriptionData.invoice.id,
        invoiceNumber: subscriptionData.invoice.invoice_number,
        attribution: analytics.getAttribution()
      }));
      
      // Redirect to payment gateway
      window.location.href = paymentData.redirectUrl;

    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to process payment. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const progress = (wizardState.step / 4) * 100;

  return (
    <>
      <Helmet>
        <title>Subscribe to Virtual Office | Workcentral</title>
        <meta name="description" content="Complete your virtual office subscription with Workcentral. Choose your plan, add-ons, and complete payment." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Virtual Office Subscription</h1>
            <p className="text-muted-foreground">Complete your subscription in a few simple steps</p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <Progress value={progress} className="h-2 mb-6" />
            <div className="flex justify-between">
              {WIZARD_STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = wizardState.step === step.id;
                const isCompleted = wizardState.step > step.id;
                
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
                  <CardTitle>{WIZARD_STEPS[wizardState.step - 1].title}</CardTitle>
                  <CardDescription>{WIZARD_STEPS[wizardState.step - 1].description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {wizardState.step === 1 && (
                    <WizardPlanConfirmation
                      selectedPlan={wizardState.selectedPlan}
                      billingCycle={wizardState.billingCycle}
                      onPlanChange={(plan) => updateWizardState({ selectedPlan: plan })}
                      onBillingChange={(billing) => updateWizardState({ billingCycle: billing })}
                    />
                  )}
                  {wizardState.step === 2 && (
                    <WizardAddOns
                      selectedAddOns={wizardState.selectedAddOns}
                      billingCycle={wizardState.billingCycle}
                      onAddOnsChange={(addOns) => updateWizardState({ selectedAddOns: addOns })}
                    />
                  )}
                  {wizardState.step === 3 && (
                    <WizardContactInfo
                      contactInfo={wizardState.contactInfo}
                      onContactInfoChange={(info) => updateWizardState({ contactInfo: info })}
                    />
                  )}
                  {wizardState.step === 4 && (
                    <WizardPayment
                      termsAgreed={wizardState.termsAgreed}
                      selectedGateway={wizardState.paymentGateway}
                      isProcessing={isProcessing}
                      onTermsChange={(agreed) => updateWizardState({ termsAgreed: agreed })}
                      onGatewaySelect={handlePaymentSubmit}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={wizardState.step === 1 ? () => navigate('/services/virtual-office') : prevStep}
                  disabled={isProcessing}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {wizardState.step === 1 ? 'Back to Plans' : 'Previous'}
                </Button>
                
                {wizardState.step < 4 && (
                  <Button onClick={nextStep} disabled={!canProceed()}>
                    Next Step
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <WizardOrderSummary
                selectedPlan={selectedPlanData}
                billingCycle={wizardState.billingCycle}
                selectedAddOns={wizardState.selectedAddOns}
                total={calculateTotal}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VirtualOfficeSubscriptionWizard;
