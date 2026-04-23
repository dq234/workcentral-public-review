
import React from 'react';
import { MapPin, Users } from 'lucide-react';

interface OfficeDetailsProps {
  locationName: string;
  suiteNumber: string;
  capacity: number;
  size: number;
  features: string[];
  onLeaseClick: () => void;
}

const OfficeDetails = ({ 
  locationName, 
  suiteNumber, 
  capacity, 
  size, 
  features,
  onLeaseClick
}: OfficeDetailsProps) => {
  return (
    <div className="p-5 flex-grow flex flex-col">
      <h3 className="font-semibold text-lg mb-2 text-gray-800">
        {locationName} - Suite {suiteNumber}
      </h3>
      
      <div className="space-y-2.5 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2 text-primary/70 flex-shrink-0" />
          <span>{locationName}</span>
        </div>
        
        <div className="flex items-center text-sm text-gray-600">
          <Users className="w-4 h-4 mr-2 text-primary/70 flex-shrink-0" />
          <span>Capacity: {capacity} persons</span>
        </div>
        
        <div className="flex items-center text-sm text-gray-600">
          <span className="font-medium">Size:</span>
          <span className="ml-2">{size} sq ft</span>
        </div>
      </div>

      <h4 className="font-semibold text-sm mb-2 text-gray-700">Features</h4>
      <ul className="text-sm text-gray-600 space-y-1 mb-4">
        {features.slice(0, 3).map((feature, index) => (
          <li key={index} className="flex items-start">
            <span className="text-primary mr-2">•</span>
            <span>{feature}</span>
          </li>
        ))}
        {features.length > 3 && (
          <li className="text-primary cursor-pointer hover:underline"
            onClick={onLeaseClick}>
            + {features.length - 3} more features
          </li>
        )}
      </ul>
    </div>
  );
};

export default OfficeDetails;
