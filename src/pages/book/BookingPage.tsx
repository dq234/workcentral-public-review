
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ServiceTypeSelector } from '@/components/booking/ServiceTypeSelector';
import ServiceRequestForm from '@/components/services/ServiceRequestForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { resolveCtaHref } from '@/lib/journeys/resolveServiceJourney';
import { ServiceKey } from '@/lib/journeys/serviceJourneyRegistry';

const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [step, setStep] = useState<'select' | 'form'>('select');

  useEffect(() => {
    const type = searchParams.get('type');
    if (type) {
      setSelectedService(type);
      if (type === 'recruitment' || type === 'training') {
        setStep('form');
      }
    }
  }, [searchParams]);

  const handleServiceSelect = (serviceType: string) => {
    setSelectedService(serviceType);
    
    // QUOTE/DISCOVERY services with inline forms
    if (serviceType === 'recruitment' || serviceType === 'training') {
      setStep('form');
      return;
    }
    
    // All other services: resolve via journey registry
    const result = resolveCtaHref({
      serviceKey: serviceType as ServiceKey,
      query: { source: 'booking-page' },
    });
    navigate(result.href);
  };

  const handleFormSuccess = () => {
    setStep('select');
    setSelectedService(null);
    navigate('/book');
  };

  const handleBack = () => {
    if (step === 'form') {
      setStep('select');
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={handleBack}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          Book Our Services
        </h1>
        <p className="text-lg text-gray-600">
          Choose from our comprehensive range of business services and solutions.
        </p>
      </div>

      {step === 'select' && (
        <ServiceTypeSelector
          services={[]}
          selectedType={selectedService}
          onTypeSelect={handleServiceSelect}
        />
      )}

      {step === 'form' && selectedService && (selectedService === 'recruitment' || selectedService === 'training') && (
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedService === 'recruitment' ? 'Recruitment Service Request' : 'Training Service Request'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceRequestForm
              serviceType={selectedService as 'recruitment' | 'training'}
              onSuccess={handleFormSuccess}
              onCancel={() => setStep('select')}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BookingPage;
