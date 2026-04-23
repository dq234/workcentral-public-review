/**
 * Unified Workspace Booking Wizard
 * Product selector → Product-specific flow
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// Step components
import { WorkspaceProductSelector, WorkspaceProductType } from './WorkspaceProductSelector';
import { CoworkingLocationStep } from './CoworkingLocationStep';
import { CoworkingPassTypeStep } from './CoworkingPassTypeStep';
import { CoworkingPackagesStep } from './CoworkingPackagesStep';
import { CoworkingReviewStep } from './CoworkingReviewStep';

// Hooks
import { 
  useCoworkingLocations, 
  useCoworkingPassTypes, 
  useCoworkingPackages,
  useLocationPricing,
  calculatePriceBreakdown
} from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingAccessSelection, CoworkingPriceBreakdown } from '@/types/coworking';

// Steps for coworking flow
type CoworkingStep = 'location' | 'pass-type' | 'packages' | 'review';

const COWORKING_STEPS: CoworkingStep[] = ['location', 'pass-type', 'packages', 'review'];
const COWORKING_STEP_LABELS: Record<CoworkingStep, string> = {
  'location': 'Hub',
  'pass-type': 'Pass',
  'packages': 'Add-ons',
  'review': 'Review'
};

interface UnifiedWorkspaceWizardProps {
  initialProduct?: WorkspaceProductType;
  onComplete?: (data: any) => void;
}

export const UnifiedWorkspaceWizard: React.FC<UnifiedWorkspaceWizardProps> = ({
  initialProduct,
  onComplete
}) => {
  const navigate = useNavigate();
  
  // Product selection state
  const [selectedProduct, setSelectedProduct] = useState<WorkspaceProductType | null>(initialProduct || null);
  
  // Coworking-specific state
  const [coworkingStep, setCoworkingStep] = useState<CoworkingStep>('location');
  const [selection, setSelection] = useState<CoworkingAccessSelection>({
    locationId: '',
    passTypeCode: 'day',
    tier: 'standard',
    packageIds: [],
    quantity: 1
  });
  const [paymentProvider, setPaymentProvider] = useState<'paystack' | 'flutterwave'>('paystack');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Coworking data hooks
  const { data: locations, isLoading: locationsLoading } = useCoworkingLocations();
  const { data: passTypes, isLoading: passTypesLoading } = useCoworkingPassTypes();
  const { data: packages } = useCoworkingPackages();
  const { data: locationPricing } = useLocationPricing(selection.locationId || null);
  
  // Calculate price breakdown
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
  
  // Get selected location, pass type, and packages
  const selectedLocation = locations?.find(l => l.id === selection.locationId);
  const selectedPassType = passTypes?.find(p => p.code === selection.passTypeCode);
  const selectedPackages = packages?.filter(p => selection.packageIds.includes(p.id)) || [];
  
  // Navigation helpers
  const currentStepIndex = COWORKING_STEPS.indexOf(coworkingStep);
  const progress = selectedProduct === 'coworking' 
    ? ((currentStepIndex + 1) / COWORKING_STEPS.length) * 100
    : 0;
  
  const canGoNext = () => {
    if (!selectedProduct) return false;
    
    if (selectedProduct === 'coworking') {
      switch (coworkingStep) {
        case 'location':
          return !!selection.locationId;
        case 'pass-type':
          return !!selection.passTypeCode;
        case 'packages':
          return true; // Optional step
        case 'review':
          return !!priceBreakdown;
        default:
          return false;
      }
    }
    
    return false;
  };
  
  const handleNext = () => {
    if (selectedProduct === 'coworking') {
      const nextIndex = currentStepIndex + 1;
      if (nextIndex < COWORKING_STEPS.length) {
        setCoworkingStep(COWORKING_STEPS[nextIndex]);
      }
    }
  };
  
  const handleBack = () => {
    if (selectedProduct === 'coworking') {
      if (currentStepIndex > 0) {
        setCoworkingStep(COWORKING_STEPS[currentStepIndex - 1]);
      } else {
        setSelectedProduct(null);
      }
    } else {
      setSelectedProduct(null);
    }
  };
  
  const handleProductSelect = (product: WorkspaceProductType) => {
    setSelectedProduct(product);
    
    // For non-coworking products, navigate to existing flows
    if (product === 'meeting-room' || product === 'training-room') {
      navigate('/office-solutions/rooms');
    } else if (product === 'private-office') {
      navigate('/office-solutions/private-offices');
    }
    // Coworking stays in this wizard
  };
  
  const handleLocationSelect = (locationId: string) => {
    setSelection(prev => ({ ...prev, locationId, tier: 'standard', packageIds: [] }));
  };
  
  const handlePassTypeSelect = (code: string) => {
    setSelection(prev => ({ 
      ...prev, 
      passTypeCode: code as CoworkingAccessSelection['passTypeCode'],
      tier: 'standard'
    }));
  };
  
  const handleTierSelect = (tier: 'standard' | 'premium') => {
    setSelection(prev => ({ ...prev, tier }));
  };
  
  const handlePackageToggle = (packageId: string) => {
    setSelection(prev => ({
      ...prev,
      packageIds: prev.packageIds.includes(packageId)
        ? prev.packageIds.filter(id => id !== packageId)
        : [...prev.packageIds, packageId]
    }));
  };
  
  const handleConfirmAndPay = () => {
    if (!priceBreakdown || !selectedLocation) return;
    
    // Store selection in sessionStorage for checkout page
    sessionStorage.setItem('coworking_selection', JSON.stringify({
      ...selection,
      priceBreakdown,
      paymentProvider,
      locationName: selectedLocation.name,
      passTypeName: selectedPassType?.name
    }));
    
    navigate('/services/coworking/checkout');
  };
  
  // Render step content
  const renderStepContent = () => {
    // Product selector (Step 0)
    if (!selectedProduct) {
      return (
        <WorkspaceProductSelector 
          onSelect={handleProductSelect}
          selectedProduct={selectedProduct || undefined}
        />
      );
    }
    
    // Coworking flow
    if (selectedProduct === 'coworking') {
      switch (coworkingStep) {
        case 'location':
          return (
            <CoworkingLocationStep
              locations={locations || []}
              locationsByCity={locationsByCity}
              selectedLocationId={selection.locationId}
              onLocationSelect={handleLocationSelect}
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
              onPassTypeSelect={handlePassTypeSelect}
              onTierSelect={handleTierSelect}
              isLoading={passTypesLoading}
            />
          );
        
        case 'packages':
          return (
            <CoworkingPackagesStep
              packages={packages || []}
              selectedPackageIds={selection.packageIds}
              locationId={selection.locationId}
              passTypeCode={selection.passTypeCode}
              onPackageToggle={handlePackageToggle}
            />
          );
        
        case 'review':
          if (!selectedLocation || !selectedPassType || !priceBreakdown) {
            return <div>Loading...</div>;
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
            />
          );
      }
    }
    
    return null;
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header with Progress */}
      {selectedProduct === 'coworking' && (
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-3">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              
              <div className="flex items-center gap-2">
                {COWORKING_STEPS.map((step, idx) => (
                  <React.Fragment key={step}>
                    <span className={`text-xs font-medium ${
                      idx <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                      {COWORKING_STEP_LABELS[step]}
                    </span>
                    {idx < COWORKING_STEPS.length - 1 && (
                      <span className="text-muted-foreground/50">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <Progress value={progress} className="h-1" />
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedProduct ? `${selectedProduct}-${coworkingStep}` : 'product-select'}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>
        
        {/* Navigation Buttons (for non-review steps) */}
        {selectedProduct === 'coworking' && coworkingStep !== 'review' && (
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
        
        {/* Back button for product select */}
        {!selectedProduct && (
          <div className="mt-8 text-center">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Go Back
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnifiedWorkspaceWizard;
