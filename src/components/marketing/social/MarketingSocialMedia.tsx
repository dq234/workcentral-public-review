import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Share2 } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const MarketingSocialMedia: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Social Media Marketing</CardTitle>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Share2} moduleName="Social Media Marketing" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export { MarketingSocialMedia };
export default MarketingSocialMedia;
