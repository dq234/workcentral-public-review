
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, PieChart } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const InvestmentTracking: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Investment Tracking
          </CardTitle>
          <CardDescription>
            ROI analysis and investment performance monitoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={PieChart} moduleName="Investment Analytics" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default InvestmentTracking;
