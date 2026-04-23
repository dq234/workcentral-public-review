
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { OfficeSuite } from '@/types/workspace';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import OfficeImageCarousel from './office/OfficeImageCarousel';
import OfficeDetails from './office/OfficeDetails';
import OfficePricing from './office/OfficePricing';

interface OfficeTabContentProps {
  offices: OfficeSuite[];
}

const OfficeTabContent: React.FC<OfficeTabContentProps> = ({ offices }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLeaseClick = (officeId: string) => {
    if (user) {
      navigate(`/workspace-booking/office/${officeId}`);
    } else {
      toast.info("Please sign in to lease an office");
      navigate('/auth', { state: { from: `/workspace-booking/office/${officeId}` } });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {offices.map((office) => (
        <div key={office.id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 flex flex-col h-full">
          <OfficeImageCarousel 
            officeId={office.id}
            images={office.images}
            status={office.status}
          />
          
          <OfficeDetails 
            locationName={office.location_name}
            suiteNumber={office.suite_number}
            capacity={office.capacity}
            size={office.size_sqft}
            features={office.features}
            onLeaseClick={() => handleLeaseClick(office.id)}
          />
          
          <OfficePricing 
            priceDaily={office.price_daily}
            priceMonthly={office.price_monthly}
            priceQuarterly={office.price_quarterly}
            priceYearly={office.price_yearly}
            status={office.status}
            onLeaseClick={() => handleLeaseClick(office.id)}
          />
        </div>
      ))}
    </div>
  );
};

export default OfficeTabContent;
