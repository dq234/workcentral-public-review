
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, PlusCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import ServicePlaceholder from '../ServicePlaceholder';

const PhysicalOfficeTab: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Physical Office Services</h2>
          <p className="text-muted-foreground">Book private offices, meeting rooms, and workspace solutions</p>
        </div>
        <Button onClick={() => navigate('/book')}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Book Now
        </Button>
      </div>
      
      <ServicePlaceholder
        title="Physical Office Spaces"
        icon={<Briefcase className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />}
        description="Book private offices, meeting rooms, and flexible workspace solutions for your business needs."
        ctaText="Book Office Space"
        ctaLink="/book"
      />
    </div>
  );
};

export default PhysicalOfficeTab;
