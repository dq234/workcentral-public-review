
import React from 'react';
import { Check, X } from 'lucide-react';

interface SocialMediaAvailabilityProps {
  availability: Record<string, boolean>;
}

const SocialMediaAvailability: React.FC<SocialMediaAvailabilityProps> = ({ 
  availability 
}) => {
  // Safety check to ensure availability is an object
  const platforms = availability && typeof availability === 'object' ? Object.entries(availability) : [];
  
  if (platforms.length === 0) return null;
  
  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium mb-2">Social media availability:</h3>
      <div className="grid grid-cols-2 gap-3">
        {platforms.map(([platform, available]) => (
          <div key={platform} className="flex items-center gap-2">
            {available ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <X className="h-4 w-4 text-red-600" />
            )}
            <span className="text-sm capitalize">{platform}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SocialMediaAvailability;
