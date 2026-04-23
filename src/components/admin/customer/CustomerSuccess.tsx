
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Award } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const CustomerSuccess: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Heart className="h-5 w-5 mr-2" />
            Customer Success Analytics
          </CardTitle>
          <CardDescription>
            Customer health, satisfaction, and growth metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Award} moduleName="Customer Success Suite" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerSuccess;
