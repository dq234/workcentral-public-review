
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, DollarSign } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const MultiCurrencySupport: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            Multi-Currency Management
          </CardTitle>
          <CardDescription>
            Global revenue tracking and currency conversion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={DollarSign} moduleName="Currency Management" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiCurrencySupport;
