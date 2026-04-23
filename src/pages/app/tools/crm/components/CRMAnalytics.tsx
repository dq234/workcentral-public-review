import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const CRMAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            CRM Analytics
          </CardTitle>
          <CardDescription>
            Deep insights into your customer relationships and sales performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={PieChart} moduleName="CRM Analytics" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMAnalytics;
