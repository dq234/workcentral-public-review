/**
 * CoworkingBookingPanel — Dedicated coworking booking experience for /book?service=coworking
 * 
 * Reuses the coworking wizard steps (location → pass → [date] → packages → review)
 * from workspace-wizard/ with DB-backed SSOT pricing.
 * 
 * The 'date' step is conditionally inserted for day/hour passes.
 * 
 * @deprecated_replaces Generic ResourceBookingWizard for coworking category
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// Coworking step components (reused from workspace-wizard)
import { CoworkingLocationStep } from './workspace-wizard/CoworkingLocationStep';
import { CoworkingPassTypeStep } from './workspace-wizard/CoworkingPassTypeStep';
import { CoworkingDateStep } from './workspace-wizard/CoworkingDateStep';
import { CoworkingPackagesStep } from './workspace-wizard/CoworkingPackagesStep';
import { CoworkingReviewStep } from './workspace-wizard/CoworkingReviewStep';

// Hooks — DB-backed SSOT pricing
import {
  useCoworkingLocations,
  useCoworkingPassTypes,
  useCoworkingPackages,
  useLocationPricing,
  calculatePriceBreakdown
} from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingAccessSelection } from '@/types/coworking';

type CoworkingStep = 'location' | 'pass-type' | 'date' | 'packages' | 'review';

const STEP_LABELS: Record<CoworkingStep, string> = {
  'location': 'Hub',
  'pass-type': 'Pass',
  'date': 'Date',
  'packages': 'Add-ons',
  'review': 'Review'
};

/** Pass types that require explicit date selection */
const DATE_REQUIRED_PASS_TYPES = ['day', 'hour'];

interface CoworkingBookingPanelProps {
  /** Called when the user completes the coworking flow and is ready for payment */
  onComplete?: (data: {
    selection: CoworkingAccessSelection;
    priceBreakdown: { basePrice: number; packagesTotal: number; subtotal: number; total: number; currency: string; items: { label: string; amount: number }[] };
    locationName: string;
    passTypeName: string;
    paymentProvider: 'paystack' | 'flutterwave';
  }) => void;
  /** Called when user navigates back from the first step */
  onBack?: () => void;
}

export const CoworkingBookingPanel: React.FC<CoworkingBookingPanelProps> = ({
  onComplete,
  onBack
}) => {
  const [currentStep, setCurrentStep] = useState<CoworkingStep>('location');
  const [selection, setSelection] = useState<CoworkingAccessSelection>({
    locationId: '',
    passTypeCode: 'day',
    tier: 'standard',
    packageIds: [],
    quantity: 1
  });
  const [paymentProvider, setPaymentProvider] = useState<'paystack' | 'flutterwave'>('paystack');
  const [isProcessing, setIsProcessing] = useState(false);

  // DB-backed data hooks
  const { data: locations, isLoading: locationsLoading } = useCoworkingLocations();
  const { data: passTypes, isLoading: passTypesLoading } = useCoworkingPassTypes();
  const { data: packages } = useCoworkingPackages();
  const { data: locationPricing } = useLocationPricing(selection.locationId || null);

  // Determine if date step is needed based on selected pass type
  const needsDateStep = DATE_REQUIRED_PASS_TYPES.includes(selection.passTypeCode);

  // Build dynamic step list
  const steps = useMemo<CoworkingStep[]>(() => {
    const base: CoworkingStep[] = ['location', 'pass-type'];
    if (needsDateStep) base.push('date');
    base.push('packages', 'review');
    return base;
  }, [needsDateStep]);

  // Calculate price breakdown from SSOT
  const priceBreakdown = useMemo(() => {
    if (!locationPricing || !packages) return null;
    return calculatePriceBreakdown(locationPricing, packages, selection);
  }, [locationPricing, packages, selection]);

  // Group locations by city
  const locationsByCity = useMemo(() => {
    if (!locations) return {};
    return locations.reduce((acc, loc) => {
      const city = loc.city || 'Other';
      if (!acc[city]) acc[city] = [];
      acc[city].push(loc);
      return acc;
    }, {} as Record<string, typeof locations>);
  }, [locations]);

  const selectedLocation = locations?.find(l => l.id === selection.locationId);
  const selectedPassType = passTypes?.find(p => p.code === selection.passTypeCode);
  const selectedPackages = packages?.filter(p => selection.packageIds.includes(p.id)) || [];

  const currentStepIndex = steps.indexOf(currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const canGoNext = () => {
    switch (currentStep) {
      case 'location': return !!selection.locationId;
      case 'pass-type': return !!selection.passTypeCode;
      case 'date': return !!selection.startDate; // Hard block if no date selected
      case 'packages': return true; // Optional step
      case 'review': return !!priceBreakdown;
      default: return false;
    }
  };

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1]);
    } else {
      onBack?.();
    }
  };

  const handleConfirmAndPay = () => {
    if (!priceBreakdown || !selectedLocation || !selectedPassType) return;
    // Block day pass checkout without date
    if (needsDateStep && !selection.startDate) return;
    setIsProcessing(true);

    onComplete?.({
      selection,
      priceBreakdown,
      locationName: selectedLocation.name,
      passTypeName: selectedPassType.name,
      paymentProvider,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'location':
        return (
          <CoworkingLocationStep
            locations={locations || []}
            locationsByCity={locationsByCity}
            selectedLocationId={selection.locationId}
            onLocationSelect={(id) => setSelection(prev => ({ ...prev, locationId: id, tier: 'standard', packageIds: [] }))}
            isLoading={locationsLoading}
          />
        );
      case 'pass-type':
        return (
          <CoworkingPassTypeStep
            passTypes={passTypes || []}
            locationPricing={locationPricing || []}
            selectedPassTypeCode={selection.passTypeCode}
            selectedTier={selection.tier}
            onPassTypeSelect={(code) => setSelection(prev => ({
              ...prev,
              passTypeCode: code as any,
              tier: 'standard',
              // Clear date when switching pass type
              startDate: undefined
            }))}
            onTierSelect={(tier) => setSelection(prev => ({ ...prev, tier }))}
            isLoading={passTypesLoading}
          />
        );
      case 'date':
        return (
          <CoworkingDateStep
            selectedDate={selection.startDate}
            onDateSelect={(date) => setSelection(prev => ({ ...prev, startDate: date }))}
            locationId={selection.locationId}
          />
        );
      case 'packages':
        return (
          <CoworkingPackagesStep
            packages={packages || []}
            selectedPackageIds={selection.packageIds}
            locationId={selection.locationId}
            passTypeCode={selection.passTypeCode}
            onPackageToggle={(id) => setSelection(prev => ({
              ...prev,
              packageIds: prev.packageIds.includes(id)
                ? prev.packageIds.filter(x => x !== id)
                : [...prev.packageIds, id]
            }))}
          />
        );
      case 'review':
        if (!selectedLocation || !selectedPassType || !priceBreakdown) {
          return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
        }
        return (
          <CoworkingReviewStep
            location={selectedLocation}
            passType={selectedPassType}
            tier={selection.tier}
            selectedPackages={selectedPackages}
            priceBreakdown={priceBreakdown}
            paymentProvider={paymentProvider}
            onPaymentProviderChange={setPaymentProvider}
            onConfirm={handleConfirmAndPay}
            isProcessing={isProcessing}
            selectedDate={needsDateStep ? selection.startDate : undefined}
          />
        );
    }
  };

  return (
    <div className="min-h-[60vh]">
      {/* Progress Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              {steps.map((step, idx) => (
                <React.Fragment key={step}>
                  <span className={`text-xs font-medium ${
                    idx <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'
                  }`}>
                    {STEP_LABELS[step]}
                  </span>
                  {idx < steps.length - 1 && (
                    <span className="text-muted-foreground/50">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </div>

      {/* Step Content */}
      <div className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>

        {/* Continue button (not on review — review has its own CTA) */}
        {currentStep !== 'review' && (
          <div className="mt-8 flex justify-center">
            <Button
              size="lg"
              onClick={handleNext}
              disabled={!canGoNext()}
              className="min-w-[200px]"
            >
              Continue
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoworkingBookingPanel;
