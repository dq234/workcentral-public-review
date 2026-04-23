import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const SupplyChain: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Supply Chain Management</h1>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Supply Chain Dashboard</CardTitle>
          <CardDescription>Manage inventory, suppliers, and logistics</CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Truck} moduleName="Supply Chain Management" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplyChain;
