
import React, { useState } from 'react';
import NameCheckForm from './business-name/NameCheckForm';
import NameCheckResults from './business-name/NameCheckResults';
import { BusinessNameCheckResult } from '../types/business-setup';
import { CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, AlertTriangle } from "lucide-react";
import { checkBusinessNameAvailability } from '@/services/businessNameCheck';

interface BusinessNameCheckProps {
  businessName: string;
  onNameCheck: (businessName: string) => Promise<void>;
  onSelectSuggestion?: (suggestion: string) => void;
  onInputChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  registrationStatus?: { isRegistered: boolean; companyType?: string };
}

const BusinessNameCheck: React.FC<BusinessNameCheckProps> = ({ 
  businessName, 
  onNameCheck,
  onSelectSuggestion,
  onInputChange,
  registrationStatus
}) => {
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<BusinessNameCheckResult | null>(null);
  const [apiStatus, setApiStatus] = useState<'idle' | 'success' | 'error' | 'demo'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleCheckName = async () => {
    if (!businessName || isChecking) return;
    
    setIsChecking(true);
    setApiStatus('idle');
    setErrorMessage('');
    
    try {
      // Call the parent component's onNameCheck function, which will update the form data
      await onNameCheck(businessName);
      
      // Call the business name check service that connects to CAC API
      console.log("Attempting to check business name with CAC:", businessName);
      const checkResult = await checkBusinessNameAvailability(businessName);
      
      if (checkResult.source === 'api') {
        setApiStatus('success');
        console.log("Successfully connected to CAC API");
      } else {
        setApiStatus('demo');
        console.log("Using fallback data — couldn't connect to CAC API");
      }
      
      setResult(checkResult.data);
      
    } catch (error) {
      console.error("Error checking name:", error);
      setApiStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Unknown error occurred');
      
      // Fallback — service unavailable
      setResult({
        available: false,
        suggestions: [
          `${businessName} Solutions`,
          `${businessName} Group`,
          `${businessName} Enterprises`
        ],
        socialMediaAvailability: {}
      });
    } finally {
      setIsChecking(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    if (onSelectSuggestion) {
      onSelectSuggestion(suggestion);
    }
  };

  return (
    <CardContent className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Check Business Name Availability</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Check if your desired business name is available for registration with Corporate Affairs Commission (CAC).
        </p>
        
        {apiStatus === 'demo' && (
          <Alert className="mb-4 bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-500" />
            <AlertDescription className="text-blue-800">
              Using sample data for demonstration. The connection to CAC portal could not be established.
            </AlertDescription>
          </Alert>
        )}

        {apiStatus === 'error' && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-800">
              Error connecting to CAC portal: {errorMessage}. Showing sample results instead.
            </AlertDescription>
          </Alert>
        )}

        {apiStatus === 'success' && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <Info className="h-4 w-4 text-green-500" />
            <AlertDescription className="text-green-800">
              Successfully connected to CAC portal and checked business name.
            </AlertDescription>
          </Alert>
        )}
        
        <NameCheckForm 
          businessName={businessName}
          isChecking={isChecking}
          onCheckName={handleCheckName}
          onInputChange={onInputChange}
        />
        
        {result && (
          <NameCheckResults 
            result={result} 
            businessName={businessName} 
            onSelectSuggestion={handleSelectSuggestion}
          />
        )}
      </div>
    </CardContent>
  );
};

export default BusinessNameCheck;
