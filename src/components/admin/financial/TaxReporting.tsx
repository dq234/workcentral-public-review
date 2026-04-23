
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calculator, FileText } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const TaxReporting: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Tax Reporting Dashboard
          </CardTitle>
          <CardDescription>
            Automated tax calculation and compliance reporting
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={FileText} moduleName="Tax Reporting Module" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default TaxReporting;
