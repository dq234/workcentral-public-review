
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Steps } from './components/Steps';
import { BusinessNameCheck } from './components/BusinessNameCheck';
import { OfficeSelection } from './components/OfficeSelection';
import { DigitalToolsSelection } from './components/DigitalToolsSelection';
import { AdditionalServices } from './components/AdditionalServices';
import { BundleSummary } from './components/BundleSummary';
import HeroSection from './components/HeroSection';
import { useAuth } from '@/hooks/useAuth';

type Step = {
  id: string;
  title: string;
  description: string;
};

const steps: Step[] = [
  {
    id: 'business-name',
    title: 'Business Name',
    description: 'Check and reserve your business name',
  },
  {
    id: 'office-selection',
    title: 'Office Solutions',
    description: 'Choose your ideal workspace',
  },
  {
    id: 'digital-tools',
    title: 'Digital Workspace',
    description: 'Select tools for your business',
  },
  {
    id: 'additional-services',
    title: 'Additional Services',
    description: 'Recruitment & training solutions',
  },
  {
    id: 'summary',
    title: 'Review & Checkout',
    description: 'Review your selections and complete your order',
  },
];

const AllInOneSolution: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<string>('business-name');
  const [hasBusiness, setHasBusiness] = useState<boolean | null>(null);
  const [validatedBusinessName, setValidatedBusinessName] = useState<string | null>(null);
  const [selectedOffice, setSelectedOffice] = useState<any>(null);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<any>({
    recruitment: false,
    training: false,
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [savings, setSavings] = useState(0);
  const [bundleDiscount, setBundleDiscount] = useState(0);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Calculate bundle discount based on number of selections
    const servicesCount = [
      validatedBusinessName !== null, 
      selectedOffice !== null,
      selectedTools.length > 0,
      selectedServices.recruitment || selectedServices.training
    ].filter(Boolean).length;
    
    let discount = 0;
    if (servicesCount >= 4) discount = 0.15; // 15% for all services
    else if (servicesCount >= 3) discount = 0.10; // 10% for 3 services
    else if (servicesCount >= 2) discount = 0.05; // 5% for 2 services
    
    setBundleDiscount(discount);
    
    // Calculate savings
    const baseTotal = calculateBaseTotal();
    setTotalAmount(baseTotal * (1 - discount));
    setSavings(baseTotal * discount);
  }, [validatedBusinessName, selectedOffice, selectedTools, selectedServices]);

  const calculateBaseTotal = () => {
    let total = 0;
    // Add business registration cost if applicable
    if (validatedBusinessName) {
      total += 150000; // Standard registration cost
    }
    
    // Add office solution cost
    if (selectedOffice) {
      total += selectedOffice.price || 0;
    }
    
    // Add digital tools cost
    if (selectedTools.length > 0) {
      // Example pricing for tools
      total += selectedTools.length * 15000;
    }
    
    // Add services cost
    if (selectedServices.recruitment) total += 100000;
    if (selectedServices.training) total += 75000;
    
    return total;
  };

  const handleBusinessNameValidated = (name: string) => {
    setValidatedBusinessName(name);
    toast.success(`"${name}" has been validated and is available for registration!`);
    setCurrentStep('office-selection');
  };

  const handleOfficeSelected = (office: any) => {
    setSelectedOffice(office);
    toast.success('Office selection saved!');
    setCurrentStep('digital-tools');
  };

  const handleToolsSelected = (tools: string[]) => {
    setSelectedTools(tools);
    toast.success('Digital tools selection saved!');
    setCurrentStep('additional-services');
  };

  const handleServicesSelected = (services: any) => {
    setSelectedServices(services);
    toast.success('Additional services saved!');
    setCurrentStep('summary');
  };

  const handleCheckout = () => {
    toast.success('Your bundle order has been submitted!');
    
    // In a real app, this would proceed to payment processing
    setTimeout(() => {
      navigate('/payment-success');
    }, 1500);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'business-name':
        return (
          <BusinessNameCheck 
            onHasBusiness={(has) => setHasBusiness(has)} 
            onBusinessNameValidated={handleBusinessNameValidated}
          />
        );
      case 'office-selection':
        return (
          <OfficeSelection 
            onSelect={handleOfficeSelected}
          />
        );
      case 'digital-tools':
        return (
          <DigitalToolsSelection 
            onSelect={handleToolsSelected}
          />
        );
      case 'additional-services':
        return (
          <AdditionalServices 
            onSelect={handleServicesSelected}
          />
        );
      case 'summary':
        return (
          <BundleSummary 
            businessName={validatedBusinessName}
            officeSelection={selectedOffice}
            digitalTools={selectedTools}
            additionalServices={selectedServices}
            totalAmount={totalAmount}
            savings={savings}
            bundleDiscount={bundleDiscount}
            onCheckout={handleCheckout}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <Steps 
          steps={steps} 
          currentStep={currentStep}
          onStepChange={(step) => setCurrentStep(step)} 
        />
        
        <div className="mt-8">
          {renderStepContent()}
        </div>
      </div>
    </div>
  );
};

export default AllInOneSolution;
