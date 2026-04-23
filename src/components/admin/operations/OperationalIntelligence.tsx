
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Server } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const OperationalIntelligence: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Operational Intelligence Dashboard
          </CardTitle>
          <CardDescription>
            Comprehensive operational monitoring and intelligence
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Server} moduleName="Operational Intelligence" variant="earlyAccess" />
        </CardContent>
      </Card>
    </div>
  );
};

export default OperationalIntelligence;
