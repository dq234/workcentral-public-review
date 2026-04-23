
import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import LocationBenefits from './LocationBenefits';

interface LocationMapProps {
  title: string;
  address: string;
  mapSrc: string;
  locationId?: string;
}

const LocationMap: React.FC<LocationMapProps> = ({ title, address, mapSrc, locationId }) => {
  const [showDetails, setShowDetails] = useState(false);
  
  // Extract locationId from title if not provided
  const derivedLocationId = locationId || 
    title.toLowerCase().includes('alaka') ? 'alaka' : 
    title.toLowerCase().includes('ilupeju') ? 'ilupeju' : 
    title.toLowerCase().includes('ogunlana') ? 'ogunlana' : 
    title.toLowerCase().includes('port harcourt') ? 'port-harcourt' : '';
  
  return (
    <div className="bg-card rounded-xl shadow-md overflow-hidden">
      <div className="aspect-video w-full">
        <iframe
          src={mapSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={title}
        ></iframe>
      </div>
      <div className="p-4">
        <h3 className="text-xl font-bold mb-1">{title}</h3>
        <p className="text-muted-foreground text-sm">{address}</p>
        
        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="text-primary flex items-center gap-1 mt-3 text-sm font-medium"
        >
          {showDetails ? (
            <>Hide location details <ChevronUp className="h-4 w-4" /></>
          ) : (
            <>Show location details <ChevronDown className="h-4 w-4" /></>
          )}
        </button>
        
        {showDetails && <LocationBenefits locationId={derivedLocationId} />}
      </div>
    </div>
  );
};

export default LocationMap;
