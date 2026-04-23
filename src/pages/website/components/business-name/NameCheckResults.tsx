
import React from 'react';
import { BusinessNameCheckResult } from '../../types/business-setup';
import NameAvailabilityCard from './NameAvailabilityCard';
import NameSuggestions from './NameSuggestions';
import SocialMediaAvailability from './SocialMediaAvailability';
import DisclaimerInfo from './DisclaimerInfo';

interface NameCheckResultsProps {
  result: BusinessNameCheckResult;
  businessName: string;
  onSelectSuggestion?: (suggestion: string) => void;
}

const NameCheckResults: React.FC<NameCheckResultsProps> = ({ 
  result, 
  businessName,
  onSelectSuggestion 
}) => {
  // Use appropriate properties with fallbacks for backward compatibility
  const isAvailable = result.available;
  const suggestions = result.suggestions || result.suggestedNames || [];
  const socialMediaAvailability = result.socialMediaAvailability || result.socialMediaAvailable || {};

  return (
    <div className="mt-6 space-y-4">
      <NameAvailabilityCard 
        isAvailable={isAvailable} 
        businessName={businessName} 
      />
      
      {!isAvailable && suggestions.length > 0 && (
        <NameSuggestions 
          suggestions={suggestions} 
          onSelectSuggestion={onSelectSuggestion}
        />
      )}
      
      <SocialMediaAvailability availability={socialMediaAvailability} />
      
      <DisclaimerInfo />
    </div>
  );
};

export default NameCheckResults;
