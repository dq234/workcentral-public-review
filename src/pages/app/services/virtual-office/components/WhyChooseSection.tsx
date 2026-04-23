
import React from 'react';
import { Building, Mail, Phone } from 'lucide-react';

const WhyChooseSection: React.FC = () => {
  return (
    <div className="pt-8">
      <h2 className="text-2xl font-bold mb-4">Why Choose Our Virtual Office?</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <Building className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-medium mb-2">Professional Address</h3>
          <p className="text-muted-foreground">
            Get a prestigious business address in prime locations to enhance your company's image.
          </p>
        </div>
        
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <Mail className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-medium mb-2">Mail Management</h3>
          <p className="text-muted-foreground">
            Receive, scan, and forward your mail and packages securely and efficiently.
          </p>
        </div>
        
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <Phone className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-medium mb-2">Call Handling</h3>
          <p className="text-muted-foreground">
            Professional receptionists answer calls in your company name and route them to you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WhyChooseSection;
