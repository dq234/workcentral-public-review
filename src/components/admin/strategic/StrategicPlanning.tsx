
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Map } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const StrategicPlanning: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Strategic Planning Suite
          </CardTitle>
          <CardDescription>
            Goal setting, tracking, and strategic analysis tools
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Map} moduleName="Strategic Planning Tools" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default StrategicPlanning;
